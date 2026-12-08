# Amulya Clinic — design system (v2, December 2026)

## Direction: "Porcelain and lagoon"

Plastic surgery is the craft of form. The site borrows two things from that world and nothing else:

1. **Sculpture.** Classical plaster and marble forms photographed in cool daylight stand in for the treatment areas. They show the subject (face, torso, hands, hair) without showing a patient, so no image can be mistaken for a result.
2. **The surgeon's marking pen.** Fine aqua dashed lines, the kind drawn on skin before an operation, are the one graphic device. They appear on the photographs, on the 3D relief and as a single line that draws through the consultation steps.

The aqua comes straight from the clinic's logo, so the logo finally sits in a world built from its own colour instead of next to an unrelated palette.

## Colour

| Token | Hex | Role |
|---|---|---|
| `porcelain` | `#F4F8F8` | Page ground |
| `white` | `#FFFFFF` | Raised surfaces, form fields |
| `mist` | `#E2EEEF` | Tinted panels, image backdrops |
| `line` | `#D3E2E3` | Rules and borders |
| `ink` | `#0D2A30` | Headings, the dark band, primary buttons |
| `ink-2` | `#173C44` | Surfaces inside the dark band |
| `body` | `#2B444A` | Running text (8.9:1 on porcelain) |
| `muted` | `#5A7378` | Secondary text (4.7:1 on porcelain) |
| `lagoon` | `#22A9C1` | The logo aqua: marking lines, focus ring, accents on ink |
| `lagoon-deep` | `#0B7184` | Links and small accents on light grounds (5.3:1) |
| `lagoon-soft` | `#8FD6E1` | Accent text and buttons on the ink band |

No warm cream, no bronze, no gradients as decoration. The only gradient is inside the logo itself.

## Type

- **Display: Bodoni Moda** (variable, optical size axis). A didone has the contrast of a sculptor's chisel and sits well next to the calligraphic logo. Optical sizing is on, so large headings get hairline contrast and small ones stay sturdy. Weight 400–500, tight tracking at display sizes, never italic-for-emphasis.
- **Text: Hanken Grotesk** (variable). Warm, open grotesque for body, UI and forms.
- Scale (Bringhurst's classical scale, fluid between 390 and 1440): 14 · 16 · 17 (body) · 21 (lead) · 24/28 (h3) · 36→60 (h2) · 48→108 (display).
- Labels are sentence case. No tracked-out capitals, no eyebrow labels above every heading.

## Layout

- 12-column grid, content max 1400px, side margins `clamp(20px, 5vw, 72px)`. Every block sits on the same left and right edges.
- One idea per screen. Sections are 1 or 2 screens tall at 1440×900.
- Left-aligned text throughout; centred text only for the 404 page.
- Radius scale: 4px (inputs, chips), 14px (cards, images), pill (buttons).

## Motion

- **Hero entrance**, once on load: headline lines rise out of a mask, the portrait is revealed by a clip-path wipe, the marking line draws.
- **Dealt moments** (one or two per page): the 3D relief on the home page (pointer and area selection) and the marking line that draws through the consultation steps as that section scrolls.
- **Micro-interactions**: linked cards lift 2px, photos zoom 1.03 inside their frame, buttons step up on hover and press on click, underlines draw from the left.
- Nothing fades in just because it scrolled into view. `prefers-reduced-motion` stops all of the above and shows everything at rest.

## Imagery

| File | Use |
|---|---|
| `images/doctor/*` | Real photographs of Dr. Sobti (clinic-supplied or from the old site) |
| `images/art/*.webp` | AI-generated still-life photographs (Higgsfield, December 2026). Sculpture, instruments, fabric, a seedling. **No people**, nothing presented as the clinic's rooms, patients or results. Disclosed in the footer and on `/image-credits`. |
| `images/relief/face-depth.png` | AI-generated depth map that drives the 3D relief. Abstract, not a person. |
| `brand/amulya-logo*.svg` | Vector redraw (trace) of the original raster logo. Swap in the master artwork if the clinic has it. |
