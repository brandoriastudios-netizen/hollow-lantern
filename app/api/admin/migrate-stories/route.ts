import { isAdminRequest } from "@/lib/server/adminSession";
import { migrateStoriesToMongo, previewStoryMigration } from "@/lib/server/storyMigration";

const MIGRATION_CONFIRMATION = "COPY_STORIES_TO_MONGODB";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  if (!await isAdminRequest()) return new Response("Unauthorized", { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return new Response("Invalid migration request.", { status: 400 });

  if (body.mode === "dry-run") {
    return Response.json(await previewStoryMigration(), { headers: { "Cache-Control": "no-store" } });
  }

  if (body.mode !== "migrate") return new Response("Choose dry-run or migrate.", { status: 400 });
  if (process.env.STORY_MIGRATION_ENABLED !== "true") {
    return new Response("Migration execution is disabled.", { status: 403 });
  }
  if (body.confirmation !== MIGRATION_CONFIRMATION || typeof body.sourceDigest !== "string") {
    return new Response("A successful dry-run digest and explicit confirmation are required.", { status: 400 });
  }

  const report = await migrateStoriesToMongo(body.sourceDigest);
  return Response.json(report, {
    status: report.verified ? 200 : 409,
    headers: { "Cache-Control": "no-store" },
  });
}
