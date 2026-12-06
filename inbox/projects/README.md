# Project inbox / پوشهٔ ورودی پروژه‌ها

Place PDF project briefs here. Keep `npm run materials:watch` open to import and rebuild automatically, or run `npm run materials:import` once. A normal `npm run build` also imports projects.

Suggested filenames:

- `MP1.pdf`: Mini-project 1
- `MP2.pdf`: Mini-project 2
- `MiniProjects_Guide.pdf`: a shared project guide

Project PDFs appear on Mini-projects in both language versions. They are stored separately from homework, instructor slides and TA notes. Replacing the same filename updates its existing entry and URL. Duplicate PDF contents within this category are skipped. The originals remain in this folder; deleting an inbox file does not delete its public copy.

Optional metadata goes in `MP1.json` beside `MP1.pdf`:

```json
{
  "number": 1,
  "title": {"en": "Mini-project 1: Data Selector", "fa": "مینی‌پروژهٔ اول: انتخاب‌گر داده"},
  "description": {"en": "Project brief and implementation guide.", "fa": "صورت پروژه و راهنمای پیاده‌سازی."},
  "language": "fa"
}
```

`number` is inferred from filenames such as `MP1.pdf` and `MiniProject2.pdf` when omitted. `order` can override display order. Metadata is optional; the importer does not translate PDF contents or invent project requirements/deadlines. Only PDF files are imported; LaTeX and ZIP source files stay off the website.

فایل‌های PDF پروژه را در این پوشه بگذارید؛ برای مثال `MP1.pdf`، `MP2.pdf` و `MiniProjects_Guide.pdf`. اگر دستور پایش از قبل باز است، با `Ctrl+C` ببندید و دوباره `npm run materials:watch` را اجرا کنید تا هر چهار پوشه را پوشش دهد. فایل‌ها در بخش مینی‌پروژه‌ها قرار می‌گیرند. این فرایند محلی است و پوش به گیتهاب را انجام نمی‌دهد.
