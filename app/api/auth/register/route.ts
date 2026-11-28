import { createReaderAccount } from "@/lib/server/readerAuth";
import { assertReaderSessionConfigured } from "@/lib/server/readerSession";
import { checkReaderAuthRateLimit, readerAuthRateLimitResponse } from "@/lib/server/authRateLimit";

const genericRegistrationResponse = () =>
  Response.json({ ok: true, message: "If an account can be created, it is ready to sign in. If you already have one, log in." });

function isDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const data = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";

  const rateLimit = await checkReaderAuthRateLimit(request, "registration");
  const rateLimitResponse = readerAuthRateLimitResponse(rateLimit);
  if (rateLimitResponse) return rateLimitResponse;

  if (!name || name.length > 100) return new Response("Enter a valid name.", { status: 400 });
  if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) {
    return new Response("Enter a valid email address.", { status: 400 });
  }
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    return new Response("Use a password of at least 12 characters and no more than 72 bytes.", { status: 400 });
  }

  assertReaderSessionConfigured();

  try {
    await createReaderAccount(name, email, password);
    return genericRegistrationResponse();
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return genericRegistrationResponse();
    }
    throw error;
  }
}
