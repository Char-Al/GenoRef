import { useMemo, useState } from "react";
import { slugify } from "../data/pathologies.js";
import { qcmDeck } from "../data/qcm.js";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";
const labelClass = "mb-1 block text-xs font-semibold text-slate-600";
const hintClass = "mt-0.5 text-[11px] text-slate-400";

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function QcmBuilder({ onClose }) {
  const themes = useMemo(
    () => [...new Set(qcmDeck().map((q) => q.theme))].sort((a, b) => a.localeCompare(b, "fr")),
    []
  );
  const [form, setForm] = useState({
    question: "",
    options: ["", "", "", ""],
    answer: 0,
    explication: "",
    theme: "Clinique",
    tags: "",
  });

  const setQuestion = (e) => setForm((f) => ({ ...f, question: e.target.value }));
  const setOption = (i) => (e) =>
    setForm((f) => ({
      ...f,
      options: f.options.map((o, j) => (j === i ? e.target.value : o)),
    }));

  const valid = useMemo(() => {
    const options = form.options.map((o) => o.trim()).filter(Boolean);
    return (
      form.question.trim().length > 0 &&
      options.length >= 2 &&
      form.options[form.answer]?.trim().length > 0
    );
  }, [form]);

  const question = useMemo(() => {
    if (!valid) return null;
    const options = form.options.map((o) => o.trim()).filter(Boolean);
    const answer = form.options[form.answer].trim();
    return {
      id: slugify(form.question.trim()).slice(0, 60),
      theme: form.theme.trim() || "Divers",
      question: form.question.trim(),
      options,
      answer: options.indexOf(answer),
      ...(form.explication.trim() ? { explication: form.explication.trim() } : {}),
      ...(form.tags.trim()
        ? {
            tags: form.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          }
        : {}),
    };
  }, [form, valid]);

  const json = useMemo(() => (question ? JSON.stringify(question, null, 2) : ""), [question]);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      void json;
    }
  };

  const downloadJson = () => {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${question.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              ✏️ Créer une question QCM
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Exporte le JSON et dépose-le dans le dossier{" "}
              <code className="rounded bg-slate-100 px-1">src/data/qcm/</code> du
              dépôt.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
          >
            ✕
          </button>
        </header>

        <div className="p-6">
          <details className="mb-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-900" open>
            <summary className="cursor-pointer font-semibold">
              Comment publier ma question ? (3 étapes)
            </summary>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-amber-800">
              <li>Remplis le formulaire : une question, 2 à 4 options, coche la bonne.</li>
              <li>
                Clique sur <strong>Télécharger le JSON</strong> (un fichier peut aussi contenir
                plusieurs questions sous forme de tableau).
              </li>
              <li>
                Sur GitHub : <strong>Add file → Upload files</strong> dans{" "}
                <code className="rounded bg-amber-100 px-1">src/data/qcm/</code>, committe sur{" "}
                <code className="rounded bg-amber-100 px-1">main</code> — la question apparaît
                automatiquement dans l'onglet QCM.
              </li>
            </ol>
          </details>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Question *</label>
              <textarea
                className={`${inputClass} h-24`}
                value={form.question}
                onChange={setQuestion}
                placeholder="Un enfant de 5 ans présente une hypotonie, un retard de langage et un visage allongé avec de grandes oreilles. Quelle pathologie évoquez-vous ?"
              />
            </div>

            <div>
              <label className={labelClass}>Options * — coche la bonne réponse</label>
              <div className="space-y-2">
                {form.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="qcm-answer"
                      checked={form.answer === i}
                      onChange={() => setForm((f) => ({ ...f, answer: i }))}
                      className="h-4 w-4 shrink-0 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      title="Bonne réponse"
                    />
                    <input
                      className={inputClass}
                      value={opt}
                      onChange={setOption(i)}
                      placeholder={`Option ${OPTION_LETTERS[i]}${i === 0 ? " (bonne réponse)" : ""}`}
                    />
                  </div>
                ))}
              </div>
              <p className={hintClass}>
                💡 Les mauvaises réponses doivent être plausibles : c'est ce qui fait l'intérêt pédagogique.
              </p>
            </div>

            <div>
              <label className={labelClass}>Explication (affichée après la réponse)</label>
              <textarea
                className={`${inputClass} h-16`}
                value={form.explication}
                onChange={(e) => setForm((f) => ({ ...f, explication: e.target.value }))}
                placeholder="Pourquoi cette réponse est la bonne, référence utile…"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Thème</label>
                <input
                  className={inputClass}
                  value={form.theme}
                  onChange={(e) => setForm((f) => ({ ...f, theme: e.target.value }))}
                  list="qcm-themes"
                />
                <datalist id="qcm-themes">
                  {themes.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                <p className={hintClass}>Permet de filtrer les sessions par thème.</p>
              </div>
              <div>
                <label className={labelClass}>Tags</label>
                <input
                  className={inputClass}
                  value={form.tags}
                  onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                  placeholder="Neurodéveloppemental, XLD"
                />
              </div>
            </div>
          </div>

          {question && (
            <section className="mt-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                Ton JSON ({question.id}.json)
              </h3>
              <pre className="max-h-64 overflow-auto rounded-xl bg-slate-900 p-4 text-[11px] leading-relaxed text-emerald-200">
                {json}
              </pre>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadJson}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  ⬇ Télécharger {question.id}.json
                </button>
                <button
                  type="button"
                  onClick={copyJson}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  📋 Copier le JSON
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
