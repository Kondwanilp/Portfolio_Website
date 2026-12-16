import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const pages = [ '', 'work', 'work/toxicology', 'work/seabirds', 'work/quantum-dots', 'about', 'off-hours', 'notes', 'resume', 'contact' ];
let errors = [];
for (const p of pages) {
 const file = path.join(root,p,'index.html');
 const s = fs.readFileSync(file,'utf8');
 if (!s.includes('name="viewport"') || !s.includes('id="content"') || !s.includes('href="#content"')) errors.push(`${p||'home'} missing accessibility scaffolding`);
 for (const [,target] of s.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
  let targetPath=target.split('#')[0].split('?')[0];
  if (!targetPath) continue;
  let real=path.join(root, targetPath);
  if (targetPath.endsWith('/')) real=path.join(real,'index.html');
  if (!fs.existsSync(real)) errors.push(`${p||'home'} broken local link: ${target}`);
 }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Checked ${pages.length} routes, internal links, image assets and page accessibility scaffolding.`);
