# Wiki SRPG

Encyclopédie indépendante et statique, en lecture seule. Node.js 20+ ; aucune dépendance externe. Le dépôt SRPGREPO reste distinct.

## Lancer en local

```bash
npm test
npm run dev
```

Ouvrir http://localhost:3000. Le serveur conserve une empreinte locale dans dist/.dev-cache.json : un redémarrage sans modification réutilise les pages générées. Les requêtes partagent une vérification des sources au maximum une fois par seconde, et une seule génération peut être en cours. Les modifications déclenchent une régénération à la prochaine requête après ce délai. Supprimer dist/ force une reconstruction. Redémarrer après une modification du serveur. `npm run build` génère `dist/`, seul dossier à héberger.

## Rédiger une fiche

Créer ou compléter `data/characters/<slug>/`. Le catalogue et les URL sont automatiques. Le texte encyclopédique se trouve dans `content/characters/<slug>.md`, avec un résumé suivi d'une biographie exhaustive, structurée en périodes et événements, puis les autres dimensions pertinentes. Le modèle `content/character-template.md` est une base adaptable, jamais une obligation de créer des sections vides.

- `profile.json` : id, name, aliases, rpsStudied, status (pending, review, validated), champs facultatifs clan, birth, lifeStatus, affiliation, role (chaînes historiques attestées). Les champs normalisés `preKakuseiCamp` et `postKakuseiCamp` sont obligatoires pour la validation : voir AGENTS.md, section 4 bis. Une appartenance inconnue est explicitement `Inconnu`, pour chacune des deux périodes. Toute valeur manquante ou hors liste bloque la validation.
- `narrative.json` : scores, psychology, eras, diagrams, charts. Les ères ont id, label, period, description, rps facultatif. Les graphiques personnalisés ont une clé en lettres minuscules/tirets, title et rows.
- `ideology.json` : current, currentYear, timeline ; huit axes communs.
- `relations.json` : links (target, name, description, importance facultative), groups (label, targets), timeline, network facultatif.
- `references.json` : chaque RP identifié par id stable facultatif, title, url, year ou era si connu.
- `coverage.json` (facultatif, interne) : audit du corpus, liste des sujets, état de lecture, messages, événements et références. Ne jamais copier le JSON brut du RP dans dist.
- `assets/avatars/<slug>.webp` (ou PNG/JPEG) : 150 × 350.
- `assets/mini-avatars/<slug>.webp` (ou PNG/JPEG) : 100 × 100.

Les liens internes sont automatiques pour les noms et surnoms connus. Les références peuvent être reliées dans le texte avec `[Titre du RP](#rp-identifiant)`. Les citations doivent renvoyer à un RP précis, voire à une page ou à un message lorsque la source le permet.

Les marqueurs `[[viz:eras]]`, `[[viz:psychology]]`, `[[viz:radar]]`, `[[viz:ideology-values]]`, `[[viz:ideology-methods]]`, `[[viz:network]]`, `[[viz:relation-importance]]` et `[[viz:scores]]` sont des composants génériques. Un diagramme personnalisé peut être déclaré dans narrative.diagrams et appelé avec son identifiant ; un graphique personnalisé dans narrative.charts. Utiliser uniquement des marqueurs disposant de données.

Les séries chronologiques sont des objets `{"year":-2,"values":{"Liberté":6}}` ou `{"era":"Exil","values":{"Liberté":6}}` (exemple fictif technique). Ne pas inventer de date pour une ère. Les années intermédiaires reprennent la dernière valeur connue pour les comparateurs, jamais avant la première observation.

## Politique éditoriale

Voir `docs/editorial.md`. Les notes de travail et les projets d'épilogue ne font pas partie du canon. Le corpus brut et l'audit restent internes. Les archives de la première version sont conservées sur la branche archive/wiki-v1, qui n'est pas utilisée comme source de la nouvelle rédaction.
