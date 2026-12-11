import { useMemo, useState } from "react";
import {
  pathologies,
  TRANSMISSIONS,
  allTags,
  allGroupes,
  filterPathologies,
  searchPathologies,
} from "../data/pathologies.js";
import PathologyCard from "./PathologyCard.jsx";

function FilterSection({ title, children }) {
  return (
    <div className="border-b border-slate-100 pb-4 last:border-0">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </h3>
      {children}
    </div>
  );
}

function ToggleChip({ active, onClick, children, color }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
        active
          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
      }`}
    >
      {color && (
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      )}
      {children}
    </button>
  );
}

export default function PathologyList({ onOpen }) {
  const [query, setQuery] = useState("");
  const [transmissions, setTransmissions] = useState([]);
  const [tags, setTags] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [showFilters, setShowFilters] = useState(true);

  const tagsOptions = useMemo(() => allTags(), []);
  const groupesOptions = useMemo(() => allGroupes(), []);

  const results = useMemo(() => {
    const searched = searchPathologies(pathologies, query);
    return filterPathologies(searched, {
      transmission: transmissions.length ? transmissions : null,
      tags,
      groupes,
    });
  }, [query, transmissions, tags, groupes]);

  const toggle = (setter) => (value) =>
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );

  const activeFilters =
    transmissions.length + tags.length + groupes.length + (query ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="sticky top-16 z-30 -mx-4 mb-4 border-b border-slate-200/60 bg-slate-50/95 px-4 pb-3 pt-1 backdrop-blur">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            🔍
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher : nom, gène, symptôme, tag…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm hover:border-slate-300"
        >
          {showFilters ? "Masquer les filtres" : "Afficher les filtres"}
          {activeFilters > 0 && (
            <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
              {activeFilters}
            </span>
          )}
        </button>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {showFilters && (
          <aside className="w-full shrink-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-32 lg:max-h-[calc(100vh-8.5rem)] lg:w-64 lg:overflow-y-auto">
            <FilterSection title="Transmission">
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(TRANSMISSIONS).map(([code, meta]) => (
                  <ToggleChip
                    key={code}
                    active={transmissions.includes(code)}
                    onClick={() => toggle(setTransmissions)(code)}
                    color={meta.color}
                  >
                    {meta.short}
                  </ToggleChip>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Groupes">
              <div className="flex flex-wrap gap-1.5">
                {groupesOptions.map((g) => (
                  <ToggleChip
                    key={g}
                    active={groupes.includes(g)}
                    onClick={() => toggle(setGroupes)(g)}
                  >
                    {g}
                  </ToggleChip>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Tags">
              <div className="flex flex-wrap gap-1.5">
                {tagsOptions.map((t) => (
                  <ToggleChip
                    key={t}
                    active={tags.includes(t)}
                    onClick={() => toggle(setTags)(t)}
                  >
                    {t}
                  </ToggleChip>
                ))}
              </div>
            </FilterSection>

            {activeFilters > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setTransmissions([]);
                  setTags([]);
                  setGroupes([]);
                }}
                className="w-full rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200"
              >
                Réinitialiser les filtres
              </button>
            )}
          </aside>
        )}

        <section className="flex-1">
          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              Aucune fiche ne correspond à cette recherche.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => (
                <PathologyCard key={p.id} pathology={p} onOpen={onOpen} />
              ))}
            </div>
          )}
          <p className="mt-4 text-center text-xs text-slate-400">
            {results.length} fiche{results.length > 1 ? "s" : ""} affichée
            {results.length > 1 ? "s" : ""}
          </p>
        </section>
      </div>
    </div>
  );
}
