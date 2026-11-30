# EMY Hire — design preview (Vercel)

Static site, no build step.

- `/`        → picker page (choose Demo 1 or Demo 2)
- `/demo-1/` → Industrial design
- `/demo-2/` → Sepia design

Every demo page has a small switcher pill at the bottom to jump between demos
(it keeps you on the same page) or go back to the picker.

Deploy: drag this folder onto https://vercel.com/drop, or run `vercel` inside it.
Framework preset: "Other". No build command. Output directory: `.` (root).

The whole site is noindex (meta tags + X-Robots-Tag header) because it is a preview.
