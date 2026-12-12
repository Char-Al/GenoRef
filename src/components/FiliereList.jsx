import { filieres, typeOf } from "../data/filieres.js";

function FiliereCard({ filiere, onOpen }) {
  const meta = typeOf(filiere);
  const count = (filiere.pathologies ?? []).length;

  return (
    <button
      type="button"
      onClick={() => onOpen(filiere.id)}
      className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-md"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ${meta.badge}`}>
          {meta.short}
        </span>
        <span className="text-xs text-slate-400">
          {count} fiche{count > 1 ? "s" : ""} liée{count > 1 ? "s" : ""}
        </span>
      </div>
      <h3 className="text-base font-bold text-slate-900">{filiere.acronyme}</h3>
      <p className="text-sm text-slate-500">{filiere.nom}</p>
      <p className="mt-2 line-clamp-4 flex-1 text-sm text-slate-600">
        {filiere.description}
      </p>
      <span className="mt-3 text-sm font-semibold text-indigo-600">
        Voir la fiche →
      </span>
    </button>
  );
}

export default function FiliereList({ onOpen }) {
  const fsmr = filieres.filter((f) => f.type === "FSMR");
  const onco = filieres.filter((f) => f.type === "ONCO");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Filières & réseaux</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Un conseiller en génétique doit connaître les{" "}
          <strong>23 filières de santé maladies rares (FSMR)</strong>, labellisées
          par le ministère de la Santé pour coordonner centres de référence et
          centres de compétence, ainsi que leur équivalent en cancérologie, le{" "}
          <strong>dispositif national d'oncogénétique</strong> (INCa–DGOS).
          Chaque fiche indique quelles pathologies y sont rattachées.
        </p>
        <p className="mt-2 max-w-3xl text-xs text-slate-400">
          Toutes les pathologies n'ont pas de filière : Huntington, Marfan ou la
          trisomie 21 n'en relèvent pas.
        </p>
      </div>

      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Filières de santé maladies rares
      </h3>
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {fsmr.map((f) => (
          <FiliereCard key={f.id} filiere={f} onOpen={onOpen} />
        ))}
      </div>

      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Équivalent onco
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {onco.map((f) => (
          <FiliereCard key={f.id} filiere={f} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}
