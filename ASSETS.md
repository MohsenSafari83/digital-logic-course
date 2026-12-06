# Asset provenance

## Course header

- Project file: `public/assets/course-header.png`
- Generated output: `docs/assets/course-header.png`
- Mode: built-in ImageGen, new image, opaque background.
- Date: 2026-12-06
- The original generated raster is used directly. A CSS dark overlay preserves header text contrast. The former circuit-grid SVG background has been removed.

Exact generation prompt:

> Use case: stylized-concept. Asset type: panoramic background image for the header of a university Digital Logic Circuits course website. Create an elegant, realistic macro view of a dark printed circuit board with integrated circuits and fine copper signal traces, subtle cool blue and muted violet illumination, deep charcoal navy background matching #242737. Wide landscape banner composition, restrained academic aesthetic, low contrast and broad quiet dark areas across the middle so white website text remains highly legible in both left-to-right and right-to-left layouts. Detail should feel photographic and three-dimensional, not a flat SVG circuit diagram. No lettering, no numbers, no logos, no watermark, no UI elements. Opaque background.

## Other assets

- `public/assets/fonts/Vazirmatn.ttf`: self-hosted Vazirmatn font; SIL Open Font License is included at `public/assets/fonts/OFL.txt`.
- `public/assets/sbu-logo.png`: Shahid Beheshti University identity asset, retained from the initial course-site setup.
- `public/assets/favicon.svg`: small site favicon. It is not the course-header background.

## Google Material Symbols

Official outlined 24px SVGs from https://github.com/google/material-design-icons, pinned to commit `10ecc1479061` (full commit, URLs and SHA-256 hashes in `content/google-symbols.json`). Apache 2.0 license is bundled at `public/assets/google-symbols/LICENSE.txt`. Assets are self-hosted. Their geometry is unchanged; inline SVG fills inherit the current text color.

## Lecture previews

JPEG thumbnails rendered from representative pages of the supplied instructor and TA PDFs using Poppler. Stored under `public/assets/lecture-previews/`. Source-PDF hashes, selected pages and image hashes are recorded in `content/lecture-previews.json`. These are previews of course material, not AI-generated illustrations.
