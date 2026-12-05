# Mini-avatars des personnages

Une seule image par identifiant de personnage, utilisée automatiquement dans toutes les relations du Wiki.
Déposer le fichier dans `assets/mini-avatars/` avec le même identifiant que sa fiche ou sa cible de relation.

Exemples :
- `kitto-kyoko.webp`
- `hattori-masashi.webp`
- `miwaku-kohana.webp`

Format recommandé : WebP, carré de 100 × 100 pixels. PNG, JPG et JPEG également acceptés, par ordre de priorité après WebP.
Le générateur associe le mini-avatar à la fiche et le réutilise partout où son identifiant apparaît. Un personnage sans fiche peut aussi recevoir un mini-avatar ; le lien sera activé automatiquement dès que sa fiche sera intégrée.
En l'absence de fichier, les initiales restent visibles. Les portraits verticaux de `assets/avatars/` restent indépendants.
Aucune modification de JSON nécessaire. Après ajout ou remplacement d'une image, reconstruire le site (ou pousser sur GitHub pour déclencher Vercel).
