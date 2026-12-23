# welkinlab.github.io

WelkinLab / 予成 standalone personal homepage: [https://welkinlab.github.io/](https://welkinlab.github.io/)

## Tech Stack & Constraints

- **Zero-build static site** for GitHub Pages (`main` root + `.nojekyll`, `git push` deploys directly)
- **Native HTML5 + Vanilla CSS3 + Vanilla ES6+ JS** — no frameworks, no bundler, no `package.json`, no third-party runtime JS
- **Built-in ZH/EN i18n** (`data-zh` / `data-en` + `localStorage`) and **desktop full-page scroll snapping** (gracefully degrades on mobile & `prefers-reduced-motion`)
- Full engineering and asset constraints are defined in [AGENTS.md](./AGENTS.md).

## Local Preview

```bash
python3 -m http.server 4173
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Structure

- `index.html` — Main personal homepage
- `assets/` — Styles (`style.css`), scripts (`app.js`), icons, and images
- `.nojekyll` — Disables Jekyll processing on GitHub Pages
- `AGENTS.md` — Tech stack positioning and repository constraints

## Related Sites

- **ProjTidy** product site is decoupled into its own repository branch: `welkinlab/projtidy` (`gh-pages` branch), mounted at [https://welkinlab.github.io/projtidy/](https://welkinlab.github.io/projtidy/).
