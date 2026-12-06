# Assignment inbox / پوشهٔ ورودی تکالیف

Place current-term assignment PDFs here, preferably named `HW1.pdf`, `HW2.pdf`, etc. Run `npm run materials:import` once or keep `npm run materials:watch` running. The files appear on the Assignments page in both languages; they are not TA handouts or instructor slides.

Optional metadata example for `HW1.json` beside `HW1.pdf`:

```json
{
  "number": 1,
  "title": {"en": "Homework 1", "fa": "تکلیف اول"},
  "description": {"en": "Assignment instructions.", "fa": "توضیحات تکلیف."},
  "language": "fa"
}
```

No deadline or submission method is invented. Supply those instructions in the PDF or metadata description. The importer keeps the original PDF and only updates the local website. Publication requires the later Git push.

فایل PDF تکلیف‌ها را در همین پوشه بگذارید؛ برای مثال `HW1.pdf`. دستور `npm run materials:watch` تکالیف، پروژه‌ها، اسلایدهای استاد و جزوه‌های TA را از پوشه‌های جداگانه وارد و سایت را بازسازی می‌کند. مهلت تحویل و روش ارسال باید در فایل یا توضیحات خودتان مشخص شود.
