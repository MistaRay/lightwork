import { Job, Source } from "@lightwork/shared";
import { db, newId, save } from "./db.js";

interface Posting {
  externalId: string;
  title: string;
  location: string;
  url: string;
}

async function fetchGreenhouse(org: string): Promise<Posting[]> {
  const res = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(org)}/jobs`
  );
  if (!res.ok) throw new Error(`Greenhouse ${org}: HTTP ${res.status}`);
  const data = (await res.json()) as {
    jobs: { id: number; title: string; absolute_url: string; location?: { name?: string } }[];
  };
  return data.jobs.map((j) => ({
    externalId: String(j.id),
    title: j.title,
    location: j.location?.name ?? "",
    url: j.absolute_url,
  }));
}

async function fetchLever(org: string): Promise<Posting[]> {
  const res = await fetch(
    `https://api.lever.co/v0/postings/${encodeURIComponent(org)}?mode=json`
  );
  if (!res.ok) throw new Error(`Lever ${org}: HTTP ${res.status}`);
  const data = (await res.json()) as {
    id: string;
    text: string;
    hostedUrl: string;
    categories?: { location?: string };
  }[];
  return data.map((j) => ({
    externalId: j.id,
    title: j.text,
    location: j.categories?.location ?? "",
    url: j.hostedUrl,
  }));
}

async function fetchAshby(org: string): Promise<Posting[]> {
  const res = await fetch(
    `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(org)}`
  );
  if (!res.ok) throw new Error(`Ashby ${org}: HTTP ${res.status}`);
  const data = (await res.json()) as {
    jobs: { id: string; title: string; location?: string; jobUrl: string }[];
  };
  return data.jobs.map((j) => ({
    externalId: j.id,
    title: j.title,
    location: j.location ?? "",
    url: j.jobUrl,
  }));
}

const fetchers: Record<Source["ats"], (org: string) => Promise<Posting[]>> = {
  greenhouse: fetchGreenhouse,
  lever: fetchLever,
  ashby: fetchAshby,
};

export interface DiscoveryResult {
  sourceId: string;
  label: string;
  added: number;
  total: number;
  error?: string;
}

export async function discoverAll(): Promise<DiscoveryResult[]> {
  const results: DiscoveryResult[] = [];

  for (const source of db.sources) {
    try {
      const postings = await fetchers[source.ats](source.org);
      const existing = new Set(
        db.jobs
          .filter((j) => j.sourceId === source.id)
          .map((j) => j.externalId)
      );
      let added = 0;
      for (const p of postings) {
        if (existing.has(p.externalId)) continue;
        const job: Job = {
          id: newId(),
          sourceId: source.id,
          externalId: p.externalId,
          title: p.title,
          company: source.label || source.org,
          location: p.location,
          url: p.url,
          discoveredAt: new Date().toISOString(),
          dismissed: false,
        };
        db.jobs.push(job);
        added++;
      }
      results.push({
        sourceId: source.id,
        label: source.label || source.org,
        added,
        total: postings.length,
      });
    } catch (err) {
      results.push({
        sourceId: source.id,
        label: source.label || source.org,
        added: 0,
        total: 0,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  save();
  return results;
}
