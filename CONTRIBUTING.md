# Contributing

Contributions, bug reports, and UI/protocol improvements are warmly welcome!

By participating in this project you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

## Local Setup

```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
npm install
npm test
```

## Making Changes

1. Edit frontend source files inside `./assets/` (`panel-index.html`, `panel-app.css`, `panel-app.js`, `app-enhancements.css`, `app-enhancements.js`).
2. Sync embedded single-file assets into `index.js`:
   ```bash
   npm run sync-assets
   ```
3. Run verification before opening a PR:
   ```bash
   npm run check && npm run verify-assets && npm test
   ```
4. Never commit `.env`, `bk-data/`, `data/`, `.debug-*`, engine binaries, certificates, or user databases.
5. Please avoid re-introducing deprecated shared-secret protocols or HTTPUpgrade (removed in `v2.1.0`).

See [CHANGELOG.md](./CHANGELOG.md) for release history and [SECURITY.md](./SECURITY.md) for security reporting.
