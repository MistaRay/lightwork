import { useEffect, useState } from "react";
import type { Ats, Source } from "@lightwork/shared";
import { api } from "../api";

const atsOptions: { value: Ats; label: string; hint: string }[] = [
  { value: "greenhouse", label: "Greenhouse", hint: "boards.greenhouse.io/<slug>" },
  { value: "lever", label: "Lever", hint: "jobs.lever.co/<slug>" },
  { value: "ashby", label: "Ashby", hint: "jobs.ashbyhq.com/<slug>" },
];

export default function SourcesTab() {
  const [sources, setSources] = useState<Source[]>([]);
  const [ats, setAts] = useState<Ats>("greenhouse");
  const [org, setOrg] = useState("");
  const [label, setLabel] = useState("");

  const load = () => api.getSources().then(setSources).catch(console.error);

  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!org.trim()) return;
    await api.addSource({ ats, org: org.trim(), label: label.trim() });
    setOrg("");
    setLabel("");
    await load();
  }

  async function remove(id: string) {
    await api.deleteSource(id);
    await load();
  }

  const hint = atsOptions.find((o) => o.value === ats)?.hint;

  return (
    <section>
      <p className="muted">
        Add companies whose job boards you want to watch. The slug is the last
        part of their public board URL — e.g. for{" "}
        <code>boards.greenhouse.io/stripe</code> the slug is{" "}
        <code>stripe</code>. Discovery only reads public endpoints; it never
        touches your accounts.
      </p>
      <div className="toolbar">
        <select value={ats} onChange={(e) => setAts(e.target.value as Ats)}>
          {atsOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          placeholder={`Board slug (${hint})`}
          value={org}
          onChange={(e) => setOrg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <input
          placeholder="Display name (optional)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="primary" onClick={add}>
          Add source
        </button>
      </div>
      {sources.length === 0 ? (
        <p className="empty">No sources yet.</p>
      ) : (
        <ul className="cards">
          {sources.map((s) => (
            <li key={s.id} className="card">
              <div className="card-body">
                <strong>{s.label || s.org}</strong>
                <span className="muted">
                  {s.ats} · {s.org}
                </span>
              </div>
              <div className="card-actions">
                <button className="ghost danger" onClick={() => remove(s.id)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
