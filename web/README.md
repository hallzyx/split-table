# SplitTable web

Next.js (App Router), TypeScript, Tailwind CSS 4.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
npm run lint
```

- `src/app`: routes. `/` landing page, `/demo` live demo, `/try` do it yourself, `/api/*` server actions.
- `src/components/app`: product screens and waiting scenes.
- `src/components/brand`, `ui`: visual system.
- `src/components/landing`: landing sections, not meant for reuse.
- `src/lib`: chain access, encryption and server-only wallets.
- `src/app/globals.css`: design tokens.

See [the architecture](../docs/architecture.md), and read [BRAND.md](./BRAND.md) before adding a screen.
