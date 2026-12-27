export const lines = {
  w: { name: 'Nimzo–Larsen', moves: ['b2b3','c1b2'] },
  b: { name: 'Caro–Kann', moves: ['c7c6','d7d5'] },
};
export const setups = {
  w: ['b2b3'],
  b: ['e2e4','c7c6','d2d4','d7d5'],
};
export const toUci = ({from,to,promotion}) => from + to + (promotion || '');
export function playUci(game, text) {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(text ?? '')) return null;
  try { return game.move({from:text.slice(0,2),to:text.slice(2,4),promotion:text[4]}); }
  catch { return null; }
}
export function bookMove(game, bot) {
  if (game.turn() !== bot) return null;
  const moves = game.history({verbose:true});
  const ours = moves.filter(m => m.color === bot).map(toUci);
  const line = lines[bot].moves;
  if (ours.length >= line.length || ours.some((move,i) => move !== line[i])) return null;
  if (bot === 'b' && toUci(moves[0] || {}) !== 'e2e4') return null;
  const target = line[ours.length];
  return game.moves({verbose:true}).some(m => toUci(m) === target) ? target : null;
}
