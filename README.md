# Prathamesh Jadhav | Developer portfolio

[Live portfolio](https://prathamesh-jadhav.juicyguild1.chatgpt.site) · [Recruiter view](https://prathamesh-jadhav.juicyguild1.chatgpt.site/recruiter)

This branch contains the React and TypeScript portfolio. It runs independently of the Next.js project on main.

## Run locally

Use Node.js 24 with npm. The development server uses Node's SQLite module.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use Ctrl+K or Cmd+K for the command palette. Try asking the portfolio assistant about Minimal Reader or Smart Canteen.

## Check a release

```sh
npm run build
npm test
```

Build before testing. The tests load the generated Worker and exercise routes, asset responses and the contact handler. Run npm run check:links for an additional network check.

See [the maintenance guide](docs/maintenance.md) for content and hosting details.
