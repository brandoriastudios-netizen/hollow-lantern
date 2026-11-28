import { authenticateReader } from "@/lib/server/readerAuth";
import { assertReaderSessionConfigured, startReaderSession } from "@/lib/server/readerSession";
import { checkReaderAuthRateLimit, readerAuthRateLimitResponse } from "@/lib/server/authRateLimit";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const data = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";

  const rateLimit = await checkReaderAuthRateLimit(request, "login", email);
  const rateLimitResponse = readerAuthRateLimitResponse(rateLimit);
  if (rateLimitResponse) return rateLimitResponse;

  if (!email || email.length > 254 || !password || Buffer.byteLength(password, "utf8") > 72) {
    return new Response("Email or password is incorrect.", { status: 401 });
  }

  assertReaderSessionConfigured();
  const user = await authenticateReader(email, password);
  if (!user) return new Response("Email or password is incorrect.", { status: 401 });

  await startReaderSession(String(user._id));
  return Response.json({ ok: true });
}
