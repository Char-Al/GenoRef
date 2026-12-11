import { useState } from "react";
import Flashcards from "./Flashcards.jsx";
import Qcm from "./Qcm.jsx";
import { loadPrefs, savePrefs } from "../data/srs.js";

const TABS = [
  { id: "flashcards", label: "\ud83c\udccf Flashcards" },
  { id: "qcm", label: "\u2705 QCM" },
];

export default function Revision() {
  const [tab, setTab] = useState(() => loadPrefs().tab ?? "flashcards");

  const select = (id) => {
    setTab(id);
    savePrefs({ ...loadPrefs(), tab: id });
  };

  return (
    <div>
      <div className="mx-auto flex max-w-3xl justify-center px-4 pt-6">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => select(t.id)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === "qcm" ? <Qcm /> : <Flashcards />}
    </div>
  );
}
