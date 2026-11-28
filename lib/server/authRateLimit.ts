import { createHash } from "crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Action = "login" | "admin-login" | "registration" | "comment" | "story-like";
type MemoryBucket = { count: number; resetAt: number };
type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number }
  | { allowed: false; unavailable: true };
type Policy = { name: string; identifier: string; limit: number; windowMs: number };

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;
const MAX_MEMORY_BUCKETS = 5000;
const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

const distributedLimiters = redis
  ? {
      loginIp: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(20, "15 m"),
        analytics: false,
        prefix: "hl:auth-rate:login-ip",
      }),
      loginAccount: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "15 m"),
        analytics: false,
        prefix: "hl:auth-rate:login-account",
      }),
      adminLoginIp: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "15 m"),
        analytics: false,
        prefix: "hl:auth-rate:admin-login-ip",
      }),
      adminLoginAccount: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "15 m"),
        analytics: false,
        prefix: "hl:auth-rate:admin-login-account",
      }),
      registrationIp: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "1 h"),
        analytics: false,
        prefix: "hl:auth-rate:registration-ip",
      }),
      commentIp: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(30, "15 m"),
        analytics: false,
        prefix: "hl:comment-rate:ip",
      }),
      commentReader: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, "15 m"),
        analytics: false,
        prefix: "hl:comment-rate:reader",
      }),
      storyLikeIp: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(60, "15 m"),
        analytics: false,
        prefix: "hl:story-like-rate:ip",
      }),
      storyLikeReader: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(30, "15 m"),
        analytics: false,
        prefix: "hl:story-like-rate:reader",
      }),
    }
  : null;

declare global {
  var __readerAuthRateLimitBuckets: Map<string, MemoryBucket> | undefined;
}

const memoryBuckets =
  globalThis.__readerAuthRateLimitBuckets ??
  (globalThis.__readerAuthRateLimitBuckets = new Map<string, MemoryBucket>());

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function checkMemoryBucket(policy: Policy): RateLimitResult {
  const now = Date.now();
  if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
    for (const [key, bucket] of memoryBuckets) {
      if (bucket.resetAt <= now) memoryBuckets.delete(key);
    }
  }

  const key = `${policy.name}:${policy.identifier}`;
  const current = memoryBuckets.get(key);
  if (!current || current.resetAt <= now) {
    if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
      return { allowed: false, retryAfterSeconds: Math.ceil(policy.windowMs / 1000) };
    }
    memoryBuckets.set(key, { count: 1, resetAt: now + policy.windowMs });
    return { allowed: true };
  }

  if (current.count >= policy.limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }

  current.count += 1;
  return { allowed: true };
}

export async function checkReaderAuthRateLimit(
  request: Request,
  action: Action,
  identity = "",
): Promise<RateLimitResult> {
  const ip = digest(clientIp(request));
  const policies: Policy[] =
    action === "login"
      ? [
          { name: "login-ip", identifier: ip, limit: 20, windowMs: FIFTEEN_MINUTES },
          {
            name: "login-account",
            identifier: digest(`${ip}:${identity.trim().toLowerCase()}`),
            limit: 5,
            windowMs: FIFTEEN_MINUTES,
          },
        ]
      : action === "admin-login"
        ? [
            { name: "admin-login-ip", identifier: ip, limit: 5, windowMs: FIFTEEN_MINUTES },
            {
              name: "admin-login-account",
              identifier: digest(identity.trim().toLowerCase()),
              limit: 5,
              windowMs: FIFTEEN_MINUTES,
            },
          ]
      : action === "comment"
        ? [
            { name: "comment-ip", identifier: ip, limit: 30, windowMs: FIFTEEN_MINUTES },
            {
              name: "comment-reader",
              identifier: digest(`reader:${identity}`),
              limit: 10,
              windowMs: FIFTEEN_MINUTES,
            },
          ]
        : action === "story-like"
          ? [
              { name: "story-like-ip", identifier: ip, limit: 60, windowMs: FIFTEEN_MINUTES },
              {
                name: "story-like-reader",
                identifier: digest(`reader:${identity}`),
                limit: 30,
                windowMs: FIFTEEN_MINUTES,
              },
            ]
          : [{ name: "registration-ip", identifier: ip, limit: 5, windowMs: ONE_HOUR }];

  if (!distributedLimiters) {
    if (process.env.NODE_ENV === "production") return { allowed: false, unavailable: true };
    for (const policy of policies) {
      const result = checkMemoryBucket(policy);
      if (!result.allowed) return result;
    }
    return { allowed: true };
  }

  try {
    const results = await Promise.all(
      policies.map(async policy => {
        const limiter =
          policy.name === "login-ip"
            ? distributedLimiters.loginIp
            : policy.name === "login-account"
              ? distributedLimiters.loginAccount
              : policy.name === "admin-login-ip"
                ? distributedLimiters.adminLoginIp
                : policy.name === "admin-login-account"
                  ? distributedLimiters.adminLoginAccount
              : policy.name === "comment-ip"
                ? distributedLimiters.commentIp
                : policy.name === "comment-reader"
                  ? distributedLimiters.commentReader
                  : policy.name === "story-like-ip"
                    ? distributedLimiters.storyLikeIp
                    : policy.name === "story-like-reader"
                      ? distributedLimiters.storyLikeReader
              : distributedLimiters.registrationIp;
        const result = await limiter.limit(policy.identifier);
        return {
          allowed: result.success,
          retryAfterSeconds: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
        };
      }),
    );
    const rejected = results.filter(result => !result.allowed);
    if (rejected.length === 0) return { allowed: true };
    return {
      allowed: false,
      retryAfterSeconds: Math.max(...rejected.map(result => result.retryAfterSeconds)),
    };
  } catch {
    console.error("Reader authentication rate limiting is unavailable.");
    return { allowed: false, unavailable: true };
  }
}

export function readerAuthRateLimitResponse(result: RateLimitResult) {
  if (result.allowed) return null;
  if ("unavailable" in result) {
    return new Response("Authentication is temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return new Response("Too many attempts. Please try again later.", {
    status: 429,
    headers: {
      "Cache-Control": "no-store",
      "Retry-After": String(result.retryAfterSeconds),
    },
  });
}
