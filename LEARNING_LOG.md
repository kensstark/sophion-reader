# Sophion → snap: learning log

Written in first person, for the Canonical application. Exact error messages are quoted where there were any.
Status: **Phase 0 done. Phases 1–3 not started.**

| Phase | What I tried | What broke (exact error) | What it meant | The fix | Time spent |
|---|---|---|---|---|---|
| 0 | Ran `npm run build` on the repo as I received it, before changing anything, and looked inside `dist/`. | No error at all, which was the problem. Vite printed `✓ 2 modules transformed.` and `dist/` contained only `index.html` (1.86 kB). No JavaScript, no CSS, no `assets/` folder. | `index.html` never had a `<script type="module" src="/index.tsx">` tag, so Vite had no entry point and bundled none of the app. The app only ever worked inside Google AI Studio, which injects the entry itself, and the importmap pointing at `esm.sh` was doing the job of loading React. So the brief's question "is the importmap unused after `vite build`?" had a surprising answer: the build never contained the app at all. | Added the module script tag to `index.html`, imported `index.css` from `index.tsx`, and deleted the importmap. The build now emits `index-*.js` (592 kB), the pdf.js worker (1.37 MB), a CSS file and the fonts. | not tracked |
| 0 | Looked for what `npm ci` (which the snap build will run) needs. | Not run yet, but it would have failed: the repo has no `package-lock.json`. `npm ci` refuses to run without one. | The project only ever used `npm install`, which silently creates a lockfile. A reproducible build, which a snap build needs, requires the lockfile to be committed. | Ran `npm install` and committed `package-lock.json`. | not tracked |
| 0 | Replaced the Tailwind CDN script with Tailwind v4 through `@tailwindcss/vite`. Moved the inline `tailwind.config` into an `@theme` block in `index.css`. | No error. I checked the generated CSS against what the components use. Found one visible change: v4 renamed the blur scale, so `backdrop-blur-sm` went from 4px (v3, what the CDN served) to 8px. Also `shadow-glow` in `Controls.tsx` is used but was never defined in the old config, so it never did anything. | The CDN script was Tailwind v3. Moving to v4 is not a pure swap: some utility names changed meaning. | Used `backdrop-blur-xs` to keep the original 4px look. Left `shadow-glow` alone: it is dead in both versions, so removing the glow would be a design decision, not packaging. | not tracked |
| 0 | Self-hosted Inter and Merriweather with `@fontsource`. | No error. The fontsource CSS declares both `woff2` and `woff` for every face, so Vite copied both into `dist/`. | Chromium (and so Electron) only needs `woff2`. The `woff` files are dead weight, 563 kB of 2.9 MB total in `dist/`. | Kept it for now (small next to the Chromium runtime). Only bundled the weights and the `latin` / `latin-ext` subsets the code uses. | not tracked |
| 0 | Moved the pdf.js worker from `unpkg.com` to a bundled file with `import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`. | No error. | The worker was a runtime download hidden in a string template, which is why it was easy to miss. | Vite copies the worker into `dist/assets/` and gives the code its local URL. Version stays pinned at `pdfjs-dist@4.8.69`. | not tracked |
| 0 | Checked the result offline: served `dist/`, blocked every request that was not to `localhost` in Chromium (Playwright), and imported a one-page PDF. | No error. 0 blocked requests, 0 console errors, both font families loaded from local files, and the PDF import went from 36 words (default text) to the 14 words in my test PDF. | That is the check the brief asks for in place of turning Wi-Fi off. It proves the page makes no outside request. It does *not* yet prove the app works from a `file://` URL inside Electron. That is Phase 1. | Nothing to fix. | not tracked |

## Things I decided or noticed in Phase 0 (not failures)

- **Removed the `GEMINI_API_KEY` / `API_KEY` `define`.** `grep` shows nothing in the source reads either. It existed only to inject whatever was in `.env.local` into the public bundle. Also added `.env` and `.env.*` to `.gitignore` (the old `*.local` pattern only covered `.env.local`).
- **Added a Content Security Policy** `<meta>` in `index.html` (`default-src 'self'` …). It makes the "no remote content" rule enforced, not just true today. `style-src` keeps `'unsafe-inline'` because React sets inline `style` attributes (the progress bar width).
- **Known gap: pdf.js CMaps.** pdf.js is not given a local `cMapUrl`, so some PDFs that depend on external CMaps (mostly CJK documents) may extract badly. Plain Latin-text PDFs work. I have not tested this.
- **Aside, not fixed:** the import modal says "Maximum file size: 10MB" but nothing enforces it.
- **Version and licence:** `0.1.0`, MIT. The copyright line uses the GitHub handle `kensstark`, which is what the git history shows. Change it if you want your full name there.
- **Branch:** the brief asks for a branch called `snap`. This session was set up to commit and push only to `claude/lucid-gates-pb3hqm`, so the work is there.
- `pdfjs-dist` has an optional dependency on `canvas`, a native Node module (`prebuild-install` is what printed the deprecation warning during `npm install`). The browser never uses it. Worth keeping out of the packaged app in Phase 1.

## Questions to answer at the end

1. Which hidden dependencies did packaging expose that I didn't know the app had?
   *So far:* Tailwind CDN, Google Fonts, `esm.sh` importmap (it was the only thing loading React), the pdf.js worker on `unpkg.com`, a missing lockfile, and a build that never contained the app.
2. What does strict confinement actually stop the app from doing, and how did I find out?
3. Where were the Snapcraft docs clear, and where did I get stuck or have to search elsewhere?
4. Route A against route B: which would I recommend to a new developer, and why?
5. Final snap size and start time. Was Electron the right shell for an app this small? What would I try instead?
6. What would I tell the next person packaging a Vite app as a snap, in three sentences?
