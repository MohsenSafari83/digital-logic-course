# Validation — bilingual PDF-only revision

Validated locally on 2026-12-06. No push or publication has been performed.

## Automated checks

- `npm test`: four tests pass. They cover first import, unchanged/duplicate PDFs, bilingual metadata updates, replacement at a stable URL, preservation of originals, rejected source/incomplete files, and a real watcher rebuilding English and Persian pages after a PDF is dropped into a temporary inbox.
- `npm run build`: generates 12 pages, English at the root and Persian under `fa/`, plus localized error pages.
- `npm run check`: 292 local links, 15 PDFs, and 15 verified PDF inventory entries pass. Relative URLs are resolved under a simulated GitHub Pages repository prefix. Language/direction, one main heading, current navigation, anchors, CSS assets and SHA-256 integrity are checked.
- Public and generated directories contain no `.tex` or `.zip` files. Rebuilding recreates `docs/` safely to remove stale downloads.
- Local HTTP checks: all 12 pages, all 15 PDF downloads and the generated PNG header respond successfully. All eight former LaTeX/source-ZIP URLs return HTTP 404.

## Browser checks

- English homepage is the default and uses LTR layout. Persian pages retain RTL layout and Persian content.
- The generated raster header appears in both languages with legible white text.
- Switching language from Lecture Materials opens the equivalent section, rather than returning to Home.
- English search for `Encoder`, instructor-only filtering, no-result feedback and clearing filters work.
- Persian search using the digit `۸` selects the Week 8 note.
- Mobile layouts show an accessible language switch and a collapsible navigation menu. The menu closes with Escape. Homepages in both languages were visually inspected at a narrow viewport with no horizontal page overflow. The browser's temporary viewport override was reset afterward.
- The Persian homepage announcement links to Persian lecture materials.
- Browser console inspection returned no warning or error entries during these checks.

## Current content and limits

Nine instructor slide PDFs and six TA handouts for Weeks 4–9 are published. The original memory PPTX was exported with Microsoft PowerPoint to a 25-page PDF, with all pages visually reviewed in contact sheets. PDFs retain their original English or Persian contents. Assignment/project files and professor contact details remain pending. Week numbers follow the supplied filenames; several handouts use earlier week numbers inside their covers. The handouts themselves were not edited.

Import/watch commands update local files and rebuild the site. They do not commit, push or remotely upload. Future GitHub Pages deployment has not been tested against a live remote.

## Instructor slides and assignment inbox update

- Four importer tests pass, including same-content isolation between TA/instructor/assignment categories, inferred homework numbers, stable replacements and a real watcher rebuilding English and Persian lecture and assignment pages from all three inboxes.
- Browser category filters report nine instructor materials and six TA notes, with one TA entry per week (4–9). Both languages and the empty assignment page were checked. No browser warning or error was reported.
- Both old Week 8/9 anchors and download paths were retained, with their contents replaced by the user's current inbox PDFs. Duplicate generated entries were removed; original inbox files were preserved.
- `npm run materials:import` and `npm run materials:watch` support the three inboxes. Older TA-only commands remain available. No current-term homework has been fabricated or imported yet.

## Automatic project inbox update

- `inbox/projects/` joins the existing three inboxes. Import, normal build and watch commands all recognize project PDFs.
- Five tests pass. Project tests cover MP1/MiniProject2 number inference, shared-guide naming, duplicate detection, stable replacement URLs, preservation of originals and bilingual metadata updates.
- The watcher integration test waits for an initial build, then drops PDFs into all four inboxes. Both English and Persian project pages rebuild with the expected titles, descriptions and PDF links, while assignment and lecture pages remain separate.
- The PDF-only checker passes for the 12 current pages, 300 local links and 19 downloads, including two homework and two project PDFs supplied by the user. The supplied MP1.pdf and MP2.pdf were moved from the assignment inbox into the new project inbox, with their original bytes preserved. HW1.pdf and HW2.pdf remain assignments. Test-only PDFs were never added to the live website.
- Restart a previously running watcher after this code update so it loads the fourth inbox.

## Course overview, lecture summaries and navigation revision

- Home in both languages contains course information, learning outcomes, four topic areas and section links. There are no individual handout entries or PDF links on Home.
- All 15 lecture/TA records have source-based English and Persian summaries, topic lists and representative PDF-page JPEG previews. Inbox metadata was updated alongside the course records so subsequent imports preserve the summaries.
- Official Google Material Symbols appear on all six navigation links, the language switch and menu control. Original SVG assets, pinned source inventory and Apache license are self-hosted.
- Browser checks covered the English homepage and lecture list, Persian home and lecture pages, mobile navigation, no horizontal overflow at a narrow viewport, and search within summary text (`Hamming` matches Number Systems). The instructor filter returns nine results. Console inspection reported no warnings or errors. Temporary viewport settings were restored.
- All five importer/watch tests pass after the preview integration. The current build validates 12 pages, 354 local links, 19 PDF downloads and 15 lecture previews. Original PDF contents are unchanged.
