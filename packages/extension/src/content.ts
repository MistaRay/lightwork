import type { Profile } from "@lightwork/shared";

type Fillable = HTMLInputElement | HTMLTextAreaElement;

/** Normalize text for matching: lowercase, collapse non-alphanumerics to single spaces. */
function norm(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Best-effort human-readable description of what a field is asking for. */
function describe(el: Fillable): string {
  const parts: string[] = [];

  if (el.id) {
    const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (label) parts.push(label.textContent ?? "");
  }
  const wrappingLabel = el.closest("label");
  if (wrappingLabel) parts.push(wrappingLabel.textContent ?? "");

  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    for (const id of labelledBy.split(/\s+/)) {
      parts.push(document.getElementById(id)?.textContent ?? "");
    }
  }

  parts.push(
    el.getAttribute("aria-label") ?? "",
    el.placeholder ?? "",
    el.name ?? "",
    el.id ?? ""
  );

  // Greenhouse-style: question text lives in a sibling above the input.
  if (parts.join("").trim() === "") {
    const container = el.closest("div, fieldset, li");
    if (container) parts.push(container.textContent?.slice(0, 200) ?? "");
  }

  return norm(parts.join(" "));
}

interface Rule {
  /** Matches if any keyword appears in the field description. */
  keywords: string[];
  value: string;
}

function buildRules(profile: Profile): Rule[] {
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const rules: Rule[] = [
    { keywords: ["first name", "given name", "firstname", "first_name"], value: profile.firstName },
    { keywords: ["last name", "family name", "surname", "lastname", "last_name"], value: profile.lastName },
    { keywords: ["full name", "your name", "legal name"], value: fullName },
    { keywords: ["email", "e mail"], value: profile.email },
    { keywords: ["phone", "mobile", "telephone"], value: profile.phone },
    { keywords: ["linkedin"], value: profile.linkedin },
    { keywords: ["github"], value: profile.github },
    { keywords: ["portfolio", "website", "personal site", "url"], value: profile.website },
    { keywords: ["location", "city", "where are you based", "where do you live", "current address"], value: profile.location },
    { keywords: ["salary", "compensation", "pay expectation"], value: profile.desiredSalary },
    { keywords: ["notice period", "start date", "when can you start", "availability"], value: profile.noticePeriod },
    { keywords: ["work authorization", "authorized to work", "right to work", "legally authorized"], value: profile.workAuthorization },
    { keywords: ["cover letter", "why do you want", "motivation"], value: profile.coverLetterTemplate },
    { keywords: ["current company", "current employer", "organization", "employer"], value: "" },
  ];
  return rules.filter((r) => r.value !== "");
}

/**
 * React and other frameworks track input state internally, so plain
 * `el.value = x` gets overwritten on the next render. Setting via the native
 * prototype setter and dispatching an input event makes the framework accept
 * the value as if the user typed it.
 */
function setNativeValue(el: Fillable, value: string): void {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function isVisible(el: HTMLElement): boolean {
  return el.offsetParent !== null && !el.hidden;
}

function matchCustomAnswer(
  description: string,
  profile: Profile
): string | null {
  for (const { question, answer } of profile.customAnswers) {
    if (!question.trim() || !answer.trim()) continue;
    const words = norm(question)
      .split(" ")
      .filter((w) => w.length > 3);
    if (words.length === 0) continue;
    const hits = words.filter((w) => description.includes(w)).length;
    if (hits / words.length >= 0.6) return answer;
  }
  return null;
}

function fillForm(profile: Profile): number {
  const rules = buildRules(profile);
  const fields = Array.from(
    document.querySelectorAll<Fillable>(
      'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="number"], input:not([type]), textarea'
    )
  ).filter((el) => isVisible(el) && !el.readOnly && !el.disabled);

  let filled = 0;
  for (const el of fields) {
    if (el.value.trim() !== "") continue; // never overwrite what's already there
    const description = describe(el);
    if (!description) continue;

    const rule = rules.find((r) =>
      r.keywords.some((k) => description.includes(k))
    );
    const value = rule?.value ?? matchCustomAnswer(description, profile);
    if (value) {
      setNativeValue(el, value);
      el.style.outline = "2px solid #f5b83d";
      filled++;
    }
  }
  return filled;
}

function getPageInfo(): { title: string; company: string; url: string } {
  const og = (prop: string) =>
    document
      .querySelector(`meta[property="${prop}"]`)
      ?.getAttribute("content") ?? "";

  let title = og("og:title") || document.title;
  let company = og("og:site_name");

  // Common "Job Title - Company" / "Job Title | Company" title formats.
  if (!company) {
    const parts = title.split(/\s[|\-–]\s/);
    if (parts.length >= 2) {
      title = parts[0].trim();
      company = parts[parts.length - 1].trim();
    }
  }
  // Lever/Greenhouse/Ashby put the org slug in the URL's first path segment.
  if (!company) {
    company = location.pathname.split("/").filter(Boolean)[0] ?? "";
  }

  return { title: title.trim(), company, url: location.href };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "FILL") {
    chrome.runtime.sendMessage({ type: "GET_PROFILE" }, (res) => {
      if (!res?.ok) {
        sendResponse({ ok: false, error: res?.error ?? "Unknown error" });
        return;
      }
      const filled = fillForm(res.profile as Profile);
      sendResponse({ ok: true, filled });
    });
    return true; // async response
  }

  if (message?.type === "GET_PAGE_INFO") {
    sendResponse({ ok: true, info: getPageInfo() });
    return false;
  }

  return false;
});
