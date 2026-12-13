# 🧬 GenoRef

Fiches de pathologies génétiques pensées pour les études de **conseiller en génétique** : synthèse des informations essentielles, classement par transmission / gène / tags, recherche instantanée et visualisation des liens entre pathologies.

## Fonctionnalités (V1)

- **Fiches structurées** : génétique (gène, locus, mécanisme, pénétrance, anticipation), signes cliniques (avec termes HPO), diagnostic et tests, prise en charge, conseil génétique (risque de récurrence, diagnostic prénatal, dépistage familial), références OMIM / Orphanet / GeneReviews, « à retenir ».
- **Recherche instantanée** : nom, synonymes, gènes, symptômes, tags — insensible aux accents.
- **Filtres** : mode de transmission, groupes (expansions de répétitions, hémoglobinopathies…), tags.
- **Vue graphe des liens** : pathologies reliées par gène commun, groupe moléculaire ou diagnostic différentiel (glisser les nœuds pour réorganiser).
- **Fiches liées** : depuis une fiche, accès direct aux pathologies reliées.
- **Révision espacée** : flashcards avec répétition espacée (algorithme simplifié type SM-2), deux sens de révision (fiche → réflexes, clinique → diagnostic), auto-évaluation en 4 niveaux avec intervalle prédictif, progression sauvegardée en localStorage.
- **QCM** : questions à choix multiples générées automatiquement depuis les fiches (transmission, gènes, tableaux cliniques, groupes) + banque de questions personnelles dans `src/data/qcm/`. Correction immédiate avec explication ; les sessions font exactement la taille choisie et les erreurs reviennent dès la session suivante (même moteur de répétition espacée que les flashcards, progression distincte). Les filières et réseaux (FSMR, dispositif onco, institutions) ont leur propre thème de questions, générées automatiquement + banque dédiée dans `src/data/qcm/filieres.json`.
- **Comparaison côte à côte** : deux fiches comparées point par point (génétique, clinique, diagnostic, conseil génétique…), différences surlignées, accessible depuis l'onglet Comparer ou le bouton « ⚖️ Comparer » d'une fiche.
- **Fiabilité par fiche** : champ `validation` dans le JSON (`validePar` + `date`) affiché « ✅ Fiche validée par… » quand la fiche a été relue et validée.
- **Filières & réseaux** : fiches des filières de santé maladies rares (FSMR) et du dispositif national d'oncogénétique, avec missions, organisation et pathologies rattachées ; liens dans les deux sens entre pathologies et filières.
- **Impression** : chaque fiche est imprimable (bouton « Imprimer »).

## Stack

React 18 + Vite + Tailwind CSS 4, graphe via `d3-force`. 100 % statique, déployé sur GitHub Pages via GitHub Actions. Les fiches sont des données JSON versionnées dans le repo, un fichier par pathologie dans `src/data/fiches/` (35 fiches disponibles, dont trois lots FILNEMUS — neuromusculaire et dystrophies des ceintures) et les filières dans `src/data/filieres/` (FSMR + dispositif d'oncogénétique).

## Ajouter une fiche

**Option A — formulaire intégré** : bouton **＋ Fiche** dans l'app → remplir → télécharger le JSON → déposer dans `src/data/fiches/` sur GitHub (Add file → Upload files → commit sur `main`).

**Option B — à la main** : copier [`src/data/fiches/_modele.json`](src/data/fiches/_modele.json), renommer avec l'`id`, remplir, committer. Un fichier par fiche, détecté automatiquement — le guide complet est dans [`docs/creer-une-fiche.md`](docs/creer-une-fiche.md).

`diagnosticsDifferentiels` référence les `id` d'autres fiches : le graphe et la section « Pathologies liées » se mettent à jour automatiquement.

## Ajouter une filière

Copier [`src/data/filieres/_modele-filiere.json`](src/data/filieres/_modele-filiere.json) dans `src/data/filieres/`, renommer avec l'`id`, remplir : type (`FSMR` ou `ONCO`), missions, organisation, site officiel et surtout la liste `pathologies` avec les `id` des fiches concernées — les liens pathologie ⇄ filière se créent automatiquement dans les deux sens.

## Ajouter une question QCM

**Option A — formulaire intégré** : onglet **Révision → QCM → ＋ Créer une question** → remplir (une question, 2 à 4 options, coche la bonne) → télécharger le JSON → déposer dans `src/data/qcm/` sur GitHub.

**Option B — à la main** : copier [`src/data/qcm/_modele-qcm.json`](src/data/qcm/_modele-qcm.json) (un fichier = une question, ou un tableau de questions) et committer. Modèle de banque : [`src/data/qcm/exemples.json`](src/data/qcm/exemples.json).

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

- **V1.5** : métadonnées de fiabilité par fiche (date, auteur, validateur), glossaire cliquable dans les fiches, collections thématiques.
- **V2** : backend Supabase (auth, édition en ligne, progression de révision) sur hébergement propre — le schéma JSON actuel est conçu pour être migré tel quel vers les tables Supabase.
