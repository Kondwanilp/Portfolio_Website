import {comicReviews,suppliedReviews} from './archive.mjs';

const cover = (title, id, detail='', altSuffix='cover') => ({title,detail,altSuffix,cover:'/assets/collections/covers/'+id+'.webp'});
const aotScene = {
  heading:'The Kenny scene that stuck with me',
  text:'Kenny looks back at what kept people going, whether it was faith, family, a dream, or power. At some point, the thing that gives you a reason to keep going can also start making your choices for you. That’s what I love about this show. It lets me sit with a character I thought I had figured out, then makes me see the whole thing differently.',
  link:'https://www.crunchyroll.com/watch/G31UX3JQK/friends',
  label:'Watch the scene in Episode 47, “Friends”',
};
const sections = [
  {id:'films',label:'Films',items:[
    {...cover('Interstellar','interstellar','2014','film poster'), review:"I loved that I could be nerding out over time dilation one minute and feeling awful for Cooper and Murph the next. The sci-fi makes the story hit harder because you can feel how much time they’re losing together."},
    {...cover('Inglourious Basterds','inglourious-basterds','2009','film poster'), review:"The scene where they try to pass for Italians with the most American accents imaginable had me dying. Brad Pitt says his lines with so much confidence too, which only makes it worse."},
    {...cover('V for Vendetta','v-for-vendetta','','film poster'), review:"What stuck with me was how easy it was to imagine people putting up with a government that’s gone too far because they’re told it’s keeping them safe. By the time people start pushing back, you get why going along with it doesn’t feel like a choice anymore."},
    {...cover('Shrek','shrek','2001','film poster'), review:"My favorite cartoon, easily. I love that it can get me with a fart joke and then turn around and make me care about an ogre who’s tired of everybody deciding what he’s like before he even opens his mouth."},
    {...cover('Black Panther','black-panther','2018','film poster'), review:"Seeing Wakanda made me feel at home. You can tell how much thought went into the clothes and the way people spoke. I loved seeing African cultures treated with that much respect in a movie this big."},
  ]},
  {id:'books',label:'Books',items:[
    cover('The Lord of the Rings','the-lord-of-the-rings','J.R.R. Tolkien'),
    cover("Ender's Game",'enders-game','Orson Scott Card'),
    cover('The Maze Runner','the-maze-runner','James Dashner'),
    cover('Kongi’s Harvest','kongis-harvest','Wole Soyinka'),
    cover('Mission to Kala','mission-to-kala','Mongo Beti'),
    cover('The River Between','the-river-between','Ngũgĩ wa Thiong’o'),
  ]},
  {id:'comics', label:'Comics read', items:comicReviews.map(c=>({title:c.title,detail:c.edition || c.publisher,cover:'/assets/collections'+c.cover,rating:c.rating,review:c.review,link:c.sourceUrl,extra:c.additionalCovers?.[0] ? '/assets/collections'+c.additionalCovers[0].source : null}))},
  {id:'anime', label:'Anime watched',items:suppliedReviews.filter(a=>a.status!=='planned').map(a=>({title:a.title,detail:a.id==='attack-on-titan'?'Favorite anime':a.status==='watching'?'Currently watching':'Watched',cover:'/assets/collections/anime/'+a.id+'.jpg',rating:a.rating,review:a.id==='berserk'?'I thank God I’m not the protagonist everyday. If you’re emotional do not watch this, you will feel sad so many times it’s crazy':a.review,scene:a.id==='attack-on-titan'?aotScene:null}))},
];
const wrapped = (i,n) => ((i%n)+n)%n;
const deck = document.querySelector('[data-collection]');
if (deck) {
  const buttons = [...deck.querySelectorAll('[data-shelf]')], card = deck.querySelector('[data-shelf-card]');
  const stage = deck.querySelector('[data-shelf-stage]'), count = deck.querySelector('[data-shelf-count]');
  const next = deck.querySelector('[data-shelf-next]'), prev = deck.querySelector('[data-shelf-prev]');
  const controls = deck.querySelector('[data-shelf-controls]');
  const positions = new Map();
  let group = sections[0], touch = null, activeShelf = group.id;
  function pill(initial=false) {
    const selected=buttons.find(b=>b.dataset.shelf===activeShelf), box=selected.getBoundingClientRect();
    const rail=selected.parentElement;
    rail.classList.toggle('shelf-no-motion',initial);
    rail.style.setProperty('--shelf-x',selected.offsetLeft+'px');
    rail.style.setProperty('--shelf-y',selected.offsetTop+'px');
    rail.style.setProperty('--shelf-w',box.width+'px');
    rail.style.setProperty('--shelf-h',box.height+'px');
    if (initial) requestAnimationFrame(()=>rail.classList.remove('shelf-no-motion'));
  }
  function render(direction=0) {
    const i=positions.get(group.id)||0, item=group.items[i];
    card.replaceChildren();
    card.className='shelf-card shelf-'+group.id+(item.cover?' shelf-with-cover':'');
    card.dataset.direction=String(direction||1);
    const body=document.createElement('div');body.className='shelf-copy';
    const label=document.createElement('p'); label.className='micro shelf-label'; label.textContent=group.label;
    const title=document.createElement('h3'); title.textContent=item.title;
    body.append(label,title);
    if(item.detail || item.rating!=null) {
      const meta=document.createElement('p');meta.className='shelf-meta';
      meta.textContent=[item.detail,item.rating==null?'':item.rating+'/5'].filter(Boolean).join(' · ');body.append(meta);
    }
    if(item.review){const p=document.createElement('p');p.textContent=item.review;body.append(p);}
    if(item.scene) {
      const aside=document.createElement('div');aside.className='shelf-scene';
      const heading=document.createElement('h4');heading.textContent=item.scene.heading;
      const text=document.createElement('p');text.textContent=item.scene.text;
      const link=document.createElement('a');link.href=item.scene.link;link.target='_blank';link.rel='noopener noreferrer';link.textContent=item.scene.label;link.className='text-link';
      aside.append(heading,text,link);body.append(aside);
    }
    if(item.link) {
      const a=document.createElement('a');a.href=item.link;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Edition details';a.className='text-link';body.append(a);
    }
    if(item.cover) {
      const cover = document.createElement('div'); cover.className='shelf-cover-stack';
      for(const [src,alt] of [[item.extra,item.title+' volume 2 cover'],[item.cover,item.title+' '+(item.altSuffix || 'cover')]]){
        if(!src)continue;
        const img=document.createElement('img');img.src=src;img.alt=alt;img.width=210;img.height=308;img.decoding='async';cover.append(img);
      }
      card.append(cover);
    }
    card.append(body);
    count.textContent=(i+1)+' / '+group.items.length;
    controls.hidden=group.items.length<2;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shelf===activeShelf)));
    pill(!direction);
    if (direction && !matchMedia('(prefers-reduced-motion: reduce)').matches && card.animate) {
      card.getAnimations().forEach(a=>a.cancel());
      card.animate([{opacity:.25,transform:`translateX(${direction*16}px) rotate(${direction*.8}deg)`},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
    }
  }
  function step(delta) { positions.set(group.id,wrapped((positions.get(group.id)||0)+delta,group.items.length));render(delta); }
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const id=button.dataset.shelf;
    if(id===activeShelf)return;
    const entry=sections.find(s=>s.id===id);
    const isMusic=id==='repeat';
    if(!isMusic && !entry)return;
    activeShelf=id;
    const listening=deck.querySelector('[data-spotify]');
    stage.hidden=isMusic;
    controls.hidden=isMusic;
    if(listening) {
      listening.hidden=!isMusic;
      listening.dispatchEvent(new Event(isMusic?'spotify:show':'spotify:hide'));
    }
    if(isMusic) {
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shelf===activeShelf)));
      pill();
    } else {group=entry;render(1);}
  }));
  next.addEventListener('click',()=>step(1));prev.addEventListener('click',()=>step(-1));
  stage.addEventListener('keydown',e=>{if(e.target!==stage)return; if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
  stage.addEventListener('pointerdown',e=>{if(e.isPrimary && e.pointerType!=='mouse' && !e.target.closest('a,button'))touch={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};});
  stage.addEventListener('pointercancel',()=>{touch=null;});
  stage.addEventListener('pointerup',e=>{
    if(!touch || e.pointerId!==touch.id)return;
    const dx=e.clientX-touch.x, dy=e.clientY-touch.y, ms=Math.max(1,performance.now()-touch.t);
    touch=null;
    if (Math.abs(dx)>Math.abs(dy)*1.5 && (Math.abs(dx)>55 || (Math.abs(dx)>14 && Math.abs(dx)/ms>.5))) step(dx<0?1:-1);
  });
  buttons[0].parentElement.querySelector('.shelf-indicator').hidden=false;
  addEventListener('resize',()=>pill(true),{passive:true});
  document.fonts?.ready.then(()=>pill(true));
  render();
}

const listening = document.querySelector('[data-spotify]');
if(listening) {
  const status = listening.querySelector('[data-spotify-status]');
  const playlist = listening.querySelector('[data-spotify-list]');
  const player = listening.querySelector('iframe');
  const retry = listening.querySelector('[data-spotify-retry]');
  let lastLoaded=0, loading=false;
  function closePlayer() {
    player.hidden=true;
    player.removeAttribute('src');
    playlist.querySelectorAll('[aria-expanded]').forEach(item=>item.setAttribute('aria-expanded','false'));
  }
  playlist.addEventListener('click', event => {
    const button = event.target.closest('[data-embed-album],[data-embed-track]');
    if (!button) return;
    const id = button.dataset.embedTrack || button.dataset.embedAlbum;
    if (!/^[A-Za-z0-9]{22}$/.test(id)) return;
    const opening = button.getAttribute('aria-expanded') !== 'true';
    playlist.querySelectorAll('[aria-expanded]').forEach(item=>item.setAttribute('aria-expanded','false'));
    if (opening) {
      player.src='https://open.spotify.com/embed/'+(button.dataset.embedTrack?'track':'album')+'/'+id;
      player.hidden=false;
      button.setAttribute('aria-expanded','true');
    } else {
      player.hidden=true;player.removeAttribute('src');
    }
  });
  async function hydrate(force=false) {
    if (loading || listening.hidden || (!force && Date.now() - lastLoaded < 60_000)) return;
    loading=true;retry.hidden=true;status.textContent='Checking Spotify…';
    const abort = new AbortController(), timer=setTimeout(()=>abort.abort(),7000);
    try {
      const response=await fetch('/api/spotify',{signal:abort.signal,cache:'no-store'});
      if(!response.ok) throw new Error('Spotify history is unavailable.');
      const {tracks,stale}=await response.json();
      const valid=Array.isArray(tracks)?tracks.filter(t=>/^[A-Za-z0-9]{22}$/.test(t?.id) && typeof t.name==='string').slice(0,5):[];
      if(!valid.length) {
        closePlayer();playlist.replaceChildren();status.textContent='No Spotify plays this week yet.';
        lastLoaded=Date.now();return;
      }
      const nodes=valid.map((t,i)=>{
        const li=document.createElement('li'),a=document.createElement('a'),strong=document.createElement('strong'),side=document.createElement('span');
        const art=document.createElement('span'),info=document.createElement('span');
        art.className='spotify-art';art.setAttribute('aria-hidden','true');
        info.className='spotify-track-copy';
        if(typeof t.artwork==='string' && /^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(t.artwork)) {
          const img=document.createElement('img');img.src=t.artwork;img.alt='';img.width=42;img.height=42;img.decoding='async';
          img.addEventListener('error',()=>img.remove(),{once:true});art.append(img);
        }
        a.href='https://open.spotify.com/track/'+t.id;a.target='_blank';a.rel='noopener noreferrer';strong.textContent=t.name;
        side.textContent=(Array.isArray(t.artists)?t.artists.filter(x=>typeof x==='string').join(', '):'')+(i===0?' · Song of the week':'');
        const preview=document.createElement('button');preview.type='button';preview.className='spotify-preview';
        preview.dataset.embedTrack=t.id;preview.textContent='Preview';
        preview.setAttribute('aria-label','Preview '+t.name+' on Spotify');
        preview.setAttribute('aria-expanded','false');preview.setAttribute('aria-controls',player.id);
        info.append(strong,side);a.append(art,info);li.append(a,preview);return li;
      });
      closePlayer();playlist.replaceChildren(...nodes);
      status.textContent=stale?'Top tracks this week · last available update':'Top tracks this week';
      lastLoaded=Date.now();
    } catch {
      status.textContent=playlist.children.length?'Couldn’t refresh Spotify. Showing the last update.':'Live Spotify history is unavailable here.';
      retry.hidden=false;
    } finally {clearTimeout(timer);loading=false;}
  }
  retry.addEventListener('click',()=>void hydrate(true));
  listening.addEventListener('spotify:show',()=>void hydrate());
  listening.addEventListener('spotify:hide',closePlayer);
}
