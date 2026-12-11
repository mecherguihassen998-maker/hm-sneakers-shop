// Affiche le contenu de la base dans le terminal : `npm run base`
// Pratique pour montrer les tables sans installer de logiciel.
// Option : `npm run base -- commandes` pour une seule table.

import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const fichier = process.env.HM_BASE ?? join(dirname(fileURLToPath(import.meta.url)), 'data', 'hm-sneakers.db');
if (!existsSync(fichier)) {
  console.log('Pas encore de base. Lancez d’abord `npm run serveur`, puis ouvrez la boutique.');
  process.exit(0);
}

const base = new DatabaseSync(fichier, { readOnly: true });
const voulue = process.argv[2];
const tables = base
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")
  .all()
  .map((t) => t.name)
  .filter((nom) => !voulue || nom === voulue);

for (const table of tables) {
  const lignes = base.prepare(`SELECT * FROM ${table}`).all();
  console.log(`\n== ${table} (${lignes.length} ligne${lignes.length > 1 ? 's' : ''})`);
  // Les empreintes de mot de passe sont longues : on les raccourcit à l'affichage.
  const lisibles = lignes.map((l) =>
    Object.fromEntries(
      Object.entries(l).map(([k, v]) => [k, typeof v === 'string' && v.length > 24 ? v.slice(0, 21) + '…' : v]),
    ),
  );
  if (lisibles.length) console.table(lisibles);
}
