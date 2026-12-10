# AGENTS.md — Règles impératives du Wiki SRPG

## 1. Périmètre et branches
- Travailler sur dev, sauf instruction explicite contraire. Ne fusionner main que sur demande, après contrôles de non-régression.
- Lire ce fichier avant toute intégration, correction ou audit. Les décisions explicites ultérieures de l'auteur priment.
- Prendre comme référence les analyses originales validées (notamment Kyoko, Emi, Eiko, Masashi), sans reproduire leurs éventuelles erreurs ni centrer les autres personnages sur Kyoko.
- Ne jamais remplacer une analyse approfondie par un résumé générique. Ne pas supprimer du contenu pertinent pour uniformiser la longueur.

## 2. Sources et canon
- Inventorier le JSON transmis et le comparer à l'index officiel du personnage (topic 1337 et index individuel applicable). Dédupliquer par identifiant de sujet, distinguer sujets, posts et participations.
- Lire chaque RP disponible intégralement, y compris les interventions des partenaires nécessaires à la compréhension. Ne pas inventer le contenu inaccessible.
- Tenir un registre des RP manquants, bloqués ou incomplets et fournir le script de récupération adapté si nécessaire. Ne pas afficher les vérifications techniques de corpus dans la fiche publique.
- Distinguer faits attestés, propos de personnages, hypothèses interprétatives et informations inconnues. Associer les événements importants à leurs références RP.
- Ne jamais intégrer les épilogues imaginés ensemble au canon. Ne pas supposer de fin, décès, couple, filiation, diagnostic, titre ou pouvoir non attesté.
- Respecter les identités, alias et titres. Chihiro = Miwaku Okasan ; Asae et Kazuko sont d'autres titulaires du titre Okasan. Utiliser les identifiants canoniques dans les relations.
- Vérifier les informations de profil, avatars, Nindō, sexe, âge, poids, taille et affiliations. Ne rien compléter par invention.

## 3. Structure éditoriale obligatoire
Conserver les douze sections principales et les composants visuels du modèle existant, dans cet ordre :
1. Résumé : synthèse autonome de l'identité, du parcours et de ses enjeux.
2. Biographie : organisée en ères chronologiques, avec sous-sections thématiques lisibles et contribution de chaque RP, même mineur. Chaque RP doit être intégré au récit avec une référence valide ; ne pas créer un catalogue répétitif de titres.
3. Personnalité : évolution psychologique, contradictions, comportements et motivations attestées.
4. Idéologie et philosophie : huit axes communs, évolution par ère et justification des changements.
5. Relations : nature, évolution, réciprocité et importance des liens ; ne pas gommer les sentiments attestés ni en inventer.
6. Capacités et compétences : pouvoirs réellement attestés, limites, distinctions entre possession, maîtrise et usage.
7. Appartenances et fonctions : chronologie des camps, fonctions, ruptures et statut connu.
8. Symbolisme et construction narrative : motifs récurrents, style, procédés et fonction dans le récit.
9. Place dans le lore : contribution réelle, sans inflation de l'importance.
10. Intrigues en cours : arcs ouverts, éléments non résolus, sans spéculation présentée comme canon.
11. Conclusion : analyse critique de l'arc observable, pas une fin inventée.
12. Évaluation narrative : tableau complet et justification distincte de chacun des douze critères.

La note moyenne reste visible en haut de la fiche, l'évaluation détaillée en bas. Ne pas réintroduire de rubrique publique « Vérification du corpus » ou « Technique » supprimée par l'auteur. La liste des personnages ne doit pas afficher la catégorie Notes narratives. Le tri doit exploiter le total exact sur 120, caché de la liste, avec ordre inverse cohérent.

## 4. Chronologie et graphiques
- Kakusei = an 0 ; dates antérieures négatives, dates postérieures positives. Ne pas confondre âge du profil, âge en flashback, date de publication et date diégétique.
- Dater à partir des preuves et recoupements ; indiquer les estimations. Ne pas fabriquer une année précise pour remplir un graphique.
- Les ères sont des phases narratives, non des années obligatoirement distinctes. Conserver plusieurs ères d'une même année sans dupliquer les points annuels ; respecter le schéma year/historicalYear existant.
- Vérifier que la somme des RP par ère correspond au corpus étudié et que chaque RP est affecté une fois.
- Maintenir les courbes psychologiques, schémas, répartition des RP et graphiques idéologiques. Huit axes sur 10 : humanisme, liberté, ordre, loyauté, pragmatisme, radicalisme, transcendance, collectivisme. Les scores sont des interprétations argumentées, pas des faits objectifs.
- Distinguer strictement l'Empire Hattori (ou Empire Kumojin), puissance shinobi pré-Kakusei, et l'Empire de Teikoku fondé par Borodari après le Kakusei à partir de la population civile. Après le Kakusei, Kumo est un royaume, pas un empire. Une relation diplomatique, une dépendance ou une coopération ne constitue pas un ralliement à Teikoku. Aucune affiliation post-Kakusei ne doit être déduite automatiquement d'une affiliation passée ; préciser l'entité et la période dans les groupes relationnels, les profils et les récits.

## 4 bis. Appartenances normalisées (obligatoire pour tous les personnages)
- Pré-Kakusei : Konoha, Kiri, Kumo, Nukenin, Civil, Rihatsu, Inconnu. Valeurs exactes, aucune autre catégorie. Utiliser la dernière appartenance pré-Kakusei attestée ; conserver les transitions antérieures dans la biographie et les données historiques.
- Post-Kakusei : Empire Teikoku, Rebellion, Royaume Hattori, Indépendant, Inconnu. Valeurs exactes. Inconnu correspond à une appartenance non renseignée, y compris si aucun devenir post-Kakusei n'est attesté.
- Renseigner explicitement `preKakuseiCamp` et `postKakuseiCamp` dans chaque profil principal ou secondaire. Ne jamais déduire une affiliation politique du clan, du nom, d'une captivité, d'une mission ou d'une ancienne allégeance. Si une appartenance n'est pas renseignée, utiliser explicitement Inconnu pour la période concernée. Une valeur absente, null ou hors liste bloque la validation.
- Affichage uniforme : une seule ligne Appartenance avec les deux valeurs dans l'ordre chronologique, sans répéter les mentions Pré-Kakusei et Post-Kakusei. Le catalogue filtre par appartenance politique et non par clan. Les anciennes chaînes d'affiliation et les nuances du parcours restent conservées dans les sources et les biographies.
- Ne pas confondre Kumo avant le Kakusei et Royaume Hattori après celui-ci, ni l'ancien Empire Hattori avec Empire Teikoku. Un civil autonome après le Kakusei peut être classé Indépendant si son autonomie est attestée ; sinon Inconnu.

## 5. Évaluation narrative
Utiliser exactement les douze clés de narrative.json :
- Construction du personnage
- Cohérence psychologique
- Évolution idéologique
- Profondeur psychologique
- Qualité des relations
- Complexité morale
- Originalité
- Symbolisme
- Qualité d’écriture
- Intégration au lore
- Impact narratif
- Construction de l’arc narratif à ce jour

Notes sur 10, moyenne arithmétique non pondérée sur douze, arrondie au dixième uniquement pour l'affichage. Justifier chaque note individuellement avec les forces et limites spécifiques au personnage. Ne pas récompenser le volume de RP, la mort ou le statut de personnage majeur ; ne pas pénaliser une intrigue ouverte. Le dernier critère évalue la progression et l'articulation des étapes à ce jour. Ne pas réévaluer arbitrairement une fiche validée pour des raisons de format.

## 6. Relations et encyclopédie
- Vérifier cible, nom, groupe, réseau et chronologie des liens ; éviter doublons d'alias. Les fiches secondaires ne deviennent pas des personnages principaux dans la recherche.
- Conserver les mini-avatars et les catégories relationnelles cohérentes. Ne pas inventer de portrait.
- Recenser uniquement les techniques utilisées de manière attestée, avec preuve RP/message, attribution exacte, rang et classification ; ne pas recopier une FT entière comme usages attestés. Distinguer armes nommées, techniques et effets non nommés.
- Ordre D, C, B, A, S, Kinjutsu. Affinités de base : Doton, Futon, Katon, Raiton, Suiton. Mokuton reste une affinité héréditaire Kirishitan. Katon-Hito et Katon Shiro sont des variantes du Katon. Respecter les classifications héréditaires validées. Aucun emoji pour les icônes de techniques.
- Ne pas réintroduire les utilisateurs/usages dans la vue globale si l'auteur les a retirés. Préserver les preuves internes nécessaires à la vérification.
- Les fiches techniques individuelles reprennent la navigation de l'encyclopédie : familles, catégories et variantes du Katon. Aucun catalogue global sur leur page d'entrée. Conserver les rubriques d'usages attestés et de connaissances distinctes, les effets visibles dans les cartes, le tri par rang, la recherche et les références RP personnelles. Les fiches de personnages secondaires n'ont pas de fiche technique individuelle.

## 7. Contrôles bloquants avant livraison
- [ ] Corpus comparé à l'index ; limites et sources manquantes déclarées.
- [ ] Tous les RP lus, chaque contribution intégrée et reliée à une référence valide ; couverture par ensemble d'identifiants, pas uniquement par comptage.
- [ ] Douze sections non vides, pas de titres dupliqués ni de sous-sections artificielles. Chaque ère récente ou nouvelle comporte sa propre introduction narrative avant ses sous-chapitres, avec les enjeux spécifiques de la période. Une date seule ne constitue jamais une introduction. Vérifier également les paragraphes affichés, pas uniquement la présence de descendants.
- [ ] Aucune méthodologie, note de relecture, indication de JSON/export/HRP ou métadonnée technique dans les pages publiques, y compris les encadrés d'identité, les ères et leurs descriptions. Conserver les incertitudes diégétiques, capacités et références RP ; déplacer les notes de travail vers docs/.
- [ ] Profil, références, coverage, narrative, ideology, relations et encyclopédie cohérents entre eux.
- [ ] Ères, années, graphiques et scores contrôlés ; douze justifications individuelles.
- [ ] Identités, liens, avatars et relations vérifiés.
- [ ] Appartenances pré et post-Kakusei renseignées et attestées pour chaque personnage principal et secondaire ; valeurs conformes aux listes de la section 4 bis, ordre chronologique respecté, absence d'inférence fondée uniquement sur le clan. Inconnu admis pour les deux périodes lorsqu'aucune appartenance n'est renseignée. Toute valeur absente, null ou hors liste bloque la validation. Ne pas approuver la mise en ligne d'une nouvelle fiche ou d'une fiche corrigée tant que ces deux champs ne sont pas conformes ; inscrire les cas historiques non résolus parmi les anomalies bloquant la validation éditoriale de la mise en ligne.
- [ ] Comparaison qualitative avec une fiche originale validée, pas seulement validation de schéma.
- [ ] npm run build, npm test et npm run techniques:test exécutés ; contrôler les pages générées et les régressions visuelles sur les fonctionnalités touchées.
- [ ] Diff relu : aucune suppression injustifiée, aucune modification hors périmètre, aucune donnée privée ou session d'authentification publiée.
- [ ] Rapport final : branche, fichiers, commits, résultats réels des tests, anomalies restantes et limites. Ne jamais prétendre avoir exécuté un test ou lu un RP sans preuve.

Si un contrôle ne peut être effectué, le marquer NON VÉRIFIÉ et ne pas annoncer un audit exhaustif ou une fiche validée. Un succès du build ne constitue pas une validation du canon.

## 8. État de référence de l'audit du 7 décembre 2026
Sur dev, avant ce fichier : trois commits d'avance sur main. Contrôle structurel de 16 fiches récentes (Sayuri, Kuro, Yuna, Hidemi, Kenshin, Akiko, Nowaki, Shizuka, Rin, Chizue, Okasan, Usagi, Soma, Ayaki, Soshi, Asae) : 446 références RP distinctes par fiche au total, nombres concordants avec les profils. Cela ne prouve pas l'exhaustivité par rapport aux sources originales ni la justesse des analyses. Les cinq dernières fiches ont les douze clés de notation correctes ; les justifications individuelles restent à étoffer notamment pour Usagi, Soshi, Soma et Ayaki. Le lien Kazuko vers Chihiro est corrigé vers miwaku-okasan. Le validateur éditorial existant contrôle sections vides et titres dupliqués, pas la qualité du texte. Exécution locale des tests non vérifiée lors de ce contrôle (clonage réseau indisponible). Ne pas considérer ces points comme une validation finale.

## 9. Nouveautés de l'accueil
- Les annonces sont éditoriales et destinées aux lecteurs, jamais produites automatiquement à partir des commits.
- Avant chaque merge vers main, proposer à l'auteur les annonces nouvelles ou modifiées, et obtenir sa validation explicite de la sélection et des formulations. Ne pas annoncer une fiche comme validée si elle ne l'est pas.
- Alimenter manuellement `data/news.json` sur dev (date réelle de modification, titre, description courte et lien interne facultatif). Pour une même date, placer les plus récentes en premier. Le site affiche au maximum les cinq dernières entrées. Conserver les annonces précédentes tant qu'elles sont pertinentes ; aucune obligation d'en ajouter à chaque merge.
- Les annonces préparées sur dev sont des propositions tant qu'elles n'ont pas été approuvées pour main.

## 10. Registre des illustrations de personnages
Les illustrations panoramiques (bannières) sont distinctes des avatars et mini-avatars. Avant de proposer une nouvelle illustration, consulter ce registre et vérifier les fichiers dans `assets/banners/`. Ne pas remplacer une illustration validée sans demande explicite de l'auteur.

- Format de référence : panoramique 3:1, WebP de préférence, nommé selon l'identifiant canonique du personnage (`assets/banners/<slug>.webp`). Le générateur détecte automatiquement le fichier.
- Mettre à jour ce registre à chaque nouvelle illustration validée. Distinguer une illustration validée en attente de dépôt d'un fichier effectivement présent dans le dépôt. La présence sur dev ne signifie pas que l'illustration est déjà en production.

État constaté sur dev le 10 décembre 2026 après audit : 16 fichiers de bannière présents et décodés par Chromium. La bannière Nowaki est conservée à son format original : ne pas la recadrer, l'étirer ni compléter artificiellement les côtés sans validation de l'auteur.

| Personnage | Fichier | État |
| --- | --- | --- |
| Chikara Kuro | `chikara-kuro.webp` | Présente et décodable |
| Chikara Shirona | `chikara-shirona.webp` | Présente et décodable |
| Gaikotsu Akiko | `gaikotsu-akiko.webp` | Présente et décodable |
| Gaikotsu Mai | `gaikotsu-mai.webp` | Présente et décodable |
| Hattori Masashi | `hattori-masashi.webp` | Présente et décodable |
| Kaguya Emi | `kaguya-emi.webp` | Présente et décodable |
| Kaguya Nowaki | `kaguya-nowaki.webp` | Présente et décodable ; format non panoramique |
| Kitto Daiki | `kitto-daiki.webp` | Présente et décodable |
| Kitto Jiken | `kitto-jiken.webp` | Présente et décodable |
| Kitto Kyoko | `kitto-kyoko.webp` | Présente et décodable |
| Mikito Tan | `mikito-tan.webp` | Présente et décodable |
| Miwaku Kazuko | `miwaku-kazuko.webp` | Présente et décodable |
| Miwaku Kohana | `miwaku-kohana.webp` | Présente et décodable |
| Red Monkey | `red-monkey.webp` | Présente et décodable |
| Uzumaki Kimino | `uzumaki-kimino.webp` | Présente et décodable |
| Uzumaki Miyuka | `uzumaki-miyuka.webp` | Présente et décodable |

## 11. Contrôle du rendu après relecture

- Exécuter également `npm run audit:structure` et `npm run audit:browser` sur les pages générées. Le navigateur vérifie le décodage de toutes les illustrations, les emplacements de graphiques, les erreurs JavaScript et les débordements en 1440 et 390 px.
- Examiner les rapports et les captures de l'artefact `wiki-audit`. Un workflow vert ne certifie pas l'identité des portraits, le canon ou la qualité des analyses. Les anomalies de dimension, les mini-avatars non fournis et les lacunes de source doivent être traités explicitement.
- Ne pas corriger mécaniquement une ère brève en ajoutant des titres artificiels. Préserver les compositions de réseau valides, les paragraphes, les références et les notes narratives existantes.
- Avant d'annoncer une relecture terminée, comparer les pages générées à une référence validée et consigner les vérifications réelles. Toute étape non réalisée demeure NON VÉRIFIÉE.
