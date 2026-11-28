import type { Reader } from "@/lib/types";

const notify = () => window.dispatchEvent(new Event("hl-auth"));

export async function getCurrentReader(): Promise<Reader | null> {
  const response = await fetch("/api/auth/session", { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load the reader session.");
  const result = (await response.json()) as { reader: Reader | null };
  return result.reader;
}

async function submitCredentials(path: string, values: Record<string, string>, notifyOnSuccess = true) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  if (!response.ok) return (await response.text()) || "Authentication failed.";
  if (notifyOnSuccess) notify();
  return null;
}

export function registerReader(name: string, email: string, password: string) {
  return submitCredentials("/api/auth/register", { name, email, password }, false);
}

export function loginReader(email: string, password: string) {
  return submitCredentials("/api/auth/login", { email, password });
}

export async function logoutReader() {
  const response = await fetch("/api/auth/session", { method: "DELETE" });
  if (!response.ok) throw new Error("Unable to log out.");
  notify();
}
