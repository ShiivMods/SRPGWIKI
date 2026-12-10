# Uzumaki Kimino : dossier de relecture

Branche dev. Première fiche de travail, **non validée pour mise en ligne**.

- 155 sujets et ancres de l'index individuel transmis, aucune ancre manquante. 248 pages, 2345 entrées dont 2097 attribuées et 797 de Kimino. 52 erreurs de pagination.
- La lecture intégrale de toutes les interventions et des partenaires n'est pas terminée. Les 155 contributions constituent une première analyse fondée sur passages, extraits et inventaire, non une validation exhaustive.
- Vérifier le topic 1337 et l'index en direct, reprendre les erreurs de pagination, relire chaque sujet et les attributions. Contrôler notamment les RP 1456, 1483, 1541, 1723, 2324, 3341, 3351, 3426 et 3619.
- Les RP 854 et 1036 ont des âges affichés difficilement conciliables avec leur continuité avec 732 et 929. Les RP 1415, 1440, 2061, 2656, 3517 et 3426 doivent être recoupés pour leur ordre et datation. Les dates par âge sont indicatives.
- Les 12 scores narratifs et les courbes sont provisoires. Les relations secondaires et identifiants sont à contrôler, notamment Seitô ; lien Borodari corrigé vers hidetakadan-borodari. Chikara Kano (493) n'est pas Sekken Kano (1542), Uzumaki Sayuri (650) n'est pas Kaguya Sayuri (1367). Avatars et Nindō non renseignés.
- Techniques : 245 déclarations, 47 distinctes, 206 usages supplémentaires, 4 nouvelles techniques. Les deux talents sont comptés parmi les déclarations, pas comme jutsu offensifs.
- Appartenance : Nukenin → Rebellion ; conserver les deux mandats de Hokage et la seconde désertion dans le récit.
- Ne pas merger main avant lecture intégrale, contrôle des liens, validation auteur et tests conformes à AGENTS.md.

## Vérifications de la première version

- Build, npm test et npm run techniques:test réussis sur le commit 365b9d269068c78b9c3f73f2b09faf362164494e (workflow 48433157838).
- Les 52 erreurs concernent toutes la page immédiatement suivante à la dernière page récupérée. Cela suggère une détection incorrecte de la fin de sujet ; la présence de pages manquantes reste à vérifier, pas à affirmer.
- Contrôle des cibles relationnelles : les personnages non encore intégrés restent des relations textuelles ; ne pas créer de fiches secondaires sans preuves suffisantes.

## Relecture partielle du 10 décembre 2026

- Profil : 36 ans, 186 cm, 85 kg confirmés par captures de l'auteur ; avatar 150 × 350 et mini-avatar 100 × 100 ajoutés sans modification des images originales. Nindō toujours inconnu.
- Contrôle par identifiants : 155 références uniques, 155 entrées de couverture et 155 ancres distinctes dans la biographie, ensembles identiques. Répartition 14/19/35/49/17/13/8, total 155. Douze sections présentes ; moyenne 111,9/120 = 9,325/10. 53 liens relationnels ; aucune cible de groupe absente de la liste des liens.
- Retours ciblés au JSON indexé : RP 1552 (mort de Risako et de son fils, choix médical), 1632 (deux arbres funéraires et symbole Uzumaki, deuil public), 3653 (confiance envers Miyuka, jugement du Kakusei et analyse politique). Contributions et relation de Miyuka enrichies ; formulations de datation et de technique harmonisées. Les scores ne sont pas modifiés.
- L'accès brut au JSON de 27,6 Mo a échoué ; seuls des extraits indexés ont pu être consultés. Lecture intégrale, index officiel en direct, pagination et contrôle de toutes les attributions NON VÉRIFIÉS. Fiche maintenue en review ; aucun merge main. Les tests de la nouvelle version doivent être distingués des tests de la première version.

## Approfondissement éditorial du 10 décembre 2026

Corrections approuvées par l'auteur : conclusion développée en cinq sous-sections, synthèse des évolutions idéologiques, douze justifications détaillées, 53 relations regroupées en cinq ensembles cohérents avec les données. 155 ancres biographiques uniques, 12 sections, 11 visualisations et notes conservées ; les références des ajouts existent. Corpus brut et index officiel toujours NON VÉRIFIÉS ; statut review conservé. Tests navigateur et CI à contrôler sur le commit intégré.
