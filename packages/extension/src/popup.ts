const statusEl = document.getElementById("status")!;

function setStatus(text: string) {
  statusEl.textContent = text;
}

async function activeTab(): Promise<chrome.tabs.Tab> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error("No active tab");
  return tab;
}

/**
 * Sends a message to the content script; if it isn't loaded (site not in the
 * static match list), injects it on demand via activeTab and retries.
 */
async function messageTab<T>(tabId: number, message: unknown): Promise<T> {
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"],
    });
    return await chrome.tabs.sendMessage(tabId, message);
  }
}

document.getElementById("fill")!.addEventListener("click", async () => {
  setStatus("Filling…");
  try {
    const tab = await activeTab();
    const res = await messageTab<{ ok: boolean; filled?: number; error?: string }>(
      tab.id!,
      { type: "FILL" }
    );
    setStatus(
      res.ok
        ? `Filled ${res.filled} field${res.filled === 1 ? "" : "s"}. Review before submitting!`
        : res.error ?? "Fill failed."
    );
  } catch (err) {
    setStatus(`Cannot fill this page: ${err instanceof Error ? err.message : err}`);
  }
});

document.getElementById("track")!.addEventListener("click", async () => {
  setStatus("Tracking…");
  try {
    const tab = await activeTab();
    const res = await messageTab<{
      ok: boolean;
      info?: { title: string; company: string; url: string };
    }>(tab.id!, { type: "GET_PAGE_INFO" });
    if (!res.ok || !res.info) throw new Error("Could not read page info");

    const tracked = await chrome.runtime.sendMessage({
      type: "TRACK",
      info: res.info,
    });
    setStatus(
      tracked?.ok
        ? `Tracked "${res.info.title}" as applied.`
        : tracked?.error ?? "Tracking failed."
    );
  } catch (err) {
    setStatus(`Cannot track this page: ${err instanceof Error ? err.message : err}`);
  }
});
