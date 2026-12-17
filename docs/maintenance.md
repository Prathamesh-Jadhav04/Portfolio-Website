# Maintaining the portfolio

## Content

- Edit src/projects.ts and src/Catalog.ts for project descriptions, stages, technical decisions and links. Keep IDs stable for shared project links.
- Update src/links.ts for the public profile and résumé. Replace the PDF under public/ when publishing a new résumé.
- The homepage uses public/prathu-hd.webp. The original Instagram thumbnail is preserved at public/prxthu_04.jpg.
- src/Assistant.tsx matches questions against public project data and curated answers in the browser. Review the skill and education answers when the profile changes. No AI service credentials are required.

## Runtime

The build prerenders the homepage and recruiter view. prerender.mjs packages the static assets into the server entry. Deploy the Worker with the DB binding and apply the checked-in Drizzle migration to a fresh database. A static-only host cannot run the inquiry handler.

Contact submissions are stored in the database. For optional email notifications, configure RESEND_API_KEY and PORTFOLIO_FROM_EMAIL in the hosting environment. Use a verified sender. Keep keys and inquiry data out of Git. Check the notification recipient in contact.mjs when changing contact details.
