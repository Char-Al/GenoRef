import { useEffect, useRef, useState } from "react";
import { GeneChip, Tag, TransmissionBadge } from "./Badges.jsx";
import {
  byId,
  geneSymbolsOf,
  relatedPathologies,
} from "../data/pathologies.js";
import { filieresOfPathology, typeOf } from "../data/filieres.js";

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR");
}

const RELATED_LIMIT = 6;

function sortRelated(list) {
  return [...list].sort((a, b) => {
    if (a.isDifferentiel !== b.isDifferentiel) return a.isDifferentiel ? -1 : 1;
    const geneDiff = b.sharedGenes.length - a.sharedGenes.length;
    if (geneDiff !== 0) return geneDiff;
    const groupeDiff = b.sharedGroupes.length - a.sharedGroupes.length;
    if (groupeDiff !== 0) return groupeDiff;
    return a.pathology.nom.localeCompare(b.pathology.nom, "fr");
  });
}

function Section({ title, children }) {
  return (
    <section className="border-t border-slate-100 py-4 first:border-t-0 first:pt-0">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </h3>
      {children}
    </section>
  );
}

function BulletList({ items }) {
  return (
    <ul className="list-inside list-disc space-y-1 text-sm text-slate-700">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function PathologyDetail({
  pathologyId,
  previous,
  onClose,
  onOpen,
  onBack,
  onCompare,
  onFiliere,
}) {
  const p = byId[pathologyId];
  const scrollRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") {
        if (onBack) onBack();
        else onClose();
      }
    };
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose, onBack]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pathologyId]);

  const [showAllRelated, setShowAllRelated] = useState(false);

  useEffect(() => {
    setShowAllRelated(false);
  }, [pathologyId]);

  if (!p) return null;

  const related = relatedPathologies(p);
  const sortedRelated = sortRelated(related);
  const visibleRelated = showAllRelated
    ? sortedRelated
    : sortedRelated.slice(0, RELATED_LIMIT);
  const hiddenRelated = sortedRelated.length - visibleRelated.length;
  const filieres = filieresOfPathology(pathologyId);

  return (
    <div
      ref={scrollRef}
      className="print-area fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="print-full my-8 w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <header className="flex flex-col-reverse gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-6">
          <div className="min-w-0 space-y-2">
            {previous && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="no-print inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                ← Retour à {previous.nom}
              </button>
            )}
            <h2 className="text-2xl font-bold break-words text-slate-900">{p.nom}</h2>
            {(p.synonymes ?? []).length > 0 && (
              <p className="text-sm italic text-slate-500">
                {p.synonymes.join(" · ")}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <TransmissionBadge code={p.transmission} full />
              {(p.tags ?? []).map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
            {p.validation?.validePar && (
              <p className="text-xs font-medium text-emerald-700">
                ✅ Fiche validée par {p.validation.validePar}
                {p.validation.date ? ` le ${formatDate(p.validation.date)}` : ""}
              </p>
            )}
          </div>
          <div className="no-print flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
            {onCompare && (
              <button
                type="button"
                onClick={() => onCompare(pathologyId)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                title="Comparer cette fiche avec une autre"
              >
                ⚖️ Comparer
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Imprimer
            </button>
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
            {p.resume}
          </p>

          <dl className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {p.prevalence && (
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <dt className="text-xs text-slate-400">Prévalence</dt>
                <dd className="mt-0.5 text-slate-700">{p.prevalence}</dd>
              </div>
            )}
            {p.ageApparition && (
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <dt className="text-xs text-slate-400">Âge d'apparition</dt>
                <dd className="mt-0.5 text-slate-700">{p.ageApparition}</dd>
              </div>
            )}
            {p.cytogenetique && (
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <dt className="text-xs text-slate-400">Caryotype</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-700">
                  {p.cytogenetique}
                </dd>
              </div>
            )}
            {p.penetrance && (
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <dt className="text-xs text-slate-400">Pénétrance</dt>
                <dd className="mt-0.5 text-slate-700">{p.penetrance}</dd>
              </div>
            )}
          </dl>

          <Section title="Génétique">
            {(p.genes ?? []).length > 0 ? (
              <div className="space-y-3">
                {p.genes.map((g) => (
                  <div
                    key={g.symbol}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <GeneChip symbol={g.symbol} />
                      <span className="text-xs text-slate-500">{g.locus}</span>
                    </div>
                    <p className="mt-1 text-slate-700">{g.nom}</p>
                    {g.role && <p className="text-xs text-slate-500">{g.role}</p>}
                    {g.mecanisme && (
                      <p className="mt-1 text-xs text-slate-600">
                        <span className="font-medium">Mécanisme :</span>{" "}
                        {g.mecanisme}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Aucun gène unique — atteinte chromosomique.
              </p>
            )}
            <p className="mt-3 text-sm text-slate-700">{p.mecanisme}</p>
            {p.anticipation && (
              <p className="mt-2 rounded-lg bg-orange-50 p-3 text-sm text-orange-800">
                <span className="font-semibold">Anticipation :</span>{" "}
                {p.anticipation}
              </p>
            )}
          </Section>

          <Section title="Signes cliniques clés">
            <BulletList items={p.signesCles ?? []} />
            {(p.hpo ?? []).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.hpo.map((h) => (
                  <a
                    key={h.id}
                    href={`https://hpo.jax.org/app/browse/term/${h.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200"
                    title="Voir sur Human Phenotype Ontology"
                  >
                    {h.label}{" "}
                    <span className="ml-1 font-mono text-[10px] text-slate-400">
                      {h.id}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </Section>

          <Section title="Diagnostic & tests">
            <p className="mb-3 text-sm text-slate-700">{p.diagnostic}</p>
            <div className="space-y-2">
              {(p.tests ?? []).map((t) => (
                <div
                  key={t.nom}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm"
                >
                  <span className="font-medium text-slate-800">{t.nom}</span>
                  <p className="text-xs text-slate-600">{t.detail}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Prise en charge">
            <BulletList items={p.priseEnCharge ?? []} />
          </Section>

          <Section title="Conseil génétique">
            <div className="space-y-2 text-sm">
              <div className="rounded-lg bg-amber-50 p-3">
                <span className="font-semibold text-amber-800">
                  Risque de récurrence
                </span>
                <p className="mt-0.5 text-amber-900">
                  {p.conseilGenetique?.risqueRecurrence}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="font-semibold text-slate-700">
                  Diagnostic prénatal / préimplantatoire
                </span>
                <p className="mt-0.5 text-slate-700">
                  {p.conseilGenetique?.diagnosticPrenatal}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="font-semibold text-slate-700">
                  Dépistage familial
                </span>
                <p className="mt-0.5 text-slate-700">
                  {p.conseilGenetique?.depistageFamilial}
                </p>
              </div>
            </div>
          </Section>

          {filieres.length > 0 && (
            <Section title="Filière(s) de santé">
              <div className="space-y-2">
                {filieres.map((f) => {
                  const meta = typeOf(f);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onFiliere(f.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50/40"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ${meta.badge}`}>
                          {meta.short}
                        </span>
                        <span className="font-medium text-slate-800">
                          {f.acronyme} — {f.nom}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-indigo-500">→</span>
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          {sortedRelated.length > 0 && (
            <Section title="Pathologies liées">
              <div className="space-y-2">
                {visibleRelated.map((r) => (
                  <button
                    key={r.pathology.id}
                    type="button"
                    onClick={() => onOpen(r.pathology.id)}
                    className="no-print flex w-full items-center justify-between rounded-lg border border-slate-200 p-3 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <span className="font-medium text-slate-800">
                      {r.pathology.nom}
                    </span>
                    <span className="flex flex-wrap justify-end gap-1.5 text-xs">
                      {r.sharedGenes.map((g) => (
                        <GeneChip key={g} symbol={g} />
                      ))}
                      {r.sharedGroupes.map((g) => (
                        <Tag key={g}>{g}</Tag>
                      ))}
                      {r.isDifferentiel && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-amber-700">
                          Différentiel
                        </span>
                      )}
                      <span className="ml-1 font-semibold text-indigo-500">→</span>
                    </span>
                  </button>
                ))}
              </div>
              {sortedRelated.length > RELATED_LIMIT && (
                <button
                  type="button"
                  onClick={() => setShowAllRelated((v) => !v)}
                  className="no-print mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {showAllRelated
                    ? "Réduire"
                    : `Afficher ${hiddenRelated} autre${hiddenRelated > 1 ? "s" : ""} pathologie${hiddenRelated > 1 ? "s" : ""} liée${hiddenRelated > 1 ? "s" : ""}…`}
                </button>
              )}
            </Section>
          )}

          <div className="mt-4 rounded-xl border-l-4 border-indigo-500 bg-indigo-50/60 p-4">
            <p className="text-sm font-medium text-indigo-900">
              💡 À retenir — {p.aRetenir}
            </p>
          </div>

          <footer className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {(p.references ?? []).map((r) => (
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
