# SplitTable web

Next.js (App Router), TypeScript, Tailwind CSS 4.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
npm run lint
```

- `src/app`: routes. `/` is the landing page; `/demo` and `/try` are placeholders for the product screens.
- `src/components/brand`: logo, seats, cloth, 60-mark ring, hero table.
- `src/components/ui`: button, card, badge, steps, page shell.
- `src/components/landing`: landing sections, not meant for reuse.
- `src/app/globals.css`: design tokens.

Read [BRAND.md](./BRAND.md) before adding a screen.
