# Progress — HM Sneakers Shop

| Phase | Status | Date |
|---|---|---|
| 0 · Vision interview | ✅ Done | 2026-12-10 |
| 1 · Message and copy | ✅ Done | 2026-12-10 |
| 2 · Design system | ✅ Done | 2026-12-10 |
| 2b · Photo prompts | ✅ Done (35 real photos in place) | 2026-12-10 |
| 3 · Hero prototypes | ✅ Done (brief + direct build) | 2026-12-10 |
| 4 · Project setup and data | ✅ Done | 2026-12-10 |
| 5 · Pages | ✅ Done | 2026-12-10 |
| 6 · Payment flow | ✅ Done (13 OK, 1 Partiel) | 2026-12-10 |
| 7 · Motion | ✅ Done | 2026-12-10 |
| 8 · Quality pass | ✅ Done | 2026-12-10 |
| 9 · PowerPoint | ✅ Done (11 slides) | 2026-12-10 |

---

## Phase 0 — Vision interview

**Result:** `docs/VISION.md`. Sneaker house with its own models, warm artisanal luxury, for design lovers. AI photos, expressive motion. COD up to 500 TND, delivery 7 TND, free from 400 TND.

### Comment l'expliquer au prof
Avant d'écrire la moindre ligne de code, j'ai fixé la vision du projet dans `docs/VISION.md` : le thème (une maison de sneakers qui dessine ses propres modèles), le public (les amateurs de design), l'ambiance (luxe artisanal chaleureux) et les règles de paiement (paiement à la livraison jusqu'à 500 DT, livraison 7 DT, offerte dès 400 DT). Il n'y a pas encore de concept Angular à cette étape. C'est la phase de cadrage, comme un cahier des charges : chaque choix technique et graphique qui suit (couleurs, polices, animations, règles métier dans les services) doit pouvoir se justifier par ce document. J'ai choisi des modèles inventés plutôt que de vraies marques pour éviter tout problème de droits sur les noms et les logos.

---

## Phase 1 — Message and copy

**Skills used:** `obviously-awesome` (positioning), then `storybrand-messaging` (BrandScript SB7).

**Result:** `docs/COPY.md`. It holds the positioning canvas, the BrandScript and the one-liner, plus the final French copy (« vous ») for the 8 pages, the simulated gateway, the drawer and the 404 page: every empty state, validation error, payment state and order status. It also lists the **17 products** (names, prices, stock, descriptions, materials sheets) that Phase 4 and the photo prompts will reuse word for word.

**Decisions:** hero A, « La rue, avec le soin de l'atelier. » · vouvoiement · subcategory « sneakers d'atelier » · no made-up customer reviews (authority comes from facts: materials sheet, series number, stitched sole).

### Comment l'expliquer au prof
Avant de dessiner, j'ai écrit tous les textes du site dans `docs/COPY.md`. J'ai d'abord positionné la boutique avec la méthode d'April Dunford (*Obviously Awesome*) : face à quelles alternatives le client nous compare (grandes marques, revendeurs Instagram, cordonniers), ce que nous sommes seuls à offrir, et pour qui. Puis j'ai construit le message avec le cadre StoryBrand : le client est le héros, la boutique est le guide, avec un plan en trois étapes et un appel à l'action clair. Ce n'est pas encore de l'Angular, mais ces textes alimenteront directement le code : les noms et prix des produits deviendront le fichier de données lu par `ProduitService`, et les messages d'erreur seront ceux affichés par les validateurs des formulaires réactifs. Écrire de vrais textes dès le départ évite le « lorem ipsum » et garantit que la maquette est testée avec du contenu réel.

---

## Phase 2 — Design direction and design system

**Skills used, in order:** `impeccable` (init → `PRODUCT.md`, then its direction round), `taste-skill` (palette and type deal), `top-design`, `apple-design`, `web-typography`, `refactoring-ui`.

**Result:**
- `PRODUCT.md`: product facts, WCAG 2.2 AA commitment.
- Visual world **« The Tech Pack »**: the factory spec sheet as proof of the positioning (callouts on the photos, spec tables, title block).
- Fonts **Mona Sans + Martian Mono** (mono only for data), palette **putty, ink & teal**, all text pairs AA-checked.
- `design/tokens.css`: colours, type scale with size-specific tracking and leading, spacing, radius, shadows, materials, easing, springs, z-index, plus reduced-motion, reduced-transparency and more-contrast variants.
- `DESIGN.md`: the system and its rules. `design/preview.html`: the specimen. Captures: `docs/captures/phase2-design-system-1440.png`, `phase2-design-system-375.png`.

**Changes made because a skill disagreed:** display capped at 6rem and tracking at −0.04em (impeccable over top-design); the hero eyebrow removed and the value list un-numbered in `COPY.md` (impeccable bans); no smooth-scroll library (taste-skill and accessibility).

### Comment l'expliquer au prof
J'ai construit un système de design avant les pages : toutes les valeurs visuelles (couleurs, tailles de texte, espacements, arrondis, ombres, courbes d'animation) sont des variables CSS dans `design/tokens.css`. Dans Angular, ce fichier deviendra une feuille SCSS globale, et chaque composant utilisera ces variables au lieu de valeurs codées en dur. Changer une couleur à un seul endroit la change donc partout, et l'interface reste cohérente. Chaque choix est justifié : la police Mona Sans a un axe de largeur qui donne des titres larges et des étiquettes étroites, Martian Mono sert uniquement aux données (prix, numéros de série), comme sur une fiche technique d'usine. Les contrastes respectent la norme WCAG AA (au moins 4,5:1 pour le texte), et le site s'adapte aux préférences du système : animations réduites, transparence réduite, contraste renforcé.

---

## Phase 2b — Photo prompts

**Decisions:** tool **Nano Banana 3**; mixed shoot (seamless putty paper for products, the workshop for the hero, banners and lifestyle images); a second angle for the 10 sneakers only.

**Result:**
- `docs/PROMPTS_PHOTOS.md`: two shared style blocks (studio, workshop) and **35 numbered prompts**: 1 hero, 17 products, 10 sneaker details, 5 category banners, 2 workshop images. Each gives the file name, folder, aspect ratio, size and what must stay empty. Products match `COPY.md` word for word. Every sneaker is a right shoe with the toe pointing left, so the spec callouts always land on the same zones.
- `public/images/`: 35 flat putty placeholders (WebP, final names and sizes, 264 KB in total), so the layout works before the real photos arrive.
- **Images in place:** the student generated 76 images with Nano Banana. I matched the best take to each of the 35 slots, resized and converted them to WebP (48–232 KB each, all under 300 KB, 3.9 MB in total). Check sheets: `docs/captures/phase2b-produits.png`, `phase2b-bannieres.png`. The originals stay in `all pics/` (157 MB, to keep out of git in Phase 4). Six images show a grey retro sneaker that is not in the catalogue and are unused. Small gaps: the Tabarka has a white sole in the low-tops banner (gum on its product page), and the Zaghouan lining is curly wool, so `COPY.md` now says « laine bouclée » to match the photo.

### Comment l'expliquer au prof
Les photos des produits sont générées par IA, mais pas au hasard : j'ai écrit un « bloc de style » commun (fond, lumière, objectif, étalonnage des couleurs) collé avant chaque prompt, pour que les 35 images ressemblent à une seule séance photo, assortie à la palette du site. Chaque prompt reprend exactement le nom et les matières du produit tels qu'ils figurent dans les données, pour que la photo et la fiche matières affichée par Angular disent la même chose. En attendant les vraies images, des images de remplacement neutres portent déjà les noms et dimensions finales : la mise en page ne casse jamais, et il suffira de remplacer les fichiers dans `public/images/` sans toucher au code.

---

## Phase 3 — Homepage hero

**Decisions (taken autonomously, recommended options):** full-bleed 16:9 workshop photo; three callouts with leader lines drawn onto the shoe (cuir pleine fleur, gomme cousue, forme en hêtre); a title block in the corner (Bab Bhar · 01/120 · HM-S01-IV).

**Result:** the impeccable surface brief is `.impeccable/surfaces/src-app-pages-accueil.md`. The `prototype` skill can only be started by the user (`/prototype`), so I could not run it myself. I built the recommended hero directly instead. Readability fix: the secondary button is now opaque over the photo, and the leather pin no longer sits on the laces.

### Comment l'expliquer au prof
L'accueil reprend l'univers de la « fiche technique » d'une chaussure : des repères reliés par un trait nomment chaque matière directement sur la photo. C'est le moment signature du site. Il explique le produit au lieu de le décorer, et il revient sur chaque page produit grâce à un composant réutilisable (`fiche-reperes`).

## Phase 4 — Angular project and data

**Result:** Angular 22.3.1, standalone components, signals, lazy routes, TypeScript strict, SCSS. Data in `src/app/data/produits.data.ts` (17 products, prices in millimes). The cart, stock, orders and address are saved in `localStorage`. The order statuses follow one transition table (`core/transitions.ts`). Unit tests: 5 files, 33 tests pass. Production build: 344 kB initial (92.6 kB compressed).

### Comment l'expliquer au prof
Il n'y a pas de serveur : les produits sont un fichier TypeScript et le reste vit dans le `localStorage`. Les prix sont stockés en millimes (nombres entiers) pour éviter les erreurs d'arrondi des nombres à virgule. Toute la logique (panier, stock, commandes, paiement) est dans des services, et les composants ne font qu'afficher. On peut donc tester la logique sans écran. Les statuts d'une commande ne peuvent changer que selon une seule table : un changement interdit lève une erreur avec un message clair.

## Phase 5 — Pages

**Result:** the 8 required pages plus the cart drawer and a 404 page. Captures at 1440 px and 390 px: `docs/captures/phase5-*.png`. Fixes made after reviewing the screenshots:
- the category names on the homepage moved to the empty left side of their banners;
- product grids no longer scroll sideways on a phone (`minmax(0, 1fr)`, plus a container query that puts the price under the name on narrow cards);
- the checkout steps show one line on mobile, « Étape 2 sur 4 · Livraison ».

### Comment l'expliquer au prof
Chaque page a été vérifiée par capture d'écran sur ordinateur (1440 px) et sur téléphone (390 px), puis mesurée par un script : aucune page ne défile horizontalement. La carte produit utilise une requête de conteneur (`@container`) : elle s'adapte à la place qu'elle a dans la grille, pas à la taille de l'écran, donc le même composant fonctionne dans le catalogue comme dans « Dans la même famille ».

## Phase 6 — Payment flow

**Result:** 14 cases tested in the browser and written up in `docs/TESTS_PAIEMENT.md` (13 OK, 1 Partiel: there is no real confirmation from the bank's server). Captures `docs/captures/paiement-01` to `-14`. New unit test file `core/paiement.service.spec.ts`: double click, accepted card, refused card then retry, no stored card number, expiry with stock released. Two defects found and fixed: the confirmation page could arrive late on first load (fixed with route preloading), and the gateway form was 37 px wider than its card. Also added: cancelling a paid order now says the amount would be refunded to the card ending in …4242.

### Comment l'expliquer au prof
Le paiement suit un vrai cycle de vie : une commande est « Validée » (stock réservé), puis « Payée », « Refusée » (on peut réessayer) ou « Expirée » après 15 minutes (stock rendu). Un double clic ne crée qu'un seul paiement : chaque essai a une clé d'idempotence, et un deuxième clic reçoit la même promesse au lieu d'en lancer une nouvelle. Le numéro de carte n'est jamais enregistré, seulement les 4 derniers chiffres. Limite honnête : tout se passe dans le navigateur. Une vraie boutique attendrait la confirmation signée du serveur de la passerelle (webhook) avant d'écrire « Payée ».

## Phase 7 — Motion

**Result:**
- **Hero entrance**, once on load: title, subtitle, buttons, title block rise 16 px with a 60 ms stagger, then the callouts draw onto the photo from 700 ms. The photo never moves (it is the largest image to load). Frames: `docs/captures/phase7-hero-120ms.png`, `phase7-hero-fin.png`.
- **Cart counter bump**: a Motion spring (`--spring-bump`, scale 1.35 → 1) on every add, measured at a 1.35 peak. A spring restarts from the current value, so three quick adds never jump.
- **Mobile cart sheet**: drag the handle or header down to close. The sheet follows the finger 1:1, resists when pulled up (rubber band), and on release the momentum is projected: past 40 % of its height it closes, otherwise it springs back with the finger's speed. Tested: a slow 60 px drag snaps back, a flick closes. Only the handle and header block native scrolling, so a long cart still scrolls (before, the whole sheet blocked it).
- Motion loads only on the first add or gesture (dynamic import): the initial bundle stays at 350 kB instead of 436 kB.
- Reduced motion: the springs lose their bounce and the hero only fades (checked with `prefers-reduced-motion: reduce`). The checkout and the payment gateway have no decorative motion.

### Comment l'expliquer au prof
Chaque animation a une raison : l'entrée du hero guide la lecture (le titre, puis les matières), le compteur qui grossit confirme l'ajout, et la feuille du panier suit le doigt comme une vraie feuille. Les ressorts viennent de la bibliothèque Motion, mais leurs réglages sont des variables CSS (`--spring-bump`…) : une seule source pour le CSS et le JavaScript. Quand l'utilisateur demande moins d'animations au système, ces variables passent toutes seules à des valeurs sans rebond. Motion n'est téléchargé qu'au premier ajout au panier, pour ne pas ralentir l'arrivée sur le site. Le tunnel de paiement reste volontairement calme.

## Phase 8 — Quality pass

**Result:**
- **Layout shift (CLS)**: measured at 390 and 1440 px with the cache disabled. It was 0.5 to 1.5 on every page: the footer appeared near the top, then jumped down when the page arrived. Fix: `main` reserves the screen height (`min-height: 100svh`). Now **0** on all 10 page and width pairs.
- **Worst-case data** (a 70-character product name, a 57-letter word with no space, quantity 120, a long address) at 320, 390 and 1440 px. Before: up to 379 px of sideways scroll on Cart, Delivery and Payment, and a cut-off « Commander » button in the drawer. Fixes: `minmax(0, 1fr)` grid columns, `overflow-wrap: anywhere` on names and addresses, the drawer sized to the screen (not `100vw`), the price under the item on narrow screens, the header fitting one line at 320 px. After: **0 px** overflow everywhere.
- Contrast: the family counts on the homepage banners are now ink instead of grey.
- `README.md` rewritten in French: how to run it, the pages, the test cards, honest limits, code layout.
- Final check: `ng test` 5 files, 33 tests pass; `ng build` passes, initial bundle 351 kB (94.6 kB compressed).
- DESIGN.md refreshed from the shipped code by the impeccable-documenter.

### Comment l'expliquer au prof
J'ai testé la boutique comme un utilisateur malchanceux : connexion lente, petit téléphone de 320 px, nom de produit très long, adresse interminable. Chaque problème a été mesuré avant et après la correction. Le décalage de mise en page (CLS, un indicateur de Google) est passé de 1,47 à 0, et le débordement horizontal de 379 px à 0. Les corrections sont générales, pas faites au cas par cas : une colonne de grille peut rétrécir (`minmax(0, 1fr)`) et une donnée saisie par le client peut passer à la ligne n'importe où.

## Phase 9 · PowerPoint

- File: `presentation/HM-Sneakers-Shop-oral.pptx`, 11 slides in French, 16:9, speaker notes on every slide (about 15 to 20 minutes spoken).
- Built with the pptx skill (pptxgenjs), as a structured deck: a theme with the site's colours (putty `#dedad3`, ink `#0a0a0a`, teal `#256f82`), two layouts (light and dark), five sections (Ouverture, Le projet, Parcours et code, Paiement, Bilan). The site's title block (cartouche) is the repeated motif, with the slide number in its last cell.
- Order: title · le sujet · l'univers (repères) · le parcours (3 phone captures) · architecture (pages → services → localStorage) · six Angular concepts with their files · two payment modes · order life cycle diagram (drawn as native shapes, editable) · hard cases of card payment · quality measured before/after · honest limit and thanks.
- Every screenshot is a real capture of the app (`docs/captures`, plus one fresh capture of the cart sheet on a phone).
- Checks: the skill's validator passes; text extracted and reread; every slide rendered and inspected; no text overflows its box; French non-breaking spaces before « : ? » and inside « ».
- Limit: LibreOffice is not installed here, so the render used for checking is an approximate one I drew from the file. Open the deck once in PowerPoint before the oral to check the fonts (Arial and Courier New only, so the risk is low).

### Comment l'expliquer au prof
La présentation suit le chemin d'une commande : on voit d'abord ce que voit le client, puis comment le code est organisé, puis le cœur du sujet, le paiement, avec ses cas difficiles. Chaque diapositive porte un seul message, et chaque affirmation est vérifiable : les captures viennent de l'application, les chiffres viennent des tests et des mesures. La dernière diapositive dit clairement la limite du projet : tout se passe dans le navigateur, alors qu'une vraie boutique ferait confirmer le paiement par le serveur.

## Phase 10 — Accounts, real model names, scrollbars, motion (2026-12-10)

**Requested by the student:** copy Darna Pâtisserie's accounts (client, livreur, admin), give the models real names instead of place names, restyle the scrollbars to match the site, add more advanced animations.

**Result:**
- **Accounts** (`core/compte.service.ts`, `core/guards/compte.guards.ts`): e-mail login, sign-up for clients, three roles with their own space and guards. Same rules as Darna: case-insensitive e-mail, the same message for an unknown account and a wrong password, 5 failures in 15 minutes lock the account, safe return URL. Passwords stored only as salted SHA-256. Four demo accounts are seeded on first launch.
- **Order lifecycle** extended like Darna: `EN_PREPARATION`, `EXPEDIEE`, `LIVREE`, `RETOURNEE`. Admin board (`/atelier`): confirmation calls (3 unanswered = cancelled), preparation, shipping to a chosen livreur, cancellation, journal with who did what. Livreur route (`/livreur`): only their parcels, call link, delivered (amount collected, gap flagged), absent (3 = returned), refused. Stock is returned when a parcel comes back.
- **Model names**: Court 01, Court Daim, Court Noir, Canvas 74, Atelier Mid, Mid Hiver, Duo High, Runner 08, Ripstop 09, Stride 10, Casquette Six Pans. URLs and image files renamed. localStorage moved to the `v2` prefix so old data with old ids is ignored.
- **Scrollbars**: a drafting ruler, with ticks every 8 px, a marked tick every 40 px, and an ink thumb that turns teal on hover. A thin version is used in the cart drawer. Firefox gets `scrollbar-color`.
- **Motion**: route changes fade (View Transitions API); the product photo grows from the catalogue card into the product page (shared element); an order card glides between columns on the admin board, as does a parcel on the livreur route; the login card shakes once on an error; the account menu opens from its button (`@starting-style`). All of it is off under reduced motion.
- Tests: 53 pass (new: accounts, lockout, open redirect, admin and livreur flows). Checked in the browser at 1440 and 390 px: client order (cash and card), admin confirm, prepare and ship, livreur delivered and absent, a livreur blocked from `/atelier`, no sideways scroll.
- Screenshots retaken on 2026-12-11 with the new model names and the account header: all of `docs/captures` (payment cases 01–14 replayed from a clean browser, pages at 1440 and 390 px, hero frames, design specimen; the product contact sheet rebuilt from the renamed files) and the 9 screenshots in the deck.

### Comment l'expliquer au prof
Le site a maintenant trois types de comptes, comme Darna : le client commande, l'atelier confirme et prépare, le livreur livre et encaisse. Chaque page est protégée par un « guard » qui vérifie le rôle avant de l'ouvrir. Sans serveur, les comptes sont dans le navigateur, mais le mot de passe n'y est jamais écrit : on garde seulement son empreinte. La commande suit une seule table de transitions, de « Validée » jusqu'à « Livrée » ou « Retournée », et chaque action note qui l'a faite. Les animations ont toutes un rôle : montrer d'où vient un élément (la photo qui grandit vers la fiche) ou où il va (la commande qui change de colonne).


## Phase 11 — Roles enforced everywhere, exit animations (2026-12-11)

**Requested by the student:** each account must only do its own job (a livreur could add a shoe to the cart), every animation needs an exit, run a Claude Security check, then publish.

**Result:**
- **Roles enforced in the actions, not only on the routes** (`core/commande.service.ts`, `core/panier.service.ts`): ordering and cancelling need a client account (and only your own order); calls, preparation, shipping and cancelling on the board need the atelier; a passage needs the livreur who has the parcel. A forbidden call throws an error, even if someone calls the service directly.
- **Staff cannot buy**: `CompteService.peutAcheter` is true only for a visitor or a client. The cart button, "Ajouter au panier" (product card and product page) are hidden for atelier and livreur accounts; the product page explains why. A staff login empties the cart, and `/panier`, `/commande`, `/passerelle` are guarded (`acheteursSeulement`, `clientRequis`).
- **Every animation has an exit** (Angular `animate.enter` / `animate.leave`, classes in `styles.scss`): the account menu closes the way it opened, the cart count badge shrinks away, the cancel and refusal confirmations cross-dissolve with their link in the same spot, error messages fade out when fixed, a removed cart line slides out, "Détails et journal" folds back. Under reduced motion only the fade remains.
- **Security**: the Claude Security scan could not run in this environment (it needs the Workflow tool, which is not enabled here). The role checks above close the main hole found by hand: actions reachable by the wrong account.
- Tests: 57 pass (new: livreur and atelier cannot fill a cart or order, a staff login empties the cart, a client cannot do atelier or livreur actions, a client cannot cancel another client's order). Checked in the browser: Karim sees no cart and no buy button, `/panier` sends him back to his route with a message, the menu exit plays, a visitor can still add to the cart.

### Comment l'expliquer au prof
Cacher un bouton ne suffit pas : quelqu'un peut appeler le code directement. Donc chaque action vérifie elle-même le rôle du compte connecté, en plus des « guards » sur les pages. Un livreur ne voit plus de panier, et même s'il essaie, le service refuse. Pour les animations, chaque élément qui apparaît repart par le même chemin, avec un fondu : on comprend ce qui vient de se fermer au lieu de le voir disparaître d'un coup.
