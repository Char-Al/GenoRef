import { useEffect, useState } from "react";
import PathologyList from "./components/PathologyList.jsx";
import PathologyDetail from "./components/PathologyDetail.jsx";
import { byId } from "./data/pathologies.js";
import GraphView from "./components/GraphView.jsx";
import Glossary from "./components/Glossary.jsx";
import FicheBuilder from "./components/FicheBuilder.jsx";
import Revision from "./components/Revision.jsx";
import Compare from "./components/Compare.jsx";
import FiliereList from "./components/FiliereList.jsx";
import FiliereDetail from "./components/FiliereDetail.jsx";
import { filiereById } from "./data/filieres.js";

function Header({ view, setView, onNewFiche }) {
  const items = [
    {
      id: "list",
      icon: "🗂️",
      label: "Fiches",
      description: "Fiches de pathologies, recherche et filtres",
    },
    {
      id: "graph",
      icon: "🕸️",
      label: "Graphe des liens",
      description: "Visualiser les liens entre pathologies",
    },
    {
      id: "filieres",
      icon: "🏥",
      label: "Fili\u00e8res",
      description: "FSMR et r\u00e9seau onco reli\u00e9s aux pathologies",
    },
    {
      id: "revision",
      icon: "🃏",
      label: "Révision",
      description: "Flashcards et QCM",
    },
    {
      id: "compare",
      icon: "⚖️",
      label: "Comparer",
      description: "Deux fiches côte à côte",
    },
    {
      id: "glossary",
      icon: "📖",
      label: "Glossaire",
      description: "Définitions des termes génétiques",
    },
  ];
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const select = (id) => {
    setView({ name: id });
    setMenuOpen(false);
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir la navigation"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            ☰
          </button>
          <button
            type="button"
            onClick={() => select("list")}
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
        </div>
        <button
          type="button"
          onClick={onNewFiche}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          title="Créer une nouvelle fiche"
        >
          <span className="sm:hidden">＋</span>
          <span className="hidden sm:inline">＋ Fiche</span>
        </button>
      </div>
      </header>

      {menuOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <div className="flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                <span className="text-xl">🧬</span> GenoRef
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Fermer la navigation"
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => select(item.id)}
                  className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                    view.name === item.id
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="text-lg leading-none">{item.icon}</span>
                  <span>
                    <span className="block text-sm font-semibold">{item.label}</span>
                    <span className="block text-xs text-slate-400">
                      {item.description}
                    </span>
                  </span>
                </button>
              ))}
            </nav>
            <p className="border-t border-slate-100 p-4 text-center text-[11px] text-slate-400">
              Outil d'étude — ne remplace pas les sources officielles (OMIM,
              Orphanet, GeneReviews)
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function App({ view, setView }) {
  const [openStack, setOpenStack] = useState([]);
  const [builderOpen, setBuilderOpen] = useState(false);
  const openId = openStack[openStack.length - 1] ?? null;
  const previousId = openStack.length > 1 ? openStack[openStack.length - 2] : null;

  const openPathology = (id) => setOpenStack((stack) => [...stack, id]);
  const backPathology = () => setOpenStack((stack) => stack.slice(0, -1));
  const closePathologies = () => setOpenStack([]);

  return (
    <div className="app-shell min-h-screen">
      <Header
        view={view}
        setView={setView}
        onNewFiche={() => setBuilderOpen(true)}
      />

      <main>
        {view.name === "graph" ? (
          <GraphView onOpen={openPathology} />
        ) : view.name === "filieres" ? (
          <FiliereList onOpen={(id) => setView({ name: "filiere", id })} />
        ) : view.name === "filiere" && filiereById[view.id] ? (
          <FiliereDetail
            filiereId={view.id}
            onOpen={openPathology}
            onClose={() => setView({ name: "filieres" })}
            suspended={openStack.length > 0}
          />
        ) : view.name === "revision" ? (
          <Revision />
        ) : view.name === "compare" ? (
          <Compare initialA={view.a} initialB={view.b} />
        ) : view.name === "glossary" ? (
          <Glossary />
        ) : (
          <PathologyList onOpen={openPathology} />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        GenoRef — outil d'étude, ne remplace pas une source clinique officielle
        (OMIM, Orphanet, GeneReviews).
      </footer>

      {openId && (
        <PathologyDetail
          pathologyId={openId}
          previous={previousId ? byId[previousId] : null}
          onClose={closePathologies}
          onOpen={openPathology}
          onBack={openStack.length > 1 ? backPathology : null}
          onCompare={(id) => {
            closePathologies();
            setView({ name: "compare", a: id });
          }}
          onFiliere={(id) => {
            closePathologies();
            setView({ name: "filiere", id });
          }}
        />
      )}

      {builderOpen && <FicheBuilder onClose={() => setBuilderOpen(false)} />}
    </div>
  );
}
