const SERVER = "http://localhost:4477";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_PROFILE") {
    fetch(`${SERVER}/api/profile`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((profile) => sendResponse({ ok: true, profile }))
      .catch((err) =>
        sendResponse({
          ok: false,
          error: `Could not reach Lightwork server (${err.message}). Is "npm run dev" running?`,
        })
      );
    return true; // async response
  }

  if (message?.type === "TRACK") {
    fetch(`${SERVER}/api/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...message.info, status: "applied" }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((application) => sendResponse({ ok: true, application }))
      .catch((err) =>
        sendResponse({
          ok: false,
          error: `Could not reach Lightwork server (${err.message}). Is "npm run dev" running?`,
        })
      );
    return true;
  }

  return false;
});
