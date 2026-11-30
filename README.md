# EMY Hire — design preview (Vercel)

Static site, no build step.

- `/`        → picker page (choose a demo)
- `/demo-1/` → Industrial design
- `/demo-2/` → Sepia design
- `/demo-3/` → Showroom design (light, product-led, full-screen photo hero)

Every demo page has a small switcher in the bottom-right corner to jump between demos
(it keeps you on the same page) or go back to the picker.

Deploy: drag this folder onto https://vercel.com/drop, or run `vercel` inside it.
Framework preset: "Other". No build command. Output directory: `.` (root).

The whole site is noindex (meta tags + X-Robots-Tag header) because it is a preview.

Quote form: set RESEND_API_KEY, QUOTE_TO and QUOTE_FROM in Vercel environment variables to
email enquiries. Without them the form falls back to opening the visitor's email app.
