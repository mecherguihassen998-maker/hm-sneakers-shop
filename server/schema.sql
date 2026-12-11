-- Base de données HM Sneakers Shop (SQLite).
-- Créée automatiquement au premier lancement de `npm run serveur`, dans server/data/hm-sneakers.db.
-- Les montants sont en millimes (1 TND = 1000 millimes) : des entiers, jamais de virgule.
-- Les dates sont en millisecondes depuis 1970 (Date.now() côté Angular).

PRAGMA foreign_keys = ON;

-- Comptes : client, livreur ou admin (l'atelier). Jamais le mot de passe en clair.
CREATE TABLE IF NOT EXISTS comptes (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  prenom      TEXT NOT NULL,
  nom         TEXT NOT NULL,
  telephone   TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('client', 'livreur', 'admin')),
  sel         TEXT NOT NULL,
  empreinte   TEXT NOT NULL,
  cree_le     INTEGER NOT NULL
);

-- Commandes : une ligne par commande, l'adresse de livraison est recopiée dedans.
CREATE TABLE IF NOT EXISTS commandes (
  id                  TEXT PRIMARY KEY,
  numero              TEXT NOT NULL UNIQUE,
  cree_le             INTEGER NOT NULL,
  statut              TEXT NOT NULL,
  client_id           TEXT,  -- id d'un compte client (lien logique vers comptes.id)
  livreur_id          TEXT,  -- id d'un compte livreur (lien logique vers comptes.id)
  mode_paiement       TEXT CHECK (mode_paiement IN ('livraison', 'carte')),
  sous_total          INTEGER NOT NULL,
  livraison           INTEGER NOT NULL,
  total               INTEGER NOT NULL,
  expire_le           INTEGER,
  adresse_nom_complet TEXT NOT NULL,
  adresse_rue         TEXT NOT NULL,
  adresse_ville       TEXT NOT NULL,
  adresse_telephone   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_commandes_client  ON commandes (client_id);
CREATE INDEX IF NOT EXISTS idx_commandes_livreur ON commandes (livreur_id);

-- Articles de chaque commande (relation 1 commande → N lignes).
CREATE TABLE IF NOT EXISTS lignes_commande (
  commande_id    TEXT NOT NULL REFERENCES commandes (id) ON DELETE CASCADE,
  position       INTEGER NOT NULL,
  cle            TEXT NOT NULL,
  produit_id     TEXT NOT NULL,
  taille         INTEGER,
  quantite       INTEGER NOT NULL CHECK (quantite > 0),
  prix_unitaire  INTEGER NOT NULL,
  nom            TEXT NOT NULL,
  image          TEXT NOT NULL,
  PRIMARY KEY (commande_id, position)
);

-- Chaque changement de statut d'une commande, dans l'ordre.
CREATE TABLE IF NOT EXISTS historique_commande (
  commande_id  TEXT NOT NULL REFERENCES commandes (id) ON DELETE CASCADE,
  position     INTEGER NOT NULL,
  statut       TEXT NOT NULL,
  le           INTEGER NOT NULL,
  par          TEXT,
  PRIMARY KEY (commande_id, position)
);

-- Tentatives de paiement par carte : seulement les 4 derniers chiffres et le résultat.
CREATE TABLE IF NOT EXISTS paiements (
  commande_id       TEXT NOT NULL REFERENCES commandes (id) ON DELETE CASCADE,
  position          INTEGER NOT NULL,
  derniers_chiffres TEXT NOT NULL,
  resultat          TEXT NOT NULL CHECK (resultat IN ('acceptee', 'refusee')),
  le                INTEGER NOT NULL,
  PRIMARY KEY (commande_id, position)
);

-- Appels de confirmation (paiement à la livraison).
CREATE TABLE IF NOT EXISTS appels (
  commande_id  TEXT NOT NULL REFERENCES commandes (id) ON DELETE CASCADE,
  position     INTEGER NOT NULL,
  resultat     TEXT NOT NULL CHECK (resultat IN ('confirme', 'injoignable', 'annule')),
  le           INTEGER NOT NULL,
  par          TEXT NOT NULL,
  PRIMARY KEY (commande_id, position)
);

-- Passages du livreur chez le client.
CREATE TABLE IF NOT EXISTS passages (
  commande_id       TEXT NOT NULL REFERENCES commandes (id) ON DELETE CASCADE,
  position          INTEGER NOT NULL,
  resultat          TEXT NOT NULL CHECK (resultat IN ('livre', 'absent', 'refus')),
  le                INTEGER NOT NULL,
  livreur_id        TEXT NOT NULL,
  montant_attendu   INTEGER NOT NULL,
  montant_encaisse  INTEGER NOT NULL,
  PRIMARY KEY (commande_id, position)
);

-- Panier en cours.
CREATE TABLE IF NOT EXISTS panier (
  position       INTEGER PRIMARY KEY,
  cle            TEXT NOT NULL UNIQUE,
  produit_id     TEXT NOT NULL,
  taille         INTEGER,
  quantite       INTEGER NOT NULL CHECK (quantite > 0),
  prix_unitaire  INTEGER NOT NULL,
  nom            TEXT NOT NULL,
  image          TEXT NOT NULL
);

-- Stock restant de chaque produit.
CREATE TABLE IF NOT EXISTS stock (
  produit_id  TEXT PRIMARY KEY,
  quantite    INTEGER NOT NULL CHECK (quantite >= 0)
);

-- Dernière adresse de livraison saisie (une seule ligne).
CREATE TABLE IF NOT EXISTS adresse_enregistree (
  id           INTEGER PRIMARY KEY CHECK (id = 1),
  nom_complet  TEXT NOT NULL,
  adresse      TEXT NOT NULL,
  ville        TEXT NOT NULL,
  telephone    TEXT NOT NULL
);

-- Échecs de connexion récents, pour bloquer après trop d'essais.
CREATE TABLE IF NOT EXISTS echecs_connexion (
  email  TEXT NOT NULL,
  le     INTEGER NOT NULL
);
