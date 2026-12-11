import { transmissionOf } from "../data/pathologies.js";

export function TransmissionBadge({ code, full = false }) {
  const t = transmissionOf({ transmission: code });
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${t.badge} cursor-help`}
      title={`${t.label} — ${t.definition ?? ""}`}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
      {full ? t.label : t.short}
    </span>
  );
}

export function Tag({ children }) {
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
      {children}
    </span>
  );
}

export function GeneChip({ symbol }) {
  return (
    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">
      {symbol}
    </span>
  );
}
