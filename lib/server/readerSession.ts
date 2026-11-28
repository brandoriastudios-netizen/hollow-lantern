import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { UserModel, UserRole } from "@/lib/models/user";
import { connectToDatabase } from "@/lib/server/mongodb";

const COOKIE_NAME = "hl_reader";
const SESSION_DAYS = 7;

export type ReaderSession = {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
};

function getSessionSecret() {
  const secret = process.env.READER_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("READER_SESSION_SECRET must be configured with at least 32 characters");
  }
  return secret;
}

function signature(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(`reader-session:${payload}`).digest("hex");
}

export function assertReaderSessionConfigured() {
  getSessionSecret();
}

export async function startReaderSession(userId: string) {
  const expiresAt = String(Date.now() + SESSION_DAYS * 864e5);
  const payload = `${userId}.${expiresAt}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endReaderSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getReaderSession(): Promise<ReaderSession | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE_NAME)?.value;
  if (!value) return null;

  const [userId, expiresAt, providedSignature, ...extra] = value.split(".");
  if (
    extra.length > 0 ||
    !userId ||
    !/^\d+$/.test(expiresAt ?? "") ||
    !providedSignature ||
    Number(expiresAt) <= Date.now() ||
    !mongoose.isValidObjectId(userId)
  ) {
    return null;
  }

  const payload = `${userId}.${expiresAt}`;
  const expected = Buffer.from(signature(payload), "hex");
  const provided = Buffer.from(providedSignature, "hex");
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return null;

  await connectToDatabase();
  const user = await UserModel.findById(userId).select("name email role").lean();
  if (!user) return null;

  return {
    userId: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
