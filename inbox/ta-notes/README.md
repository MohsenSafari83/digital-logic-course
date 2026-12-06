# Add TA handouts / افزودن جزوه

Drop PDF files here. Then run `npm run notes:import`, or keep `npm run notes:watch` running while you add files. `npm run build` also imports PDFs from this folder automatically.

فایل‌های PDF را در این پوشه بگذارید. برای ورود یک‌باره `npm run notes:import` و برای ورود خودکار هنگام تغییر فایل‌ها `npm run notes:watch` را اجرا کنید. فایل اصلی جابه‌جا یا حذف نمی‌شود.

Only PDFs are imported. LaTeX, ZIP and other files are ignored. Importing updates the local website; publishing still requires the later Git push. Duplicate PDFs are skipped and replacing a PDF with the same filename updates its existing entry.

Optional metadata: put `week-10.json` beside `week-10.pdf`:

```json
{
  "title": { "en": "Multiplexers and Encoders", "fa": "مالتی‌پلکسر و انکدر" },
  "description": { "en": "TA notes on selection circuits.", "fa": "جزوهٔ مدارهای انتخاب مسیر." },
  "week": 10,
  "session": 5,
  "language": "fa",
  "tags": { "en": ["VHDL"], "fa": ["VHDL"] }
}
```

Without metadata, the importer uses a generated title and infers week/session numbers from filenames such as `Session_5_Week10.pdf`. It does not translate PDF contents or invent a description of their contents.
