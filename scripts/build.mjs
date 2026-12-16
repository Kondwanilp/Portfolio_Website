import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root,'dist');
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
// Allowlists stop source, scripts and README from appearing at public URLs.
const paths=['index.html','404.html','robots.txt','sitemap.xml','assets',
 'about','work','off-hours','notes','resume','contact'];
for(const entry of paths) fs.cpSync(path.join(root,entry),path.join(out,entry),{recursive:true});
console.log('Built public static site into dist/ (no source files published).');
