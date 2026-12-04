# Défi CGI — Le Casino du Temps (guide pour le jury)

Projet : Musée des Réussites de l'Humanité (1950–2046), binôme BUT Info Calais.
Site : https://fullstackduo.jrcan.dev · Dépôt : https://github.com/alexisbln/FullstackDuo_nuit_info

## 0. Sujet principal : la fresque 1950 → 2046
Frise de 37 fiches triées par date, tous les événements présentés comme des souvenirs du futur (nous revenons de 2046), avec une ligne « Source » quand elle existe et un repère « Vous êtes ici : décembre 2026 » (bouton « Aller à aujourd'hui »). Faits de 2026 vérifiés en ligne le 4 décembre 2026.

## 1. Où se trouve la fonctionnalité, comment l'utiliser
- Dernière fiche de la frise (« 🎰 Casino du Temps »), ou badge « 🪙 Jetons » au-dessus de la frise.
- Pour tout voir vite : bouton « ⚡ Démarrage rapide (démo) » (+40 jetons, une seule fois).
- Parcours conseillé : choisir un booster → lire le détail des probabilités → miser sur une salle → ouvrir le paquet → lire l'explication du croupier → tourner la Roue du Temps → faire un duel → retrouver ses cartes sur la frise (cadre doré pour les cartes dorées).

## 2. Mécanique casino retenue et valeur apportée
TCG à boosters : chacun des 37 événements de la frise est une carte (4 raretés, cartes dorées). Boosters, mises, jackpot 7-7-7, pitié, roue du jour, duel du croupier. Les jetons (fictifs) se gagnent en lisant les fiches, au quiz et dans les jeux : collectionner pousse à lire la frise et à réviser la chronologie. Chaque fiche affiche l'état de sa carte. Aucun argent réel.

## 3. L'intelligence artificielle
Le « Croupier-Conservateur » : algorithme adaptatif embarqué (aucune API, aucun modèle distant, aucune donnée envoyée).
- tirage pondéré par l'album (les cartes manquantes et la salle la plus incomplète sont favorisées) ;
- pitié par rareté ;
- bluff adaptatif : il apprend si vous suivez ses conseils (mises et duels) et bluffe d'autant plus ; il ne conseille jamais une mise refusée ;
- mises à cote réelle, calculées sur les probabilités exactes (énumération des 46 620 paquets ordonnés possibles) ;
- Roue du Temps réglée selon vos jetons (plus généreuse quand vous êtes à sec) ;
- explication de chaque tirage et profil du joueur affichés.
Code : `cardWeight`, `drawPack`, `packStats`, `adviceView`, `betGain`, `bluffProbability`, `wheelOdds` dans `assets/js/app.js`.

## 4. Références casino supplémentaires
Jetons, boosters, jackpot 7-7-7, croupier qui bluffe, mises à cote, pitié, roue de la fortune, duel truqué, marché du croupier, son de machine à sous (désactivé par défaut), easter egg (taper 7 7 7 hors d'un champ de saisie : +7 jetons), page 404 « La banque a sauté » (`404.php`), mode démo.

## 5. Lancer le projet
Site en ligne : https://fullstackduo.jrcan.dev — ou en local : `php -S localhost:8000` à la racine, puis http://localhost:8000. Simulation d'équilibrage : `node tools/simulate.js`.
