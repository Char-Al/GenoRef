import { useEffect, useRef } from "react";
import {
  filiereById,
  pathologiesOfFiliere,
  typeOf,
} from "../data/filieres.js";

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR");
}

function ValidationLine({ validation }) {
  if (!validation?.validePar) return null;
  return (
    <p className="mt-4 text-xs font-medium text-emerald-700">
      ✅ Fiche validée par {validation.validePar}
      {validation.date ? ` le ${formatDate(validation.date)}` : ""}
    </p>
  );
}

export default function FiliereDetail({ filiereId, onOpen, onClose, suspended }) {
  const f = filiereById[filiereId];
  const scrollRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && !suspended) onClose();
    };
    window.addEventListener("keydown", handler);
    if (!suspended) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      if (!suspended) document.body.style.overflow = "";
    };
  }, [onClose, suspended]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [filiereId]);

  if (!f) return null;

  const meta = typeOf(f);
  const pathos = pathologiesOfFiliere(f);

  return (
    <div
      ref={scrollRef}
      className="print-area fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !suspended) onClose();
      }}
    >
      <div className="print-full my-8 w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <header className="flex flex-col-reverse gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-6">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ${meta.badge}`}>
                {meta.short}
              </span>
              <span className="text-xs text-slate-400">{meta.label}</span>
            </div>
            <h2 className="text-2xl font-bold break-words text-slate-900">
              {f.acronyme} — {f.nom}
            </h2>
          </div>
          <div className="no-print flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
            {f.site && (
              <a
                href={f.site}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                ↗ Site officiel
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="p-6">
          <p className="mb-4 rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900">
            {f.description}
          </p>

          <section className="border-t border-slate-100 py-4 first:border-t-0 first:pt-0">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Missions
            </h3>
            <ul className="list-inside list-disc space-y-1 text-sm text-slate-700">
              {f.missions.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>

          <section className="border-t border-slate-100 py-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Organisation
            </h3>
            <p className="text-sm text-slate-700">{f.organisation}</p>
          </section>

          <section className="border-t border-slate-100 py-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Pathologies rattachées ({pathos.length})
            </h3>
            {pathos.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {pathos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onOpen(p.id)}
                    className="no-print flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <span className="font-medium text-slate-800">{p.nom}</span>
                    <span className="shrink-0 font-semibold text-indigo-500">→</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Aucune fiche de pathologie rattachée pour le moment.
              </p>
            )}
          </section>

          <div className="mt-4 rounded-xl border-l-4 border-indigo-500 bg-indigo-50/60 p-4">
            <p className="text-sm font-medium text-indigo-900">
              💡 À retenir — {f.aRetenir}
            </p>
          </div>

          <ValidationLine validation={f.validation} />

          <footer className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {(f.references ?? []).map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                ↗ {r.label}
              </a>
            ))}
          </footer>
        </div>
      </div>
    </div>
  );
}
