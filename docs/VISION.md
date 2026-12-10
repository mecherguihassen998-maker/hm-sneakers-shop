# Vision — HM Sneakers Shop

> Phase 0 result. Decisions taken by the student on 2026-12-10. Every later phase must stay consistent with this file.

## 1. Theme
**Sneakers and streetwear**, sold as a small house that designs its **own models**.
- No real brands (Nike, Adidas, Jordan…): every model, colourway and name is invented. The AI photos then have no logos and there is no trademark question.
- Catalogue (to confirm in Phase 4): low-tops, high-tops, runners, plus a few clothing pieces (sweats, tees, caps) and care accessories.

## 2. Name and promise
- **Name:** HM Sneakers Shop
- **Working promise:** *« La rue, avec le soin de l'atelier. »* It joins streetwear (the street) and craft (the workshop). To be refined in Phase 1 with `obviously-awesome` and `storybrand-messaging`.

## 3. Feeling
**Warm artisanal luxury.** Earthy, warm colours (leather, suede, raw canvas), a refined typeface, generous space and editorial photography. Streetwear treated with the care of a leather workshop, not the loudness of a drop.

## 4. Audience
**Design lovers.** They care about materials, finish and provenance, they accept a higher price for a well-made object, and they recognise generic templates immediately. The site must reward attention to detail.

## 5. Reference sites (for their feel, not to copy)
| Site | What we take from it |
|---|---|
| Aimé Leon Dore | Streetwear with heritage, warm editorial photos, a magazine rhythm |
| Aesop | Restraint, earthy tones, serif type, slow and calm pacing |
| Common Projects | The product alone, centred, on a clean background; minimal product pages |
| Officine Générale | Refined typography and a quiet, confident tone of voice |

## 6. Photos
**AI-generated product photos** from prompts written in Phase 2b (`docs/PROMPTS_PHOTOS.md`), with one shared style block so the whole catalogue looks like a single photo shoot. Placeholders with the same file names and sizes are used until the real images arrive.

## 7. Animation intensity
**Expressive**, with a framework so it stays deliberate:
- **Signature moments** (expressive): staggered hero entrance, catalogue entrance, add-to-cart (the image flies to the cart, the counter bumps), cart drawer dragged to dismiss, card → product page transition.
- **Calm areas** (subtle): checkout forms and the payment gateway. Trust comes before spectacle.
- Always: springs for anything the user touches, `transform`/`opacity` only, and a `prefers-reduced-motion` fallback.
- **First to cut if we fall behind:** scroll-driven extras.

## 8. Payment rules
| Rule | Value |
|---|---|
| Maximum for cash on delivery (COD) | **500 TND**. Above it, COD is disabled with an explanation |
| Delivery fee | **7 TND** |
| Free delivery | from **400 TND** of subtotal (the cart shows « Plus que X DT pour la livraison offerte ») |
| Card payment deadline | 15 minutes, with a visible countdown |
| Test cards | `4242 4242 4242 4242` accepted · `4000 0000 0000 0002` refused |

Pricing note for Phase 4: pairs priced roughly 220 to 390 TND, so that one pair stays under 500 TND (COD allowed) and two pairs go over it (COD disabled). That demonstrates both cases naturally.

## Honest limit (to repeat in the README)
Everything runs in the browser (data in a local file, cart and orders in `localStorage`, payment simulated). In a real shop the payment confirmation would come from the gateway's server, as in the Darna project.
