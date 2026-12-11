import { TransmissionBadge } from "./Badges.jsx";
import { TRANSMISSIONS } from "../data/pathologies.js";
import glossaire from "../data/glossaire.json";

export default function Glossary() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 rounded-xl bg-indigo-50 p-5">
        <h2 className="text-lg font-bold text-indigo-900">
          📖 Glossaire du conseiller en génétique
        </h2>
        <p className="mt-1 text-sm text-indigo-800">
          Les notions utilisées dans les fiches, expliquées simplement. Survole
          aussi les badges de transmission dans les fiches pour un rappel
          instantané.
        </p>
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Rappel express des transmissions
        </h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(TRANSMISSIONS).map(([code, meta]) => (
            <span
              key={code}
              title={meta.definition}
              className="cursor-help"
            >
              <TransmissionBadge code={code} full />
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Survolez un badge pour la définition complète.
        </p>
      </div>

      <div className="space-y-6">
        {Object.entries(glossaire).map(([categorie, termes]) => (
          <section key={categorie}>
            <h3 className="mb-2 text-sm font-bold text-slate-900">
              {categorie}
            </h3>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {termes.map((t) => (
                <div
                  key={t.terme}
                  className="rounded-lg border border-slate-100 bg-white p-3 shadow-sm"
                >
                  <dt className="text-sm font-semibold text-indigo-700">
                    {t.terme}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                    {t.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
