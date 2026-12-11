# HM Sneakers Shop

Mini boutique en ligne, côté client, réalisée en Angular pour le M1 E-commerce & Cybernétique.
HM Sneakers Shop est une maison fictive de Tunis : des sneakers dessinées à l’atelier, cousues en séries numérotées de 120 paires.

> **Site pédagogique — aucun paiement réel.** Aucun produit n’est vendu et aucune donnée ne quitte le navigateur.

![Accueil](docs/captures/phase5-accueil-1440.png)

**En ligne :** https://hm-sneakers-shop.onrender.com (Render, site statique ; détails dans [docs/HEBERGEMENT.md](docs/HEBERGEMENT.md)).

## Lancer le projet

Il faut Node.js 22 ou plus récent.

```bash
npm install
npm start          # http://localhost:4200
npm test           # 62 tests unitaires (Vitest)
npm run build      # version de production dans dist/
```

Avec la base de données SQLite (facultatif, rien à installer), dans un deuxième terminal :

```bash
npm run serveur    # base SQLite + API sur http://localhost:3000
npm run base       # affiche le contenu des tables
```

Sans ce serveur, la boutique marche comme avant avec le `localStorage`. Voir [docs/BASE_DE_DONNEES.md](docs/BASE_DE_DONNEES.md).

## Ce que fait la boutique

| Page | Adresse | Ce qu’on y fait |
|---|---|---|
| Accueil | `/` | Photo de l’atelier, matières nommées sur la chaussure, modèles du moment, familles |
| Catalogue | `/catalogue` | Recherche (sans tenir compte des accents), filtre par famille, tri par prix ; le filtre se partage par lien |
| Produit | `/produit/:id` | Fiche matières, choix de la pointure (39 à 45), stock affiché, « Épuisé » à 0 |
| Panier | `/panier` | Quantités, retrait avec annulation, livraison offerte dès 400 DT |
| Commande | `/commande` | Adresse de livraison, formulaire réactif, erreurs en français |
| Paiement | `/paiement` | À la livraison (jusqu’à 500 DT) ou par carte |
| Passerelle | `/passerelle/:id` | « Atlas Pay », passerelle de carte simulée, session de 15 minutes |
| Confirmation | `/confirmation/:id` | Récapitulatif et statut |
| Mes commandes | `/commandes` | Historique du client connecté, statut de chaque commande, reprise du paiement, annulation |
| Connexion | `/connexion` | Connexion par e-mail ; chaque rôle arrive dans son espace |
| Inscription | `/inscription` | Création d’un compte client |
| Ma tournée | `/livreur` | Livreur : ses colis, appel du client, passage noté (livré, absent, refus), encaissement |
| Atelier | `/atelier` | Admin : tableau par étape, appels de confirmation, préparation, expédition vers un livreur, annulation |

## Comptes et rôles (repris de Darna Pâtisserie)

Trois rôles : **client**, **livreur**, **atelier** (admin). On se connecte avec son adresse e-mail ; une page réservée à un autre rôle renvoie vers son propre espace.

Comptes de démonstration (créés au premier lancement, mot de passe commun `Atelier2026`, affichés aussi sur la page de connexion) :

| Rôle | E-mail |
|---|---|
| Atelier (admin) | `atelier@hm-sneakers.example` |
| Livreur | `livreur.karim@hm-sneakers.example`, `livreur.sami@hm-sneakers.example` |
| Client | `client@hm-sneakers.example` |

- Le mot de passe n’est jamais stocké : seulement un sel aléatoire et l’empreinte SHA-256 (Web Crypto).
- 5 échecs sur un compte en 15 minutes bloquent ce compte 15 minutes ; même message que l’adresse existe ou non.
- Après la connexion, retour seulement vers une page du site (pas de redirection ouverte).
- Il faut un compte client pour commander ; chaque client ne voit que ses commandes.
- Cycle complet : `À confirmer` (appel) ou `Payée` → `En préparation` → `Expédiée` (confiée à un livreur) → `Livrée`, ou `Retournée` après un refus ou 3 absences. 3 appels sans réponse annulent la commande.

## Le paiement

- **À la livraison** : possible jusqu’à 500 DT. Au-delà, l’option est désactivée et la page explique pourquoi. La commande commence « À confirmer ».
- **Par carte**, sur la passerelle simulée :
  - `4242 4242 4242 4242` : paiement accepté, la commande passe « Payée » ;
  - `4000 0000 0000 0002` : paiement refusé, avec un message clair et la possibilité de réessayer ;
  - toute date future, tout CVV à 3 chiffres. Le numéro est vérifié avec la clé de Luhn.
- **Stock** : réservé quand la commande est validée, rendu si elle expire ou est annulée. Il ne descend jamais sous 0.
- **15 minutes** pour payer par carte (compte à rebours RxJS). Ensuite, la commande expire.
- **Double clic** : un seul paiement, grâce à une clé d’idempotence et au bouton verrouillé.
- **Aucun numéro de carte n’est enregistré** : seulement le résultat et les 4 derniers chiffres.
- Les statuts possibles et leurs transitions sont définis dans un seul fichier : `src/app/core/transitions.ts`.

Les 14 cas testés et leurs résultats sont dans [docs/TESTS_PAIEMENT.md](docs/TESTS_PAIEMENT.md).

## Limites, dites honnêtement

Sur Render, tout fonctionne dans le navigateur, sans serveur. Les produits viennent d’un fichier TypeScript ; le panier, le stock et les commandes sont gardés dans le `localStorage`. En local, `npm run serveur` ajoute une vraie base SQLite (11 tables), qui reste sur l’ordinateur qui la lance.
Une vraie boutique ne ferait pas confiance à la page pour dire « payé ». Elle attendrait la confirmation signée envoyée par le serveur de la passerelle (*webhook*), vérifierait le montant côté serveur, et garderait le stock dans une base de données partagée par tous les clients.
Ici, deux navigateurs différents ont chacun leur propre stock, et leurs propres comptes : la connexion est une démonstration, un vrai site vérifie le mot de passe sur son serveur.

## Organisation du code

```
src/app/
  core/         services : produits et stock, panier, commandes, paiement, transitions, gardes
  data/         les 17 produits et les 5 familles
  models/       types TypeScript (produit, panier, commande)
  shared/       composants réutilisables, pipe « tnd », validateurs de carte
  layout/       bandeau, en-tête, pied de page, tiroir panier, notifications
  pages/        une page par route, chargée à la demande
```

Les prix sont stockés en millimes (1 DT = 1000) pour éviter les erreurs d’arrondi.

## Documents

- [docs/CONCEPTS_ANGULAR.md](docs/CONCEPTS_ANGULAR.md) : chaque concept Angular utilisé et le fichier où le trouver.
- [docs/TESTS_PAIEMENT.md](docs/TESTS_PAIEMENT.md) : tests du paiement (OK / Partiel / KO).
- [docs/PROGRESS.md](docs/PROGRESS.md) : déroulé du projet, phase par phase.
- [docs/BASE_DE_DONNEES.md](docs/BASE_DE_DONNEES.md) : la base SQLite, ses tables et comment la montrer.
- [docs/HEBERGEMENT.md](docs/HEBERGEMENT.md) : mise en ligne sur Render et tests en ligne.
- `presentation/HM-Sneakers-Shop-oral.pptx` : la présentation de l’oral, avec les notes.
- [DESIGN.md](DESIGN.md) : le système de design « The Tech Pack ».
- `docs/captures/` : captures d’écran sur ordinateur (1440 px) et téléphone (390 px).

## Technique

Angular 22.3 (composants autonomes, signaux, `@if`/`@for`, routes chargées à la demande, formulaires réactifs), TypeScript strict, SCSS, RxJS, Motion pour les ressorts, Vitest pour les tests.
Polices auto-hébergées : Mona Sans et Martian Mono.
Les photos de produits sont générées par IA (prompts dans [docs/PROMPTS_PHOTOS.md](docs/PROMPTS_PHOTOS.md)).
