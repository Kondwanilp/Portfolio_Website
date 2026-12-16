# Kondwani Levy Phiri — Editorial V3.3 (dark only)

An independent editorial portfolio candidate, **not yet published to the live domain**. This replaces V3.2's light/dark switch with the approved forest-charcoal and sage palette as the only on-screen appearance. Original photography, accessible controls, research evidence caveats, and the editorial serif remain.

## Run and test

    npm run build
    npm run check
    npm run dev

Open `http://localhost:3000`. The build copies **only public pages and assets** to `dist/`, not authoring scripts or package files. Vercel's `outputDirectory` is `dist`.

## What changed

- Dark-only screen colors; no OS override, query switch, localStorage setting or appearance menu. The résumé prints as white paper.
- HTML navigation uses native document loads and `@view-transition { navigation: auto }` in supporting browsers. Browser history, back-scroll restoration, deep links and per-page SEO metadata no longer depend on custom HTML swapping. The résumé popover, sliding navigation pill, magnetic feedback and chess explorer are retained.
- Two organized CSS assets, `editorial.css` and `interface.css`, replace five layered authoring stylesheets and remove legacy numbered and skeleton selectors. The editorial serif gets more generous letter spacing and body copy has a larger floor.
- Only the homepage hero uses the typing cursor. All other accented headings render immediately.
- Original photographs have intrinsic dimensions and responsive WebP sizes. Research posters retain legible master versions and are not inverted.
- All ten public pages include canonical URLs, Open Graph/Twitter cards, and an original 1200×630 share image built from the owner's photograph. `sitemap.xml` and `robots.txt` are included.
- Wording focuses on real actions and verifiable research details. A statement about unmeasured findings remains labeled as work in progress rather than turning it into a claim.

## Before publishing

The canonical URLs intentionally target the existing main domain, `https://kondwanilp.vercel.app`, **for the eventual release**. They should not be promoted as representing this candidate until the V3.3 site has actually been deployed. The résumé's 3.87 GPA was cross-checked against the user's supplied `Technical_Resume.pdf` and `Merck_Discovery_Oncology_Resume.pdf` dated in 2026; recheck after a new semester. Lab dates reflect the same source documents. No new measured experimental results are invented.

Do not execute V3.2's older `generate.py` / `refine.py` scripts: they were deleted, as they overwrite the accepted editorial revisions. No API keys, tracking, service worker or forced content-loading animations are needed.
