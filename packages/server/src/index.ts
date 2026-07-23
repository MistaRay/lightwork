import express from "express";
import cors from "cors";
import {
  Application,
  ApplicationStatus,
  Source,
  applicationStatuses,
} from "@lightwork/shared";
import { db, newId, save } from "./db.js";
import { discoverAll } from "./discovery.js";

const PORT = 4477;
const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// --- Profile ---

app.get("/api/profile", (_req, res) => {
  res.json(db.profile);
});

app.put("/api/profile", (req, res) => {
  db.profile = { ...db.profile, ...req.body };
  save();
  res.json(db.profile);
});

// --- Sources (companies to watch) ---

app.get("/api/sources", (_req, res) => {
  res.json(db.sources);
});

app.post("/api/sources", (req, res) => {
  const { ats, org, label } = req.body as Partial<Source>;
  if (!ats || !org) {
    res.status(400).json({ error: "ats and org are required" });
    return;
  }
  const source: Source = {
    id: newId(),
    ats,
    org: org.trim(),
    label: (label ?? "").trim(),
  };
  db.sources.push(source);
  save();
  res.status(201).json(source);
});

app.delete("/api/sources/:id", (req, res) => {
  db.sources = db.sources.filter((s) => s.id !== req.params.id);
  db.jobs = db.jobs.filter((j) => j.sourceId !== req.params.id);
  save();
  res.status(204).end();
});

// --- Discovery + job queue ---

app.post("/api/discover", async (_req, res) => {
  const results = await discoverAll();
  res.json(results);
});

app.get("/api/jobs", (req, res) => {
  const includeDismissed = req.query.includeDismissed === "true";
  const jobs = db.jobs
    .filter((j) => includeDismissed || !j.dismissed)
    .sort((a, b) => b.discoveredAt.localeCompare(a.discoveredAt));
  res.json(jobs);
});

app.post("/api/jobs/:id/dismiss", (req, res) => {
  const job = db.jobs.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: "job not found" });
    return;
  }
  job.dismissed = true;
  save();
  res.json(job);
});

app.post("/api/jobs/:id/track", (req, res) => {
  const job = db.jobs.find((j) => j.id === req.params.id);
  if (!job) {
    res.status(404).json({ error: "job not found" });
    return;
  }
  const now = new Date().toISOString();
  const application: Application = {
    id: newId(),
    title: job.title,
    company: job.company,
    url: job.url,
    status: "saved",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
  db.applications.push(application);
  job.dismissed = true;
  save();
  res.status(201).json(application);
});

// --- Applications tracker ---

app.get("/api/applications", (_req, res) => {
  const apps = [...db.applications].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
  res.json(apps);
});

app.post("/api/applications", (req, res) => {
  const { title, company, url, status, notes } = req.body as Partial<Application>;
  if (!title) {
    res.status(400).json({ error: "title is required" });
    return;
  }
  const now = new Date().toISOString();
  const application: Application = {
    id: newId(),
    title,
    company: company ?? "",
    url: url ?? "",
    status: isStatus(status) ? status : "applied",
    notes: notes ?? "",
    createdAt: now,
    updatedAt: now,
  };
  db.applications.push(application);
  save();
  res.status(201).json(application);
});

app.patch("/api/applications/:id", (req, res) => {
  const application = db.applications.find((a) => a.id === req.params.id);
  if (!application) {
    res.status(404).json({ error: "application not found" });
    return;
  }
  const { title, company, url, status, notes } = req.body as Partial<Application>;
  if (title !== undefined) application.title = title;
  if (company !== undefined) application.company = company;
  if (url !== undefined) application.url = url;
  if (isStatus(status)) application.status = status;
  if (notes !== undefined) application.notes = notes;
  application.updatedAt = new Date().toISOString();
  save();
  res.json(application);
});

app.delete("/api/applications/:id", (req, res) => {
  db.applications = db.applications.filter((a) => a.id !== req.params.id);
  save();
  res.status(204).end();
});

function isStatus(value: unknown): value is ApplicationStatus {
  return applicationStatuses.includes(value as ApplicationStatus);
}

app.listen(PORT, () => {
  console.log(`Lightwork server running at http://localhost:${PORT}`);
});
