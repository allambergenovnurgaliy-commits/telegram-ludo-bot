// Server hakam: zar va yurishlar faqat shu yerda hisoblanadi
const { randomInt } = require('node:crypto');
const START = [0, 13, 26, 39], SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
const create = () => ({
  state: 'lobby', players: [null, null, null, null], turn: 0, die: null, sixes: 0, winner: null,
  tokens: [0, 1, 2, 3].map(() => [-1, -1, -1, -1]), pts: [0, 0, 0, 0], events: [], seq: 0, at: 0, used: Date.now()
});
const wait = g => { g.at = Date.now() + (g.players[g.turn]?.bot ? 900 : 30000); };
const event = (g, e) => { g.events.push({ ...e, id: ++g.seq }); g.events = g.events.slice(-12); };
const moves = g => g.die == null ? [] : g.tokens[g.turn].map((p, i) =>
  (p === -1 ? g.die === 6 : p < 56 && p + g.die <= 56) ? i : -1).filter(i => i >= 0);
function join(g, id, name) {
  if (g.state !== 'lobby' || g.players.some(p => p?.id === id)) return;
  const s = [0, 2, 1, 3].find(i => !g.players[i]);
  if (s !== undefined) g.players[s] = { id, name };
}
function start(g, mode) {
  if (g.state !== 'lobby') return;
  if (g.players.filter(Boolean).length < 2) {
    const empty = [2, 0, 1, 3].find(i => !g.players[i]);
    if (empty !== undefined) g.players[empty] = { id: -1, name: 'Bot', bot: true };
  }
  if (mode === 'random') {
    const a = randomInt(1, 12);
    let b;
    do b = randomInt(14, 40); while ((b - a) % 13 === 0);
    g.players.forEach((p, i) => { if (p) g.tokens[i] = [a, b, -1, -1]; });
  }
  g.state = 'play'; g.turn = g.players.findIndex(Boolean); wait(g);
}
function next(g) {
  do g.turn = (g.turn + 1) % 4; while (!g.players[g.turn]);
  g.die = null; g.sixes = 0; wait(g);
}
function roll(g) {
  if (g.state !== 'play' || g.die !== null) return;
  g.die = randomInt(1, 7); g.sixes = g.die === 6 ? g.sixes + 1 : 0;
  event(g, { type: 'roll', die: g.die, seat: g.turn });
  if (g.sixes === 3 || !moves(g).length) { g.at = Date.now() + 900; g.skip = true; } else wait(g);
}
function move(g, i) {
  if (g.state !== 'play' || g.skip || !moves(g).includes(i)) return;
  const c = g.turn, t = g.tokens[c];
  t[i] = t[i] === -1 ? 0 : t[i] + g.die;
  let again = g.die === 6;
  if (t[i] <= 50) {
    const cell = (START[c] + t[i]) % 52;
    if (!SAFE.includes(cell)) g.tokens.forEach((other, o) => o !== c && other.forEach((p, k) => {
      if (p >= 0 && p <= 50 && (START[o] + p) % 52 === cell) { other[k] = -1; g.pts[c] += 10; again = true; }
    }));
  }
  if (t[i] === 56) { g.pts[c] += 25; again = true; }
  if (t.every(p => p === 56)) { g.state = 'over'; g.winner = c; g.die = null; return; }
  if (again) { g.die = null; wait(g); } else next(g);
}
const away = (g, id) => g.players.findIndex(p => p?.id === id && p.left);
const canReturn = (g, id) => !!g && ['play', 'paused'].includes(g.state) && away(g, id) >= 0;
function leave(g, id) {
  const s = g.players.findIndex(p => p?.id === id && !p.left);
  if (s < 0 || g.state === 'over') return false;
  if (g.state === 'lobby') { g.players[s] = null; return true; }
  Object.assign(g.players[s], { left: true, bot: true });
  if (!g.players.some(p => p && !p.bot)) g.state = 'paused';
  else if (g.turn === s) wait(g);
  return true;
}
function rejoin(g, id) {
  if (!canReturn(g, id)) return false;
  Object.assign(g.players[away(g, id)], { left: false, bot: false });
  g.state = 'play'; wait(g);
  return true;
}
function auto(g) {
  if (g.state !== 'play' || Date.now() < g.at) return;
  if (g.skip) { g.skip = false; return next(g); }
  if (g.die === null) return roll(g);
  const c = g.turn, score = i => {
    const p = g.tokens[c][i], n = p === -1 ? 0 : p + g.die, cell = (START[c] + n) % 52;
    const hit = n <= 50 && !SAFE.includes(cell) && g.tokens.some((t, o) => o !== c && t.some(x => x >= 0 && x <= 50 && (START[o] + x) % 52 === cell));
    return (hit ? 200 : 0) + (n === 56 ? 100 : 0) + (p === -1 ? 60 : 0) + n;
  };
  move(g, moves(g).sort((a, b) => score(b) - score(a))[0]);
}
module.exports = { create, join, start, roll, move, moves, auto, event, leave, rejoin, canReturn, wait };
