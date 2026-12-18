# Maintaining the portfolio

## Content

- Edit src/projects.ts and src/Catalog.ts for project descriptions, stages, technical decisions and links. Keep IDs stable for shared project links.
- Update src/links.ts for the public profile and résumé. Replace the PDF under public/ when publishing a new résumé.
- The homepage uses public/prathu-hd.webp. The original Instagram thumbnail is preserved at public/prxthu_04.jpg.
- src/Assistant.tsx matches questions against public project data and curated answers in the browser. Review the skill and education answers when the profile changes. No AI service credentials are required.

## Runtime

The build prerenders the homepage and recruiter view. prerender.mjs packages the static assets into the server entry. Deploy the Worker with the DB binding and apply the checked-in Drizzle migration to a fresh database. A static-only host cannot run the inquiry handler.

Contact submissions are stored in the database. For optional email notifications, configure RESEND_API_KEY and PORTFOLIO_FROM_EMAIL in the hosting environment. Use a verified sender. Keep keys and inquiry data out of Git. Check the notification recipient in contact.mjs when changing contact details.

## Assistant

The dialog retains up to eight turns in React state and clears them when closed. Project answers link to the gallery, repositories and demos. The follow-up chips use the last project ID.

The optional AI summary button appears for project results when the browser reports an installed English Prompt API model as available. The app never initiates a model download. A click creates one local session with the selected public facts and the question. The session is destroyed after use. Links come from the catalog. Timeout, unsupported output or cancellation leaves the original answer visible.

Run npm run verify to exercise retrieval and the simulated model. For a real-model smoke test, open the assistant in a compatible browser with the model installed, ask about Minimal Reader, select AI summary and compare the result with Portfolio details. Close and reopen the dialog to check the reset.

## Dashboard

The hosted /admin page uses ChatGPT sign-in. Configure PORTFOLIO_ADMIN_EMAIL as a server secret with the authorized account email. The API denies access until configured. Authentication headers must come exclusively from the Sites gateway. Never expose this Worker directly behind a proxy that forwards user-supplied identity headers. Local Vite keeps the admin API locked.

The daily migration adds aggregate counts by IST day. Home and recruiter views include repeat visits. PDF requests count server requests, including retries. These are approximate counts, with no unique visitor identifiers. DNT and GPC opt out. The inbox lists all messages, newest first, while the selected period filters the summary. Resend acceptance does not guarantee mailbox delivery.

## Dashboard 1.11

Apply drizzle/0002_admin_insights.sql after 0001. Existing inquiries default to New. Configure PORTFOLIO_ADMIN_EMAIL only for the verified owner. Keep all admin routes behind trusted Sites authentication headers. Never serve this Worker directly where clients can supply identity headers. Writes also require a same-origin JSON POST.

The report uses IST calendar dates. Export includes daily totals only, without inquiry content. Recent views cover the current minute and four previous minutes and refresh every 30 seconds while the dashboard is visible. Older minute counters are pruned on the next page view. Country codes come from edge metadata when present. No IPs or visitor IDs are saved by these counters. Project opens and network countries start at upgrade. Events are approximate and may include bots and repeat views.

Inbox filters span all dates. Reply opens your email client. Mark Replied manually after sending. Saving the first project changes default gallery order. Availability updates on the contact and recruiter pages after refresh. The static fallback uses the original portfolio settings.
