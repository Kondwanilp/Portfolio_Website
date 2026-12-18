# GitHub Pages mirror — The Afro-Scientist

This is an **independent, static backup** of the public site at `https://kondwanilp.vercel.app/`.

**It does not change the production site, the main branch, or Vercel deployment settings.**

The dedicated `gh-pages` branch publishes using a GitHub Actions workflow.

## Enable the Pages mirror

1. Open **Repository → Settings → Pages** in `Kondwanilp/Portfolio_Website`.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Re-run the failed **Publish independent GitHub Pages mirror** job in **Actions**, if one previously failed because Pages was not enabled. If necessary, push a harmless change to the `gh-pages` branch to rerun the workflow.
4. Open **https://kondwanilp.github.io/Portfolio_Website/**.
5. Ask a visitor in Zambia to test the GitHub Pages URL on MTN and Airtel.

The workflow downloads only public HTML, CSS, scripts, posters, chess assets and images from the live portfolio at **build time**. The resulting Pages artifact is a static copy and does not need Vercel to load its pages.

The Spotify widget uses a **build-time snapshot** of public tracks because GitHub Pages cannot host the Vercel serverless `/api/spotify` function. Its data will not update until the workflow runs again. Spotify embeds and other third-party services may still depend on their own networks.

Only the `gh-pages` branch is used for this backup; do not point the Vercel production branch at `gh-pages`.