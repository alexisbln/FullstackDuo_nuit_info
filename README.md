# 🏛️ Musée des Réussites de l'Humanité (1950–2046) — Nuit de l'Info 2026

Frise chronologique interactive, cartes à collectionner, mode hors-ligne, traversée sous la Manche et boutique de sport adaptative. Projet du binôme **BUT Info Calais (Théo & Alexis)**.

| | |
|---|---|
| **Site** | https://fullstackduo.jrcan.dev (hébergement : jrcandev, PHP/MariaDB) |
| **Dépôt** | https://github.com/alexisbln/FullstackDuo_nuit_info |
| **Contact** | theo.duriez@etu.univ-littoral.fr · alexis-blouin@etu.univ-littoral.fr |
| **Pages utiles** | [Mentions légales & RGPD](https://fullstackduo.jrcan.dev/mentions-legales.php) · [Statistiques](https://fullstackduo.jrcan.dev/stats.php) · [Démo du loader Litha](https://fullstackduo.jrcan.dev/litha-demo.html) |

## Sommaire

1. [Lancer le projet](#lancer-le-projet)
2. [Structure du dépôt](#structure-du-dépôt)
3. [Sujet principal : la fresque 1950 → 2046](#sujet-principal--la-fresque-1950--2046)
4. [Défi Getlink Eurotunnel : traversée sous la Manche](#défi-getlink-eurotunnel--traversée-sous-la-manche)
5. [Défi Conforme by design (RGPD)](#défi-conforme-by-design-rgpd)
6. [Défi CGI : Le Casino du Temps](#défi-cgi--le-casino-du-temps)
7. [Défi Decathlon : RIDE & RUN](#défi-decathlon--ride--run)
8. [Défi Litha Coffee](#défi-litha-coffee)
9. [Choix techniques, difficultés et IA](#choix-techniques-difficultés-et-ia)

---

## Lancer le projet

```bash
php -S localhost:8000     # depuis la racine du projet (PHP 8.1+)
```

- Ouvrir http://localhost:8000 (musée) ou http://localhost:8000/produit.php (boutique RIDE & RUN).
- Les service workers exigent HTTPS ou `localhost`.
- Le dossier `data/` doit être inscriptible par PHP : il contient les statistiques et est protégé par un `.htaccess`.
- Pour la page 404 thématique sous Apache, ajouter à la racine : `ErrorDocument 404 /404.php`.
- Simulation d'équilibrage du casino : `node tools/simulate.js`.

Après une mise à jour du site, un navigateur qui l'a déjà visité peut garder l'ancienne version en cache. Utiliser `Ctrl+Shift+R` ou une fenêtre privée, ou augmenter `CACHE_NAME` dans `sw.js`.

## Structure du dépôt

```
├── index.php                 Musée : frise, casino, traversée, jeux
├── produit.php               Boutique RIDE & RUN (défi Decathlon)
├── stats.php                 Statistiques d'audience publiques
├── mentions-legales.php      Mentions légales FR/EN + registre des traitements
├── litha-demo.html           Démo du loader Litha Coffee
├── 404.php                   Page 404 « La banque a sauté »
├── sw.js                     Service worker (mode hors-ligne)
├── api/hit.php               Comptage de visites côté serveur (sans cookie)
├── includes/                 products.php, produit-header.php, produit-footer.php
├── catalogue/                18 fiches produit JSON (un fichier par produit)
├── data/                     stats.csv + .htaccess (accès direct refusé)
├── assets/
│   ├── css/                  style.css (musée), produit.css (boutique)
│   ├── js/                   app.js (musée), produit.js (boutique), loader Litha, thème
│   └── img/                  illustrations de la frise, du casino et des produits
├── tools/simulate.js         Simulation d'équilibrage du casino
└── GUIDE_JURY.md             Parcours conseillé pour le défi CGI
```

---

## Sujet principal : la fresque 1950 → 2046

Dans le scénario du sujet, nous revenons de 2046 : tous les événements de la frise sont des souvenirs du futur, présentés au même niveau.

- **37 fiches** triées par date, chacune avec son illustration, une ligne « Source » quand un organisme est identifiable, et un repère « Vous êtes ici : décembre 2026 » (bouton « 📍 Aller à aujourd'hui »).
- **Quatre salles** pour filtrer : Mobilité & Tunnel, Sport & Santé, Énergie & Climat, Numérique & Espace.
- **Bilingue FR/EN**, thème clair/sombre, texte agrandissable.
- **Ajouts 2016–2026** : ondes gravitationnelles et trou noir, tunnel du Saint-Gothard, vaccins à ARN messager, James Webb, ChatGPT, fusion au NIF, premier traitement CRISPR, Jeux de Paris 2024, EES aux frontières, Artemis II, Roadster de Tesla, Grand Paris Express.
- **Ajouts 2028–2039** : Artemis IV, Apophis, Jeux d'hiver 2030, objectif européen de 42,5 % de renouvelables, ITER.
- Faits de 2026 vérifiés en ligne le 4 décembre 2026 (NASA, Commission européenne, Société des grands projets, presse).
- Pour ajouter une fiche avec image : renseigner `img: "assets/img/xxx.png"` dans la fiche (`assets/js/app.js`) et ajouter le fichier à `IMAGES` dans `sw.js`.

---

## Défi Getlink Eurotunnel : traversée sous la Manche

**Où la lancer** : depuis la fiche 2046 « Le Chrono-Rail Opalin » (clic sur l'image ou « Embarquer dans le Chrono-Rail »). Le menu Eurotunnel s'ouvre sous la fiche. Le bouton « 🎲 Jeux en famille » ouvre le menu et les jeux sans lancer la traversée.

**Cohérence avec le musée** : la navette *est* le Chrono-Rail Opalin, la découverte de Théo & Alexis exposée en 2046. Le menu est rattaché à cette fiche et se déplace avec elle quand la frise est redessinée.

**Scénario automatique** : démo accélérée (2 min 20 = 35 min) avec barre de progression :

> remous → tunnel (mode sombre) → pause en famille → coupure réseau → contrôle britannique (EN) → retour réseau → sortie du tunnel → retour FR → arrivée

- « Retour à quai » arrête la démo et replie le menu.
- Chaque événement peut aussi être déclenché à la main et affiche un message clair (bandeau visuel + annonce vocale `aria-live`).
- Une ligne sous la barre annonce le prochain événement (« Prochain événement : tunnel dans environ 3 min »). Les remous font vibrer le téléphone si le navigateur le permet (jamais avec `prefers-reduced-motion`).
- Le mode tunnel et la langue des événements sont **temporaires** : ils ne remplacent pas le choix de l'utilisateur.

**Mode dégradé** : service worker (cache d'abord, mise à jour en arrière-plan, aucune erreur mise en cache), images de la frise pré-cachées, bandeau « hors-ligne » qui liste ce qui reste disponible.

**Pause en famille : « Le Passeport du Chrono-Rail »** : trois mini-jeux bilingues, 100 % hors-ligne, avec un passeport commun (un tampon par jeu terminé ; passeport complet = « Pilote du Chrono-Rail honoraire »).

| Jeu | Contenu |
|---|---|
| **Quiz** | 6 questions tirées au hasard parmi 12 (tunnel, musée, anglais, vrai/faux), un fait amusant après chaque réponse, rang final, meilleur score conservé si les préférences sont acceptées |
| **Memory FR/EN** | 6 paires mot français / mot anglais, annonces vocales, cartes utilisables au clavier |
| **Chasse au trésor** | 3 indices qui renvoient à des fiches de la frise ; un bouton « 🔎 C'est cette fiche ! » apparaît sur chaque fiche pendant la chasse |

**Accessibilité** : navigation clavier, lien d'évitement, focus visible, `aria-pressed` / `aria-expanded`, zones `aria-live`, `prefers-reduced-motion` et `prefers-color-scheme` respectés, texte agrandissable, contrastes AA.

---

## Défi Conforme by design (RGPD)

- **Aucun cookie, aucune ressource tierce.** Mesure d'audience maison côté serveur (`api/hit.php`) : date + page, sans IP ni identifiant, 13 mois maximum. Lecture publique : `stats.php`.
- **Bandeau de préférences** : « Accepter » et « Refuser » ont le même poids.
  - Accepter : préférences conservées dans `localStorage`.
  - Refuser : rien n'est conservé après la fermeture de l'onglet et les visites suivantes ne sont pas comptées (la page vue avant la réponse au bandeau a pu l'être : mesure anonyme, sans identifiant).
  - Le signal DNT est respecté.
- Partage : liens sortants simples vers X et LinkedIn, sans script.
- La boutique RIDE & RUN ne stocke rien : le panier est simulé en mémoire et disparaît au rechargement.
- Pages `mentions-legales.php` (bilingue FR/EN, registre des traitements inclus) et `stats.php`.

---

## Défi CGI : Le Casino du Temps

Un jeu de **cartes à collectionner façon TCG à boosters** : chacun des 37 événements de la frise est une carte. Aucun argent réel : les jetons se gagnent en lisant les fiches (+1), au quiz (+1) et avec les tampons du passeport (+4). Collectionner pousse à lire les fiches et à rejouer aux autres jeux.

> Un parcours guidé pour le jury est dans [`GUIDE_JURY.md`](GUIDE_JURY.md).

**Où le trouver** : la fiche « 🎰 Casino du Temps » est le dernier événement de la frise (bouton « Entrer au Casino du Temps » ou clic sur son image), ou le badge « 🪙 Jetons » au-dessus de la frise. « Quitter le casino » le replie. Un bouton « ⚡ +40 jetons » (une fois par appareil) permet de tout essayer sans attendre.

### Mécanique

- **Boosters** : un booster Chrono (toutes les salles), un booster par salle (ses cartes sont 3× plus probables) et un **booster gratuit** qui se recharge (1 toutes les 3 min, 2 en stock max). Chaque paquet contient 3 cartes à retourner.
- **Raretés** : commune, rare, épique, légendaire, plus des **cartes dorées** (8 % par carte, effet holographique, +2 jetons pour une dorée inédite).
- **Probabilités exactes** affichées avant l'ouverture, avec les compteurs de pitié.
- **Pitié** : rare+ après 3 paquets sans, épique+ après 8, légendaire après 15, dorée après 10.
- **Mise optionnelle** sur une salle (2 jetons rendus avec un gain à cote réelle si le paquet contient une carte de cette salle). Les paris trop sûrs sont refusés.
- **Jackpot** : une légendaire donne +5 jetons (7-7-7). Les doublons sont convertis en jetons.
- **Marché du croupier** : toute carte manquante peut s'acheter (commune 8, rare 14, épique 22, légendaire 36 jetons), donc l'album est toujours complétable. Une salle complète donne +10 jetons (une fois par salle).
- **Duel du croupier** : « cet événement est-il arrivé avant ou après celui-ci ? » (±1 jeton, 6 duels par jour), avec un indice que le croupier peut truquer. Ça fait réviser la chronologie.
- **Roue du Temps** : un tour gratuit par jour (+1, +2, +3, +5, +10 jetons ou un booster gratuit, converti en 4 jetons si le stock est plein).
- **Lien avec la frise** : chaque fiche affiche l'état de sa carte (non obtenue / obtenue ×n / dorée) et une carte dorée donne un cadre doré à sa fiche. L'album renvoie vers la fiche correspondante.
- **Extras** : son de machine à sous (désactivé par défaut), easter egg (taper **7 7 7** hors d'un champ de saisie : +7 jetons), page 404 « La banque a sauté ».

### Intelligence artificielle : le « Croupier-Conservateur »

Algorithme adaptatif **embarqué** : aucune API, aucun modèle distant, fonctionne hors-ligne, aucune donnée envoyée. Il fait huit choses :

1. **Tirage pondéré** : poids d'une carte = rareté (10 / 4 / 2 / 1) × (manquante 1,6 ; déjà possédée 0,35) × (salle la plus incomplète 1,5) × (salle du booster 3). L'album guide donc le tirage.
2. **Pitié par rareté** : il remplace la carte la plus faible du paquet par une carte du palier garanti quand le compteur est atteint.
3. **Bluff adaptatif** : il conseille une salle où miser et ment avec une probabilité de 35 % (album vide) à 15 % (album plein), ajustée par la **crédulité du joueur** (part de ses mises placées sur le conseil du croupier ; borné à 5–60 %). Après chaque paquet il révèle s'il bluffait. Il ne désigne jamais une salle dont la mise est refusée.
4. **Recommandation honnête** : il renvoie vers une fiche non lue de la salle la plus incomplète (lire = +1 jeton).
5. **Mises à cote réelle** : gain = `⌊2 × (1−p) / p × 0,95⌋`, où p est la probabilité exacte de la salle (marge de 5 % pour la maison). Si la cote tombe à 0, il refuse le pari.
6. **Duel truqué** : indice avant/après faux avec la même probabilité de bluff (mises et duels alimentent le même profil de crédulité).
7. **Transparence** : les probabilités affichées sont calculées **exactement** (énumération de tous les paquets ordonnés possibles : 37×36×35 = 46 620) avec les mêmes poids que le tirage. Le panneau « Comment fonctionne le croupier ? » affiche le profil qu'il a du joueur, et après chaque paquet il explique le tirage.
8. **Roue du Temps adaptative** : la taille de chaque segment est proportionnelle à sa probabilité exacte. Sous 10 jetons, le croupier rogne le segment « +1 » et gonfle les gros gains. Un joueur à sec gagne en moyenne plus à la roue.

Code : `cardWeight`, `drawPack`, `packStats`, `betGain`, `bluffProbability`, `newAdvice`, `adviceView`, `openPack`, `answerDuel`, `buyCard`, `wheelOdds`, `spinWheel` dans `assets/js/app.js`.

### Simulation d'équilibrage

`node tools/simulate.js` charge le vrai `assets/js/app.js` dans un faux navigateur et ouvre des paquets avec le vrai `openPack()` (`RUNS=300` pour plus de précision). Résultats sur 100 parties :

- compléter l'album avec des paquets Chrono : 42,4 paquets en moyenne (médiane 41, 90e centile 57) ;
- une légendaire dans 15,3 % des paquets ;
- session type (10 jetons de départ + 20 fiches lues + 3 tampons = 42 jetons, que des paquets Chrono) : album rempli en moyenne à 35,8 / 37, parce que doublons, jackpots, dorées et salles complètes rendent des jetons. L'économie est volontairement généreuse pour la démo ; elle se règle avec `JACKPOT_GAIN`, `SET_REWARD`, `FOIL_GAIN`, `DUPE_REFUND` ;
- le conseil du croupier ne désigne aucune salle refusée (0 cas sur 500 vérifiés) ;
- gain moyen de la roue : 2,70 jetons à partir de 10 jetons, 3,58 à sec (booster gratuit compté 4).

### RGPD du casino

Jetons, cartes, pitié, boosters gratuits et profil du croupier (`nuit2026_tokens`, `nuit2026_cards`, `nuit2026_pity`, `nuit2026_free`, `nuit2026_croupier`, `nuit2026_sets`, `nuit2026_duel`, `nuit2026_wheel`, `nuit2026_demo`, `nuit2026_egg777`) suivent le même régime que le score : `localStorage` seulement si l'utilisateur accepte, sinon `sessionStorage`. Tout est listé dans le registre de `mentions-legales.php`.

---

## Défi Decathlon : RIDE & RUN

Une boutique de sport, **`produit.php`**, dont les fiches s'adaptent au niveau de l'utilisateur : simples pour un débutant, techniques pour un expert. On y accède par le bouton « Salle Sport (Decathlon) » de l'en-tête du musée ou par la fiche « La Salle Sport : le défi Decathlon » de la frise. Un bouton « ← Retour au musée » ramène à la frise.

- **Catalogue** : 18 produits, un fichier JSON par produit dans `catalogue/`. `includes/products.php` lit tous les JSON du dossier, les normalise (titre, prix, remise, avis, coloris, tailles, stock, spécifications) et prévoit 2 produits de secours si le dossier est vide ou illisible.
- **Deux profils de lecture** :
  - *Débutant* : résumé en une phrase et quelques avantages.
  - *Expert* : spécifications techniques complètes (transmission, composition, poids, normes…).
  - Le profil passe automatiquement en *Expert* quand la recherche contient un terme technique (`SRAM`, `1x12`, `6061`, `carbone`, `élasthanne`…). Un bouton « Profil : Débutant / Expert » permet de choisir à la main.
- **Fiche produit** : fenêtre modale avec un niveau de lecture, des avis « débutant » et « expert », les spécifications et les tailles.
- **Autres fonctions** : recherche avec message si rien ne correspond, filtres « Tout / Vélos / Autres sports », mode « Lecture épurée », remises affichées (-14 %, -18 %…), notes et nombre d'avis, coloris et tailles avec les ruptures de stock barrées, panier simulé.
- **Accessibilité** : lien d'évitement, boîte de dialogue native `<dialog>`, `aria-label` sur les contrôles, cartes utilisables au clavier.
- **Intégration au musée** : la page charge aussi `assets/js/app.js` pour le comptage de visites (`api/hit.php`) et l'enregistrement du service worker.

Code : `produit.php`, `includes/products.php`, `assets/js/produit.js`, `assets/css/produit.css`.

---

## Défi Litha Coffee

Composant JavaScript autonome **litha-coffee-loader** : une fenêtre modale où une machine à café remplit un verre, en durée indéterminée ou avec une progression réelle de 0 à 100 %.

- Paquet npm : [fullstackduo-litha-coffee-loader](https://www.npmjs.com/package/fullstackduo-litha-coffee-loader) · Dépôt : [packages/litha-coffee-loader](https://github.com/alexisbln/FullstackDuo_nuit_info/tree/main/packages/litha-coffee-loader)
- Démo en ligne : https://fullstackduo.jrcan.dev/litha-demo.html (aussi accessible depuis le pied de page du musée).
- **Dans le musée** : copie du build UMD dans `assets/js/coffee-loader.umd.js`, appelée par `initLoader()` (`assets/js/app.js`). La progression suit le chargement réel des images ; le loader reste au moins 1,4 s, puis affiche « Votre café est prêt ! » et disparaît.
- Respecte `prefers-reduced-motion`, focus géré, page inerte pendant l'affichage.

---

## Choix techniques, difficultés et IA

- **JavaScript sans dépendance.** Textes FR/EN centralisés dans `I18N` (`assets/js/app.js`).
- **Difficulté principale** : concilier le mode hors-ligne et la mesure d'audience serveur. Le service worker met à jour en arrière-plan, donc le serveur reçoit toujours les visites quand le réseau répond.
- **Fusion des travaux** : le musée et la boutique ont été développés sur deux branches puis réunis. La boutique a ses propres fichiers (`produit.*`, `includes/produit-*`, `catalogue/`) pour ne pas entrer en conflit avec le musée.
- **Intelligence artificielle** : les images de la frise et du casino ont été générées avec Google Gemini. Le code a été produit avec Gemini, puis relu et corrigé avec Claude (Anthropic). Les choix finaux, les tests et l'intégration ont été faits par l'équipe. Origine des images produits : _à compléter_.
