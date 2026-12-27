import {createHistoryCache,loadWeeklyHistory,SpotifyError} from '../server/spotify-history.mjs';

const getHistory = createHistoryCache(() => loadWeeklyHistory({
  clientId: process.env.SPOTIFY_CLIENT_ID || '',
  async readToken(signal) {
    const {url,headers} = store();
    url.search = new URLSearchParams({id:'eq.owner',select:'refresh_token',limit:'1'});
    const response = await fetch(url,{signal,headers});
    if (!response.ok) throw new SpotifyError('Owner token store refused the read.');
    const [row] = await response.json();
    if (!row?.refresh_token) throw new SpotifyError('Owner Spotify connection is missing.');
    return row.refresh_token;
  },
  async saveToken(previous,replacement,signal) {
    const {url,headers} = store();
    url.search = new URLSearchParams({id:'eq.owner',refresh_token:'eq.'+previous,select:'id'});
    const response = await fetch(url,{method:'PATCH',signal,headers:{...headers,Prefer:'return=representation','Content-Type':'application/json'},body:JSON.stringify({refresh_token:replacement,updated_at:new Date().toISOString()})});
    if (!response.ok) throw new SpotifyError('Owner token store refused the refresh update.');
    // Another instance may have updated the same token first. Never overwrite a newer value.
  },
}));

function store() {
  const host = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!host || !key || !process.env.SPOTIFY_CLIENT_ID) throw new SpotifyError('Spotify server configuration is incomplete.');
  const url = new URL('/rest/v1/spotify_tokens',host);
  return {url,headers:key.startsWith('sb_secret_') ? {apikey:key} : {apikey:key,Authorization:'Bearer '+key}};
}

function safeArtwork(url) {
  return typeof url === 'string' && /^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(url);
}

export default async function handler(req,res) {
  if (req.method!=='GET') {
    res.setHeader('Allow','GET'); res.status(405).end(); return;
  }
  try {
    const {history,stale} = await getHistory();
    const weekEnd = Date.parse(history.weekStartsAt)+7*86_400_000;
    const seconds = Math.max(0,Math.min(60,Math.floor((weekEnd-Date.now())/1000)));
    res.setHeader('Cache-Control',stale?'no-store':`public, max-age=0, s-maxage=${seconds}`);
    res.status(200).json({tracks:history.tracks.map(({id,name,artists,playCount,albumArtwork}) => ({id,name,artists,playCount,...(safeArtwork(albumArtwork)?{artwork:albumArtwork}:{})})),stale});
  } catch (error) {
    const failure = error instanceof SpotifyError ? error : new SpotifyError('Listening history is unavailable.');
    console.warn('[spotify-history]', failure.status, failure.message);
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Retry-After',String(failure.retryAfter));
    res.status(failure.status).json({error:'Listening history is unavailable.'});
  }
}
