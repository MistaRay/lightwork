import { useEffect, useState } from "react";
import type { Application, ApplicationStatus } from "@lightwork/shared";
import { applicationStatuses } from "@lightwork/shared";
import { api } from "../api";

export default function TrackerTab() {
  const [apps, setApps] = useState<Application[]>([]);

  const load = () => api.getApplications().then(setApps).catch(console.error);

  useEffect(() => {
    load();
  }, []);

  async function setStatus(app: Application, status: ApplicationStatus) {
    await api.updateApplication(app.id, { status });
    await load();
  }

  async function setNotes(app: Application, notes: string) {
    await api.updateApplication(app.id, { notes });
    await load();
  }

  async function remove(app: Application) {
    await api.deleteApplication(app.id);
    await load();
  }

  if (apps.length === 0) {
    return (
      <p className="empty">
        No applications tracked yet. Track jobs from the Queue tab or via the
        extension's "Track this application" button.
      </p>
    );
  }

  return (
    <section>
      <table>
        <thead>
          <tr>
            <th>Role</th>
            <th>Company</th>
            <th>Status</th>
            <th>Updated</th>
            <th>Notes</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {apps.map((app) => (
            <tr key={app.id}>
              <td>
                {app.url ? (
                  <a href={app.url} target="_blank" rel="noreferrer">
                    {app.title}
                  </a>
                ) : (
                  app.title
                )}
              </td>
              <td>{app.company}</td>
              <td>
                <select
                  className={`status status-${app.status}`}
                  value={app.status}
                  onChange={(e) =>
                    setStatus(app, e.target.value as ApplicationStatus)
                  }
                >
                  {applicationStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="muted">
                {new Date(app.updatedAt).toLocaleDateString()}
              </td>
              <td>
                <input
                  defaultValue={app.notes}
                  placeholder="Notes…"
                  onBlur={(e) => {
                    if (e.target.value !== app.notes)
                      setNotes(app, e.target.value);
                  }}
                />
              </td>
              <td>
                <button className="ghost danger" onClick={() => remove(app)}>
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
