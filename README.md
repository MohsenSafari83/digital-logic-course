# Digital Logic Circuits course website

Professor Nazari · TA: Mohsen Safari · Fall 2026

English is the default language. Persian is available under `fa/`; the language switch keeps the current section. The interface is bilingual; PDF contents retain their original language.

Course repository: [MohsenSafari83/digital-logic-course](https://github.com/MohsenSafari83/digital-logic-course). Instructor contact details will be added when supplied. The website publishes the supplied instructor slides, TA handouts, homework and project PDFs. **Only PDFs belong in the download archive. LaTeX sources and source ZIPs are not published.**

## Preview

Node.js 20 or newer is sufficient. There are no external packages to install.

```powershell
npm run build
npm run check
npm run dev
```

Open `http://127.0.0.1:4173/`. Press `Ctrl+C` to stop the server. `npm run dev` serves the generated `docs/` directory.

## PDF inboxes for all course materials

| Material | Drop folder | Appears on |
| --- | --- | --- |
| Your TA handouts | `inbox/ta-notes/` | Lecture Materials → Teaching assistant notes |
| Instructor slides | `inbox/instructor-slides/` | Lecture Materials → Instructor slides |
| Current-term homework | `inbox/assignments/` | Assignments |
| Project briefs and guides | `inbox/projects/` | Mini-projects |

Watch all four folders with one command:

```powershell
npm run materials:watch
```

For a one-time import and rebuild: `npm run materials:import`. A normal build also imports all four folders. Run only one watcher at a time; stop an existing `notes:watch` with `Ctrl+C` before switching to `materials:watch`. The older notes commands below remain available for TA-only use.

Name projects `MP1.pdf`, `MP2.pdf`, etc.; use `MiniProjects_Guide.pdf` for a shared guide. Project number and a bilingual default title are inferred automatically. A matching JSON file can supply a precise title, description, language and display order. See `inbox/projects/README.md`.

Name assignments `HW1.pdf`, `HW2.pdf`, etc. to infer their number, or supply `number` in a matching JSON metadata file. Instructor slides can use `session` and `order` for display order. Files are classified by their inbox, not by their PDF contents. Duplicate detection is separate for each material category. PDFs keep their original language.

The initial instructor files were copied from the supplied slides folder. `memory.pptx` was exported to a 25-page PDF using installed Microsoft PowerPoint; the source PPTX is unchanged. Future changes should be placed in the repository inboxes; the original external slides folder is not watched.

## Add your TA handouts automatically

Drop PDFs into `inbox/ta-notes/`, then run:

```powershell
npm run notes:watch
```

Keep this terminal open. The watcher imports new or changed PDFs and rebuilds both language versions. Run `npm run dev` in a second terminal and refresh the browser after a rebuild.

For a one-time import:

```powershell
npm run notes:import
npm run notes:import -- "D:\my-notes\Session_5_Week10.pdf"
npm run notes:import -- "D:\my-notes"
```

You can also watch an external folder: `npm run notes:watch -- "D:\my-notes"`. Folder scans are not recursive. A normal `npm run build` also imports PDFs from all four inboxes.

The importer preserves the original files, skips duplicate PDF contents, and updates an existing entry when the same filename is replaced. English filenames containing `Week10` or `Session_5` provide week/session numbers automatically. Other files, including `.tex` and `.zip`, are ignored. Incomplete PDFs are retried by the watcher. Removing an inbox file does not remove its published copy.

Optional metadata goes in a JSON file with the same basename as the PDF. For example, `Session_5_Week10.json`:

```json
{
  "title": {"en": "Counters and Registers", "fa": "شمارنده‌ها و ثبات‌ها"},
  "description": {"en": "TA session handout.", "fa": "جزوهٔ جلسهٔ دستیار آموزشی."},
  "week": 10,
  "session": 5,
  "language": "fa",
  "tags": {"en": ["Counters", "Registers"], "fa": ["شمارنده", "ثبات"]}
}
```

Titles and descriptions are not machine translated. Supply both languages for a precise bilingual listing. Metadata is optional; generic titles are used otherwise. PDF language can be `fa`, `en` or `unspecified`.

**Automatic import updates this local repository and its generated website. It does not commit, push or upload to a remote service.** After reviewing an import, rebuild and commit the generated site, then push `main` to update GitHub Pages:

```powershell
npm run build
npm run check
git add content public docs
git commit -m "content: update course materials"
git push origin main
```

The inbox PDFs and metadata are ignored by Git; their public copies and generated listings are tracked.

## Edit the course

| Location | Purpose |
| --- | --- |
| `content/course.json` | Course details, bilingual listings, announcements, assignments and projects |
| `content/materials-manifest.json` | Generated size and SHA-256 inventory of public PDFs |
| `src/` | Templates, language strings, CSS and client behavior |
| `public/` | Public PDFs, images and self-hosted fonts |
| `inbox/ta-notes/` | Drop folder for your PDF handouts |
| `scripts/` | Import, watch, build, preview and validation tools |
| `docs/` | Generated static website, ready for GitHub Pages |

Base content fields are Persian. English content goes in each record's `translations.en`. Interface strings live in `src/i18n.mjs`. Professor details can be supplied through `instructorEmail`, `instructorOfficeHours`, `instructorProfile` and `instructorBiography`, with English overrides under `site.translations.en` as needed. Empty details are omitted.

Instructor slides use `sourceKind: "instructor"` in `lectures`; imported homework is stored separately in `assignments`. Assignment and mini-project pages list the PDFs supplied through their own inboxes. No deadlines or submission methods are invented.

After editing content or templates, run `npm run build` and `npm run check`. Edit `src`, `content` and `public`, rather than the generated `docs` files. Commit the rebuilt `docs` alongside source changes.

## Validation and future publication

```powershell
npm test
npm run build
npm run check
```

Tests cover importing, duplicate detection within each category, PDF replacement, rejected source files, assignment numbering, and automatic rebuilding of both languages from all four inboxes. The checker validates local links under a simulated repository prefix, language/direction, PDF signatures and matching public/output hashes. It rejects `.tex` and `.zip` files anywhere in `public/` or `docs/`. Each build safely recreates `docs/` so retired downloads do not remain accessible there.

GitHub Pages publishing source: **Deploy from a branch → main → /docs**. The intended site URL is `https://mohsensafari83.github.io/digital-logic-course/`. All local links are relative and work under this repository subpath. The repository name is independent of the semester; the current course details remain editable in `content/course.json`.

See [VALIDATION.md](VALIDATION.md) for observed checks and [ASSETS.md](ASSETS.md) for image/font provenance. Course-page organization was inspired by the [reference course website](https://bcolabcourses.github.io/ICNSpring2025/); this implementation is independent.

## راهنمای کوتاه فارسی

زبان پیش‌فرض انگلیسی است و نسخهٔ فارسی از دکمهٔ «فارسی» در دسترس است. فقط PDF جزوه‌ها منتشر می‌شود. برای ورود خودکار جزوه‌های خودتان، فایل‌ها را در `inbox/ta-notes` قرار دهید و `npm run notes:watch` را اجرا کنید. برای پیش‌نمایش، در ترمینال دوم `npm run dev` را اجرا کنید. پس از بررسی و ساخت خروجی، تغییرات را کامیت کنید و با `git push origin main` به گیتهاب بفرستید.

برای تکلیف‌ها، PDFها را در `inbox/assignments` و اسلایدهای استاد را در `inbox/instructor-slides` بگذارید. دستور `npm run materials:watch` هر چهار پوشه را پوشش می‌دهد. اگر `notes:watch` باز است، ابتدا با `Ctrl+C` ببندید و سپس دستور جدید را اجرا کنید.

پروژه‌ها را در `inbox/projects` بگذارید؛ برای مثال `MP1.pdf` و `MP2.pdf`. دستور `npm run materials:watch` هر چهار پوشه را پوشش می‌دهد. پایشگر باز را پس از این به‌روزرسانی یک بار با `Ctrl+C` متوقف و دوباره اجرا کنید.

## Course homepage and lecture summaries

The homepage introduces the course, learning outcomes, topic areas and course information. Individual TA handouts are listed under Lecture Materials rather than on Home.

Every current lecture/TA PDF has a bilingual content summary and topic list, written from the supplied PDFs. Edit a note's `description` and `tags` in both base Persian and `translations.en`. If a matching inbox JSON exists, update it as well; sidecar metadata is the importer's explicit override. For new handouts, optional bilingual metadata provides the summary shown below the title. Importing does not automatically write or translate a content summary.

Lecture rows include a representative PDF page preview. `previewPage` in metadata chooses a one-based page number. Builds automatically generate or refresh previews using Poppler's `pdftoppm` when available; set `PDFTOPPM` to its executable path if needed. Matching previews are reused by SHA-256 from `content/lecture-previews.json`. Generated images are committed under `public/assets/lecture-previews/`, so the current site builds with Node alone. If a new or changed PDF cannot be rendered, its download remains available and a document icon is shown instead of a stale image.

Navigation uses self-hosted Google Material Symbols SVGs from the official repository. Their license is included in `public/assets/google-symbols/LICENSE.txt`; pinned source URLs and hashes are recorded in `content/google-symbols.json`. No external request is needed to display the icons.

The public `main` branch starts from a clean snapshot so retired LaTeX/source ZIP downloads are absent from its history. Earlier development commits are retained only in the local `local-history-before-github` branch.
