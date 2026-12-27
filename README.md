# Limewell Lite: free React finance dashboard

A free, open-source finance dashboard built with **React 18, TypeScript and Vite**. Light and dark mode, five accent colours, hand-made SVG charts and rolling-number animations. No UI library, no Tailwind, just plain CSS with design tokens.

![Limewell Lite, light](screens/dashboard-light@2x.png)
![Limewell Lite, dark](screens/dashboard-dark@2x.png)

**Live demo of the full version:** https://tundsgn.github.io/limewell-demo

## What's in Lite

- **Dashboard**: KPI cards, stacked balance chart with tooltip, cards, quick actions, quick transfer, spending limit, cost analysis, health gauge, goals, recent transactions
- **Transactions**: search, filters, sorting, pagination; turns into cards on phones
- **Settings**: profile, light / dark / system theme, 5 accent colours
- Responsive from 320px phones to wide desktops, keyboard and screen-reader friendly (WCAG 2 AA)
- Icons from `lucide-react`, Inter font self-hosted

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer. Check with `node -v`.

1. Unzip the download and open a terminal in the unzipped folder (the one with `package.json`).
2. Run:

```bash
npm install
npm run dev
```

3. Open http://127.0.0.1:5193 in your browser.

Works on macOS, Windows and Linux, with npm, pnpm or yarn. No API keys or environment variables.

## If something goes wrong

- **Opening `index.html` by double-click shows a blank page.** The app has to be served. Use `npm run dev`, or `npm run build` and then `npm run preview`.
- **`npm: command not found`.** Install Node.js, then open a new terminal.
- **"Unsupported engine" or a Vite error on start.** Your Node.js is older than 20. Update it and run `npm install` again.
- **Port 5193 is taken.** Run `npm run dev -- --port 3000`.

## Full Limewell ($39)

Lite is two pages of the full template. The full version adds:

| | Lite | Full |
|---|:---:|:---:|
| Dashboard, Transactions, Settings | ✓ | ✓ |
| Accounts, Cash flow, Budget, Investments | | ✓ |
| AI assistant that answers from the dashboard's own data | | ✓ |
| Drag & drop widgets, add / remove, layout saved per device | | ✓ |
| Sign in page, dialogs for send / request / top up | | ✓ |
| Commercial use for client projects | ✓ (MIT) | ✓ |

Get it here: **https://7tdesign.gumroad.com/l/limewell**

## License

MIT, made by [7T Design](https://7tdesignstudio.vercel.app).
