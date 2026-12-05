# Fiches secondaires

Chaque fichier JSON de ce dossier décrit un personnage dont la fiche courte ne figure pas dans le catalogue ni dans sa recherche.
Le lien est disponible depuis les relations, les mentions reconnues dans le texte et l'URL habituelle `/personnages/<id>/`.

Exemple de structure (fictif, à ne pas publier) :

```json
{
  "id": "nom-personnage",
  "name": "Nom Personnage",
  "aliases": [],
  "sex": "",
  "age": "",
  "height": "",
  "weight": "",
  "clan": "",
  "affiliation": "",
  "role": "",
  "lifeStatus": "",
  "nindo": "",
  "summary": "Résumé factuel et concis, établi à partir des RPs."
}
```

Seuls id, name et summary sont obligatoires. L'identifiant doit correspondre au nom du fichier et aux cibles des relations. Les champs inconnus peuvent être omis.
Le portrait principal et le mini-avatar sont chargés automatiquement depuis les dossiers habituels, sans duplication. Si le portrait vertical est absent, le mini-avatar peut servir de portrait sur la fiche courte.
Pas de note narrative, graphique, analyse idéologique, chronologie détaillée ni sommaire complexe.
Lors d'une promotion en fiche principale, le même identifiant conserve son URL et la fiche détaillée prend automatiquement le dessus.
