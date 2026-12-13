# ✍️ Créer une fiche pathologie

Deux façons de créer une fiche — choisis celle que tu préfères.

## Option A — avec le formulaire intégré (recommandée)

1. Ouvre l'application et clique sur le bouton **＋ Fiche** (en haut à droite).
2. Remplis les champs — chacun a un exemple. Seul le **nom** est obligatoire pour générer un JSON valide ; complète le reste quand tu as les infos.
3. Clique sur **Télécharger `<id>.json`** (ou **Copier le JSON**).
4. Publie :
   - **Via GitHub (sans rien installer)** : sur le dépôt, va dans `src/data/fiches/` → **Add file → Upload files** → dépose ton fichier → **Commit changes** sur `main`. Le site se redéploie tout seul en ~1 minute.
   - **En local** : place le fichier dans `src/data/fiches/`, puis `git commit` et `git push`.

## Option B — à la main

1. Copie le modèle : [`src/data/fiches/_modele.json`](../src/data/fiches/_modele.json).
2. Renomme-le avec l'`id` de ta pathologie (ex. `syndrome-de-prader-willi.json`).
3. Remplis les champs, committe et pousse.

Le fichier est détecté automatiquement au build — rien d'autre à déclarer. Les fichiers commençant par `_` sont ignorés (c'est le cas du modèle).

## Règles des champs

| Champ | Règle | Exemple |
|---|---|---|
| `id` | minuscules, tirets, **unique** — identique au nom du fichier | `mucoviscidose` |
| `nom` | nom officiel français | `Mucoviscidose` |
| `transmission` | `AD`, `AR`, `XLR`, `XLD`, `CHROM` ou `MITO` | `AR` |
| `genes` | liste ; une entrée par gène (peut être vide pour une anomalie chromosomique) | voir `_modele.json` |
| `hpo` | chaque terme = `id` HPO + libellé français | `{"id": "HP:0001252", "label": "Hypotonie"}` |
| `diagnosticsDifferentiels` | liste d'`id` d'**autres fiches** → alimente le graphe et « Pathologies liées » | `["x-fragile"]` |
| `groupes` | mots-clés partagés entre fiches apparentées (même mécanisme) → liens du graphe | `["Expansion de répétitions"]` |
| `tags` | mots-clés pour les filtres (systèmes, thème…) | `["Respiratoire", "Digestif"]` |
| `references` | liens de source (`OMIM`, `Orphanet`, `GeneReviews`…) | voir `_modele.json` |
| `aRetenir` | le piège d'examen ou la phrase-clé | libre |
| `validation` | fiabilité : `null` tant que la fiche n'est pas relue, sinon `{ "validePar": "Prénom", "date": "AAAA-MM-JJ" }` — affiché « ✅ Fiche validée par… » | `null` |

## Vérifier avant de pousser

- Le fichier est un JSON valide (pas de virgule en trop) — le formulaire le garantit ; en option B, colle ton JSON dans un validateur (ex. jsonlint.com).
- L'`id` du fichier et le champ `id` sont identiques.
- Les `id` référencés dans `diagnosticsDifferentiels` existent bien.

## Ajouter une notion au glossaire

Le glossaire vit dans [`src/data/glossaire.json`](../src/data/glossaire.json) : ajoute un objet `{ "terme": "...", "definition": "..." }` dans la catégorie de ton choix (ou crée-en une nouvelle).
