import { useEffect, useRef, useState } from "react";
import PathologyList from "./components/PathologyList.jsx";
import PathologyDetail from "./components/PathologyDetail.jsx";
import { byId } from "./data/pathologies.js";
import GraphView from "./components/GraphView.jsx";
import Glossary from "./components/Glossary.jsx";
import FicheBuilder from "./components/FicheBuilder.jsx";
import Revision from "./components/Revision.jsx";
import Compare from "./components/Compare.jsx";

function Header({ view, setView, onNewFiche }) {
  const primaryTabs = [
    { id: "list", label: "Fiches", icon: "🗂️" },
    { id: "graph", label: "Graphe des liens", icon: "🕸️" },
    { id: "revision", label: "Révision", icon: "🃏" },
  ];
  const secondaryTabs = [
    { id: "compare", label: "⚖️ Comparer" },
    { id: "glossary", label: "📖 Glossaire" },
  ];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointer = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const secondaryActive = secondaryTabs.some((t) => t.id === view.name);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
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
        <div className="flex items-center gap-2">
          <nav className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {primaryTabs.map((tab) => (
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
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
              </button>
            ))}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Autres outils"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  secondaryActive || menuOpen
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                ⋯
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                  {secondaryTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setView({ name: tab.id });
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                        view.name === tab.id
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>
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
      </div>
    </header>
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
    <div className="min-h-screen">
      <Header
        view={view}
        setView={setView}
        onNewFiche={() => setBuilderOpen(true)}
      />

      <main>
        {view.name === "graph" ? (
          <GraphView onOpen={openPathology} />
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
        />
      )}

      {builderOpen && <FicheBuilder onClose={() => setBuilderOpen(false)} />}
    </div>
  );
}
