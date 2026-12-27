# The Afro-Scientist

Kondwani Levy Phiri’s portfolio is published at https://www.theafroscientist.com/.

Edit the HTML pages and files in `assets/` directly. Run `npm run build` followed by `npm run check` to test the public site. Run `npm run dev` with Python 3 installed to preview it at http://localhost:3000.

Vercel serves `dist/` and runs the Spotify endpoint in `api/spotify.mjs`. Local static previews do not run that endpoint. Keep Spotify and Supabase credentials in Vercel environment variables.

The build copies the public verification files for Google and IndexNow. Keep their names and contents intact when editing the build list. Keep canonical links, social URLs, robots.txt and sitemap.xml aligned with the www domain.
