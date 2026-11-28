import { requireAdminPage } from "@/lib/server/requireAdminPage";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return children;
}
