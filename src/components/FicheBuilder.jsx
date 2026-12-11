import { useMemo, useState } from "react";
import { pathologies, slugify, TRANSMISSIONS } from "../data/pathologies.js";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";
const labelClass = "mb-1 block text-xs font-semibold text-slate-600";
const hintClass = "mt-0.5 text-[11px] text-slate-400";

function Field({ label, hint, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {hint && <p className={hintClass}>💡 {hint}</p>}
    </div>
  );
}

function lines(text) {
  return (text ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function split(text) {
  return (text ?? "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);
}

function parsePipe(text) {
  return lines(text).map((l) => {
    const [a, ...rest] = l.split("|");
    return { nom: a.trim(), detail: rest.join("|").trim() };
  });
}

function parseHpo(text) {
  return lines(text).map((l) => {
    const [id, ...rest] = l.split("|");
    return { id: id.trim(), label: rest.join("|").trim() };
  });
}

export default function FicheBuilder({ onClose }) {
  const [form, setForm] = useState({
    nom: "",
    synonymes: "",
    omim: "",
    orpha: "",
    resume: "",
    transmission: "AD",
    prevalence: "",
    ageApparition: "",
    genesText: "",
    mecanisme: "",
    penetrance: "",
    anticipation: "",
    signesClesText: "",
    hpoText: "",
    diagnostic: "",
    testsText: "",
    diagnosticsDifferentiels: [],
    priseEnChargeText: "",
    risqueRecurrence: "",
    diagnosticPrenatal: "",
    depistageFamilial: "",
    tags: "",
    groupes: "",
    aRetenir: "",
  });

  const set = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const toggleDifferentiel = (id) =>
    setForm((prev) => ({
      ...prev,
      diagnosticsDifferentiels: prev.diagnosticsDifferentiels.includes(id)
        ? prev.diagnosticsDifferentiels.filter((d) => d !== id)
        : [...prev.diagnosticsDifferentiels, id],
    }));

  const fiche = useMemo(() => {
    const nom = form.nom.trim();
    if (!nom) return null;

    const genes = lines(form.genesText).map((l) => {
      const [symbol, locus, mecanisme] = l.split("|").map((s) => s.trim());
      return { symbol, locus, ...(mecanisme ? { mecanisme } : {}) };
    });

    const references = [];
    if (form.omim.trim())
      references.push({
        label: `OMIM ${form.omim.trim()}`,
        url: `https://omim.org/entry/${form.omim.trim()}`,
      });
    if (form.orpha.trim()) {
      const num = form.orpha.trim().replace(/^ORPHA/i, "");
      references.push({
        label: `Orphanet ORPHA${num}`,
        url: `https://www.orpha.net/consor/cgi-bin/OC_Exp.php?Lng=FR&Expert=${num}`,
      });
    }

    return {
      id: slugify(nom),
      nom,
      ...(split(form.synonymes).length ? { synonymes: split(form.synonymes) } : {}),
      ...(form.omim.trim() ? { omim: form.omim.trim() } : {}),
      ...(form.orpha.trim() ? { orpha: `ORPHA${form.orpha.trim().replace(/^ORPHA/i, "")}` } : {}),
      resume: form.resume.trim(),
      transmission: form.transmission,
      ...(form.prevalence.trim() ? { prevalence: form.prevalence.trim() } : {}),
      ...(form.ageApparition.trim() ? { ageApparition: form.ageApparition.trim() } : {}),
      ...(genes.length ? { genes } : {}),
      ...(form.mecanisme.trim() ? { mecanisme: form.mecanisme.trim() } : {}),
      ...(form.penetrance.trim() ? { penetrance: form.penetrance.trim() } : {}),
      ...(form.anticipation.trim() ? { anticipation: form.anticipation.trim() } : {}),
      signesCles: lines(form.signesClesText),
      ...(lines(form.hpoText).length
        ? { hpo: parseHpo(form.hpoText).filter((h) => h.id && h.label) }
        : {}),
      diagnostic: form.diagnostic.trim(),
      ...(lines(form.testsText).length ? { tests: parsePipe(form.testsText) } : {}),
      ...(form.diagnosticsDifferentiels.length
        ? { diagnosticsDifferentiels: form.diagnosticsDifferentiels }
        : {}),
      priseEnCharge: lines(form.priseEnChargeText),
      conseilGenetique: {
        risqueRecurrence: form.risqueRecurrence.trim(),
        diagnosticPrenatal: form.diagnosticPrenatal.trim(),
        depistageFamilial: form.depistageFamilial.trim(),
      },
      ...(split(form.groupes).length ? { groupes: split(form.groupes) } : {}),
      tags: split(form.tags),
      ...(references.length ? { references } : {}),
      aRetenir: form.aRetenir.trim(),
    };
  }, [form]);

  const json = useMemo(
    () => (fiche ? JSON.stringify(fiche, null, 2) : ""),
    [fiche]
  );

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
    a.download = `${fiche.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="print-area fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-8 w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              ✏️ Créer une nouvelle fiche
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Remplis ce que tu sais — exporte le JSON — dépose-le dans le
              dossier <code className="rounded bg-slate-100 px-1">src/data/fiches/</code> du dépôt.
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
              Comment publier ma fiche ? (3 étapes)
            </summary>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-amber-800">
              <li>Remplis le formulaire ci-dessous (seul le nom est obligatoire pour tester).</li>
              <li>
                Clique sur <strong>Télécharger le JSON</strong> : tu obtiens un
                fichier <code className="rounded bg-amber-100 px-1">mon-pathologie.json</code>.
              </li>
              <li>
                Sur GitHub : <strong>Add file → Upload files</strong>, dépose le
                fichier dans <code className="rounded bg-amber-100 px-1">src/data/fiches/</code>,
                committe sur <code className="rounded bg-amber-100 px-1">main</code> — le site se
                met à jour tout seul. (Si tu travailles en local : place le
                fichier dans <code className="rounded bg-amber-100 px-1">src/data/fiches/</code> puis{" "}
                <code className="rounded bg-amber-100 px-1">git commit &amp; push</code>.)
              </li>
            </ol>
          </details>

          <div className="space-y-6">
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                1 · Identification
              </h3>
              <Field label="Nom de la pathologie *">
                <input
                  className={inputClass}
                  value={form.nom}
                  onChange={set("nom")}
                  placeholder="Ex. : Syndrome de Prader-Willi"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Synonymes" hint="Séparés par des virgules">
                  <input
                    className={inputClass}
                    value={form.synonymes}
                    onChange={set("synonymes")}
                    placeholder="Syndrome de Prader-Labhart-Willi, PWS"
                  />
                </Field>
                <Field label="Mode de transmission *">
                  <select
                    className={inputClass}
                    value={form.transmission}
                    onChange={set("transmission")}
                  >
                    {Object.entries(TRANSMISSIONS).map(([code, meta]) => (
                      <option key={code} value={code}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Numéro OMIM" hint="Sur omim.org, ex. : 176270">
                  <input
                    className={inputClass}
                    value={form.omim}
                    onChange={set("omim")}
                    placeholder="176270"
                  />
                </Field>
                <Field label="Code Orphanet" hint="Ex. : ORPHA738 ou juste 738">
                  <input
                    className={inputClass}
                    value={form.orpha}
                    onChange={set("orpha")}
                    placeholder="ORPHA738"
                  />
                </Field>
              </div>
              <Field
                label="Résumé en une phrase"
                hint="La définition que tu voudrais relire en 10 secondes"
              >
                <textarea
                  className={`${inputClass} h-16`}
                  value={form.resume}
                  onChange={set("resume")}
                  placeholder="Maladie génétique de l'empreinte parentale caractérisée par hypotonie, obésité…"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Prévalence">
                  <input
                    className={inputClass}
                    value={form.prevalence}
                    onChange={set("prevalence")}
                    placeholder="≈ 1 / 15 000 naissances"
                  />
                </Field>
                <Field label="Âge d'apparition">
                  <input
                    className={inputClass}
                    value={form.ageApparition}
                    onChange={set("ageApparition")}
                    placeholder="Néonatal"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                2 · Génétique
              </h3>
              <Field
                label="Gène(s)"
                hint="Une ligne par gène, format : SYMBOLE | locus | mécanisme"
              >
                <textarea
                  className={`${inputClass} h-16 font-mono text-xs`}
                  value={form.genesText}
                  onChange={set("genesText")}
                  placeholder={"SNRPN | 15q11-q13 | Défaut d'empreinte paternelle\nNDN | 15q11.2 | Perte de fonction"}
                />
              </Field>
              <Field label="Mécanisme global">
                <textarea
                  className={`${inputClass} h-16`}
                  value={form.mecanisme}
                  onChange={set("mecanisme")}
                  placeholder="Perte de l'expression des gènes paternels de la région 15q11-q13…"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Pénétrance">
                  <input
                    className={inputClass}
                    value={form.penetrance}
                    onChange={set("penetrance")}
                    placeholder="Complète"
                  />
                </Field>
                <Field label="Anticipation" hint="Laisser vide si non applicable">
                  <input
                    className={inputClass}
                    value={form.anticipation}
                    onChange={set("anticipation")}
                    placeholder="Transmission paternelle…"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                3 · Clinique & diagnostic
              </h3>
              <Field label="Signes cliniques clés" hint="Une ligne par signe">
                <textarea
                  className={`${inputClass} h-20`}
                  value={form.signesClesText}
                  onChange={set("signesClesText")}
                  placeholder={"Hypotonie neonatale\nRetard staturo-ponderal puis obesite\nHyperphagie"}
                />
              </Field>
              <Field
                label="Termes HPO"
                hint="Une ligne par terme, format : HP:xxxxxx | Libellé en français"
              >
                <textarea
                  className={`${inputClass} h-16 font-mono text-xs`}
                  value={form.hpoText}
                  onChange={set("hpoText")}
                  placeholder={"HP:0001252 | Hypotonie\nHP:0001518 | Retard de croissance"}
                />
              </Field>
              <Field label="Diagnostic">
                <textarea
                  className={`${inputClass} h-16`}
                  value={form.diagnostic}
                  onChange={set("diagnostic")}
                  placeholder="Comment pose-t-on le diagnostic en pratique ?"
                />
              </Field>
              <Field
                label="Tests"
                hint="Une ligne par test, format : Nom du test | ce qu'il apporte"
              >
                <textarea
                  className={`${inputClass} h-16`}
                  value={form.testsText}
                  onChange={set("testsText")}
                  placeholder={"Méthylation 15q11 | Confirme le diagnostic\nFISH | Détecte la délétion"}
                />
              </Field>
              {pathologies.length > 0 && (
                <Field
                  label="Diagnostics différentiels (fiches existantes)"
                  hint="Coche les fiches liées : le graphe se mettra à jour automatiquement"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {pathologies.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleDifferentiel(p.id)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                          form.diagnosticsDifferentiels.includes(p.id)
                            ? "border-amber-300 bg-amber-50 text-amber-700"
                            : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                        }`}
                      >
                        {form.diagnosticsDifferentiels.includes(p.id) ? "✓ " : ""}
                        {p.nom}
                      </button>
                    ))}
                  </div>
                </Field>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                4 · Prise en charge & conseil génétique
              </h3>
              <Field label="Prise en charge" hint="Une ligne par point">
                <textarea
                  className={`${inputClass} h-20`}
                  value={form.priseEnChargeText}
                  onChange={set("priseEnChargeText")}
                  placeholder={"Suivi endocrinien\nPrise en charge nutritionnelle\nHormone de croissance"}
                />
              </Field>
              <Field label="Risque de récurrence">
                <textarea
                  className={`${inputClass} h-16`}
                  value={form.risqueRecurrence}
                  onChange={set("risqueRecurrence")}
                  placeholder="< 1 % si délétion de novo ; tester le caryotype des parents…"
                />
              </Field>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Diagnostic prénatal / DPI">
                  <textarea
                    className={`${inputClass} h-16`}
                    value={form.diagnosticPrenatal}
                    onChange={set("diagnosticPrenatal")}
                  />
                </Field>
                <Field label="Dépistage familial">
                  <textarea
                    className={`${inputClass} h-16`}
                    value={form.depistageFamilial}
                    onChange={set("depistageFamilial")}
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                5 · Classement & synthèse
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Tags" hint="Séparés par des virgules">
                  <input
                    className={inputClass}
                    value={form.tags}
                    onChange={set("tags")}
                    placeholder="Neurodéveloppemental, Endocrinien"
                  />
                </Field>
                <Field
                  label="Groupes"
                  hint="Pour relier les fiches dans le graphe (ex. : Expansion de répétitions)"
                >
                  <input
                    className={inputClass}
                    value={form.groupes}
                    onChange={set("groupes")}
                    placeholder="Empreinte parentale"
                  />
                </Field>
              </div>
              <Field
                label="💡 À retenir"
                hint="Le piège d'examen ou la phrase qui résume tout"
              >
                <textarea
                  className={`${inputClass} h-16`}
                  value={form.aRetenir}
                  onChange={set("aRetenir")}
                  placeholder="Toujours penser au caryotype parental…"
                />
              </Field>
            </section>
          </div>

          {fiche && (
            <section className="mt-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                6 · Ton JSON ({fiche.id}.json)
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
                  ⬇ Télécharger {fiche.id}.json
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
