# 🚴 RIDE & RUN — Défi Decathlon « Description Produit Caméléon »

Projet **FullstackDuo** (Théo Duriez & Alexis Blouin, BUT Informatique, IUT du Littoral Côte d'Opale, Calais) — Nuit de l'Info 2026.

Une sous-page « description de produit » qui **change de mise en page, de discours et de fonctionnalités** selon l'article : une paire de chaussettes et un vélo Gravel ne partagent pas le même moule, et chaque fiche s'adapte aussi au niveau du lecteur (débutant ou expert).

| | |
|---|---|
| **Page déployée** | https://fullstackduo.jrcan.dev/produit.php |
| **Code source** | https://github.com/alexisbln/FullstackDuo_nuit_info |
| **Fichiers du défi** | `produit.php` · `includes/products.php` · `assets/js/produit.js` · `assets/css/produit.css` · `catalogue/` |
| **Accès depuis le site principal** | Bouton « Salle Sport (Decathlon) » dans l'en-tête du musée, ou fiche « La Salle Sport : le défi Decathlon » de la frise |

## Lancer le projet

Le plus simple : ouvrir la page déployée ci-dessus. En local (PHP 8.1 ou plus), depuis la racine du dépôt :

```bash
git clone https://github.com/alexisbln/FullstackDuo_nuit_info
cd FullstackDuo_nuit_info
php -S localhost:8000
```

Puis ouvrir http://localhost:8000/produit.php. Aucune dépendance à installer (pas de npm, pas de base de données, pas de clé d'API).

## Ce que nous avons réalisé, niveau par niveau

### Niveau 1 : interface à géométrie variable

- **18 produits**, un fichier JSON par produit dans `catalogue/` (données issues de la base fournie par Decathlon pour le défi, à laquelle nous avons ajouté d'autres équipements).
- La fiche s'adapte au type d'article :
  - **Vélo Gravel** : transmission, composants, géométrie et tailles de cadre, préparation en atelier (contrôle, réglage transmission et freinage), disponibilité par taille.
  - **Chaussettes et petits articles** : choix de lots, tailles, matières, résistance.
- Les remises (-14 %, -18 %…), les notes, le nombre d'avis, les coloris et les ruptures de stock (barrées) sont lus dans les JSON.
- Si le dossier `catalogue/` est vide ou illisible, `includes/products.php` affiche 2 produits de secours : la page ne casse jamais.

### Niveau 2 : créativité UX et écosystème sportif

- **Guide des tailles** interactif dans la fiche (la taille choisie est rappelée).
- **Recommandation contextuelle d'accessoires** : sur un vélo, la fiche propose de compléter avec du textile ; sur un article textile, elle propose un équipement sportif.
- **Indice de réparabilité** affiché pour les articles concernés.
- **Recherche** avec message clair si rien ne correspond, filtres « Tout / Vélos / Autres sports », panier simulé.
- **Lien avec le thème national** : un bandeau « Archive & Culture » relie la boutique au musée des réussites.

### Niveau 3 : accessibilité augmentée et inclusivité

- **Fondamentaux** : lien d'évitement, balises sémantiques, boîte de dialogue native `<dialog>` pour la fiche produit, `aria-label` sur les contrôles, cartes utilisables au clavier, `aria-pressed` sur les boutons à bascule, visuels SVG avec alternative textuelle.
- **Mode « Lecture épurée »** (anti-surcharge cognitive) : un bouton masque les éléments secondaires pour ne garder que l'essentiel.
- **Synthèse audio du produit** : la fiche peut être lue à voix haute (titre, prix, résumé) grâce à la synthèse vocale du navigateur, sans service externe.

### Niveau 4 : personnalisation selon le niveau de l'utilisateur

- **Deux profils de lecture** :
  - *Débutant* : un résumé en une phrase et les avantages clés, en langage simple.
  - *Expert* : spécifications techniques complètes (transmission, composition, poids, normes…).
- Le profil passe **automatiquement en Expert** quand la recherche contient un terme technique (`SRAM`, `1x12`, `6061`, `carbone`, `élasthanne`…). Un bouton « Profil : Débutant / Expert » permet aussi de le choisir à la main.
- Dans la fiche, le texte d'explication change avec le niveau choisi, et les **avis clients sont séparés en « avis débutant » et « avis expert »**, avec un filtre.

## Choix techniques

- **PHP + JavaScript sans dépendance** : le serveur lit et normalise les JSON (titre, prix, remise, avis, coloris, tailles, stock, spécifications) ; le navigateur gère l'interface. Pas de framework, pas de CDN, aucune ressource tierce.
- **Un JSON par produit** : ajouter un article, c'est déposer un fichier dans `catalogue/`, sans toucher au code.
- **Données locales** : le panier est simulé en mémoire et disparaît au rechargement ; la boutique ne stocke rien sur l'appareil.
- **Hors-ligne** : la page profite du service worker du site principal.

## Usage de l'IA

- **Dans la boutique** : l'adaptation Débutant/Expert repose sur des **règles embarquées** (détection de termes techniques, contenus rédigés pour chaque niveau). Nous n'utilisons ni LLM ni API : c'est rapide, ça marche hors-ligne, aucune donnée n'est envoyée. Nous n'avons donc pas fait de vulgarisation générée en temps réel.
- **Pendant le développement** : le code a été produit avec Gemini, puis relu et corrigé avec Claude (Anthropic). Les choix finaux, les tests et l'intégration ont été faits par l'équipe.

## Difficultés rencontrées

- **Travail en parallèle** : le musée et la boutique ont été développés sur deux branches puis réunis. La boutique a ses propres fichiers (`produit.*`, `includes/produit-*`, `catalogue/`) pour éviter les conflits, et s'intègre au musée par un lien depuis la frise et par le comptage de visites commun.
- **Données hétérogènes** : les JSON Decathlon n'ont pas tous les mêmes champs (variantes, tailles, stocks, avis). `includes/products.php` les normalise et tolère les champs absents.
- **Adapter sans dupliquer** : plutôt que deux pages séparées, une seule fiche réorganise son contenu selon le produit et le niveau du lecteur.

## Pistes d'amélioration

Une vraie personnalisation par LLM (vulgarisation en temps réel, tri intelligent des avis), la photo réelle des produits, et un comparateur entre deux articles.
