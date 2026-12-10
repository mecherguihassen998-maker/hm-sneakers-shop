import { Categorie, Produit, Repere } from '../models/produit.model';

/** Textes repris mot pour mot de docs/COPY.md (section 12). Prix en millimes. */

export const CATEGORIES: readonly Categorie[] = [
  { id: 'basses', libelle: 'Basses', banniere: 'images/categories/basses.webp' },
  { id: 'montantes', libelle: 'Montantes', banniere: 'images/categories/montantes.webp' },
  { id: 'runners', libelle: 'Runners', banniere: 'images/categories/runners.webp' },
  { id: 'vetements', libelle: 'Vêtements', banniere: 'images/categories/vetements.webp' },
  { id: 'entretien', libelle: 'Entretien', banniere: 'images/categories/entretien.webp' },
];

/** Repères des photos de profil (pied droit, pointe à gauche), en % de l'image. */
const REPERES_BASSE: readonly Repere[] = [
  { libelle: 'Dessus', x: 42, y: 57, cote: 'gauche' },
  { libelle: 'Doublure', x: 79, y: 53, cote: 'droite' },
  { libelle: 'Semelle cousue', x: 56, y: 67, cote: 'droite' },
];
const REPERES_MONTANTE: readonly Repere[] = [
  { libelle: 'Dessus', x: 40, y: 56, cote: 'gauche' },
  { libelle: 'Col rembourré', x: 77, y: 40, cote: 'droite' },
  { libelle: 'Semelle cousue', x: 56, y: 66, cote: 'droite' },
];
const REPERES_RUNNER: readonly Repere[] = [
  { libelle: 'Dessus', x: 44, y: 56, cote: 'gauche' },
  { libelle: 'Empiècements', x: 80, y: 55, cote: 'droite' },
  { libelle: 'Semelle', x: 55, y: 66, cote: 'droite' },
];

const fabrication = 'Tunis, série de 120 paires';

export const PRODUITS: readonly Produit[] = [
  {
    id: 'court-01', nom: 'Court 01', categorie: 'basses', ordre: 1, enAvant: false,
    accroche: 'Cuir pleine fleur ivoire, gomme naturelle',
    description: 'Notre basse de référence. Un cuir pleine fleur ivoire, presque nu, qui prend la patine de vos trajets. La semelle en gomme naturelle est cousue sur tout le tour : elle se remplace, la paire reste.',
    prix: 289_000, stockInitial: 9, serie: 1,
    matieres: [
      { libelle: 'Dessus', valeur: 'Cuir pleine fleur tanné à Mateur' },
      { libelle: 'Doublure', valeur: 'Cuir de veau' },
      { libelle: 'Semelle', valeur: 'Gomme naturelle cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Baume incolore, une fois par mois' },
    ],
    image: 'images/produits/court-01.webp', imageDetail: 'images/produits/court-01-detail.webp',
    reperes: REPERES_BASSE,
  },
  {
    id: 'court-daim', nom: 'Court Daim', categorie: 'basses', ordre: 2, enAvant: true,
    accroche: 'Daim sable, liseré cuir cognac',
    description: 'Un daim couleur sable, doux au toucher, souligné d’un liseré de cuir cognac au talon. Pensée pour les étés au bord de la mer, elle se brosse plus qu’elle ne se lave.',
    prix: 265_000, stockInitial: 6, serie: 2,
    matieres: [
      { libelle: 'Dessus', valeur: 'Daim de veau' },
      { libelle: 'Doublure', valeur: 'Toile de coton' },
      { libelle: 'Semelle', valeur: 'Gomme crème cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Brosse à daim, imperméabilisant' },
    ],
    image: 'images/produits/court-daim.webp', imageDetail: 'images/produits/court-daim-detail.webp',
    reperes: REPERES_BASSE,
  },
  {
    id: 'court-noir', nom: 'Court Noir', categorie: 'basses', ordre: 3, enAvant: false,
    accroche: 'Cuir noir grainé, semelle crème',
    description: 'Un cuir noir au grain serré, une semelle crème : le contraste le plus simple et le plus sûr. La série de 120 paires est partie en trois semaines. Elle ne sera pas rééditée.',
    prix: 299_000, stockInitial: 0, serie: 3,
    matieres: [
      { libelle: 'Dessus', valeur: 'Cuir grainé noir' },
      { libelle: 'Doublure', valeur: 'Cuir de veau' },
      { libelle: 'Semelle', valeur: 'Gomme crème cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Cirage neutre' },
    ],
    image: 'images/produits/court-noir.webp', imageDetail: 'images/produits/court-noir-detail.webp',
    reperes: REPERES_BASSE,
  },
  {
    id: 'canvas-74', nom: 'Canvas 74', categorie: 'basses', ordre: 4, enAvant: false,
    accroche: 'Toile de coton écrue, renforts cuir vert forêt',
    description: 'La plus légère de la collection. Une toile de coton épaisse, écrue, renforcée de cuir vert forêt au talon et aux œillets. La paire des jours chauds.',
    prix: 219_000, stockInitial: 14, serie: 4,
    matieres: [
      { libelle: 'Dessus', valeur: 'Toile de coton 12 oz' },
      { libelle: 'Renforts', valeur: 'Cuir vert forêt' },
      { libelle: 'Semelle', valeur: 'Gomme naturelle vulcanisée' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Lavage à la main, eau froide' },
    ],
    image: 'images/produits/canvas-74.webp', imageDetail: 'images/produits/canvas-74-detail.webp',
    reperes: [
      { libelle: 'Toile', x: 42, y: 57, cote: 'gauche' },
      { libelle: 'Renfort cuir', x: 82, y: 54, cote: 'droite' },
      { libelle: 'Gomme vulcanisée', x: 56, y: 67, cote: 'droite' },
    ],
  },
  {
    id: 'atelier-mid', nom: 'Atelier Mid', categorie: 'montantes', ordre: 5, enAvant: true,
    accroche: 'Cuir terre cuite, montante',
    description: 'Une montante couleur terre cuite, comme une brique séchée au soleil en fin de journée. Le cuir est épais et se travaille avec le temps ; le col rembourré tient la cheville sans la serrer.',
    prix: 349_000, stockInitial: 4, serie: 5,
    matieres: [
      { libelle: 'Dessus', valeur: 'Cuir pleine fleur terre cuite' },
      { libelle: 'Doublure', valeur: 'Cuir de veau' },
      { libelle: 'Semelle', valeur: 'Gomme naturelle cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Baume nourrissant' },
    ],
    image: 'images/produits/atelier-mid.webp', imageDetail: 'images/produits/atelier-mid-detail.webp',
    reperes: REPERES_MONTANTE,
  },
  {
    id: 'mid-hiver', nom: 'Mid Hiver', categorie: 'montantes', ordre: 6, enAvant: false,
    accroche: 'Daim chocolat, doublure laine',
    description: 'Notre paire d’hiver. Un daim chocolat profond, une doublure en laine qui garde la chaleur, des lacets cirés couleur miel. Pour les matins froids du Nord.',
    prix: 369_000, stockInitial: 5, serie: 6,
    matieres: [
      { libelle: 'Dessus', valeur: 'Daim de veau chocolat' },
      { libelle: 'Doublure', valeur: 'Laine bouclée' },
      { libelle: 'Semelle', valeur: 'Gomme crantée cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Brosse à daim, imperméabilisant' },
    ],
    image: 'images/produits/mid-hiver.webp', imageDetail: 'images/produits/mid-hiver-detail.webp',
    reperes: [
      { libelle: 'Daim chocolat', x: 40, y: 56, cote: 'gauche' },
      { libelle: 'Laine bouclée', x: 79, y: 40, cote: 'droite' },
      { libelle: 'Gomme crantée', x: 56, y: 67, cote: 'droite' },
    ],
  },
  {
    id: 'duo-high', nom: 'Duo High', categorie: 'montantes', ordre: 7, enAvant: false,
    accroche: 'Cuir blanc et daim olive',
    description: 'Un cuir blanc net et un daim olive, en deux pièces qui se répondent. Une montante plus légère que l’Atelier Mid, pour toutes les saisons.',
    prix: 339_000, stockInitial: 3, serie: 7,
    matieres: [
      { libelle: 'Dessus', valeur: 'Cuir pleine fleur blanc et daim olive' },
      { libelle: 'Doublure', valeur: 'Toile de coton' },
      { libelle: 'Semelle', valeur: 'Gomme naturelle cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Baume incolore et brosse à daim' },
    ],
    image: 'images/produits/duo-high.webp', imageDetail: 'images/produits/duo-high-detail.webp',
    reperes: [
      { libelle: 'Cuir blanc', x: 40, y: 57, cote: 'gauche' },
      { libelle: 'Daim olive', x: 80, y: 47, cote: 'droite' },
      { libelle: 'Semelle cousue', x: 56, y: 66, cote: 'droite' },
    ],
  },
  {
    id: 'runner-08', nom: 'Runner 08', categorie: 'runners', ordre: 8, enAvant: false,
    accroche: 'Maille beige et daim sable',
    description: 'Une runner pour marcher toute la journée. Une maille respirante beige, des empiècements de daim sable, une semelle en mousse légère sous une gomme cousue.',
    prix: 315_000, stockInitial: 7, serie: 8,
    matieres: [
      { libelle: 'Dessus', valeur: 'Maille technique et daim' },
      { libelle: 'Doublure', valeur: 'Maille' },
      { libelle: 'Semelle', valeur: 'Mousse EVA et gomme cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Brosse douce, eau froide' },
    ],
    image: 'images/produits/runner-08.webp', imageDetail: 'images/produits/runner-08-detail.webp',
    reperes: REPERES_RUNNER,
  },
  {
    id: 'ripstop-09', nom: 'Ripstop 09', categorie: 'runners', ordre: 9, enAvant: false,
    accroche: 'Gris pierre et ocre',
    description: 'Le gris de la pierre et l’ocre du désert du Sud. Une runner aux lignes basses, avec un daim ocre qui marque le talon et la pointe.',
    prix: 329_000, stockInitial: 2, serie: 9,
    matieres: [
      { libelle: 'Dessus', valeur: 'Nylon ripstop et daim ocre' },
      { libelle: 'Doublure', valeur: 'Maille' },
      { libelle: 'Semelle', valeur: 'Mousse EVA et gomme cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Brosse douce' },
    ],
    image: 'images/produits/ripstop-09.webp', imageDetail: 'images/produits/ripstop-09-detail.webp',
    reperes: [
      { libelle: 'Nylon ripstop', x: 50, y: 56, cote: 'gauche' },
      { libelle: 'Daim ocre', x: 82, y: 56, cote: 'droite' },
      { libelle: 'Semelle', x: 56, y: 66, cote: 'droite' },
    ],
  },
  {
    id: 'stride-10', nom: 'Stride 10', categorie: 'runners', ordre: 10, enAvant: true,
    accroche: 'Vert sauge, semelle épaisse',
    description: 'Notre runner la plus aboutie. Un vert sauge doux, une semelle épaisse qui amortit chaque pas, des renforts en cuir aux points d’usure.',
    prix: 389_000, stockInitial: 6, serie: 10,
    matieres: [
      { libelle: 'Dessus', valeur: 'Maille et cuir sauge' },
      { libelle: 'Doublure', valeur: 'Maille' },
      { libelle: 'Semelle', valeur: 'Double densité et gomme cousue' },
      { libelle: 'Fabrication', valeur: fabrication },
      { libelle: 'Entretien', valeur: 'Brosse douce, baume sur le cuir' },
    ],
    image: 'images/produits/stride-10.webp', imageDetail: 'images/produits/stride-10-detail.webp',
    reperes: [
      { libelle: 'Maille sauge', x: 46, y: 55, cote: 'gauche' },
      { libelle: 'Renfort cuir', x: 82, y: 55, cote: 'droite' },
      { libelle: 'Double densité', x: 58, y: 66, cote: 'droite' },
    ],
  },
  {
    id: 'sweat-atelier', nom: 'Sweat Atelier', categorie: 'vetements', ordre: 11, enAvant: false,
    accroche: 'Molleton de coton brossé, écru',
    description: 'Un molleton épais de 400 g, brossé à l’intérieur, coupé large. Écru, sans logo, avec une seule étiquette cousue au col.',
    prix: 165_000, stockInitial: 12, serie: null,
    matieres: [
      { libelle: 'Matière', valeur: '100 % coton 400 g' },
      { libelle: 'Fabrication', valeur: 'Monastir' },
      { libelle: 'Entretien', valeur: 'Lavage à 30 °C, sur l’envers' },
    ],
    image: 'images/produits/sweat-atelier.webp', imageDetail: null, reperes: [],
  },
  {
    id: 'tee-semelle', nom: 'Tee Semelle', categorie: 'vetements', ordre: 12, enAvant: false,
    accroche: 'Coton épais 240 g, brun tabac',
    description: 'Un t-shirt au col serré qui garde sa forme lavage après lavage. Brun tabac, pour aller avec toutes les paires de la collection.',
    prix: 79_000, stockInitial: 20, serie: null,
    matieres: [
      { libelle: 'Matière', valeur: '100 % coton peigné 240 g' },
      { libelle: 'Fabrication', valeur: 'Monastir' },
      { libelle: 'Entretien', valeur: 'Lavage à 30 °C' },
    ],
    image: 'images/produits/tee-semelle.webp', imageDetail: null, reperes: [],
  },
  {
    id: 'veste-atelier', nom: 'Veste Atelier', categorie: 'vetements', ordre: 13, enAvant: false,
    accroche: 'Toile de coton bleu indigo, veste de travail',
    description: 'La veste de nos artisans, coupée pour la ville. Une toile de coton indigo qui s’éclaircit à l’usage, trois poches plaquées, des boutons en corozo.',
    prix: 229_000, stockInitial: 4, serie: null,
    matieres: [
      { libelle: 'Matière', valeur: 'Toile de coton 10 oz' },
      { libelle: 'Boutons', valeur: 'Corozo' },
      { libelle: 'Fabrication', valeur: 'Monastir' },
      { libelle: 'Entretien', valeur: 'Lavage à 30 °C, séchage à plat' },
    ],
    image: 'images/produits/veste-atelier.webp', imageDetail: null, reperes: [],
  },
  {
    id: 'casquette-six-pans', nom: 'Casquette Six Pans', categorie: 'vetements', ordre: 14, enAvant: false,
    accroche: 'Toile de coton sable, six pans',
    description: 'Une casquette six pans en toile sable, visière souple, fermeture par boucle en laiton. Sans logo, comme le reste.',
    prix: 69_000, stockInitial: 15, serie: null,
    matieres: [
      { libelle: 'Matière', valeur: 'Toile de coton' },
      { libelle: 'Boucle', valeur: 'Laiton' },
      { libelle: 'Fabrication', valeur: 'Tunis' },
      { libelle: 'Entretien', valeur: 'Brossage à sec' },
    ],
    image: 'images/produits/casquette-six-pans.webp', imageDetail: null, reperes: [],
  },
  {
    id: 'kit-entretien', nom: 'Kit d’entretien cuir', categorie: 'entretien', ordre: 15, enAvant: false,
    accroche: 'Brosse en crin, baume, chiffon',
    description: 'Tout ce qu’il faut pour que vos paires en cuir vieillissent bien : une brosse en crin de cheval, un baume nourrissant incolore et un chiffon de coton.',
    prix: 59_000, stockInitial: 25, serie: null,
    matieres: [
      { libelle: 'Brosse', valeur: 'Crin de cheval et hêtre' },
      { libelle: 'Baume', valeur: 'Cire d’abeille et huile' },
      { libelle: 'Chiffon', valeur: 'Coton' },
    ],
    image: 'images/produits/kit-entretien.webp', imageDetail: null, reperes: [],
  },
  {
    id: 'lacets-cires', nom: 'Lacets cirés', categorie: 'entretien', ordre: 16, enAvant: false,
    accroche: 'Coton ciré, 120 cm, miel',
    description: 'Des lacets en coton ciré qui ne se défont pas. Couleur miel, longueur 120 cm, pour toutes les paires de la collection.',
    prix: 25_000, stockInitial: 40, serie: null,
    matieres: [
      { libelle: 'Matière', valeur: 'Coton ciré' },
      { libelle: 'Embouts', valeur: 'Métal' },
      { libelle: 'Longueur', valeur: '120 cm' },
    ],
    image: 'images/produits/lacets-cires.webp', imageDetail: null, reperes: [],
  },
  {
    id: 'brosse-daim', nom: 'Brosse à daim', categorie: 'entretien', ordre: 17, enAvant: false,
    accroche: 'Laiton et crêpe naturel',
    description: 'Une brosse à deux faces pour relever le daim : le laiton pour les taches, le crêpe pour redonner le velours.',
    prix: 35_000, stockInitial: 18, serie: null,
    matieres: [
      { libelle: 'Poils', valeur: 'Laiton et crêpe naturel' },
      { libelle: 'Manche', valeur: 'Hêtre' },
    ],
    image: 'images/produits/brosse-daim.webp', imageDetail: null, reperes: [],
  },
];
