import { byId } from "./pathologies.js";

const modules = import.meta.glob(
  ["./filieres/*.json", "!./filieres/_*.json"],
  { eager: true }
);

export const filieres = Object.entries(modules)
  .map(([, module]) => module.default)
  .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

export const filiereById = Object.fromEntries(filieres.map((f) => [f.id, f]));

export const FILIERE_TYPES = {
  FSMR: {
    label: "Filière de santé maladies rares",
    short: "FSMR",
    badge: "bg-teal-50 text-teal-700 ring-teal-200",
    definition:
      "Réseau national labellisé par le ministère de la Santé (23 filières) qui coordonne les centres de référence et de compétence d'un groupe de maladies rares.",
  },
  ONCO: {
    label: "Dispositif national d'oncogénétique",
    short: "Réseau onco",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    definition:
      "Dispositif INCa–DGOS organisant la prise en charge des prédispositions héréditaires au cancer : consultations, RCP d'oncogénétique, laboratoires et programmes de suivi.",
  },
  INST: {
    label: "Institution / société savante",
    short: "Institution",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    definition:
      "Organisme national (agence d'État ou société savante) qui structure, finance ou harmonise la génétique en cancérologie, sans être un réseau de soins.",
  },
};

export const FILIERE_SECTIONS = [
  { type: "FSMR", title: "Filières de santé maladies rares" },
  { type: "ONCO", title: "Équivalent onco" },
  { type: "INST", title: "Institutions & sociétés savantes" },
];

export function typeOf(filiere) {
  return FILIERE_TYPES[filiere?.type] ?? FILIERE_TYPES.FSMR;
}

export function pathologiesOfFiliere(filiere) {
  return (filiere?.pathologies ?? [])
    .map((id) => byId[id])
    .filter(Boolean)
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

export function filieresOfPathology(pathologyId) {
  return filieres.filter((f) => (f.pathologies ?? []).includes(pathologyId));
}
