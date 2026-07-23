import type {
  Application,
  Job,
  Profile,
  Source,
} from "@lightwork/shared";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status}: ${body}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getProfile: () => request<Profile>("/api/profile"),
  saveProfile: (profile: Profile) =>
    request<Profile>("/api/profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    }),

  getSources: () => request<Source[]>("/api/sources"),
  addSource: (source: Omit<Source, "id">) =>
    request<Source>("/api/sources", {
      method: "POST",
      body: JSON.stringify(source),
    }),
  deleteSource: (id: string) =>
    request<void>(`/api/sources/${id}`, { method: "DELETE" }),

  discover: () =>
    request<{ label: string; added: number; total: number; error?: string }[]>(
      "/api/discover",
      { method: "POST" }
    ),
  getJobs: () => request<Job[]>("/api/jobs"),
  dismissJob: (id: string) =>
    request<Job>(`/api/jobs/${id}/dismiss`, { method: "POST" }),
  trackJob: (id: string) =>
    request<Application>(`/api/jobs/${id}/track`, { method: "POST" }),

  getApplications: () => request<Application[]>("/api/applications"),
  updateApplication: (id: string, patch: Partial<Application>) =>
    request<Application>(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteApplication: (id: string) =>
    request<void>(`/api/applications/${id}`, { method: "DELETE" }),
};
