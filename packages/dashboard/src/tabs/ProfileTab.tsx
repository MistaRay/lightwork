import { useEffect, useState } from "react";
import type { Profile } from "@lightwork/shared";
import { emptyProfile } from "@lightwork/shared";
import { api } from "../api";

export default function ProfileTab() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getProfile().then(setProfile).catch(console.error);
  }, []);

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
    setSaved(false);
  }

  async function saveProfile() {
    await api.saveProfile(profile);
    setSaved(true);
  }

  function setAnswer(i: number, field: "question" | "answer", value: string) {
    const customAnswers = profile.customAnswers.map((a, idx) =>
      idx === i ? { ...a, [field]: value } : a
    );
    set("customAnswers", customAnswers);
  }

  return (
    <section className="profile">
      <div className="grid">
        <Field label="First name" value={profile.firstName} onChange={(v) => set("firstName", v)} />
        <Field label="Last name" value={profile.lastName} onChange={(v) => set("lastName", v)} />
        <Field label="Email" value={profile.email} onChange={(v) => set("email", v)} />
        <Field label="Phone" value={profile.phone} onChange={(v) => set("phone", v)} />
        <Field label="Location (City, Country)" value={profile.location} onChange={(v) => set("location", v)} />
        <Field label="LinkedIn URL" value={profile.linkedin} onChange={(v) => set("linkedin", v)} />
        <Field label="GitHub URL" value={profile.github} onChange={(v) => set("github", v)} />
        <Field label="Portfolio / website" value={profile.website} onChange={(v) => set("website", v)} />
        <Field label="Work authorization (e.g. EU citizen)" value={profile.workAuthorization} onChange={(v) => set("workAuthorization", v)} />
        <Field label="Desired salary" value={profile.desiredSalary} onChange={(v) => set("desiredSalary", v)} />
        <Field label="Notice period" value={profile.noticePeriod} onChange={(v) => set("noticePeriod", v)} />
        <label className="field">
          <span>Requires visa sponsorship?</span>
          <select
            value={
              profile.requiresSponsorship === null
                ? ""
                : String(profile.requiresSponsorship)
            }
            onChange={(e) =>
              set(
                "requiresSponsorship",
                e.target.value === "" ? null : e.target.value === "true"
              )
            }
          >
            <option value="">Not set</option>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </label>
      </div>

      <label className="field">
        <span>Cover letter template</span>
        <textarea
          rows={6}
          value={profile.coverLetterTemplate}
          onChange={(e) => set("coverLetterTemplate", e.target.value)}
          placeholder="Used to prefill cover letter fields. Personalize per application before submitting."
        />
      </label>

      <h3>Common question answers</h3>
      <p className="muted">
        The extension matches these against form questions (e.g. "Why do you
        want to work here?"). Keywords in the question matter more than exact
        wording.
      </p>
      {profile.customAnswers.map((a, i) => (
        <div key={i} className="answer-row">
          <input
            placeholder="Question keywords…"
            value={a.question}
            onChange={(e) => setAnswer(i, "question", e.target.value)}
          />
          <textarea
            rows={2}
            placeholder="Answer…"
            value={a.answer}
            onChange={(e) => setAnswer(i, "answer", e.target.value)}
          />
          <button
            className="ghost danger"
            onClick={() =>
              set(
                "customAnswers",
                profile.customAnswers.filter((_, idx) => idx !== i)
              )
            }
          >
            ✕
          </button>
        </div>
      ))}
      <button
        className="ghost"
        onClick={() =>
          set("customAnswers", [
            ...profile.customAnswers,
            { question: "", answer: "" },
          ])
        }
      >
        + Add answer
      </button>

      <div className="toolbar">
        <button className="primary" onClick={saveProfile}>
          Save profile
        </button>
        {saved && <span className="message">Saved.</span>}
      </div>
    </section>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <input
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  );
}
