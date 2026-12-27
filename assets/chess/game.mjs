import {Chess} from './chess.mjs';
import {lines,setups,toUci,playUci,bookMove} from './book.mjs';

const root = document.querySelector('[data-play-chess]');
if (root) mount(root);

function mount(root) {
  const find = s => root.querySelector(s);
  const board = find('[data-board]'), status = find('[data-chess-status]');
  const side = find('[data-chess-side]'), start = find('[data-chess-start]');
  const undo = find('[data-chess-undo]'), history = find('[data-chess-history]');
  const controls = [...root.querySelectorAll('[data-game-option]')];
  const promotion = find('[data-chess-promotion]');
  const opponent = find('[data-chess-opponent]');
  const squares = new Map(), images = new Map();
  const names = {k:'king',q:'queen',b:'bishop',n:'knight',r:'rook',p:'pawn'};
  let game = new Chess(), human = side.value, selected = '', focusSquare = 'e2';
  let worker, pending, boot, ready = false, failed = false, epoch = 0, bookTimer, floor = 0;
  let promotionMove = null;
  let layout = [];

  function destroyWorker() {
    ++epoch;
    clearTimeout(bookTimer);
    clearTimeout(boot);
    clearTimeout(pending?.timer);
    worker?.terminate();
    worker = null; pending = null; ready = false;
  }
  function engineFailure(w) {
    if (worker !== w) return;
    destroyWorker(); failed = true; render();
  }
  function openWorker() {
    if (worker || failed) return;
    let w;
    try { w = worker = new Worker(new URL('./stockfish-19-lite-single.js', import.meta.url)); }
    catch { failed = true; render(); return; }
    const serial = epoch;
    boot = setTimeout(() => engineFailure(w), 15000);
    w.onerror = () => engineFailure(w);
    w.onmessage = ({data}) => {
      if (serial !== epoch) return;
      for (const message of String(data).trim().split('\n')) {
        const msg = message.trim();
        if (msg === 'uciok') {
          w.postMessage('setoption name UCI_LimitStrength value true');
          w.postMessage('setoption name UCI_Elo value 1500');
          w.postMessage('ucinewgame');
          w.postMessage('isready');
        } else if (msg === 'readyok') {
          clearTimeout(boot); ready = true; botTurn();
        } else if (msg.startsWith('bestmove ') && pending) {
          const search = pending;
          clearTimeout(search.timer); pending = null;
          if (game.fen() !== search.fen || game.turn() === human || game.isGameOver()) continue;
          if (!playUci(game,msg.split(/\s+/)[1])) { engineFailure(w); return; }
          render();
        }
      }
    };
    w.postMessage('uci');
  }
  function botTurn() {
    if (game.isGameOver() || game.turn() === human || pending || failed) return;
    const choice = bookMove(game,game.turn());
    if (choice) {
      const serial = epoch, fen = game.fen();
      clearTimeout(bookTimer);
      bookTimer = setTimeout(() => {
        if (serial !== epoch || fen !== game.fen()) return;
        playUci(game,choice); render();
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 190);
      return;
    }
    if (!ready) { openWorker(); return; }
    pending = {fen:game.fen(), timer:setTimeout(() => engineFailure(worker),14000)};
    const sequence = game.history({verbose:true}).map(toUci);
    worker.postMessage('position startpos'+(sequence.length ? ' moves '+sequence.join(' ') : ''));
    worker.postMessage('go movetime 1000');
  }
  function positionButtons() {
    layout = [];
    const files = human === 'w' ? 'abcdefgh' : 'hgfedcba';
    const ranks = human === 'w' ? '87654321' : '12345678';
    for (const rank of ranks) for (const file of files) {
      const square = file+rank, button = document.createElement('button');
      button.type = 'button'; button.dataset.square = square;
      button.className = 'play-square '+((file.charCodeAt(0)-97+Number(rank))%2 ? 'play-dark' : 'play-light');
      const img = document.createElement('img');
      img.alt = ''; img.width = 45; img.height = 45; img.hidden = true; img.draggable = false;
      button.append(img);
      const label = document.createElement('span'); label.className = 'play-coordinate'; label.setAttribute('aria-hidden','true');
      label.textContent = (rank===ranks[7]?file:'') + (file===files[0]?rank:'');
      button.append(label);
      layout.push(square); squares.set(square,button); images.set(square,img);
    }
    board.replaceChildren(...layout.map(square => squares.get(square)));
  }
  function render() {
    const past = game.history({verbose:true}), last = past.at(-1);
    const moves = selected ? game.moves({square:selected,verbose:true}) : [];
    for (const [square,button] of squares) {
      const piece = game.get(square), img = images.get(square);
      const label = piece ? (piece.color === 'w' ? 'White ' : 'Black ')+names[piece.type] : 'empty';
      const source = piece ? '/assets/chess/pieces/'+piece.color+piece.type.toUpperCase()+'.svg' : '';
      if (source && img.getAttribute('src') !== source) img.src = source;
      img.hidden = !piece;
      button.setAttribute('aria-label',square+', '+label);
      button.setAttribute('aria-pressed',String(square === selected));
      button.tabIndex = square === focusSquare ? 0 : -1;
      button.classList.toggle('play-legal',moves.some(m => m.to === square));
      button.classList.toggle('play-capture',Boolean(piece) && moves.some(m => m.to === square));
      button.classList.toggle('play-last', last?.from === square || last?.to === square);
    }
    const bot = human === 'w' ? 'b' : 'w';
    opponent.textContent = 'Stockfish as '+(bot==='w'?'White':'Black')+' · '+lines[bot].name+' · ~1500 Elo';
    let text = game.isCheckmate() ? (game.turn() === human ? 'Stockfish wins by checkmate.' : 'You win by checkmate.') :
      game.isStalemate() ? 'Draw by stalemate.' : game.isThreefoldRepetition() ? 'Draw by threefold repetition.' :
      game.isDraw() ? 'Draw.' : failed ? 'Stockfish couldn’t load. Try a new game to reconnect.' :
      game.turn() !== human ? (bookMove(game,bot) ? 'Stockfish is playing the opening.' : ready ? 'Stockfish is thinking…' : 'Loading Stockfish…') :
      game.inCheck() ? 'Your turn. You’re in check.' : 'Your turn. Select a piece and a square.';
    if(status.textContent !== text) status.textContent = text;
    history.replaceChildren(...past.map((m,i)=>{
      if(i%2) return null;
      const li = document.createElement('li');
      li.textContent = Math.floor(i/2)+1+'. '+m.san+(past[i+1] ? ' '+past[i+1].san : '');
      return li;
    }).filter(Boolean));
    if(past.length===0) {const li=document.createElement('li');li.textContent='No moves yet';history.append(li);}
    undo.disabled = !past.slice(floor).some(m => m.color === human);
  }
  function reset() {
    if (promotion.open) promotion.close();
    promotionMove = null;
    destroyWorker(); failed = false; human = side.value;
    game = new Chess(); selected = ''; focusSquare = human==='w'?'e2':'e7';
    if (start.value==='opening') for(const move of setups[human==='w'?'b':'w']) playUci(game,move);
    floor = game.history().length;
    positionButtons(); render(); botTurn();
  }
  function doMove(move) {
    if (!playUci(game,move)) return;
    selected = ''; render(); botTurn();
  }
  board.addEventListener('click', e => {
    const btn = e.target.closest('button[data-square]');
    if (!btn) return;
    const square = btn.dataset.square; focusSquare = square;
    if (game.isGameOver() || game.turn() !== human || failed) { render(); return; }
    const moves = selected ? game.moves({square:selected,verbose:true}).filter(m => m.to===square) : [];
    if(moves.length) {
      if(moves.some(m => m.promotion)){
        promotionMove = selected + square;
        promotion.showModal();
      } else doMove(toUci(moves[0]));
      return;
    }
    selected = selected !== square && game.get(square)?.color === human ? square : '';
    render();
  });
  promotion.addEventListener('close', () => {
    const move = promotionMove;
    promotionMove = null;
    if (move && /^[qrbn]$/.test(promotion.returnValue)) doMove(move+promotion.returnValue);
    promotion.returnValue = '';
    squares.get(focusSquare)?.focus();
  });
  board.addEventListener('keydown', e => {
    const current = layout.indexOf(focusSquare), col = current % 8;
    const d = {ArrowLeft:col>0?-1:0,ArrowRight:col<7?1:0,ArrowUp:-8,ArrowDown:8}[e.key];
    if (d === undefined || current < 0) return;
    e.preventDefault();
    const square = layout[current+d];
    if (square) { focusSquare=square; render(); squares.get(square)?.focus(); }
  });
  board.addEventListener('focusin', e => { if(e.target.dataset.square) focusSquare=e.target.dataset.square; });
  undo.addEventListener('click', () => {
    const i = game.history({verbose:true}).findLastIndex((m,index) => index>=floor && m.color===human);
    if (i<0) return;
    destroyWorker(); failed = false;
    while(game.history().length>i) game.undo();
    selected=''; render();
  });
  controls.forEach(control => control.addEventListener(control.tagName==='SELECT'?'change':'click',reset));
  reset();
}
