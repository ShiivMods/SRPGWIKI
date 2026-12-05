# Encyclopédie des techniques RP

Publication vers main autorisée. Les fiches techniques individuelles sont réservées aux personnages principaux ; les personnages secondaires restent recensés comme utilisateurs lorsque les RP le justifient. Vercel : déploiements Git désactivés pour toutes les branches sauf main.

Lancer normalement : npm run dev. L'encyclopédie apparaît dans le menu, et une fiche technique est disponible sur chaque personnage principal.

Le corpus (data/techniques/corpus.json) comprend les archives RP exploitables de Kyoko, Manjiro, Kohana, Shirona, Borodari, Miyuka, Fumika, Sora, Mai et Red, y compris les interventions des autres participants. Le champ coverage précise la couverture réelle. Les compteurs d’utilisations et d’utilisateurs ne sont affichés que sur les fiches techniques détaillées. Les techniques sont dédupliquées par identifiant officiel, les preuves par message et technique. Les formulaires d'édition et fiches des joueurs sont exclus. Aucune archive brute ni donnée de compte n'est versionnée.

Le corpus est partiel : le classement compte les interventions attestées et non les actions effectivement réussies. Les connaissances sans utilisation sont séparées. Les preuves textuelles doivent être validées dans data/techniques/connaissances.json (voir format ci-dessous). Ne pas les déduire d'une simple mention.

Pour ajouter des archives sans les publier : déposer les exports dans .local-techniques/archives/ puis npm run techniques:import ; les résultats locaux sont ajoutés au corpus existant après dédoublonnage. Les exports fusionnés sans identifiants sont signalés pour contrôle.

Preuve textuelle : kind (connaissance ou usage-texte), actor {name, profileId facultatif}, message (ID numérique), url (RP original), year facultatif, technique {id numérique facultatif, category, name, rank facultatif, description facultative}, note (justification narrative), reviewed: true.

Tests : npm run techniques:test.
