import { useEffect, useState } from "react";
import type { Job } from "@lightwork/shared";
import { api } from "../api";

export default function QueueTab() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filter, setFilter] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState("");

  const load = () => api.getJobs().then(setJobs).catch(console.error);

  useEffect(() => {
    load();
  }, []);

  async function refresh() {
    setRefreshing(true);
    setMessage("");
    try {
      const results = await api.discover();
      const added = results.reduce((sum, r) => sum + r.added, 0);
      const errors = results.filter((r) => r.error);
      setMessage(
        results.length === 0
          ? "No sources configured yet — add companies in the Sources tab."
          : `${added} new job${added === 1 ? "" : "s"} found.` +
              (errors.length
                ? ` Errors: ${errors.map((e) => `${e.label} (${e.error})`).join(", ")}`
                : "")
      );
      await load();
    } catch (err) {
      setMessage(`Discovery failed: ${err instanceof Error ? err.message : err}`);
    } finally {
      setRefreshing(false);
    }
  }

  async function track(job: Job) {
    await api.trackJob(job.id);
    await load();
  }

  async function dismiss(job: Job) {
    await api.dismissJob(job.id);
    await load();
  }

  const visible = jobs.filter((j) =>
    `${j.title} ${j.company} ${j.location}`
      .toLowerCase()
      .includes(filter.toLowerCase())
  );

  return (
    <section>
      <div className="toolbar">
        <input
          placeholder="Filter by title, company, location…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <button className="primary" onClick={refresh} disabled={refreshing}>
          {refreshing ? "Refreshing…" : "Refresh jobs"}
        </button>
      </div>
      {message && <p className="message">{message}</p>}
      {visible.length === 0 ? (
        <p className="empty">
          Nothing in the queue. Add sources, then hit "Refresh jobs".
        </p>
      ) : (
        <ul className="cards">
          {visible.map((job) => (
            <li key={job.id} className="card">
              <div className="card-body">
                <a href={job.url} target="_blank" rel="noreferrer">
                  <strong>{job.title}</strong>
                </a>
                <span className="muted">
                  {job.company}
                  {job.location ? ` · ${job.location}` : ""}
                </span>
              </div>
              <div className="card-actions">
                <button onClick={() => track(job)}>Track</button>
                <button className="ghost" onClick={() => dismiss(job)}>
                  Dismiss
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
