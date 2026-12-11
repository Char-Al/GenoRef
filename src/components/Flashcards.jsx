import { useCallback, useEffect, useMemo, useState } from "react";
import { GeneChip, Tag, TransmissionBadge } from "./Badges.jsx";
import { pathologies, byId, geneSymbolsOf, transmissionOf } from "../data/pathologies.js";
import {
  buildSession,
  deckStats,
  formatInterval,
  loadPrefs,
  previewInterval,
  rateCard,
  resetProgress,
  savePrefs,
} from "../data/srs.js";

const RATINGS = [
  { id: "again", label: "À revoir", key: "1", cls: "bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-100" },
  { id: "hard", label: "Difficile", key: "2", cls: "bg-orange-50 text-orange-700 ring-orange-200 hover:bg-orange-100" },
  { id: "good", label: "Acquis", key: "3", cls: "bg-blue-50 text-blue-700 ring-blue-200 hover:bg-blue-100" },
  { id: "easy", label: "Facile", key: "4", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100" },
];

const inputCls =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

function StatCard({ label, value, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="mt-0.5 text-xs text-slate-500">{label}</p>
    </div>
  );
}

export default function Flashcards() {
  const [prefs, setPrefs] = useState(() => ({
    mode: "nom",
    size: 20,
    includeAll: false,
    ...loadPrefs(),
  }));
  const [queue, setQueue] = useState(null);
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionCounts, setSessionCounts] = useState({});
  const [progress, setProgress] = useState(() => deckStats(pathologies));

  const setPref = (key, value) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    savePrefs(next);
  };

  const startSession = () => {
    const ids = buildSession(pathologies, prefs);
    if (ids.length === 0) return;
    setQueue(ids);
    setPos(0);
    setRevealed(false);
    setSessionCounts({});
  };

  const current = queue ? byId[queue[Math.min(pos, queue.length - 1)]] : null;
  const finished = queue && pos >= queue.length;

  const rate = useCallback(
    (rating) => {
      if (!queue || finished || !current) return;
      rateCard(current.id, rating);
      setSessionCounts((c) => ({ ...c, [rating]: (c[rating] ?? 0) + 1 }));
      setProgress(deckStats(pathologies));
      const nextQueue = rating === "again" ? [...queue, current.id] : queue;
      setQueue(nextQueue);
      setPos((i) => i + 1);
      setRevealed(false);
    },
    [queue, finished, current]
  );

  useEffect(() => {
    if (!queue || finished) return undefined;
    const handler = (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setRevealed((r) => !r);
      }
      const rating = RATINGS.find((r) => r.key === e.key);
      if (rating && revealed) {
        e.preventDefault();
        rate(rating.id);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [queue, finished, revealed, rate]);

  const stats = useMemo(() => deckStats(pathologies), [progress]);

  const available = prefs.includeAll
    ? pathologies.length
    : stats.due + Math.min(stats.fresh, 10);

  if (!queue || finished) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        {finished && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <h2 className="text-lg font-bold text-emerald-800">
              🎉 Session terminée !
            </h2>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
              <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-700">
                À revoir : {sessionCounts.again ?? 0}
              </span>
              <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700">
                Difficile : {sessionCounts.hard ?? 0}
              </span>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                Acquis : {sessionCounts.good ?? 0}
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                Facile : {sessionCounts.easy ?? 0}
              </span>
            </div>
            <p className="mt-3 text-sm text-emerald-700">
              {stats.due + stats.fresh > 0
                ? `Prochaine session conseillée : ${stats.due > 0 ? `${stats.due} carte(s) à revoir` : ""}${stats.due > 0 && stats.fresh > 0 ? " + " : ""}${stats.fresh > 0 ? `${stats.fresh} nouvelle(s)` : ""}.`
                : "Tout est à jour — reviens plus tard pour entretenir ta mémoire !"}
            </p>
          </div>
        )}

        <div className="mb-6 rounded-2xl bg-indigo-50 p-5">
          <h2 className="text-lg font-bold text-indigo-900">🃏 Révision espacée</h2>
          <p className="mt-1 text-sm text-indigo-800">
            Révise activement : lis la face de la carte, rappelle-toi la
            réponse, retourne-la, puis évalue-toi honnêtement. Les cartes
            difficiles reviennent plus souvent — c'est le principe de la
            répétition espacée.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="À revoir aujourd'hui" value={stats.due} color="text-rose-600" />
          <StatCard label="Nouvelles" value={stats.fresh} color="text-indigo-600" />
          <StatCard label="En cours d'apprentissage" value={stats.learning} color="text-slate-600" />
          <StatCard label="Maîtrisées (≥ 21 j)" value={stats.mastered} color="text-emerald-600" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Réglages de la session
          </h3>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-600">Sens de révision :</span>
              {[
                { id: "nom", label: "Fiche → réflexes" },
                { id: "clinique", label: "Clinique → diagnostic" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPref("mode", m.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    prefs.mode === m.id
                      ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-600">Taille de session :</span>
              {[10, 20, 40].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPref("size", s)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    prefs.size === s
                      ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {s} cartes
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={prefs.includeAll}
                onChange={(e) => setPref("includeAll", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Forcer la révision de toutes les fiches (même non dues)
            </label>
          </div>

          <button
            type="button"
            onClick={startSession}
            disabled={available === 0}
            className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {available > 0
              ? `Commencer la session (${Math.min(available, prefs.size)} cartes)`
              : "Rien à réviser — tout est à jour ✨"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Réinitialiser toute ta progression de révision ? Cette action est irréversible."
                )
              ) {
                resetProgress(pathologies.map((p) => p.id));
                setProgress(deckStats(pathologies));
              }
            }}
            className="mt-3 w-full rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
            Réinitialiser ma progression
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          Ta progression est enregistrée localement dans ton navigateur
          (localStorage) — elle suivra ce navigateur, pas les autres.
        </p>
      </div>
    );
  }

  const transmission = transmissionOf(current);
  const clinical = (current.signesCles ?? []).slice(0, 3);
  const geneList = geneSymbolsOf(current);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="no-print mb-4 flex items-center justify-between text-xs text-slate-400">
        <span>
          Carte {Math.min(pos + 1, queue.length)} / {queue.length}
        </span>
        <button
          type="button"
          onClick={() => setQueue(null)}
          className="rounded-lg px-2 py-1 font-medium text-slate-500 hover:bg-slate-100"
        >
          ✕ Quitter la session
        </button>
      </div>
      <div className="no-print mb-6 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${(pos / queue.length) * 100}%` }}
        />
      </div>

      <div className="[perspective:1200px]">
        <div
          className={`relative min-h-[22rem] w-full transition-transform duration-500 [transform-style:preserve-3d] ${
            revealed ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          <div className="absolute inset-0 flex flex-col [backface-visibility:hidden]">
            <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              {prefs.mode === "nom" ? (
                <>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    Quels sont tes réflexes ?
                  </p>
                  <h2 className="text-3xl font-bold text-slate-900">
                    {current.nom}
                  </h2>
                  {(current.synonymes ?? []).length > 0 && (
                    <p className="text-sm italic text-slate-400">
                      {current.synonymes.join(" · ")}
                    </p>
                  )}
                  <p className="max-w-md text-sm text-slate-500">
                    Rappelez-vous : mode de transmission, gène(s), mécanisme,
                    risque de récurrence.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    Quelle pathologie évoquez-vous ?
                  </p>
                  <ul className="list-inside list-disc space-y-1 text-left text-sm text-slate-700">
                    {clinical.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {(current.tags ?? []).slice(0, 4).map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="absolute inset-0 flex flex-col [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="flex flex-1 flex-col overflow-y-auto rounded-2xl border border-indigo-200 bg-indigo-50/40 p-6 shadow-sm">
              {prefs.mode === "clinique" && (
                <h2 className="mb-2 text-2xl font-bold text-indigo-900">
                  {current.nom}
                </h2>
              )}
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <TransmissionBadge code={current.transmission} full />
                  <span className="text-xs text-slate-400">
                    ({transmission.label})
                  </span>
                </div>
                {geneList.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {current.genes.map((g) => (
                      <span key={g.symbol} className="flex items-center gap-1.5">
                        <GeneChip symbol={g.symbol} />
                        <span className="text-xs text-slate-500">{g.locus}</span>
                      </span>
                    ))}
                  </div>
                )}
                {prefs.mode === "nom" && current.resume && (
                  <p className="text-slate-700">{current.resume}</p>
                )}
                {prefs.mode === "clinique" && current.mecanisme && (
                  <p className="text-xs text-slate-600">{current.mecanisme}</p>
                )}
                {prefs.mode === "clinique" &&
                  current.conseilGenetique?.risqueRecurrence && (
                    <p className="rounded-lg bg-white p-2 text-xs text-slate-700">
                      <span className="font-semibold">Risque de récurrence :</span>{" "}
                      {current.conseilGenetique.risqueRecurrence}
                    </p>
                  )}
                {prefs.mode === "nom" && clinical.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-400">Signes clés</p>
                    <ul className="list-inside list-disc text-xs text-slate-600">
                      {clinical.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {current.aRetenir && (
                  <p className="rounded-lg border-l-4 border-indigo-400 bg-white p-2 text-xs text-indigo-900">
                    💡 {current.aRetenir}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print mt-6">
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Voir la réponse <span className="ml-1 text-slate-400">(Espace)</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RATINGS.map((r) => {
              const hint = formatInterval(previewInterval(current.id, r.id));
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => rate(r.id)}
                  className={`rounded-xl px-3 py-3 text-sm font-semibold shadow-sm ring-1 ring-inset transition ${r.cls}`}
                >
                  {r.label}
                  <span className="mt-0.5 block text-[10px] font-normal opacity-70">
                    {hint}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <p className="no-print mt-3 text-center text-[11px] text-slate-400">
          Raccourcis : Espace = retourner · 1 à 4 = évaluer
        </p>
      </div>
    </div>
  );
}
