const fiches = import.meta.glob(
  ["./fiches/*.json", "!./fiches/_*.json"],
  { eager: true }
);

export const pathologies = Object.entries(fiches)
  .map(([, module]) => module.default)
  .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

export const byId = Object.fromEntries(pathologies.map((p) => [p.id, p]));

export const TRANSMISSIONS = {
  AD: {
    label: "Autosomique dominante",
    short: "AD",
    color: "#e11d48",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    definition:
      "Un seul parent atteint suffit : chaque enfant a 50 % de risque d'être atteint, filles et garçons confondus.",
  },
  AR: {
    label: "Autosomique récessive",
    short: "AR",
    color: "#2563eb",
    badge: "bg-blue-50 text-blue-700 ring-blue-200",
    definition:
      "Les deux parents sont porteurs sains : chaque enfant a 25 % de risque d'être atteint. Fréquent en cas de consanguinité.",
  },
  XLR: {
    label: "Récessive liée à l'X",
    short: "XLR",
    color: "#7c3aed",
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    definition:
      "Transmise par des mères conductrices : touche surtout les garçons ; 50 % de garçons atteints et 50 % de filles conductrices par grossesse.",
  },
  XLD: {
    label: "Dominante liée à l'X",
    short: "XLD",
    color: "#ea580c",
    badge: "bg-orange-50 text-orange-700 ring-orange-200",
    definition:
      "Une copie mutée suffit : atteint filles et garçons ; les hommes porteurs sont souvent plus sévèrement atteints.",
  },
  CHROM: {
    label: "Anomalie chromosomique",
    short: "Chromosomique",
    color: "#0f766e",
    badge: "bg-teal-50 text-teal-700 ring-teal-200",
    definition:
      "Absence, excès ou remaniement d'un chromosome entier (trisomie, délétion, translocation…) — visible au caryotype.",
  },
  MITO: {
    label: "Mitochondriale",
    short: "Mito",
    color: "#65a30d",
    badge: "bg-lime-50 text-lime-700 ring-lime-200",
    definition:
      "Transmission par la mère uniquement (ADN mitochondrial maternel), expressivité très variable selon la répartition des mitochondries mutées.",
  },
};

export const EDGE_TYPES = {
  gene: {
    label: "Gène commun",
    color: "#e11d48",
    dash: "none",
  },
  groupe: {
    label: "Même groupe",
    color: "#64748b",
    dash: "4 3",
  },
  differentiel: {
    label: "Diagnostic différentiel",
    color: "#d97706",
    dash: "1 3",
  },
};

export function transmissionOf(p) {
  return TRANSMISSIONS[p.transmission] ?? TRANSMISSIONS.AR;
}

export function geneSymbolsOf(p) {
  return (p.genes ?? []).map((g) => g.symbol);
}

function normalize(str) {
  return (str ?? "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function searchableText(p) {
  return normalize(
    [
      p.nom,
      ...(p.synonymes ?? []),
      p.resume,
      ...(p.genes ?? []).flatMap((g) => [g.symbol, g.nom, g.locus, g.role]),
      ...(p.tags ?? []),
      ...(p.groupes ?? []),
      ...(p.signesCles ?? []),
      ...(p.hpo ?? []).map((h) => h.label),
      p.transmission,
      transmissionOf(p).label,
    ].join(" ")
  );
}

const searchIndex = new Map(pathologies.map((p) => [p.id, searchableText(p)]));

export function searchPathologies(list, query) {
  const q = normalize(query.trim());
  if (!q) return list;
  const terms = q.split(/\s+/);
  return list.filter((p) => {
    const text = searchIndex.get(p.id);
    return terms.every((t) => text.includes(t));
  });
}

export function allTags(list = pathologies) {
  const set = new Set();
  list.forEach((p) => (p.tags ?? []).forEach((t) => set.add(t)));
  return [...set].sort((a, b) => a.localeCompare(b, "fr"));
}

export function allGroupes(list = pathologies) {
  const set = new Set();
  list.forEach((p) => (p.groupes ?? []).forEach((g) => set.add(g)));
  return [...set].sort((a, b) => a.localeCompare(b, "fr"));
}

export function filterPathologies(list, { transmission, tags, groupes }) {
  return list.filter((p) => {
    if (transmission && !transmission.includes(p.transmission)) return false;
    if (tags.length && !tags.some((t) => (p.tags ?? []).includes(t))) return false;
    if (groupes.length && !groupes.some((g) => (p.groupes ?? []).includes(g))) return false;
    return true;
  });
}

export function buildGraph(list, { gene = true, groupe = true, differentiel = true } = {}) {
  const nodes = list.map((p) => ({
    id: p.id,
    label: p.nom,
    transmission: p.transmission,
  }));

  const links = [];
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      const a = list[i];
      const b = list[j];

      if (gene) {
        const sharedGenes = geneSymbolsOf(a).filter((s) => geneSymbolsOf(b).includes(s));
        sharedGenes.forEach((symbol) =>
          links.push({ source: a.id, target: b.id, type: "gene", label: symbol })
        );
      }

      if (groupe) {
        const sharedGroupes = (a.groupes ?? []).filter((g) => (b.groupes ?? []).includes(g));
        sharedGroupes.forEach((g) =>
          links.push({ source: a.id, target: b.id, type: "groupe", label: g })
        );
      }

      if (differentiel) {
        if (
          (a.diagnosticsDifferentiels ?? []).includes(b.id) ||
          (b.diagnosticsDifferentiels ?? []).includes(a.id)
        ) {
          links.push({ source: a.id, target: b.id, type: "differentiel", label: "Différentiel" });
        }
      }
    }
  }

  return { nodes, links };
}

export function relatedPathologies(p) {
  const related = [];

  pathologies.forEach((other) => {
    if (other.id === p.id) return;
    const sharedGenes = geneSymbolsOf(p).filter((s) => geneSymbolsOf(other).includes(s));
    const sharedGroupes = (p.groupes ?? []).filter((g) => (other.groupes ?? []).includes(g));
    const isDifferentiel =
      (p.diagnosticsDifferentiels ?? []).includes(other.id) ||
      (other.diagnosticsDifferentiels ?? []).includes(p.id);
    if (sharedGenes.length || sharedGroupes.length || isDifferentiel) {
      related.push({ pathology: other, sharedGenes, sharedGroupes, isDifferentiel });
    }
  });

  return related;
}

export function slugify(name) {
  return normalize(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
