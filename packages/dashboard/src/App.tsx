import { useState } from "react";
import QueueTab from "./tabs/QueueTab";
import TrackerTab from "./tabs/TrackerTab";
import ProfileTab from "./tabs/ProfileTab";
import SourcesTab from "./tabs/SourcesTab";

const tabs = ["Queue", "Tracker", "Profile", "Sources"] as const;
type Tab = (typeof tabs)[number];

export default function App() {
  const [tab, setTab] = useState<Tab>("Queue");

  return (
    <div className="app">
      <header>
        <h1>
          <img className="logo" src="/logo.svg" alt="" /> Lightwork
        </h1>
        <nav>
          {tabs.map((t) => (
            <button
              key={t}
              className={t === tab ? "tab active" : "tab"}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === "Queue" && <QueueTab />}
        {tab === "Tracker" && <TrackerTab />}
        {tab === "Profile" && <ProfileTab />}
        {tab === "Sources" && <SourcesTab />}
      </main>
    </div>
  );
}
