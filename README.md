# 🧬 GenoRef

Fiches de pathologies génétiques pensées pour les études de **conseiller en génétique** : synthèse des informations essentielles, classement par transmission / gène / tags, recherche instantanée et visualisation des liens entre pathologies.

## Fonctionnalités (V1)

- **Fiches structurées** : génétique (gène, locus, mécanisme, pénétrance, anticipation), signes cliniques (avec termes HPO), diagnostic et tests, prise en charge, conseil génétique (risque de récurrence, diagnostic prénatal, dépistage familial), références OMIM / Orphanet / GeneReviews, « à retenir ».
- **Recherche instantanée** : nom, synonymes, gènes, symptômes, tags — insensible aux accents.
- **Filtres** : mode de transmission, groupes (expansions de répétitions, hémoglobinopathies…), tags.
- **Vue graphe des liens** : pathologies reliées par gène commun, groupe moléculaire ou diagnostic différentiel (glisser les nœuds pour réorganiser).
- **Fiches liées** : depuis une fiche, accès direct aux pathologies reliées.
- **Impression** : chaque fiche est imprimable (bouton « Imprimer »).

## Stack

React 18 + Vite + Tailwind CSS 4, graphe via `d3-force`. 100 % statique, déployé sur GitHub Pages via GitHub Actions. Les fiches sont des données JSON versionnées dans le repo (`src/data/pathologies.json`).

## Ajouter une fiche

1. Dupliquer une entrée de `src/data/pathologies.json`.
2. Renseigner les champs (schéma documenté par les fiches existantes) : `id`, `nom`, `synonymes`, `omim`, `orpha`, `resume`, `transmission` (`AD`, `AR`, `XLR`, `XLD`, `CHROM`, `MITO`), `genes`, `mecanisme`, `penetrance`, `anticipation`, `signesCles`, `hpo`, `diagnostic`, `tests`, `diagnosticsDifferentiels`, `priseEnCharge`, `conseilGenetique`, `groupes`, `tags`, `references`, `aRetenir`.
3. `diagnosticsDifferentiels` référence les `id` d'autres fiches : le graphe et la section « Pathologies liées » se mettent à jour automatiquement.
4. Vérifier avec `npm run dev` puis committer.

## Développement

```bash
npm install
npm run dev      # serveur local
npm run build    # build production dans dist/
npm run preview  # prévisualiser le build
```

## Déploiement

Le workflow `.github/workflows/deploy.yml` déploie automatiquement sur GitHub Pages à chaque push sur `main` (activer Pages dans Settings → Pages → Source : **GitHub Actions**).

## Roadmap

- **V1.5** : mode flashcards avec répétition espacée, comparaison côte à côte de deux fiches.
- **V2** : backend Supabase (auth, édition en ligne, progression de révision) sur hébergement propre — le schéma JSON actuel est conçu pour être migré tel quel vers les tables Supabase.
