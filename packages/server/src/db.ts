import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  Application,
  Job,
  Profile,
  Source,
  emptyProfile,
} from "@lightwork/shared";

interface DbShape {
  profile: Profile;
  sources: Source[];
  jobs: Job[];
  applications: Application[];
}

const dataDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../data"
);
const dbFile = path.join(dataDir, "db.json");

function load(): DbShape {
  if (fs.existsSync(dbFile)) {
    const raw = JSON.parse(fs.readFileSync(dbFile, "utf8")) as Partial<DbShape>;
    return {
      profile: { ...emptyProfile, ...raw.profile },
      sources: raw.sources ?? [],
      jobs: raw.jobs ?? [],
      applications: raw.applications ?? [],
    };
  }
  return { profile: emptyProfile, sources: [], jobs: [], applications: [] };
}

export const db: DbShape = load();

export function save(): void {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

export function newId(): string {
  return crypto.randomUUID();
}
