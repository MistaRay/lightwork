export interface CustomAnswer {
  question: string;
  answer: string;
}

export interface Profile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  workAuthorization: string;
  requiresSponsorship: boolean | null;
  desiredSalary: string;
  noticePeriod: string;
  coverLetterTemplate: string;
  customAnswers: CustomAnswer[];
}

export const emptyProfile: Profile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  website: "",
  workAuthorization: "",
  requiresSponsorship: null,
  desiredSalary: "",
  noticePeriod: "",
  coverLetterTemplate: "",
  customAnswers: [],
};

export type Ats = "greenhouse" | "lever" | "ashby";

export interface Source {
  id: string;
  ats: Ats;
  /** Board slug, e.g. "stripe" for boards.greenhouse.io/stripe */
  org: string;
  label: string;
}

export interface Job {
  id: string;
  sourceId: string;
  externalId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  discoveredAt: string;
  dismissed: boolean;
}

export type ApplicationStatus =
  | "saved"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected";

export const applicationStatuses: ApplicationStatus[] = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "rejected",
];

export interface Application {
  id: string;
  title: string;
  company: string;
  url: string;
  status: ApplicationStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}
