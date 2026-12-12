import { useMemo, useState } from "react";
import { GeneChip, Tag, TransmissionBadge } from "./Badges.jsx";
import {
  byId,
  geneSymbolsOf,
  pathologies,
  transmissionOf,
} from "../data/pathologies.js";

const selectCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

function listOf(items, render = (item) => item) {
  if (!items || items.length === 0) return { text: "", node: null };
  return {
    text: items.join(" · "),
    node: (
      <ul className="list-inside list-disc space-y-1">
        {items.map((item, i) => (
          <li key={i}>{render(item, i)}</li>
        ))}
      </ul>
    ),
  };
}

export default function Compare({ initialA = "", initialB = "" }) {
  const [idA, setIdA] = useState(initialA);
  const [idB, setIdB] = useState(initialB);

  const a = idA ? byId[idA] : null;
  const b = idB ? byId[idB] : null;

  const sections = useMemo(() => {
    if (!a || !b) return [];

    const side = (p) => ({
      transmission: {
        text: transmissionOf(p)?.label ?? "",
        node: <TransmissionBadge code={p.transmission} full />,
      },
      genes: {
        text: geneSymbolsOf(p).join(", "),
        node:
          (p.genes ?? []).length > 0 ? (
            <div className="space-y-1">
              {p.genes.map((g) => (
                <div key={g.symbol} className="flex flex-wrap items-center gap-1.5">
                  <GeneChip symbol={g.symbol} />
                  <span className="text-xs text-slate-500">{g.locus}</span>
                </div>
              ))}
            </div>
          ) : null,
      },
      mecanisme: { text: (p.mecanisme ?? "").trim(), node: null },
      penetrance: { text: (p.penetrance ?? "").trim(), node: null },
      anticipation: { text: (p.anticipation ?? "").trim(), node: null },
      prevalence: { text: (p.prevalence ?? "").trim(), node: null },
      age: { text: (p.ageApparition ?? "").trim(), node: null },
      signes: listOf(p.signesCles ?? []),
      diagnostic: { text: (p.diagnostic ?? "").trim(), node: null },
      tests: listOf(
        (p.tests ?? []).map((t) => t.nom),
        (nom, i) => (
          <span>
            {nom}
            {p.tests[i]?.detail ? (
              <span className="text-xs text-slate-500"> — {p.tests[i].detail}</span>
            ) : null}
          </span>
        )
      ),
      pec: listOf(p.priseEnCharge ?? []),
      risque: { text: p.conseilGenetique?.risqueRecurrence ?? "", node: null },
      dpn: { text: p.conseilGenetique?.diagnosticPrenatal ?? "", node: null },
      depistage: { text: p.conseilGenetique?.depistageFamilial ?? "", node: null },
      groupes: listOf(p.groupes ?? []),
      tags: listOf(p.tags ?? []),
      aRetenir: { text: (p.aRetenir ?? "").trim(), node: null },
      references: listOf(
        (p.references ?? []).map((r) => r.label),
        (label, i) => (
          <a
            href={p.references[i]?.url}
            target="_blank"
            rel="noreferrer"
            className="text-indigo-600 underline decoration-indigo-300 hover:text-indigo-800"
          >
            {label}
          </a>
        )
      ),
    });

    const sa = side(a);
    const sb = side(b);

    const row = (label, key) => {
      const va = sa[key];
      const vb = sb[key];
      if (!va.text && !vb.text) return null;
      return {
        label,
        differ: va.text !== vb.text && va.text !== "" && vb.text !== "",
        a: va.node ?? (va.text || null),
        b: vb.node ?? (vb.text || null),
      };
    };

    return [
      {
        title: "Génétique",
        rows: [
          row("Mode de transmission", "transmission"),
          row("Gène(s) et locus", "genes"),
          row("Mécanisme", "mecanisme"),
          row("Pénétrance", "penetrance"),
          row("Anticipation", "anticipation"),
        ],
      },
      {
        title: "Présentation clinique",
        rows: [
          row("Prévalence", "prevalence"),
          row("Âge d'apparition", "age"),
          row("Signes clés", "signes"),
        ],
      },
      {
        title: "Diagnostic",
        rows: [row("Diagnostic", "diagnostic"), row("Tests", "tests")],
      },
      { title: "Prise en charge", rows: [row("Prise en charge", "pec")] },
      {
        title: "Conseil génétique",
        rows: [
          row("Risque de récurrence", "risque"),
          row("Diagnostic prénatal", "dpn"),
          row("Dépistage familial", "depistage"),
        ],
      },
      {
        title: "Classement",
        rows: [row("Groupes", "groupes"), row("Tags", "tags")],
      },
      { title: "Synthèse", rows: [row("À retenir", "aRetenir")] },
      { title: "Références", rows: [row("Références", "references")] },
    ]
      .map((section) => ({
        ...section,
        rows: section.rows.filter(Boolean),
      }))
      .filter((section) => section.rows.length > 0);
  }, [a, b]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 rounded-2xl bg-indigo-50 p-5">
        <h2 className="text-lg font-bold text-indigo-900">⚖️ Comparer deux fiches</h2>
        <p className="mt-1 text-sm text-indigo-800">
          Choisis deux pathologies pour les comparer point par point. Les
          lignes surlignées en jaune signalent les différences — pratique pour
          distinguer deux diagnostics différentiels.
        </p>
      </div>

      <div className="mb-6 grid items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto_1fr]">
        <select value={idA} onChange={(e) => setIdA(e.target.value)} className={selectCls}>
          <option value="">Pathologie A…</option>
          {pathologies.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setIdA(idB);
            setIdB(idA);
          }}
          disabled={!idA && !idB}
          title="Inverser A et B"
          className="mx-auto rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ⇄
        </button>
        <select value={idB} onChange={(e) => setIdB(e.target.value)} className={selectCls}>
          <option value="">Pathologie B…</option>
          {pathologies.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom}
            </option>
          ))}
        </select>
      </div>

      {!a || !b ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-4xl">⚖️</p>
          <p className="mt-3 text-sm font-medium text-slate-600">
            {a || b
              ? "Choisis la deuxième pathologie pour lancer la comparaison."
              : "Sélectionne deux pathologies ci-dessus."}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Exemple utile : syndrome de Marfan ↔ neurofibromatose de type 1, ou
            Huntington ↔ dystrophie myotonique de type 1.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="w-44 border-b border-slate-200 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Élément
                </th>
                {[a, b].map((p) => (
                  <th
                    key={p.id}
                    className="border-b border-slate-200 px-4 py-3 text-left"
                  >
                    <span className="font-bold text-slate-900">{p.nom}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => (
                <FragmentBlock key={section.title} section={section} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FragmentBlock({ section }) {
  return (
    <>
      <tr>
        <th
          colSpan={3}
          className="bg-slate-100/80 px-4 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500"
        >
          {section.title}
        </th>
      </tr>
      {section.rows.map((r) => (
        <tr key={r.label}>
          <th className="border-b border-slate-100 px-4 py-3 text-left align-top text-xs font-semibold text-slate-500">
            {r.label}
            {r.differ && (
              <span
                title="Les deux fiches diffèrent sur ce point"
                className="ml-1.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-700"
              >
                ≠
              </span>
            )}
          </th>
          {[r.a, r.b].map((cell, i) => (
            <td
              key={i}
              className={`border-b border-slate-100 px-4 py-3 align-top text-sm text-slate-700 ${
                r.differ ? "bg-amber-50/60" : ""
              }`}
            >
              {cell ?? <span className="text-slate-300">—</span>}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
