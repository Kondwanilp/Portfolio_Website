import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = path.resolve(import.meta.dirname,'..');
const pages=['','work','work/toxicology','work/seabirds','work/quantum-dots','about','off-hours','notes','resume','contact'];
for (const p of pages) {
 const html = fs.readFileSync(path.join(root,p,'index.html'),'utf8');
 const title=p||'home';
 for (const required of ['class="theme-dark"','rel="canonical"','property="og:image"','name="twitter:card"','href="/assets/editorial.css"','href="/assets/interface.css"','name="theme-color"']) assert.ok(html.includes(required),title+': missing '+required);
 assert.ok(!html.includes('data-appearance'),title+': theme control remains');
 assert.ok(!html.includes('data-journey'),title+': router hook remains');
 const expectedType = p===''?1:0;
 assert.equal((html.match(/data-type=""/g)||[]).length,expectedType,title+': typing should be hero-only');
 for(const im of html.matchAll(/<img\b[^>]*>/g)) {
  assert.match(im[0],/width="\d+"/,'img needs width'); assert.match(im[0],/height="\d+"/,'img needs height');
  if (!/src="[^"]+\.svg"/.test(im[0])) assert.match(im[0],/srcset="/,'img needs responsive variants');
 }
}
const js=fs.readFileSync(path.join(root,'assets/script.js'),'utf8');
for(const invalid of ['routeCache','route-skeleton','pushState','popstate','startViewTransition','currentAppearance']) assert.ok(!js.includes(invalid),'stale app router/theme code '+invalid);
assert.ok(js.includes('nav-glide')&&js.includes('data-resume-trigger')&&js.includes('prefers-reduced-motion'));
const css=fs.readFileSync(path.join(root,'assets/interface.css'),'utf8');
assert.match(css,/@view-transition/);
const published=fs.readdirSync(path.join(root,'dist'));
for(const x of ['package.json','README.md','scripts','vercel.json']) assert.ok(!published.includes(x),'unsafe public file '+x);
assert.ok(fs.existsSync(path.join(root,'dist/assets/og-cover.jpg')));
console.log('V3.3 dark-only / SEO / safe publishing / native navigation checks passed.');
