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
