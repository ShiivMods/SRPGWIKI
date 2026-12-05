# Techniques RP : prototype local, non autorisé à la publication

Le dépôt GitHub est public. Cette branche ne contient aucune donnée nouvelle extraite des techniques SRPG, uniquement le moteur et des tests fictifs. Ne pas publier les archives, observations ou résultats du build local, ni effectuer de merge sans autorisation.

1. Déposer les exports JSON ou HTML de RPs publiés dans .local-techniques/archives/ à la racine.
2. npm run techniques:import génère .local-techniques/observations.json (remplacé à chaque import). Les exports fusionnés sans identifiants sont signalés dans review.
3. npm run techniques:dev ouvre http://127.0.0.1:3000 ; pages produites dans dist-techniques-local/, ignoré par Git. Arrêter le serveur Wiki habituel avant de lancer celui-ci.
4. npm run techniques:test vérifie les règles d'extraction et de comptage.

Les connaissances textuelles et les usages explicites décrits par le récit nécessitent une validation humaine dans .local-techniques/connaissances.json, tableau de preuves : kind (connaissance ou usage-texte), actor {name, profileId facultatif}, message (ID numérique), url (RP original), year facultatif, technique {id numérique facultatif, category, name, rank facultatif, description facultative}, note (justification narrative), reviewed: true. Utiliser l'identifiant officiel quand il est attesté ; sinon l'entrée reste distincte. Ne pas importer les techniques des formulaires d'édition ni les profils joueurs.

L'encyclopédie n'inclut que les techniques dont un usage est attesté. Les utilisateurs associés sont classés par nombre de messages RP distincts contenant la technique ; doublons d'archives et preuve textuelle d'un même message ne comptent pas deux fois. Une connaissance seule n'augmente pas le compteur. Une déclaration technique ne prouve pas la réussite d'une action, et les absences ne signifient pas que le personnage ignore la technique.

Le build standard ne lit pas les données locales et n'ajoute pas la rubrique Techniques. Le mode local refuse Vercel et CI. Aucun accès réseau dans l'importeur. Les catégories non reconnues sont conservées sous Autres catégories.
