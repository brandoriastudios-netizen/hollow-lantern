import { endReaderSession, getReaderSession } from "@/lib/server/readerSession";

export async function GET() {
  const session = await getReaderSession();
  return Response.json(
    { reader: session ? { name: session.name, email: session.email } : null },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE() {
  await endReaderSession();
  return Response.json({ ok: true });
}
