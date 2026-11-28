import { createHash } from "crypto";
import { StoryModel } from "@/lib/models/story";
import { Story } from "@/lib/types";
import { connectToDatabase } from "@/lib/server/mongodb";
import { readRedisStorySnapshot } from "@/lib/server/storyStore";

const STORY_FIELDS = [
  "id",
  "title",
  "category",
  "subcategory",
  "coverUrl",
  "body",
  "bodyText",
  "status",
  "featured",
  "latestChapter",
  "nextChapterDate",
  "releaseDate",
  "teaser",
  "synopsis",
  "chapterCount",
  "order",
  "views",
  "likes",
  "comments",
] as const;

const STORY_FIELD_SET = new Set<string>(STORY_FIELDS);
const REQUIRED_STRING_FIELDS = ["id", "title", "category", "subcategory"] as const;
const OPTIONAL_STRING_FIELDS = [
  "coverUrl",
  "body",
  "bodyText",
  "latestChapter",
  "nextChapterDate",
  "releaseDate",
  "teaser",
  "synopsis",
] as const;
const REQUIRED_NUMBER_FIELDS = ["views", "likes", "comments"] as const;
const OPTIONAL_NUMBER_FIELDS = ["chapterCount", "order"] as const;

export type StoryMigrationReport = {
  sourceCount: number;
  copied: number;
  skipped: number;
  conflicting: number;
  invalid: number;
  missing: number;
  failed: number;
  readyToMigrate: boolean;
  verified: boolean;
  sourceDigest: string;
  sourceUnchanged?: boolean;
  issues: string[];
};

type StoryEntry = { key: string; story: Story };
type PreparedMigration = {
  report: StoryMigrationReport;
  stories: StoryEntry[];
  existing: Map<string, Story | null>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStory(value: unknown): value is Story {
  if (!isRecord(value) || Object.keys(value).some(key => !STORY_FIELD_SET.has(key))) return false;

  if (REQUIRED_STRING_FIELDS.some(field => typeof value[field] !== "string" || !value[field])) return false;
  if (
    OPTIONAL_STRING_FIELDS.some(
      field => value[field] !== undefined && typeof value[field] !== "string",
    )
  ) {
    return false;
  }
  if (REQUIRED_NUMBER_FIELDS.some(field => typeof value[field] !== "number" || !Number.isFinite(value[field]))) {
    return false;
  }
  if (OPTIONAL_NUMBER_FIELDS.some(field => value[field] !== undefined && !isFiniteNumber(value[field]))) {
    return false;
  }
  if (value.featured !== undefined && typeof value.featured !== "boolean") return false;
  if (value.status !== undefined && !["draft", "published", "soon"].includes(String(value.status))) return false;
  return true;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function canonicalize(value: unknown): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map(key => `${JSON.stringify(key)}:${canonicalize(record[key])}`)
    .join(",")}}`;
}

function digestEntries(entries: Array<[string, unknown]>) {
  return createHash("sha256").update(canonicalize(entries)).digest("hex");
}

function projectStory(value: Record<string, unknown>): Record<string, unknown> {
  const story: Record<string, unknown> = {};
  for (const field of STORY_FIELDS) {
    if (value[field] !== undefined) story[field] = value[field];
  }
  return story;
}

function sameStory(left: Story, right: Story) {
  return canonicalize(projectStory(left)) === canonicalize(projectStory(right));
}

function duplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function prepareMigration(): Promise<PreparedMigration> {
  const snapshot = await readRedisStorySnapshot();
  const entries = Object.entries(snapshot).sort(([a], [b]) => a.localeCompare(b));
  const sourceDigest = digestEntries(entries);
  const stories: StoryEntry[] = [];
  const issues: string[] = [];
  const seenIds = new Set<string>();
  let invalid = 0;

  for (const [key, value] of entries) {
    if (!isStory(value)) {
      invalid += 1;
      issues.push(`${key}: story shape is invalid or contains unsupported fields.`);
      continue;
    }
    if (value.id !== key || seenIds.has(value.id)) {
      invalid += 1;
      issues.push(`${key}: Redis hash key and story ID do not match or the ID is duplicated.`);
      continue;
    }
    seenIds.add(value.id);
    stories.push({ key, story: value });
  }

  const report: StoryMigrationReport = {
    sourceCount: entries.length,
    copied: 0,
    skipped: 0,
    conflicting: 0,
    invalid,
    missing: 0,
    failed: 0,
    readyToMigrate: false,
    verified: false,
    sourceDigest,
    issues,
  };

  if (invalid > 0) return { report, stories, existing: new Map() };

  await connectToDatabase();
  const documents = await StoryModel.find({ id: { $in: stories.map(entry => entry.story.id) } }).lean();
  const existing = new Map<string, Story | null>();

  for (const document of documents) {
    const id = document.id;
    const projected = projectStory(document);
    if (existing.has(id)) {
      report.conflicting += 1;
      issues.push(`${id}: MongoDB contains duplicate story IDs.`);
      existing.set(id, null);
    } else if (isStory(projected)) {
      existing.set(id, projected);
    } else {
      report.conflicting += 1;
      issues.push(`${id}: existing MongoDB story has an invalid shape.`);
      existing.set(id, null);
    }
  }

  for (const entry of stories) {
    const stored = existing.get(entry.story.id);
    if (stored === undefined) continue;
    if (stored === null || !sameStory(stored, entry.story)) {
      if (stored !== null) report.conflicting += 1;
      issues.push(`${entry.story.id}: MongoDB record conflicts with the Redis story.`);
    } else {
      report.skipped += 1;
    }
  }

  report.readyToMigrate = report.invalid === 0 && report.conflicting === 0;
  return { report, stories, existing };
}

export async function previewStoryMigration(): Promise<StoryMigrationReport> {
  return (await prepareMigration()).report;
}

export async function migrateStoriesToMongo(expectedSourceDigest: string): Promise<StoryMigrationReport> {
  const prepared = await prepareMigration();
  const { report, stories, existing } = prepared;
  const conflictingIds = new Set<string>();

  if (report.sourceDigest !== expectedSourceDigest) {
    report.readyToMigrate = false;
    report.issues.push("Redis story data changed after the dry-run; run a new dry-run before migrating.");
    return report;
  }
  if (!report.readyToMigrate) return report;

  for (const { story } of stories) {
    if (existing.has(story.id)) continue;
    try {
      await StoryModel.create(story);
      report.copied += 1;
    } catch (error) {
      if (duplicateKey(error)) {
        try {
          const document = await StoryModel.findOne({ id: story.id }).lean();
          const stored = document ? projectStory(document) : null;
          if (stored && isStory(stored) && sameStory(stored, story)) {
            report.skipped += 1;
          } else {
            conflictingIds.add(story.id);
            report.issues.push(`${story.id}: a concurrent MongoDB record conflicts with the Redis story.`);
          }
        } catch {
          report.failed += 1;
          report.issues.push(`${story.id}: could not resolve a concurrent MongoDB insert; rerun the dry-run.`);
          break;
        }
        continue;
      }
      report.failed += 1;
      report.issues.push(`${story.id}: MongoDB insert failed; rerun the dry-run before retrying.`);
      console.error("Story migration insert failed.");
      break;
    }
  }

  try {
    const currentSnapshot = await readRedisStorySnapshot();
    const currentEntries = Object.entries(currentSnapshot).sort(([a], [b]) => a.localeCompare(b));
    report.sourceUnchanged = digestEntries(currentEntries) === expectedSourceDigest;
    if (!report.sourceUnchanged) report.issues.push("Redis story data changed during migration.");
  } catch {
    report.failed += 1;
    report.issues.push("Could not verify the Redis snapshot after copying.");
    report.conflicting += conflictingIds.size;
    return report;
  }

  let verifiedDocuments;
  try {
    verifiedDocuments = await StoryModel.find({ id: { $in: stories.map(entry => entry.story.id) } }).lean();
  } catch {
    report.failed += 1;
    report.issues.push("Could not verify copied MongoDB stories.");
    report.conflicting += conflictingIds.size;
    return report;
  }
  const verifiedById = new Map<string, Story | null>();
  for (const document of verifiedDocuments) {
    const id = document.id;
    if (verifiedById.has(id)) {
      verifiedById.set(id, null);
    } else {
      const projected = projectStory(document);
      verifiedById.set(id, isStory(projected) ? projected : null);
    }
  }

  for (const { story } of stories) {
    const stored = verifiedById.get(story.id);
    if (stored === undefined) {
      report.missing += 1;
      report.issues.push(`${story.id}: story is missing from MongoDB after the copy.`);
    } else if (stored === null || !sameStory(stored, story)) {
      conflictingIds.add(story.id);
      report.issues.push(`${story.id}: MongoDB verification did not match the Redis story.`);
    }
  }

  report.conflicting += conflictingIds.size;
  report.verified =
    report.sourceUnchanged === true &&
    report.invalid === 0 &&
    report.conflicting === 0 &&
    report.missing === 0 &&
    report.failed === 0 &&
    verifiedById.size === stories.length;
  report.readyToMigrate = report.verified;
  return report;
}
