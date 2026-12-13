import { useCallback, useEffect, useMemo, useState } from "react";
import { pathologies } from "../data/pathologies.js";
import {
  buildSession,
  deckStats,
  loadPrefs,
  rateCard,
  resetProgress,
  savePrefs,
} from "../data/srs.js";
import { qcmDeck } from "../data/qcm.js";
import QcmBuilder from "./QcmBuilder.jsx";

function StatCard({ label, value, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="mt-0.5 text-xs text-slate-500">{label}</p>
    </div>
  );
}

const OPTION_CLASSES = [
  "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50",
  "border-emerald-300 bg-emerald-50 text-emerald-900",
  "border-rose-300 bg-rose-50 text-rose-900",
  "border-slate-100 bg-slate-50 text-slate-400",
];

function optionClass(index, answer, picked) {
  if (picked === null) return OPTION_CLASSES[0];
  if (index === answer) return OPTION_CLASSES[1];
  if (index === picked) return OPTION_CLASSES[2];
  return OPTION_CLASSES[3];
}

export default function Qcm() {
  const deck = useMemo(() => qcmDeck(pathologies), []);
  const deckById = useMemo(
    () => Object.fromEntries(deck.map((q) => [q.id, q])),
    [deck]
  );
  const themes = useMemo(
    () =>
      [...new Set(deck.map((q) => q.theme))].sort((a, b) =>
        a.localeCompare(b, "fr")
      ),
    [deck]
  );

  const [prefs, setPrefs] = useState(() => ({
    size: 20,
    includeAll: false,
    qcmThemes: null,
    ...loadPrefs(),
  }));
  const [queue, setQueue] = useState(null);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState(null);
  const [session, setSession] = useState({ correct: 0, total: 0 });
  const [progressTick, setProgressTick] = useState(0);
  const [builderOpen, setBuilderOpen] = useState(false);

  const storedThemes =
    Array.isArray(prefs.qcmThemes) && prefs.qcmThemes.length > 0
      ? prefs.qcmThemes
      : themes;
  const activeThemes = storedThemes.filter((t) => themes.includes(t));
  const themeKey = activeThemes.join("|");
  const scoped = useMemo(
    () => deck.filter((q) => themeKey.split("|").includes(q.theme)),
    [deck, themeKey]
  );

  const stats = useMemo(() => deckStats(scoped), [scoped, progressTick]);
  const available = prefs.includeAll
    ? scoped.length
    : stats.due + Math.min(stats.fresh, 10);

  const setPref = (key, value) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    savePrefs(next);
  };

  const toggleTheme = (theme) => {
    const base = storedThemes;
    if (base.length <= 1 && base.includes(theme)) return;
    setPref(
      "qcmThemes",
      base.includes(theme) ? base.filter((t) => t !== theme) : [...base, theme]
    );
  };

  const startSession = () => {
    const ids = buildSession(scoped, prefs);
    if (ids.length === 0) return;
    setQueue(ids);
    setPos(0);
    setPicked(null);
    setSession({ correct: 0, total: 0 });
  };

  const current = queue ? deckById[queue[Math.min(pos, queue.length - 1)]] : null;
  const finished = queue && pos >= queue.length;
  const answered = picked !== null;
  const isCorrect = answered && current && picked === current.answer;

  const answer = useCallback(
    (index) => {
      if (!queue || finished || picked !== null || !current) return;
      const correct = index === current.answer;
      if (correct) rateCard(current.id, "good");
      else rateCard(current.id, "again", { dueNow: true });
      setProgressTick((t) => t + 1);
      setSession((s) => ({
        correct: s.correct + (correct ? 1 : 0),
        total: s.total + 1,
      }));
      setPicked(index);
    },
    [queue, finished, picked, current]
  );

  const next = useCallback(() => {
    if (!queue || finished || picked === null || !current) return;
    setPicked(null);
    setPos((i) => i + 1);
  }, [queue, finished, picked, current]);

  useEffect(() => {
    if (!queue || finished) return undefined;
    const handler = (e) => {
      const index = ["1", "2", "3", "4"].indexOf(e.key);
      if (index > -1 && !answered && index < (current?.options.length ?? 0)) {
        e.preventDefault();
        answer(index);
        return;
      }
      if ((e.key === " " || e.key === "Enter") && answered) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [queue, finished, answered, current, answer, next]);

  if (!queue || finished) {
    const scorePct =
      session.total > 0
        ? Math.round((session.correct / session.total) * 100)
        : null;

    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        {finished && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <h2 className="text-lg font-bold text-emerald-800">
              {scorePct !== null && scorePct >= 80
                ? "🎉 Session terminée, excellent travail !"
                : "📖 Session terminée"}
            </h2>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {session.correct}/{session.total}
              {scorePct !== null && (
                <span className="ml-2 text-base font-semibold text-emerald-600">
                  ({scorePct} %)
                </span>
              )}
            </p>
            <p className="mt-2 text-sm text-emerald-700">
              {session.total - session.correct > 0
                ? `${session.total - session.correct} question(s) ratée(s) : elle(s) reviendra(ont) dès ta prochaine session — relance-en une pour les retravailler tout de suite.`
                : "Session parfaite, rien à revoir !"}
            </p>
          </div>
        )}

        <div className="mb-6 rounded-2xl bg-indigo-50 p-5">
          <h2 className="text-lg font-bold text-indigo-900">✅ QCM</h2>
          <p className="mt-1 text-sm text-indigo-800">
            Questions à choix multiples générées automatiquement à partir des
            fiches (transmission, gènes, tableaux cliniques, groupes) + tes
            propres questions. Une mauvaise réponse nourrit la répétition
            espacée, comme les flashcards.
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
              <span className="text-sm text-slate-600">Thèmes :</span>
              {themes.map((t) => {
                const active = activeThemes.includes(t);
                const locked = active && activeThemes.length <= 1;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTheme(t)}
                    disabled={locked}
                    title={locked ? "Au moins un thème doit rester actif" : undefined}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                    } ${locked ? "cursor-not-allowed opacity-80" : ""}`}
                  >
                    {t}
                  </button>
                );
              })}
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
                  {s} questions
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
              Forcer toutes les questions (même non dues)
            </label>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-[2fr_1fr]">
            <button
              type="button"
              onClick={startSession}
              disabled={available === 0}
              className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {available > 0
                ? `Commencer la session (${Math.min(available, prefs.size)} questions)`
                : "Rien à réviser — tout est à jour ✨"}
            </button>
            <button
              type="button"
              onClick={() => setBuilderOpen(true)}
              className="rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              ＋ Créer une question
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Réinitialiser ta progression QCM ? Les flashcards ne sont pas affectées."
                )
              ) {
                resetProgress(scoped.map((q) => q.id));
                setProgressTick((t) => t + 1);
              }
            }}
            className="mt-3 w-full rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
            Réinitialiser ma progression QCM
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          {scoped.length} questions disponibles · progression enregistrée
          localement (localStorage), indépendante des flashcards.
        </p>
        {builderOpen && <QcmBuilder onClose={() => setBuilderOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
        <span>
          Question {Math.min(pos + 1, queue.length)} / {queue.length}
        </span>
        <button
          type="button"
          onClick={() => setQueue(null)}
          className="rounded-lg px-2 py-1 font-medium text-slate-500 hover:bg-slate-100"
        >
          ✕ Quitter la session
        </button>
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${(pos / queue.length) * 100}%` }}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {current.theme}
        </span>
        <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900">
          {current.question}
        </h2>

        <div className="mt-5 space-y-2">
          {current.options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => answer(i)}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium shadow-sm transition ${optionClass(
                i,
                current.answer,
                picked
              )}`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500">
                {i + 1}
              </span>
              <span className="flex-1">{opt}</span>
              {answered && i === current.answer && <span>✅</span>}
              {answered && i === picked && i !== current.answer && <span>❌</span>}
            </button>
          ))}
        </div>

        {answered && (
          <div className="mt-4 space-y-3">
            {current.explication && (
              <p className="rounded-lg border-l-4 border-indigo-400 bg-indigo-50/60 p-3 text-sm text-indigo-900">
                💡 {current.explication}
              </p>
            )}
            {!isCorrect && (
              <p className="text-xs text-rose-600">
                Cette question sera à revoir dès ta prochaine session.
              </p>
            )}
            <button
              type="button"
              onClick={next}
              className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Suivant <span className="ml-1 text-slate-400">(Espace)</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-[11px] text-slate-400">
        Raccourcis : 1 à {current.options.length} = répondre · Espace = suivant
      </p>
    </div>
  );
}
