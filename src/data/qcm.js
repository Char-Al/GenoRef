import {
  allGroupes,
  geneSymbolsOf,
  pathologies,
  TRANSMISSIONS,
  transmissionOf,
} from "./pathologies.js";
import {
  filieres,
  filieresOfPathology,
  pathologiesOfFiliere,
} from "./filieres.js";

const modules = import.meta.glob(["./qcm/*.json", "!./qcm/_*.json"], {
  eager: true,
});

function normalize(question) {
  if (!question?.question || !Array.isArray(question.options)) return null;
  const options = question.options.map((o) => String(o)).filter(Boolean);
  if (options.length < 2) return null;
  const answer = Math.min(Math.max(0, question.answer ?? 0), options.length - 1);
  return {
    id: question.id,
    theme: question.theme ?? "Divers",
    question: question.question,
    options,
    answer,
    explication: question.explication ?? "",
  };
}

export const manualQuestions = Object.entries(modules).flatMap(([, module]) => {
  const data = module.default;
  const list = Array.isArray(data) ? data : [data];
  return list.map(normalize).filter(Boolean);
});

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(correct, pool, count = 3) {
  const distractors = shuffle(
    [...new Set(pool.filter((v) => v && v !== correct))]
  ).slice(0, count);
  const options = shuffle([correct, ...distractors]);
  return { options, answer: options.indexOf(correct) };
}

function autoQuestions(list = pathologies) {
  const questions = [];
  const names = list.map((p) => p.nom);
  const transmissionLabels = Object.values(TRANSMISSIONS).map((t) => t.label);
  const genePool = list.flatMap(geneSymbolsOf);
  const groupes = allGroupes(list);

  list.forEach((p) => {
    const t = transmissionOf(p);
    if (t) {
      const { options, answer } = buildOptions(t.label, transmissionLabels);
      questions.push({
        id: `auto-transmission-${p.id}`,
        theme: "Transmission",
        question: `Quel est le mode de transmission de \u00ab ${p.nom} \u00bb ?`,
        options,
        answer,
        explication: `${t.label} \u2014 ${t.definition ?? ""}`,
      });
    }

    const genes = geneSymbolsOf(p);
    if (genes.length > 0) {
      const { options, answer } = buildOptions(genes.join(", "), genePool);
      questions.push({
        id: `auto-gene-${p.id}`,
        theme: "G\u00e9n\u00e9tique",
        question: `Quel g\u00e8ne est impliqu\u00e9 dans \u00ab ${p.nom} \u00bb ?`,
        options,
        answer,
        explication: p.genes
          .map((g) => `${g.symbol}${g.locus ? ` (${g.locus})` : ""}`)
          .join(", "),
      });
    }

    const signes = p.signesCles ?? [];
    if (signes.length >= 3) {
      const { options, answer } = buildOptions(p.nom, names);
      questions.push({
        id: `auto-clinique-${p.id}`,
        theme: "Clinique",
        question: `Tableau clinique : \u00ab ${signes
          .slice(0, 4)
          .join(" \u00b7 ")} \u00bb. Quelle pathologie \u00e9voquez-vous ?`,
        options,
        answer,
        explication: p.aRetenir ?? p.resume ?? "",
      });
    }

    if ((p.groupes ?? []).length > 0) {
      const correct = p.groupes.join(", ");
      const { options, answer } = buildOptions(correct, groupes);
      questions.push({
        id: `auto-groupe-${p.id}`,
        theme: "Groupes",
        question: `\u00c0 quel groupe \u00ab ${p.nom} \u00bb appartient-elle ?`,
        options,
        answer,
        explication: correct,
      });
    }
  });

  return questions;
}

function autoFiliereQuestions() {
  const questions = [];
  const acronymes = filieres.map((f) => f.acronyme);
  const allNames = pathologies.map((p) => p.nom);

  pathologies.forEach((p) => {
    const linked = filieresOfPathology(p.id);
    if (linked.length !== 1) return;
    const f = linked[0];
    const { options, answer } = buildOptions(f.acronyme, acronymes);
    questions.push({
      id: `auto-filiere-${p.id}`,
      theme: "Filières",
      question: `À quelle filière de santé (ou dispositif équivalent) « ${p.nom} » est-elle rattachée ?`,
      options,
      answer,
      explication: `${f.acronyme} — ${f.nom}.`,
    });
  });

  filieres.forEach((f) => {
    const members = pathologiesOfFiliere(f);
    if (members.length === 0) return;
    const correct = members[0];
    const pool = allNames.filter((n) => !members.some((m) => m.nom === n));
    if (pool.length < 3) return;
    const { options, answer } = buildOptions(correct.nom, pool);
    questions.push({
      id: `auto-filiere-inverse-${f.id}`,
      theme: "Filières",
      question: `Quelle pathologie relève de la filière ${f.acronyme} ?`,
      options,
      answer,
      explication: `${correct.nom} relève de ${f.acronyme} (${f.nom}).`,
    });
  });

  return questions;
}

export function qcmDeck(list = pathologies) {
  return [...manualQuestions, ...autoFiliereQuestions(), ...autoQuestions(list)];
}
