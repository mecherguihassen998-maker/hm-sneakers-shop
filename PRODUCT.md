# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Angular, latest stable (standalone components, signals, `@if`/`@for` control flow, lazy routes), TypeScript strict, SCSS. Motion library (vanilla) for springs and gestures; native `animate.enter`/`animate.leave` where the installed Angular version supports them. No backend: products in a local data file, cart and orders in `localStorage`. Fixed by the student's brief.

## Users
Design lovers, 25 to 40, living in Tunisian cities. They buy fewer, better things, care about materials and provenance, avoid big logos, and immediately spot templated or generic sites. Their job: find a pair that is genuinely theirs and trust what they are buying before paying.

Secondary audience: the university teacher (M1 E-commerce & Cybernétique) evaluating the project at an oral; every design and technical choice must be explainable.

## Product Purpose
The customer side of a fictional online shop, **HM Sneakers Shop**: browse, search, filter, add to cart, check out, pay (cash on delivery or simulated card), and follow orders. It exists as a university project; success means a complete, working purchase flow that looks studio-made and that the student can explain.

## Positioning
**« Sneakers d'atelier »**: the house designs its own models, made in numbered series of 120 pairs, with full-grain leather and suede tanned in Tunisia and stitched soles that can be resoled. Alternatives are mall big-brand pairs, Instagram resellers (risk of fakes) and traditional shoemakers. Promise: « La rue, avec le soin de l'atelier. »

## Operating Context
- 8 pages: Accueil, Catalogue, Fiche produit (`/produit/:id`), Panier, Commande, Paiement, Confirmation, Mes commandes; plus a separate simulated gateway route (« Atlas Pay — environnement de test »).
- Payment rules: COD up to 500 TND (order starts « À confirmer »); simulated card with test cards 4242… (accepted) and 4000…0002 (refused); 15-minute countdown; stock reserved on validation and released on expiry or cancellation; idempotent payment; only the last 4 digits are kept.
- Delivery 7 TND, free from 400 TND. Prices in TND, formatted `289,000 DT`.
- Order statuses and allowed transitions are a fixed table (see `docs/VISION.md` and the brief).

## Capabilities and Constraints
- All copy in French, vouvoiement. Final copy lives in `docs/COPY.md` and is the source of truth.
- 17 invented products in 5 categories (Basses, Montantes, Runners, Vêtements, Entretien); no real brands, logos or trademarks.
- Permanent banner on every page: « Site pédagogique — aucun paiement réel ».
- Everything runs in the browser; a real shop would confirm payment server-side. This limit must be stated honestly.
- Deadline: Saturday. Scope cuts may affect motion extras, never the payment flow.
- Undecided: whether products have sizes (to decide at Phase 4).

## Brand Commitments
- Name: HM Sneakers Shop. Voice: calm, precise, warm, factual; vous; no hype.
- Feeling chosen by the student: warm artisanal luxury. Feel references named by the student: Aimé Leon Dore, Aesop, Common Projects, Officine Générale.
- Motion intensity chosen by the student: expressive on signature moments, calm on checkout and payment.

## Evidence on Hand
- `docs/VISION.md`, `docs/COPY.md` (positioning canvas, BrandScript, all copy, 17 products with materials sheets).
- Photos: none yet. AI-generated product shots from prompts written in Phase 2b; placeholders with the final file names until then.
- **No customer reviews, testimonials, press or sales figures exist. Never fabricate them.** Authority comes only from product facts (materials, series number, stitched sole).

## Product Principles
1. Facts over hype: every claim is something the product page can show.
2. Trust before spectacle: expressive on discovery, calm and legible on checkout and payment.
3. Honest about being a simulation: the banner and the browser-only limit are always visible.
4. Every choice must be explainable at the oral.

## Accessibility & Inclusion
WCAG 2.2 AA: 4.5:1 text contrast (3:1 large text and UI), full keyboard navigation, visible focus, labelled form fields with clear French error messages, `prefers-reduced-motion` and `prefers-reduced-transparency` variants.
