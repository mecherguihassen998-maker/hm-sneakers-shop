# Photo prompts — HM Sneakers Shop

> Phase 2b. Tool: **Nano Banana 3** (Gemini image model). 35 images in one consistent "photo shoot".
> Product names, colours and materials match `docs/COPY.md` word for word. Do not change them in the prompt.
> Placeholders with the exact same file names and sizes already exist in `public/images/`, so the layout works before the real photos arrive. Replace each file as you go.

---

## How to work with Nano Banana (read once)

1. **Write in sentences, not keyword lists.** Nano Banana follows descriptive paragraphs better than tag soup. Paste the style block, then the image prompt, in one message.
2. **Set the aspect ratio in the tool** (the ratio selector) *and* keep the "Aspect ratio" line in the prompt.
3. **Lock the look with a reference image.** Generate **P-01 Court 01** first. When you are happy with it, attach it to every later *product* prompt and add the line:
   > *Use the attached image only as a style reference: match its backdrop colour, lighting direction, camera height, shadow softness and colour grade exactly. Only the product changes.*
   Do the same for the workshop images: generate **H-01** first, then attach it to every banner and lifestyle prompt.
4. **Nano Banana has no "negative prompt" field.** The negative list is written as plain sentences at the end of each style block. Keep it.
5. **Fix by editing, not regenerating.** If one detail is wrong (a logo appears, the laces are the wrong colour), reply in the same chat: *"Keep everything identical, but remove the small logo on the heel"*. This keeps the rest of the shot.
6. **Download as PNG or JPG, at the largest size offered.** Save with the exact file name in the folder below (the extension can stay `.png`). When you tell me the images are in place, I check every file, convert to WebP under 300 KB and resize to the target size.
7. **Check the details against `COPY.md`**: colour of the laces, material of each zone, sole colour. The product page lists the materials next to the photo, so they must agree.

---

## Style block A — Product studio (paste before every P- and D- prompt)

```text
Professional studio product photograph for the catalogue of a small, premium sneaker workshop in Tunis.
Background: a seamless matte paper sweep in warm putty grey (close to hex #DEDAD3), continuous, with no visible horizon line, no texture and no gradient.
Light: one large soft window-like light from the upper left, a broad white bounce fill on the right, a soft natural contact shadow directly under the object; no hard shadows, no rim light, no reflections.
Camera: medium-format look, 100 mm lens at f/8, everything in sharp focus, camera at the height of the object, straight and level, true-to-life colours.
Colour grade: warm neutral, slightly low contrast like a printed lookbook, deep but not crushed blacks, whites slightly creamy, never pure white.
Materials must look real and tactile: the grain of full-grain leather, the nap of suede, the weave of cotton canvas, the waxed linen stitching.
Mood: calm, precise, quiet luxury, like a technical specification photo made with care.
The image contains no text, no letters, no numbers, no logos, no brand marks, no labels, no tags, no watermark, no people, no hands, no mannequin and no props unless the prompt asks for them. No visible AI artefacts: no melted stitching, no extra eyelets, no duplicated laces, no warped soles, no asymmetric pairs.
```

## Style block B — Workshop (paste before every H-, B- and L- prompt)

```text
Editorial photograph inside a small shoemaking workshop in the medina of Tunis.
Setting: a worn oak workbench, a limewashed wall in a warm putty tone (close to hex #DEDAD3), simple and uncluttered.
Light: daylight from a single tall window on the left, soft directional light with gentle deep shadows, very subtle dust in the light.
Camera: 35 mm documentary look at f/4, natural perspective, sharp subject and softly falling-off background.
Colour grade: warm neutrals — putty, oak, leather tan, deep ink black — with one small muted teal note (close to hex #256F82), for example a spool of thread or a tool handle, and nothing else saturated.
Mood: calm, precise, crafted, quiet luxury, like a page from an independent design magazine.
The image contains no text, no letters, no numbers, no logos, no brand marks, no signs, no labels, no watermark, no people and no hands unless the prompt asks for them. No visible AI artefacts: no melted stitching, no extra eyelets, no warped tools, no impossible shoe shapes.
```

---

## Shared framing rules

**Product shots (P-):** a **single right shoe**, **lateral side profile, toe pointing left**, sole parallel to the bottom edge, centred horizontally and slightly below centre, the shoe filling about 70 % of the frame width, with clear empty backdrop on all sides (the site draws callout lines over this space). Clothing and accessories follow their own framing line.

**Detail shots (D-):** a close-up of the same shoe, three-quarter view from the front-left and slightly above, focus on the stitched sole and the main material, the shoe filling about 80 % of the frame.

---

## H — Hero

### H-01 · Hero, the atelier
- **File:** `public/images/hero/hero-atelier.webp`
- **Aspect ratio / size:** 16:9 · 2400 × 1350
- **Keep empty:** the **left 50 %** of the frame (plain limewashed wall in soft light) for the headline and buttons. The subject stays in the right half, so that a 4:5 crop of the right side also works on mobile.
- **Prompt:**
```text
A pair of Court 01 low-top sneakers stands on the right half of the worn oak workbench: ivory full-grain leather, almost bare, ivory flat laces, a natural light-brown gum rubber sole visibly stitched all around with cream waxed linen thread. One shoe stands in side profile, the other slightly behind it at an angle. Next to them, a wooden shoe last and a small spool of muted teal waxed thread. The left half of the image is the calm limewashed wall in soft window light, completely empty. Aspect ratio 16:9.
```

---

## P — Products, main image (Style block A)

All: **aspect ratio 4:5 · 1600 × 2000** · folder `public/images/produits/` · keep empty space around the product for the callouts.

### P-01 · Court 01 — `court-01.webp`
```text
A single right low-top sneaker, the Court 01: upper in ivory full-grain leather, almost bare, smooth with a fine natural grain; ivory flat cotton laces; lining in natural calf leather; a natural light-brown gum rubber cupsole stitched all around the upper with cream waxed linen thread, the stitches clearly visible on the sole sidewall. Minimal panels, no logo, no perforations. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-02 · Court Daim — `court-daim.webp`
```text
A single right low-top sneaker, the Court Daim: upper in sand-coloured calf suede with a soft visible nap; a thin cognac leather piping along the heel; sand flat laces; lining in natural cotton canvas; a cream rubber cupsole stitched all around with cream thread. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-03 · Court Noir — `court-noir.webp`
```text
A single right low-top sneaker, the Court Noir: upper in black pebble-grain leather with a tight, even grain; black flat laces; lining in natural calf leather; a cream rubber cupsole stitched all around with cream thread, giving a crisp black-and-cream contrast. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-04 · Canvas 74 — `canvas-74.webp`
```text
A single right low-top sneaker, the Canvas 74: upper in thick undyed ecru cotton canvas with a visible weave; forest-green leather reinforcements at the heel counter and around the eyelets; ecru flat laces; a natural light-brown vulcanised gum rubber sole with a thin foxing band. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-05 · Atelier Mid — `atelier-mid.webp`
```text
A single right high-top sneaker, the Atelier Mid: upper in thick terracotta full-grain leather, the warm earthy colour of sunbaked walls; a padded collar that rises above the ankle; terracotta flat laces; lining in natural calf leather; a natural light-brown gum rubber cupsole stitched all around with cream waxed linen thread. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-06 · Mid Hiver — `mid-hiver.webp`
```text
A single right high-top sneaker, the Mid Hiver: upper in deep chocolate-brown calf suede with a soft nap; a cream boiled-wool lining visible at the collar; honey-coloured waxed round laces; a lugged gum rubber cupsole with a light tread, stitched all around with cream thread. A winter shoe. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-07 · Duo High — `duo-high.webp`
```text
A single right high-top sneaker, the Duo High: the toe, vamp and eyelet panel in clean white full-grain leather, the heel panel and the ankle collar in olive-green suede, two materials in clearly separate pieces; white flat laces; lining in natural cotton canvas; a natural light-brown gum rubber cupsole stitched all around with cream thread. Lighter and slimmer than a chunky high-top. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-08 · Runner 08 — `runner-08.webp`
```text
A single right running-style sneaker, the Runner 08: a breathable beige technical knit upper with a fine visible mesh texture, sand-coloured suede overlays at the toe, eyelet stays and heel; beige flat laces; a light cream foam midsole on top of a thin gum rubber outsole that is stitched to the upper. Low profile, comfortable, no logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-09 · Ripstop 09 — `ripstop-09.webp`
```text
A single right running-style sneaker, the Ripstop 09: upper in stone-grey ripstop nylon with a faint grid texture, ochre suede overlays that mark the heel and the toe; stone-grey flat laces; a slim off-white foam midsole and a thin gum rubber outsole stitched to the upper. Low, horizontal lines. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-10 · Stride 10 — `stride-10.webp`
```text
A single right running-style sneaker, the Stride 10: a soft sage-green knit upper, sage-green leather reinforcements at the toe, the eyelets and the heel where it wears; sage flat laces; a thick two-density cushioned midsole in off-white and pale sage, on a gum rubber outsole stitched to the upper. The most cushioned shoe of the collection. No logo. Lateral side profile, toe pointing left. Aspect ratio 4:5.
```

### P-11 · Sweat Atelier — `sweat-atelier.webp`
- **Framing:** the garment laid flat, seen from directly above, neatly folded at the sleeves, centred with generous empty space.
```text
A crewneck sweatshirt, the Sweat Atelier, laid perfectly flat and seen from directly above: heavy 400 g brushed cotton fleece in undyed ecru, a relaxed wide cut, ribbed collar, cuffs and hem. No print, no logo, only a small plain fabric label sewn inside the collar with nothing written on it. Aspect ratio 4:5.
```

### P-12 · Tee Semelle — `tee-semelle.webp`
- **Framing:** laid flat, from directly above.
```text
A heavyweight T-shirt, the Tee Semelle, laid perfectly flat and seen from directly above: thick 240 g combed cotton in a tobacco-brown colour, a tight ribbed crew neck, short sleeves, a structured shape that keeps its form. No print, no logo. Aspect ratio 4:5.
```

### P-13 · Veste Atelier — `veste-atelier.webp`
- **Framing:** laid flat, from directly above, buttoned.
```text
A work jacket, the Veste Atelier, laid perfectly flat and seen from directly above, buttoned: indigo-blue cotton canvas with a slightly faded, lived-in tone, a simple shirt collar, three patch pockets (two at the hips, one on the left chest), natural corozo buttons in warm beige. A chore-jacket cut. No logo. Aspect ratio 4:5.
```

### P-14 · Casquette Six Pans — `casquette-six-pans.webp`
- **Framing:** side three-quarter view, the cap standing on its own, centred.
```text
A six-panel cap, the Casquette Six Pans, standing on its own and seen in a three-quarter side view: sand-coloured cotton canvas, a soft curved brim, the back strap closed with a small brass buckle catching the light. No logo, no embroidery. Aspect ratio 4:5.
```

### P-15 · Kit d'entretien cuir — `kit-entretien.webp`
- **Framing:** three objects arranged in a calm row seen from slightly above, centred.
```text
A leather care kit, arranged in a calm row: a shoe brush with natural horsehair bristles and a beech wood back, a small round tin of colourless nourishing balm (beeswax and oil) with its lid open showing the smooth balm, and a folded plain cotton cloth. Seen from slightly above. No labels or writing on the tin. Aspect ratio 4:5.
```

### P-16 · Lacets cirés — `lacets-cires.webp`
- **Framing:** one pair loosely coiled, from directly above.
```text
One pair of waxed round cotton shoelaces in a honey colour, 120 cm long, loosely coiled in two neat loops and seen from directly above, the small metal aglets visible at the ends, a subtle sheen from the wax. Aspect ratio 4:5.
```

### P-17 · Brosse à daim — `brosse-daim.webp`
- **Framing:** the brush tilted so both faces read, from slightly above.
```text
A two-sided suede brush with a beech wood handle, tilted so both faces are visible: one face with fine brass bristles, the other with a block of natural honey-coloured crepe rubber. Seen from slightly above. Aspect ratio 4:5.
```

---

## D — Second angle, sneakers only (Style block A)

All: **aspect ratio 4:5 · 1600 × 2000** · folder `public/images/produits/` · attach the matching **P-** image as a reference too, with: *"This is the same shoe as the attached product photo; keep its colours and materials identical."*

| # | File | Prompt (after the style block) |
|---|---|---|
| D-01 | `court-01-detail.webp` | `Close-up of the Court 01 low-top sneaker in ivory full-grain leather, three-quarter view from the front-left and slightly above, focused on the cream waxed linen stitching that runs around the natural gum rubber sole and the fine grain of the leather. Aspect ratio 4:5.` |
| D-02 | `court-daim-detail.webp` | `Close-up of the Court Daim low-top sneaker in sand suede, three-quarter view from the back-left and slightly above, focused on the cognac leather piping at the heel, the soft suede nap and the stitched cream sole. Aspect ratio 4:5.` |
| D-03 | `court-noir-detail.webp` | `Close-up of the Court Noir low-top sneaker in black pebble-grain leather, three-quarter view from the front-left and slightly above, focused on the tight leather grain and the contrast of the cream stitched sole. Aspect ratio 4:5.` |
| D-04 | `canvas-74-detail.webp` | `Close-up of the Canvas 74 low-top sneaker, three-quarter view from the back-left and slightly above, focused on the weave of the ecru cotton canvas meeting the forest-green leather heel reinforcement and the vulcanised gum sole. Aspect ratio 4:5.` |
| D-05 | `atelier-mid-detail.webp` | `Close-up of the Atelier Mid high-top sneaker in terracotta leather, three-quarter view from the back-left and slightly above, focused on the padded collar, the thick leather and the cream stitching on the gum sole. Aspect ratio 4:5.` |
| D-06 | `mid-hiver-detail.webp` | `Close-up of the Mid Hiver high-top sneaker in chocolate suede, seen from above the collar, focused on the cream boiled-wool lining, the honey waxed laces and the suede nap. Aspect ratio 4:5.` |
| D-07 | `duo-high-detail.webp` | `Close-up of the Duo High high-top sneaker, three-quarter view from the back-left and slightly above, focused on the seam where the white leather meets the olive suede, and the stitched gum sole. Aspect ratio 4:5.` |
| D-08 | `runner-08-detail.webp` | `Close-up of the Runner 08 running sneaker, three-quarter view from the front-left and slightly above, focused on the beige knit texture, the sand suede toe overlay and the stitch line between the gum outsole and the upper. Aspect ratio 4:5.` |
| D-09 | `ripstop-09-detail.webp` | `Close-up of the Ripstop 09 running sneaker, three-quarter view from the back-left and slightly above, focused on the ochre suede heel overlay against the stone-grey ripstop nylon grid. Aspect ratio 4:5.` |
| D-10 | `stride-10-detail.webp` | `Close-up of the Stride 10 running sneaker, three-quarter view from the back-left and slightly above, focused on the thick two-density off-white and pale sage midsole and the sage leather heel reinforcement. Aspect ratio 4:5.` |

---

## B — Category banners (Style block B)

All: **aspect ratio 3:1 · 2400 × 800** · folder `public/images/categories/` · **keep the left third calm** (plain wall or bench) for the category title. Attach **H-01** as the style reference.

| # | File | Prompt (after the style block) |
|---|---|---|
| B-01 | `basses.webp` | `Three low-top sneakers lined up on the oak workbench in the right two thirds of the frame, in side profile, toes pointing left: the Court 01 in ivory leather with a gum sole, the Court Daim in sand suede with a cognac heel piping and a cream sole, the Canvas 74 in ecru canvas with forest-green leather heel and eyelets. The left third is the empty bench and wall. Aspect ratio 3:1.` |
| B-02 | `montantes.webp` | `Three high-top sneakers on the oak workbench in the right two thirds of the frame, slightly staggered in depth: the Atelier Mid in terracotta leather, the Mid Hiver in chocolate suede with honey laces, the Duo High in white leather and olive suede, all on stitched gum soles. The left third is the empty bench and wall. Aspect ratio 3:1.` |
| B-03 | `runners.webp` | `Three running sneakers on the oak workbench in the right two thirds of the frame, in side profile, toes pointing left: the Runner 08 in beige knit and sand suede, the Ripstop 09 in stone-grey nylon with ochre suede, the Stride 10 in sage knit with a thick two-tone sole. The left third is the empty bench and wall. Aspect ratio 3:1.` |
| B-04 | `vetements.webp` | `On the oak workbench in the right two thirds of the frame: a folded ecru brushed-cotton sweatshirt, a folded tobacco-brown heavyweight T-shirt, an indigo canvas work jacket folded with its corozo buttons visible, and a sand canvas six-panel cap with a brass buckle resting on top. No logos. The left third is the empty bench and wall. Aspect ratio 3:1.` |
| B-05 | `entretien.webp` | `On the oak workbench in the right two thirds of the frame: a horsehair shoe brush with a beech back, an open tin of colourless balm, a folded cotton cloth, a coil of honey waxed laces and a two-sided suede brush with brass bristles and crepe. The left third is the empty bench and wall. Aspect ratio 3:1.` |

---

## L — Lifestyle / story images (Style block B)

All: **aspect ratio 3:2 · 2000 × 1333** · folder `public/images/atelier/` · attach **H-01** as the style reference.

### L-01 · Resoling — `atelier-ressemelage.webp`
- **Used in:** homepage « Ce qui change » (Ressemelable). **Keep empty:** the top third, for breathing room.
```text
On the oak workbench, an ivory leather sneaker upper sits on a wooden shoe last, its old sole removed; next to it lies a new natural gum rubber sole, an awl with a teal-painted wooden handle, and a length of cream waxed linen thread. A quiet still life that shows a sole about to be stitched back on. No hands. Aspect ratio 3:2.
```

### L-02 · The leathers — `atelier-cuirs.webp`
- **Used in:** homepage « Ce qui change » (Traçable) and the closing section. **Keep empty:** the right third.
```text
A neat stack of folded full-grain leather hides on the left of the oak workbench, in the colours of the collection: ivory, terracotta, chocolate-brown suede, olive suede, sand suede and black pebble-grain, each edge showing the natural thickness of the leather. The right third of the frame is the calm empty bench and wall. Aspect ratio 3:2.
```

---

## Checklist when the images are in place

- [ ] 1 hero · 17 products · 10 details · 5 banners · 2 lifestyle = **35 files**, names exactly as above.
- [ ] Every sneaker: **right shoe, toe pointing left** (the callouts are drawn for this orientation).
- [ ] No text, logos or labels anywhere (zoom in on heels, tongues and tins).
- [ ] Colours and materials match `COPY.md` (laces, sole, linings).
- [ ] Tell me « les images sont en place » → I check every file, convert to WebP under 300 KB, resize to the target size and send screenshots.
