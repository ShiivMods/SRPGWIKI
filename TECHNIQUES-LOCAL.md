# Encyclopédie des techniques RP (branche expérimentale)

Ne pas fusionner cette branche dans main ou dev avant accord. Vercel : déploiements Git désactivés pour toutes les branches sauf main.

Lancer normalement : npm run dev. L'encyclopédie apparaît dans le menu, et une fiche technique est disponible sur chaque personnage.

Le premier corpus (data/techniques/corpus.json) est tiré des archives RP de Kyoko et Manjiro, y compris les interventions des autres participants. Les techniques sont dédupliquées par identifiant officiel, les preuves par message et technique. Les formulaires d'édition et fiches des joueurs sont exclus. Aucune archive brute ni donnée de compte n'est versionnée.

Le corpus est partiel : le classement compte les interventions attestées et non les actions effectivement réussies. Les connaissances sans utilisation sont séparées. Les preuves textuelles doivent être validées dans data/techniques/connaissances.json (voir format ci-dessous). Ne pas les déduire d'une simple mention.

Pour ajouter des archives sans les publier : déposer les exports dans .local-techniques/archives/ puis npm run techniques:import ; les résultats locaux sont ajoutés au corpus existant après dédoublonnage. Les exports fusionnés sans identifiants sont signalés pour contrôle.

Preuve textuelle : kind (connaissance ou usage-texte), actor {name, profileId facultatif}, message (ID numérique), url (RP original), year facultatif, technique {id numérique facultatif, category, name, rank facultatif, description facultative}, note (justification narrative), reviewed: true.

Tests : npm run techniques:test.
