import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/server/adminSession";

export async function requireAdminPage() {
  if (!await isAdminRequest()) redirect("/login");
}
