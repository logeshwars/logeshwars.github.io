# Logeshwar S — portfolio

Personal site for a GenAI full-stack engineer. React, TypeScript and Vite, no backend.

## What makes it different

- **Ask console.** Visitors ask questions in the hero. Each run shows a policy check, a budget reservation and retrieval over resume facts, then prints a receipt hash. It runs entirely in the browser, with no model and no API key. Questions about personal details or salary are denied by policy.
- **Receipt slips.** Each project card carries a real SHA-256 hash of its content and the hash of the card before it, the same hash-chained receipts used in the MCP policy gateway.

## Editing content

Everything lives in `src/data.ts`: profile, projects, experience, stack, and the facts the console retrieves from.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` builds and publishes to GitHub Pages through `.github/workflows/deploy.yml`.
One-time setup: in the repo go to **Settings → Pages** and set **Source** to **GitHub Actions**.

The site appears at `https://logeshwars.github.io/<repo>/`, or at the root if the repo is named `logeshwars.github.io`.
