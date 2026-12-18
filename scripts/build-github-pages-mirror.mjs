/**
 * Independent STATIC backup of the public Afro-Scientist portfolio.
 * Runs in GitHub Actions. It reads the public, currently deployed Vercel site
 * at BUILD TIME, writes a self-contained static snapshot, and never alters Vercel.
 * GitHub Pages does not support a serverless Spotify endpoint, so the latest
 * public listening history is saved as a JSON file and read locally by the UI.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://kondwanilp.vercel.app';
const base = '/Portfolio_Website';
const out = path.resolve(process.cwd(), '_site');
const deadline = 25000;
const routes = [
  '/', '/work/', '/work/toxicology/', '/work/seabirds/', '/work/quantum-dots/',
  '/about/', '/off-hours/', '/notes/', '/resume/', '/contact/',
  '/404.html', '/robots.txt', '/sitemap.xml'
];
const assetRoot = /^(?:assets|comics|anime|movies|books|music|posters|media|images|fonts|icons|covers)\//i;
const staticFile = /\.(?:css|js|mjs|wasm|webp|png|jpe?g|svg|gif|ico|json|pdf|woff2?|ttf|otf|mp3|mp4|avif)(?:[?#].*)?$/i;
const textFile = /\.(?:html?|css|js|mjs|json|svg|txt|xml)$/i;
const pending = new Set(routes);
const visited = new Set();
const missing = [];
let bytes = 0;
let musicCount = 0;

async function request(target) {
  let last;
  for(let attempt=0; attempt<3; attempt++) {
    try {
      const response = await fetch(new URL(target, origin), {
        signal: AbortSignal.timeout(deadline),
        headers: { 'User-Agent':'AfroScientist-GitHubPages-Mirror/1.0 (+https://github.com/Kondwanilp/Portfolio_Website)' }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} at ${target}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      if(buffer.length>20_000_000) throw new Error(`Asset too large: ${target}`);
      return buffer;
    } catch (e) {
      last=e;
      if(attempt<2) await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
    }
  }
  throw last;
}

function addAsset(candidate, current) {
  if (!candidate || /^(?:https?:|data:|blob:|mailto:|#|\/\/)/i.test(candidate)) return;
  let url;
  try { url = new URL(candidate, new URL(current, origin)); } catch { return; }
  if (url.origin !== origin) return;
  const localPath = decodeURIComponent(url.pathname);
  if (localPath.includes('..') || localPath.startsWith('/api/')) return;
  if (!assetRoot.test(localPath.slice(1))) return;
  if (!staticFile.test(localPath)) return;
  if (pending.size + visited.size < 350 && !visited.has(localPath)) pending.add(localPath);
}

function discoverAssets(content, current) {
  // src, srcset, inline image/CSS declarations and string-literal asset paths.
  for (const match of content.matchAll(/\/(?:assets|comics|anime|movies|books|music|posters|media|images|fonts|icons|covers)\/[A-Za-z0-9_%@+.,~/-]+/gi)) {
    addAsset(match[0].replace(/[.,]$/,''), current);
  }
  // Relative ESM imports, dynamic imports, worker URL paths, CSS url().
  if (/\.(?:mjs|js|css)$/i.test(current)) {
    for(const match of content.matchAll(/['"`]((?:\.\.?\/)[^'"`\s<>?#]+)['"`]/g)) addAsset(match[1],current);
    // Worker source file names that are relative to the module (e.g. Stockfish).
    for(const match of content.matchAll(/['"`]([\w-]+\.(?:js|mjs|wasm|json|webp|svg))['"`]/g)) addAsset('./'+match[1],current);
  }
}

function rewritePaths(text, current) {
  if (!textFile.test(current) && !current.endsWith('/')) return text;
  // Spotify on GitHub Pages must use a static, build-time JSON snapshot.
  text = text.replace(/([\"'`])\/api\/spotify\1/g, (_all,q)=>`${q}${base}/assets/spotify-snapshot.json${q}`);
  // Change root-absolute local resource and navigation paths, keeping CDN URLs intact.
  text = text.replace(/(\b(?:href|src|poster|action)=)([\"'])\/(?!\/)/gi, (_m,k,q)=>`${k}${q}${base}/`);
  text = text.replace(/(\b(?:srcset)=)([\"'])\/(?!\/)/gi, (_m,k,q)=>`${k}${q}${base}/`);
  text = text.replace(/(,\s*)\/(?=(?:assets|comics|anime|movies|books|media|images|posters|fonts|icons|covers)\/)/gi,`$1${base}/`);
  text = text.replace(/(url\(\s*[\"']?)\/(?!\/)/gi, (_m,k)=>`${k}${base}/`);
  // Root-absolute JS/CSS strings for assets and site routes.
  text = text.replace(/([\"'`])\/(?=(?:assets|comics|anime|movies|books|music|posters|media|images|fonts|icons|covers|work|about|off-hours|notes|resume|contact)\/)/gi, (_m,q)=>`${q}${base}/`);
  return text;
}

async function writeFile(relative, buffer) {
  const outputFile = path.join(out,relative);
  await fs.mkdir(path.dirname(outputFile),{recursive:true});
  await fs.writeFile(outputFile,buffer);
}

async function main() {
  await fs.rm(out,{recursive:true,force:true});
  await fs.mkdir(out,{recursive:true});
  while(pending.size) {
    if(visited.size>350) throw new Error('Too many assets; refusing unbounded crawl');
    const batch = [...pending].slice(0,8);
    batch.forEach(p=>pending.delete(p));
    await Promise.all(batch.map(async p=>{
      if(visited.has(p)) return;
      visited.add(p);
      try {
        const data = await request(p);
        bytes += data.length;
        if(bytes>65_000_000) throw new Error('Mirror exceeds 65 MB safety limit');
        const target = p.endsWith('/') ? p.slice(1)+'index.html' : p.slice(1);
        if (!target) await writeFile('index.html',Buffer.from(rewritePaths(data.toString('utf8'),p)));
        else if(textFile.test(p)) {
          const raw = data.toString('utf8');
          discoverAssets(raw,p);
          await writeFile(target,Buffer.from(rewritePaths(raw,p)));
        } else await writeFile(target,data);
      }catch(e){missing.push({path:p,error:e.message});}
    }));
  }
  const spotifyFile = path.join(out,'assets','spotify-snapshot.json');
  await fs.mkdir(path.dirname(spotifyFile),{recursive:true});
  try {
    const content = JSON.parse((await request('/api/spotify')).toString('utf8'));
    if(!Array.isArray(content.tracks)) throw new Error('Expected Spotify tracks array');
    musicCount=content.tracks.length;
    await fs.writeFile(spotifyFile,JSON.stringify(content));
  }catch(e){
    console.warn('Spotify snapshot not available:',e.message);
    await fs.writeFile(spotifyFile,JSON.stringify({tracks:[],snapshotUnavailable:true}));
  }
  // GitHub Pages project site: all URLs resolve under this repository prefix.
  await fs.writeFile(path.join(out,'.nojekyll'),'');
  await fs.writeFile(path.join(out,'MIRROR_INFO.txt'),
    `Independent static portfolio backup.\nSource: ${origin}\nGenerated: ${new Date().toISOString()}\nSpotify tracks at build time: ${musicCount}\nNo serverless endpoints hosted by GitHub Pages.\n`);
  const essential = ['index.html','about/index.html','off-hours/index.html','assets/editorial.css','assets/interface.css','assets/script.js'];
  for(const file of essential){try{await fs.access(path.join(out,file));}catch{throw new Error(`Required output missing: ${file}`)}}
  const bad = missing.filter(x=>!x.path.endsWith('/favicon.ico'));
  if(bad.length){
    console.warn(`Assets/pages unavailable (${bad.length}):`,JSON.stringify(bad.slice(0,18)));
    if(bad.some(x=>routes.includes(x.path)||/\.(?:css|js|mjs|wasm)$/.test(x.path))) {
      throw new Error('Essential page, script, style, or chess engine missing');
    }
  }
  const allHtml = await fs.readFile(path.join(out,'index.html'),'utf8');
  if(!allHtml.includes(`${base}/assets/`)) throw new Error('Base path rewrite failed');
  console.log(JSON.stringify({status:'ok',pages:routes.length,files:visited.size,bytes,spotifyTracks:musicCount,nonessentialMissing:bad.length,sitePrefix:base},null,2));
}
main().catch(err=>{console.error(err);process.exitCode=1});