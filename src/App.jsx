import { useState } from "react";
import PathologyList from "./components/PathologyList.jsx";
import PathologyDetail from "./components/PathologyDetail.jsx";
import GraphView from "./components/GraphView.jsx";

function Header({ view, setView }) {
  const tabs = [
    { id: "list", label: "Fiches", icon: "🗂️" },
    { id: "graph", label: "Graphe des liens", icon: "🕸️" },
  ];
  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <button
          type="button"
          onClick={() => setView({ name: "list" })}
          className="flex items-center gap-2"
        >
          <span className="text-2xl">🧬</span>
          <div className="text-left">
            <h1 className="text-lg font-bold leading-tight text-slate-900">
              GenoRef
            </h1>
            <p className="hidden text-xs text-slate-500 sm:block">
              Fiches de pathologies génétiques
            </p>
          </div>
        </button>
        <nav className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView({ name: tab.id })}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                view.name === tab.id
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <span className="mr-1">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default function App({ view, setView }) {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="min-h-screen">
      <Header view={view} setView={setView} />

      <main>
        {view.name === "graph" ? (
          <GraphView onOpen={setOpenId} />
        ) : (
          <PathologyList onOpen={setOpenId} />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        GenoRef — outil d'étude, ne remplace pas une source clinique officielle
        (OMIM, Orphanet, GeneReviews).
      </footer>

      {openId && (
        <PathologyDetail
          pathologyId={openId}
          onClose={() => setOpenId(null)}
          onOpen={setOpenId}
        />
      )}
    </div>
  );
}
