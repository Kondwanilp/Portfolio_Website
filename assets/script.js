/* Kondwani Levy Phiri — interaction system.
   Built from the supplied reference: magnetic press, gliding navigation pill
   and origin-aware résumé menu. Page navigation stays native. */
(() => {
  'use strict';
  document.body.classList.add('enhanced');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileButton = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const resumeWrap = document.querySelector('[data-resume-wrap]');
  const resumeTrigger = document.querySelector('[data-resume-trigger]');
  const resumePopover = document.querySelector('[data-resume-popover]');
  const primary = document.querySelector('[data-nav-glide]');
  let activeTypeCleanup = () => {};
  let navGlide;
  let glideTimer;

  function setMobileOpen(open) {
    if (!mobileButton || !mobileNav) return;
    mobileNav.dataset.open = String(open);
    mobileButton.setAttribute('aria-expanded', String(open));
    mobileButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  mobileButton?.addEventListener('click', () => {
    setResumeOpen(false);
    setMobileOpen(mobileNav?.dataset.open !== 'true');
  });

  // A single sliding selection background rather than individual hover pills.
  function positionGlide(target, initial = false) {
    if (!primary || !navGlide) return;
    if (!target) { navGlide.style.opacity = '0'; return; }
    navGlide.style.opacity = '1';
    const parent = primary.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    const x = box.left - parent.left;
    if (initial) navGlide.classList.add('nav-glide--initial');
    navGlide.style.width = `${box.width}px`;
    navGlide.style.transform = `translate3d(${x}px,0,0)`;
    if (initial) requestAnimationFrame(() => navGlide.classList.remove('nav-glide--initial'));
  }
  function activeNavItem() {
    return primary?.querySelector('a[aria-current="page"]') || primary?.querySelector('a[href="/"]');
  }
  if (primary) {
    navGlide = document.createElement('span');
    navGlide.className = 'nav-glide nav-glide--initial';
    navGlide.setAttribute('aria-hidden', 'true');
    primary.prepend(navGlide);
    requestAnimationFrame(() => positionGlide(activeNavItem(), true));
    primary.addEventListener('pointerover', e => {
      const target = e.target.closest('a');
      if (target && primary.contains(target)) positionGlide(target);
    });
    primary.addEventListener('pointerleave', () => positionGlide(activeNavItem()));
    primary.addEventListener('focusin', e => {
      const target = e.target.closest('a');
      if (target) positionGlide(target);
    });
    primary.addEventListener('focusout', () => {
      clearTimeout(glideTimer);
      glideTimer = setTimeout(() => positionGlide(activeNavItem()), 100);
    });
    addEventListener('resize', () => positionGlide(activeNavItem(), true), {passive: true});
    document.fonts?.ready.then(() => positionGlide(activeNavItem(), true));
  }

  // Rule 3: attraction only while a pointer is actually over a small action.
  const magnets = 'a.text-link, button.resume-button, button.resume-action, button.menu-button, .contact-actions a.crafted-link';
  document.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType !== 'mouse' || !matchMedia('(hover:hover)').matches) return;
    const button = e.target.closest(magnets);
    if (!button) return;
    const r = button.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2 || 1);
    const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2 || 1);
    button.style.setProperty('--mag-x', `${Math.max(-4, Math.min(4, dx * 4)).toFixed(2)}px`);
    button.style.setProperty('--mag-y', `${Math.max(-3, Math.min(3, dy * 3)).toFixed(2)}px`);
    button.classList.add('magnetic-active');
  }, {passive: true});
  document.addEventListener('pointerout', e => {
    const button = e.target.closest(magnets);
    if (button && !button.contains(e.relatedTarget)) {
      button.classList.remove('magnetic-active');
      button.style.removeProperty('--mag-x');
      button.style.removeProperty('--mag-y');
    }
  });
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const button = e.target.closest(`${magnets}, a.crafted-link, .opening-tabs button`);
    button?.classList.add('is-pressed');
  });
  for (const ev of ['pointerup', 'pointercancel', 'dragend']) {
    document.addEventListener(ev, () => document.querySelectorAll('.is-pressed').forEach(el => el.classList.remove('is-pressed')));
  }

  // Rule 7: menu grows from the résumé control, with real menu keyboard behavior.
  function setResumeOpen(open, returnFocus = false) {
    if (!resumePopover || !resumeTrigger) return;
    const wasOpen = resumeTrigger.getAttribute('aria-expanded') === 'true';
    if (open) {
      setMobileOpen(false);
      resumePopover.hidden = false;
      resumeTrigger.setAttribute('aria-expanded', 'true');
      const trigger = resumeTrigger.getBoundingClientRect();
      const pop = resumePopover.getBoundingClientRect();
      const origin = Math.max(15, Math.min(pop.width - 15, trigger.left + trigger.width / 2 - pop.left));
      resumePopover.style.setProperty('--popover-origin-x', `${origin}px`);
      requestAnimationFrame(() => resumePopover.classList.add('is-open'));
    } else {
      resumePopover.classList.remove('is-open');
      resumePopover.hidden = true;
      resumeTrigger.setAttribute('aria-expanded', 'false');
      if (returnFocus && wasOpen) resumeTrigger.focus();
    }
  }
  resumeTrigger?.addEventListener('click', () => setResumeOpen(resumeTrigger.getAttribute('aria-expanded') !== 'true'));
  resumeTrigger?.addEventListener('keydown', e => {
    if (['ArrowDown', 'Enter', ' '].includes(e.key) && resumeTrigger.getAttribute('aria-expanded') !== 'true') {
      e.preventDefault(); setResumeOpen(true); resumePopover?.querySelector('[role="menuitem"]')?.focus();
    }
  });
  resumePopover?.addEventListener('keydown', e => {
    const items = [...resumePopover.querySelectorAll('[role="menuitem"]')];
    const current = items.indexOf(document.activeElement);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 :
        (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    }
    if (e.key === 'Tab') setResumeOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (resumeTrigger?.getAttribute('aria-expanded') === 'true') { e.preventDefault(); setResumeOpen(false, true); }
      else if (mobileNav?.dataset.open === 'true') { setMobileOpen(false); mobileButton?.focus(); }
    }
  });
  document.addEventListener('pointerdown', e => {
    if (resumeWrap && !resumeWrap.contains(e.target)) setResumeOpen(false);
    if (mobileNav && mobileButton && !mobileNav.contains(e.target) && !mobileButton.contains(e.target)) setMobileOpen(false);
  });
  document.querySelector('[data-copy-email]')?.addEventListener('click', async e => {
    const target = e.currentTarget;
    try {
      const email = 'kondwanilevyphiri@gmail.com';
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(email);
      else {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('aria-hidden','true');
        helper.style.cssText = 'position:fixed;left:-9999px;top:0;';
        document.body.append(helper);
        helper.select();
        const success = document.execCommand('copy');
        helper.remove();
        if (!success) throw new Error('Copy not supported');
      }
      target.textContent = 'Email copied';
      setTimeout(() => { target.textContent = 'Copy email address'; setResumeOpen(false); }, 900);
    } catch { target.textContent = 'Use the contact page'; setTimeout(() => { target.textContent = 'Copy email address'; }, 1300); }
  });

  function mountTyping() {
    activeTypeCleanup();
    const elements = [...document.querySelectorAll('body.home-page h1 em[data-type]')];
    const observers = [];
    const frames = new Set();
    elements.forEach(em => {
      const phrase = em.textContent.trim();
      if (!phrase || reduced.matches) return;
      const ghost = document.createElement('span'); ghost.className = 'type-ghost'; ghost.textContent = phrase;
      const output = document.createElement('span'); output.className = 'type-output'; output.setAttribute('aria-hidden', 'true');
      const ink = document.createElement('span'); ink.className = 'type-ink';
      const caret = document.createElement('span'); caret.className = 'type-caret';
      output.append(ink, caret); em.replaceChildren(ghost, output);
      const start = () => {
        if (em.dataset.typed) return;
        em.dataset.typed = 'true';
        if (document.visibilityState === 'hidden' || reduced.matches) { ink.textContent = phrase; em.classList.add('is-complete'); return; }
        const letters = Array.from(phrase);
        const duration = Math.min(2450, Math.max(730, letters.length * 62));
        const begun = performance.now();
        let prev = -1;
        const tick = now => {
          const count = Math.min(letters.length, Math.floor(((now - begun) / duration) * letters.length));
          if (count !== prev) { ink.textContent = letters.slice(0, count).join(''); prev = count; }
          if (count < letters.length && !reduced.matches && em.isConnected) {
            const id = requestAnimationFrame(tick); frames.add(id);
          } else { ink.textContent = phrase; em.classList.add('is-complete'); }
        };
        const id = requestAnimationFrame(tick); frames.add(id);
      };
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); start(); }
        }, {threshold: 0.06, rootMargin: '0px 0px -3% 0px'});
        observer.observe(em); observers.push(observer);
      } else start();
    });
    activeTypeCleanup = () => { observers.forEach(o => o.disconnect()); frames.forEach(cancelAnimationFrame); };
  }

  function mountChess() {
    const board = document.querySelector('[data-chessboard]');
    if (!board) return;
    const tabs = [...document.querySelectorAll('[data-opening]')];
    const title = document.querySelector('[data-opening-title]');
    const story = document.querySelector('[data-opening-story]');
    const moves = document.querySelector('[data-opening-moves]');
    const openings = {
      nimzo: { title: 'A little room to decide.', moves: '1. b3 · The Nimzo–Larsen Attack', description: 'With 1.b3, I can develop my bishop and see what shape the position takes before committing my central pawns. It suits the way I like to think: observe first, then decide.', fen: 'rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR b KQkq - 0 1' },
      caro: { title: 'A structure worth trusting.', moves: '1. e4 c6 2. d4 d5 · The Caro–Kann Defense', description: 'My answer with Black is the Caro–Kann. It gives me a dependable structure without closing the door on interesting, complicated middlegames.', fen: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3' }
    };
    const names = {'K':'White king','Q':'White queen','R':'White rook','B':'White bishop','N':'White knight','P':'White pawn','k':'Black king','q':'Black queen','r':'Black rook','b':'Black bishop','n':'Black knight','p':'Black pawn'};
    const glyphs = {'K':'♔','Q':'♕','R':'♖','B':'♗','N':'♘','P':'♙','k':'♚','q':'♛','r':'♜','b':'♝','n':'♞','p':'♟'};
    const show = key => {
      const opening = openings[key]; if (!opening) return;
      const squares = [];
      opening.fen.split(' ')[0].split('/').forEach((rank,r) => {
        let file = 0;
        [...rank].forEach(c => {
          if (/^[1-8]$/.test(c)) { for (let n=0; n < Number(c); n++) squares.push({name:'Empty',piece:'',r,file:file++}); }
          else squares.push({name:names[c],piece:glyphs[c],r,file:file++,isWhite:c.toUpperCase()===c});
        });
      });
      board.replaceChildren(...squares.map(({name,piece,r,file,isWhite}) => {
        const el=document.createElement('div');
        el.className=`chess-square ${(r+file)%2?'dark':'light'} ${piece?(isWhite?'white-piece':'black-piece'):''}`;
        el.textContent=piece;
        el.setAttribute('aria-label',`${String.fromCharCode(97+file)}${8-r}: ${name}`);
        return el;
      }));
      title.textContent=opening.title; story.textContent=opening.description; moves.textContent=opening.moves;
      tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.opening===key)));
    };
    tabs.forEach(tab => tab.addEventListener('click', () => show(tab.dataset.opening)));
    show('nimzo');
  }

  // Native document navigation preserves browser history, focus, cache and metadata.
  const first = () => {
    mountChess(); mountTyping();
    if (location.pathname === '/resume/' && new URLSearchParams(location.search).has('print')) {
      setTimeout(() => window.print(), 250);
    }
  };
  first();
  reduced.addEventListener('change', e => {
    if (e.matches) {
      document.querySelectorAll('.type-ghost').forEach(ghost => {
        ghost.parentElement.textContent = ghost.textContent;
      });
    }
  });
})();
