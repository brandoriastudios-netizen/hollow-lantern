import bcrypt from "bcryptjs";
import { UserModel } from "@/lib/models/user";
import { connectToDatabase } from "@/lib/server/mongodb";

const SALT_ROUNDS = 12;

export function normalizeReaderEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function createReaderAccount(name: string, email: string, password: string) {
  await connectToDatabase();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  return UserModel.create({
    name: name.trim(),
    email: normalizeReaderEmail(email),
    passwordHash,
    role: "reader",
  });
}

export async function authenticateReader(email: string, password: string) {
  await connectToDatabase();
  const user = await UserModel.findOne({ email: normalizeReaderEmail(email) }).select("+passwordHash");
  if (!user) {
    await bcrypt.hash(password, SALT_ROUNDS);
    return null;
  }

  return (await bcrypt.compare(password, user.passwordHash)) ? user : null;
}
