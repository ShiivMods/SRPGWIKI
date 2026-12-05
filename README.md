# Wiki SRPG — Fondations

Encyclopédie statique, en français et en lecture seule. Node.js 20+ ; aucune dépendance externe, aucune base de données, aucun compte, aucune télémétrie. Le dépôt historique SRPGREPO est distinct et reste intact. Ce dépôt est exclusivement dédié au Wiki.

## Démarrer en local

Depuis la racine du dépôt :

```bash
npm test
npm run dev
```

Ouvrir http://localhost:3000. Le serveur régénère automatiquement le Wiki à la prochaine requête lorsque les sources changent ; actualiser la page après une modification. Après une mise à jour des scripts du serveur, arrêter l’ancien serveur avec Ctrl+C puis relancer `npm run dev`. `npm run build` génère `dist/`, seul dossier à héberger ultérieurement (à la racine d'un domaine, pas sous un sous-chemin sans adaptation). Aucun déploiement n'est configuré.

## Ajouter une fiche

Créer un dossier `data/characters/<slug>/` en copiant une fiche vierge. Le nom complet détermine le slug ; le catalogue et les URL sont générés automatiquement. Ajouter le texte original à `content/characters/<slug>.md` (Markdown UTF-8 ; modèle `content/character-template.md`). Le moteur accepte titres, paragraphes, listes simples, citations, tableaux simples, liens et emphase ; HTML brut échappé. Commencer chaque analyse par un titre `## Résumé` et un bref aperçu du parcours et des enjeux du personnage, sans présumer de sa fin ; il apparaît avant les visualisations. La synthèse générale finale reste distincte. Les formats Markdown plus complexes devront être vérifiés au moment de l'intégration. Les noms complets et surnoms renseignés des autres personnages sont liés automatiquement dans le texte normal ; les ambiguïtés doivent être vérifiées éditorialement.

- `profile.json` : id, name, aliases (tableau), rpsStudied (nombre ou null), status (pending, review, validated).
- `narrative.json` : scores (objet dont les clés sont les 12 critères de methodology.json, valeurs de 0 à 10 ou null), psychology (chronologie).
- `ideology.json` : current (objet des huit axes), timeline (chronologie).
- `relations.json` : links (objets target, name, description), timeline (chronologie).
- `references.json` : tableau d'objets title, url, year ou era si connu.
- `assets/avatars/<slug>.webp` (ou PNG/JPEG) : portrait 150 × 350 recommandé.
- Les séries chronologiques ont la forme `{"year":-2,"values":{"Liberté":6}}` ou `{"era":"Exil","values":{"Liberté":6}}`. Cet exemple est purement technique, pas une donnée SRPG. Une ère non datée est conservée à part. Les notes de psychologie et de relations utilisent des noms de séries explicites et une échelle 0–10 ; ne convertir aucune autre échelle sans validation.

Les textes peuvent signaler leur statut via `> [FAIT]`, `> [PERCEPTION]`, `> [INTERPRÉTATION]`, `> [HYPOTHÈSE]`, `> [INCERTITUDE]`. Les archives provisoires et notes d'auteur dans SRPGREPO ne sont jamais importées ni copiées dans dist. Vérifier les sources, les projets d'épilogue et la fidélité des textes avant publication. Le statut validated exige texte, 12 notes et décompte RP ; il doit être attribué après validation humaine. Les fiches pending sont visibles comme préparatoires dans cette version locale.

## Évolutions

Comparateur global, carte relationnelle, chronologie générale, schémas symboliques, autres entités et espace d'édition sont des étapes ultérieures. Les données indépendantes sont déjà prêtes à être consommées par ces modules. Avant publication, valider les droits des portraits et le corpus éditorial. Ne pas copier automatiquement les archives de travail.
