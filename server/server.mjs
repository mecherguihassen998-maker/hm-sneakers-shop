// Serveur de la base de données HM Sneakers Shop.
// Lancement : `npm run serveur` (dans un deuxième terminal, à côté de `npm start`).
//
// Rien à installer : Node.js contient SQLite (module `node:sqlite`) et un serveur HTTP (`node:http`).
// La base est un seul fichier : server/data/hm-sneakers.db, créé au premier lancement.
//
// L'API est volontairement petite :
//   GET /api/sante          → { ok: true } si la base répond
//   GET /api/donnees        → toutes les données, au format attendu par Angular
//   PUT /api/donnees/:cle   → remplace une collection (comptes, commandes, panier, stock…)
//
// Angular garde le localStorage comme copie de secours : si ce serveur est arrêté,
// la boutique continue de marcher exactement comme avant.

import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const ici = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const FICHIER_BASE = process.env.HM_BASE ?? join(ici, 'data', 'hm-sneakers.db');
const TAILLE_MAX_REQUETE = 2 * 1024 * 1024; // 2 Mo, largement assez pour une démo.

// ---------------------------------------------------------------------------
// Ouverture de la base et création des tables (schema.sql)
// ---------------------------------------------------------------------------

if (FICHIER_BASE !== ':memory:') mkdirSync(dirname(FICHIER_BASE), { recursive: true });
const base = new DatabaseSync(FICHIER_BASE);
base.exec(readFileSync(join(ici, 'schema.sql'), 'utf8'));

/** Exécute `travail` dans une transaction : tout est enregistré, ou rien. */
function transaction(travail) {
  base.exec('BEGIN');
  try {
    travail();
    base.exec('COMMIT');
  } catch (erreur) {
    base.exec('ROLLBACK');
    throw erreur;
  }
}

/** Liste les lignes enfants d'une commande (lignes, historique…) dans l'ordre. */
function enfants(table, commandeId) {
  return base
    .prepare(`SELECT * FROM ${table} WHERE commande_id = ? ORDER BY position`)
    .all(commandeId);
}

// ---------------------------------------------------------------------------
// Lecture : tables SQL → objets JSON identiques à ceux du localStorage
// ---------------------------------------------------------------------------

const lire = {
  comptes: () =>
    base
      .prepare('SELECT * FROM comptes ORDER BY cree_le')
      .all()
      .map((c) => ({
        id: c.id,
        email: c.email,
        prenom: c.prenom,
        nom: c.nom,
        telephone: c.telephone,
        role: c.role,
        sel: c.sel,
        empreinte: c.empreinte,
        creeLe: c.cree_le,
      })),

  commandes: () =>
    base
      .prepare('SELECT * FROM commandes ORDER BY cree_le')
      .all()
      .map((c) => ({
        id: c.id,
        numero: c.numero,
        creeLe: c.cree_le,
        statut: c.statut,
        lignes: enfants('lignes_commande', c.id).map(versLigne),
        adresse: {
          nomComplet: c.adresse_nom_complet,
          adresse: c.adresse_rue,
          ville: c.adresse_ville,
          telephone: c.adresse_telephone,
        },
        sousTotal: c.sous_total,
        livraison: c.livraison,
        total: c.total,
        modePaiement: c.mode_paiement,
        tentatives: enfants('paiements', c.id).map((p) => ({
          derniersChiffres: p.derniers_chiffres,
          resultat: p.resultat,
          le: p.le,
        })),
        expireLe: c.expire_le,
        historique: enfants('historique_commande', c.id).map((h) =>
          h.par === null ? { statut: h.statut, le: h.le } : { statut: h.statut, le: h.le, par: h.par },
        ),
        clientId: c.client_id,
        livreurId: c.livreur_id,
        appels: enfants('appels', c.id).map((a) => ({ resultat: a.resultat, le: a.le, par: a.par })),
        passages: enfants('passages', c.id).map((p) => ({
          resultat: p.resultat,
          le: p.le,
          livreurId: p.livreur_id,
          montantAttendu: p.montant_attendu,
          montantEncaisse: p.montant_encaisse,
        })),
      })),

  panier: () => base.prepare('SELECT * FROM panier ORDER BY position').all().map(versLigne),

  stock: () =>
    Object.fromEntries(
      base
        .prepare('SELECT produit_id, quantite FROM stock')
        .all()
        .map((s) => [s.produit_id, s.quantite]),
    ),

  adresse: () => {
    const a = base.prepare('SELECT * FROM adresse_enregistree WHERE id = 1').get();
    return a
      ? { nomComplet: a.nom_complet, adresse: a.adresse, ville: a.ville, telephone: a.telephone }
      : null;
  },

  'echecs-connexion': () => {
    const parEmail = {};
    for (const e of base.prepare('SELECT email, le FROM echecs_connexion ORDER BY le').all()) {
      (parEmail[e.email] ??= []).push(e.le);
    }
    return parEmail;
  },
};

function versLigne(l) {
  return {
    cle: l.cle,
    produitId: l.produit_id,
    taille: l.taille,
    quantite: l.quantite,
    prixUnitaire: l.prix_unitaire,
    nom: l.nom,
    image: l.image,
  };
}

// ---------------------------------------------------------------------------
// Écriture : objets JSON envoyés par Angular → lignes dans les tables SQL
// Chaque collection est remplacée en entier, dans une transaction.
// ---------------------------------------------------------------------------

const ecrire = {
  comptes: (comptes) => {
    base.exec('DELETE FROM comptes');
    const inserer = base.prepare(
      `INSERT INTO comptes (id, email, prenom, nom, telephone, role, sel, empreinte, cree_le)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const c of liste(comptes)) {
      inserer.run(c.id, c.email, c.prenom, c.nom, c.telephone, c.role, c.sel, c.empreinte, c.creeLe);
    }
  },

  commandes: (commandes) => {
    // Les lignes, l'historique, les paiements, appels et passages partent avec (ON DELETE CASCADE).
    base.exec('DELETE FROM commandes');
    const commande = base.prepare(
      `INSERT INTO commandes (id, numero, cree_le, statut, client_id, livreur_id, mode_paiement,
         sous_total, livraison, total, expire_le,
         adresse_nom_complet, adresse_rue, adresse_ville, adresse_telephone)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const ligne = base.prepare(
      `INSERT INTO lignes_commande (commande_id, position, cle, produit_id, taille, quantite, prix_unitaire, nom, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const etape = base.prepare(
      'INSERT INTO historique_commande (commande_id, position, statut, le, par) VALUES (?, ?, ?, ?, ?)',
    );
    const paiement = base.prepare(
      'INSERT INTO paiements (commande_id, position, derniers_chiffres, resultat, le) VALUES (?, ?, ?, ?, ?)',
    );
    const appel = base.prepare(
      'INSERT INTO appels (commande_id, position, resultat, le, par) VALUES (?, ?, ?, ?, ?)',
    );
    const passage = base.prepare(
      `INSERT INTO passages (commande_id, position, resultat, le, livreur_id, montant_attendu, montant_encaisse)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );

    for (const c of liste(commandes)) {
      const a = c.adresse ?? {};
      commande.run(
        c.id, c.numero, c.creeLe, c.statut, c.clientId ?? null, c.livreurId ?? null,
        c.modePaiement ?? null, c.sousTotal, c.livraison, c.total, c.expireLe ?? null,
        a.nomComplet ?? '', a.adresse ?? '', a.ville ?? '', a.telephone ?? '',
      );
      liste(c.lignes).forEach((l, i) =>
        ligne.run(c.id, i, l.cle, l.produitId, l.taille ?? null, l.quantite, l.prixUnitaire, l.nom, l.image),
      );
      liste(c.historique).forEach((h, i) => etape.run(c.id, i, h.statut, h.le, h.par ?? null));
      liste(c.tentatives).forEach((p, i) => paiement.run(c.id, i, p.derniersChiffres, p.resultat, p.le));
      liste(c.appels).forEach((x, i) => appel.run(c.id, i, x.resultat, x.le, x.par));
      liste(c.passages).forEach((p, i) =>
        passage.run(c.id, i, p.resultat, p.le, p.livreurId, p.montantAttendu, p.montantEncaisse),
      );
    }
  },

  panier: (lignes) => {
    base.exec('DELETE FROM panier');
    const inserer = base.prepare(
      `INSERT INTO panier (position, cle, produit_id, taille, quantite, prix_unitaire, nom, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    liste(lignes).forEach((l, i) =>
      inserer.run(i, l.cle, l.produitId, l.taille ?? null, l.quantite, l.prixUnitaire, l.nom, l.image),
    );
  },

  stock: (stock) => {
    base.exec('DELETE FROM stock');
    const inserer = base.prepare('INSERT INTO stock (produit_id, quantite) VALUES (?, ?)');
    for (const [produitId, quantite] of Object.entries(objet(stock))) inserer.run(produitId, quantite);
  },

  adresse: (a) => {
    base.exec('DELETE FROM adresse_enregistree');
    if (a) {
      base
        .prepare('INSERT INTO adresse_enregistree (id, nom_complet, adresse, ville, telephone) VALUES (1, ?, ?, ?, ?)')
        .run(a.nomComplet, a.adresse, a.ville, a.telephone);
    }
  },

  'echecs-connexion': (parEmail) => {
    base.exec('DELETE FROM echecs_connexion');
    const inserer = base.prepare('INSERT INTO echecs_connexion (email, le) VALUES (?, ?)');
    for (const [email, dates] of Object.entries(objet(parEmail))) {
      for (const le of liste(dates)) inserer.run(email, le);
    }
  },
};

function liste(valeur) {
  return Array.isArray(valeur) ? valeur : [];
}

function objet(valeur) {
  return valeur && typeof valeur === 'object' && !Array.isArray(valeur) ? valeur : {};
}

// ---------------------------------------------------------------------------
// Serveur HTTP
// ---------------------------------------------------------------------------

function repondre(res, statut, corps) {
  res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(corps));
}

function lireCorps(req) {
  return new Promise((resoudre, rejeter) => {
    let taille = 0;
    const morceaux = [];
    req.on('data', (morceau) => {
      taille += morceau.length;
      if (taille > TAILLE_MAX_REQUETE) {
        rejeter(new Error('Requête trop grande'));
        req.destroy();
      } else {
        morceaux.push(morceau);
      }
    });
    req.on('end', () => resoudre(Buffer.concat(morceaux).toString('utf8')));
    req.on('error', rejeter);
  });
}

const serveur = createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');

  try {
    if (req.method === 'GET' && pathname === '/api/sante') {
      base.prepare('SELECT 1').get();
      return repondre(res, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/donnees') {
      const donnees = Object.fromEntries(Object.entries(lire).map(([cle, f]) => [cle, f()]));
      return repondre(res, 200, donnees);
    }

    const cle = pathname.startsWith('/api/donnees/')
      ? decodeURIComponent(pathname.slice('/api/donnees/'.length))
      : null;
    if (req.method === 'PUT' && cle !== null) {
      if (!Object.hasOwn(ecrire, cle)) return repondre(res, 404, { erreur: `Collection inconnue : ${cle}` });
      const valeur = JSON.parse(await lireCorps(req));
      transaction(() => ecrire[cle](valeur));
      return repondre(res, 200, { ok: true });
    }

    return repondre(res, 404, { erreur: 'Adresse inconnue' });
  } catch (erreur) {
    console.error(`[base] ${req.method} ${pathname} :`, erreur.message);
    return repondre(res, 400, { erreur: erreur.message });
  }
});

// Écoute seulement sur cette machine : la base n'est pas ouverte au réseau.
serveur.listen(PORT, '127.0.0.1', () => {
  console.log(`Base de données HM Sneakers prête : http://localhost:${PORT}/api/sante`);
  console.log(`Fichier SQLite : ${FICHIER_BASE}`);
});
