import {
  Tag,
  GeneChip,
  TransmissionBadge,
} from "./Badges.jsx";
import { transmissionOf, geneSymbolsOf } from "../data/pathologies.js";

function ValidationBadge({ validation }) {
  if (!validation?.validePar) return null;
  const d = validation.date ? new Date(`${validation.date}T00:00:00`) : null;
  const dateStr =
    d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString("fr-FR")
      : validation.date;
  return (
    <span
      title={`Fiche validée par ${validation.validePar}${dateStr ? ` le ${dateStr}` : ""}`}
      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200"
    >
      ✅ Validée
    </span>
  );
}

export default function PathologyCard({ pathology, onOpen }) {
  const p = pathology;
  return (
    <button
      type="button"
      onClick={() => onOpen(p.id)}
      className="group flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-700">
          {p.nom}
        </h3>
        <span className="flex shrink-0 items-center gap-1.5">
          <ValidationBadge validation={p.validation} />
          <TransmissionBadge code={p.transmission} />
        </span>
      </div>

      <p className="line-clamp-2 text-sm text-slate-600">{p.resume}</p>

      <div className="mt-auto flex flex-col gap-2">
        {geneSymbolsOf(p).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {geneSymbolsOf(p).map((s) => (
              <GeneChip key={s} symbol={s} />
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-1.5">
          {(p.tags ?? []).slice(0, 4).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-400">
          <span>{transmissionOf(p).label}</span>
          <span className="font-medium text-indigo-600 opacity-0 transition group-hover:opacity-100">
            Voir la fiche →
          </span>
        </div>
      </div>
    </button>
  );
}
