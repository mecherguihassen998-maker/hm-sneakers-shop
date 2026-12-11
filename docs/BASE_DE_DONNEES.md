# Base de données SQLite

La boutique peut enregistrer ses données dans une vraie base **SQLite**, en plus du `localStorage`.
Rien à installer : Node.js contient déjà SQLite (`node:sqlite`) et un serveur HTTP (`node:http`).

## Lancer

Deux terminaux, dans le dossier du projet :

```bash
npm run serveur    # terminal 1 : base + API sur http://localhost:3000
npm start          # terminal 2 : la boutique sur http://localhost:4200
```

Pour voir le contenu des tables dans le terminal :

```bash
npm run base               # toutes les tables
npm run base -- commandes  # une seule table
```

Le fichier de la base est `server/data/hm-sneakers.db`. Il est créé au premier lancement et n’est pas envoyé sur GitHub (`.gitignore`). On peut aussi l’ouvrir avec **DB Browser for SQLite** (gratuit) pour voir les tables et lancer des requêtes SQL.

Pour repartir de zéro : arrêter le serveur, supprimer le dossier `server/data/`, vider le `localStorage` du navigateur.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `server/schema.sql` | Création des 11 tables (clés primaires, contraintes `CHECK`, `ON DELETE CASCADE`). |
| `server/server.mjs` | Le serveur : ouvre la base, transforme les tables en JSON et le JSON en lignes SQL. |
| `server/afficher.mjs` | La commande `npm run base`. |
| `src/app/core/stockage.service.ts` | Côté Angular, le seul fichier qui lit et écrit les données. Il recopie chaque écriture dans la base. |
| `src/app/core/base-de-donnees.ts` | Au démarrage, demande les données à la base. Si elle ne répond pas, la boutique démarre sans elle. |
| `proxy.conf.json` | En développement, envoie les adresses `/api/...` de `localhost:4200` vers `localhost:3000`. |

## Les tables

| Table | Contenu |
|---|---|
| `comptes` | Clients, livreurs et atelier. Un sel et une empreinte SHA-256, jamais le mot de passe. |
| `commandes` | Une ligne par commande : statut, montants, mode de paiement, client, livreur, adresse. |
| `lignes_commande` | Les articles de chaque commande (1 commande → N lignes). |
| `historique_commande` | Chaque changement de statut, avec la date et qui l’a fait. |
| `paiements` | Tentatives de paiement par carte : seulement les 4 derniers chiffres et le résultat. |
| `appels` | Appels de confirmation (paiement à la livraison). |
| `passages` | Passages du livreur : livré, absent ou refus, montant encaissé. |
| `panier` | Le panier en cours. |
| `stock` | Le stock restant de chaque produit. |
| `adresse_enregistree` | La dernière adresse saisie (une seule ligne). |
| `echecs_connexion` | Essais de connexion ratés, pour bloquer après trop d’essais. |

Les montants sont en **millimes** (entiers : 265 000 = 265,000 DT). Les dates sont en millisecondes depuis 1970.

## Comment ça marche

1. Au démarrage, Angular appelle `GET /api/donnees` (1,5 seconde au plus).
2. Si la base a des données, elles remplacent la copie locale. Si elle est vide, les données déjà présentes dans le navigateur lui sont envoyées : rien n’est perdu.
3. Ensuite, chaque écriture va dans le `localStorage` **et** part vers `PUT /api/donnees/:cle`. Le serveur remplace la collection dans une **transaction** : tout est enregistré, ou rien.
4. La session (qui est connecté) reste dans chaque navigateur et ne va jamais dans la base.

Si le serveur est arrêté, ou sur Render où il n’y a pas de serveur, l’appel échoue et la boutique fonctionne avec le `localStorage` seul, comme avant. La console affiche alors une erreur 502 ou 404 pour cet appel : c’est normal.

## À dire à l’oral

> « Les services Angular passent tous par un seul service, `StockageService`. J’y ai branché une base SQLite servie par un petit serveur Node. Les données sont rangées dans 11 tables reliées entre elles. Le `localStorage` reste une copie de secours : si la base est arrêtée, le site marche quand même. En production, on garderait le même principe avec PostgreSQL ou MySQL, et le serveur vérifierait lui-même les mots de passe et les paiements. »

## Limites

- La base est sur l’ordinateur qui lance `npm run serveur`. Le site en ligne sur Render n’a pas de serveur : il reste sur le `localStorage`.
- Le serveur écoute seulement sur `127.0.0.1` : il n’est pas ouvert au réseau.
- C’est encore Angular qui décide (connexion, statuts, stock). Le serveur enregistre ce qu’on lui envoie, sans tout revérifier comme le ferait une vraie boutique.
