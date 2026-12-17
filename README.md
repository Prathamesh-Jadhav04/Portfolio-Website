# Prathamesh Jadhav | Developer portfolio

[Live portfolio](https://prathamesh-jadhav.juicyguild1.chatgpt.site) · [Recruiter view](https://prathamesh-jadhav.juicyguild1.chatgpt.site/recruiter)

Main contains the React, TypeScript and Vite portfolio. The [earlier Next.js developer console](https://github.com/Prathamesh-Jadhav04/Portfolio-Website/tree/319caadae1bd3a48adc1bb4c77c47e8c0dabc7de) is preserved in Git history.

## Run locally

Use Node.js 24 with npm. The development server uses Node's SQLite module.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use Ctrl+K or Cmd+K for the command palette. Try asking the portfolio assistant about Minimal Reader or Smart Canteen.

## Check a release

```sh
npm run verify
```

This builds the production bundle, checks project links and runs the tests in order. The tests load the generated Worker and exercise routes, asset responses and the contact handler. Run npm run check:links for an additional network check.

See [the maintenance guide](docs/maintenance.md) for content and hosting details.

## Version 1.6

- Press `/` to search. Choose multiple technologies under Filters to require all of them. The URL keeps the selected filters.
- Open a project and choose Compare. Swap the projects or copy a link to the pair. Only the two project IDs go into the shared link. Bookmarks stay in the browser.
- Read [engineering notes](https://prathamesh-jadhav.juicyguild1.chatgpt.site/#notes) or jump to one from its case study. Edit the titles and slugs in `src/noteIndex.ts` and the worked examples in `tools/notes.mjs`.
- After service worker activation, offline navigation to the home or recruiter page offers a searchable copy of the public project summaries. Full articles, submissions, admin data and the résumé download require a connection.
- Supporting browsers offer installation in the footer when eligible. In standalone mode, the browser hides that control. A service worker update offers an optional reload.

The build generates article pages and a sitemap, and embeds the two PNG exports of the existing site mark from `tools/icons.json`. Verify the production response with `npm run verify` before publishing. Local development uses Vite and an in-memory contact database.
