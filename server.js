const http = require('node:http'), fs = require('node:fs'), crypto = require('node:crypto');
const dns = require('node:dns'), net = require('node:net'), path_ = require('node:path');
dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamilyAttemptTimeout?.(5000);
process.on('unhandledRejection', e => console.log('Xato:', e.message));
const db = require('./db'), G = require('./game');
const PAGE = ['public/index.html', 'index.html'].map(p => path_.join(__dirname, p)).find(p => fs.existsSync(p));
if (!PAGE) throw new Error('index.html topilmadi: uni GitHub’dagi public papkasiga yuklang');
const HTML = fs.readFileSync(PAGE);
const { BOT_TOKEN, GAME_URL, GAME_SHORT_NAME = 'ludo', ADMIN_ID, PORT = 3000 } = process.env;
const ADMIN = ADMIN_ID ? String(ADMIN_ID).trim() : '';
if (!BOT_TOKEN || !GAME_URL) throw new Error('.env da BOT_TOKEN va GAME_URL kerak');
const SHOP = Object.fromEntries(['🎉', '❤️', '🤣', '🔥', '👑'].map((e, k) => ['p' + (k + 1), { e, stars: 15, qty: 1 }]));
SHOP.vip = { e: '💎', stars: 50, qty: 1 };
const rooms = new Map(), RESUME = 1;
for (const r of db.rooms()) { const g = JSON.parse(r.data); g.used = r.at; G.wait(g); rooms.set(r.id, g); }
const pack = g => JSON.stringify(g, (k, v) => k === 'used' ? undefined : v);
const saved = new WeakMap();
function save(k, g) { const s = pack(g); if (saved.get(g) !== s) { db.saveRoom(k, s); saved.set(g, s); } }
const { L, fill, NAMES } = require('./i18n');
const langOf = (id, code) => {
  const pref = db.getLang(id);
  if (pref && Object.hasOwn(L, pref)) return pref;
  const c = String(code || '').toLowerCase().split('-')[0];
  return Object.hasOwn(L, c) ? c : 'kaa';
};
async function settleRefunds() {
  for (const p of db.due()) {
    try { await tg('refundStarPayment', { user_id: p.user, telegram_payment_charge_id: p.charge }); }
    catch (e) { if (!e.message.includes('ALREADY_REFUNDED')) { console.log(e.message); continue; } }
    db.refund(p.charge, 0);
  }
}
async function tg(method, body = {}) {
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(40000)
  });
  const j = await r.json();
  if (!j.ok) throw new Error(`${method}: ${j.description}`);
  return j.result;
}
const hmac = s => crypto.createHmac('sha256', BOT_TOKEN).update('ludo:' + s).digest('base64url');
const sign = o => { const s = Buffer.from(JSON.stringify(o)).toString('base64url'); return s + '.' + hmac(s); };
function verify(t = '') {
  const [s, m = ''] = String(t).split('.'), a = Buffer.from(m), b = Buffer.from(hmac(s));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const o = JSON.parse(Buffer.from(s, 'base64url'));
  return o.exp > Date.now() ? o : null;
}
function finish(g) {
  if (g.state !== 'over' || g.saved) return;
  g.saved = true;
  const humans = g.players.filter(p => p && p.id > 0).length;
  g.players.forEach((p, i) => {
    if (!p || p.bot) return;
    const win = i === g.winner ? 1 : 0;
    db.result(p.id, g.pts[i] + (win ? (humans > 1 ? 100 : 30) : 0), win);
    const a = p.tg;
    if (a) tg('setGameScore', {
      user_id: p.id, score: db.user(p.id).score,
      ...(a.i ? { inline_message_id: a.i } : { chat_id: a.c, message_id: a.m })
    }).catch(e => console.log(e.message));
  });
}
let BOT = '';
const link = room => `https://t.me/${BOT}?startapp=${room}`;
const base = () => GAME_URL.replace(/\/+$/, '');
const newRoom = id => `${id}_${crypto.randomBytes(5).toString('hex')}`;
function fromApp(init, room) {
  const p = new URLSearchParams(String(init)), h = p.get('hash') || '', hash = Buffer.from(/^[0-9a-f]{64}$/.test(h) ? h : '', 'hex');
  p.delete('hash');
  const data = [...p].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const sig = crypto.createHmac('sha256', secret).update(data).digest();
  if (hash.length !== sig.length || !crypto.timingSafeEqual(hash, sig) || Date.now() / 1000 - p.get('auth_date') > 86400) return null;
  const user = JSON.parse(p.get('user')), r = String(p.get('start_param') || room || `u${user.id}`);
  if (!/^[\w-]{1,64}$/.test(r)) return null;
  const name = user.first_name.slice(0, 24);
  db.touch(user.id, name);
  return { u: user.id, n: name, l: user.language_code, r, app: true };
}
async function bill(u, T, params) {
  if (u.app) return { invoice: await tg('createInvoiceLink', params) };
  try { await tg('sendInvoice', { chat_id: u.u, ...params }); return { notice: T.sent }; }
  catch { return { notice: T.startfirst }; }
}
async function api(action, body) {
  const u = body.init ? fromApp(body.init, body.room) : verify(body.t);
  if (!u) return { error: [L.uz, L.ru, L.en].map(x => x.expired).join('\n') };
  const T = L[langOf(u.u, u.l)];
  if (!rooms.has(u.r)) rooms.set(u.r, G.create());
  let g = rooms.get(u.r); g.used = Date.now();
  const seat = () => g.players.findIndex(p => p?.id === u.u && !p.left);
  let notice, invoice;
  if (action === 'join') { G.join(g, u.u, u.n); if (seat() >= 0) g.players[seat()].tg = u; }
  else if (action === 'start' && seat() >= 0) G.start(g, body.mode);
  else if (action === 'roll' && seat() === g.turn) G.roll(g);
  else if (action === 'move' && seat() === g.turn) G.move(g, body.i);
  else if (action === 'again' && g.state === 'over' && !g.tour) rooms.set(u.r, g = G.create());
  else if (action === 'react' && seat() >= 0) {
    const { cat, i, to } = body, me = g.players[seat()];
    const valid = Number.isInteger(cat) && cat >= 0 && cat <= 5 && Number.isInteger(i) && i >= 0 && i < (cat ? 4 : 20)
      && [0, 1, 2, 3].includes(to) && to !== seat() && g.players[to];
    if (valid) {
      if (cat && !db.inventory(u.u)['p' + cat]) notice = '🔒';
      else if (Date.now() - (me.last || 0) < 2000) notice = T.wait;
      else { me.last = Date.now(); G.event(g, { type: 'react', cat, i, from: seat(), to }); }
    }
  } else if (action === 'buy' && Object.hasOwn(SHOP, body.item) && !db.inventory(u.u)[body.item]) {
    const s = SHOP[body.item];
    ({ notice, invoice } = await bill(u, T, {
      title: `${s.e} ${T.reaction}`, description: fill(T.rdesc, { n: 4 }),
      payload: `${body.item}:${u.u}`, currency: 'XTR', provider_token: '', prices: [{ label: s.e, amount: s.stars }]
    }));
  } else if (action === 'exit') G.leave(g, u.u);
  else if (action === 'rejoin' && G.canReturn(g, u.u)) {
    ({ notice, invoice } = await bill(u, T, {
      title: T.rtitle, description: T.rret, payload: `resume:${u.u}:${u.r}`,
      currency: 'XTR', provider_token: '', prices: [{ label: T.rtitle, amount: RESUME }]
    }));
  }
  g = rooms.get(u.r);
  db.tx(() => { finish(g); save(u.r, g); });
  return {
    invoice, link: u.app ? link(u.r) : undefined, L: T, away: G.canReturn(g, u.u), fee: RESUME, notice, me: seat(),
    state: g.state, players: g.players.map(p => p && { name: p.name, skin: db.look(p.id).skin }), theme: db.look(u.u).theme,
    turn: g.turn, die: g.die, tokens: g.tokens, moves: g.skip ? [] : G.moves(g), winner: g.winner, events: g.events,
    shop: SHOP, inv: db.inventory(u.u), top: db.top()
  };
}
http.createServer(async (req, res) => {
  try {
    const path = req.url.split('?')[0];
    if (path === '/health') { res.writeHead(200); return res.end('ok'); }
    if (req.method === 'GET' && path === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(HTML);
    }
    if (req.method !== 'POST' || !path.startsWith('/api/')) { res.writeHead(404); return res.end(); }
    let raw = '';
    for await (const c of req) { raw += c; if (raw.length > 4000) throw new Error('katta so‘rov'); }
    const out = await api(path.slice(5), JSON.parse(raw));
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(out));
  } catch (e) { console.log(e.message); if (!res.headersSent) res.writeHead(400); res.end(); }
}).listen(PORT);

setInterval(() => rooms.forEach((g, k) => {
  if (Date.now() - g.used > 7 * 86400e3) { db.dropRoom(k); return rooms.delete(k); }
  G.auto(g); db.tx(() => { finish(g); save(k, g); });
}), 500);

const tour = require('./tour')({ tg, db, G, rooms, save, link });
setInterval(() => tour.tick(), 1000);

async function handle(up) {
  if (up.callback_query) {
    const c = up.callback_query;
    if (c.data?.startsWith('set:')) {
      const [, key, v] = c.data.split(':');
      return tg('answerCallbackQuery', { callback_query_id: c.id, text: db.setLook(c.from.id, key, v) ? `✅ ${v}` : '🔒 VIP' });
    }
    if (c.data === 'buy:vip') {
      try {
        if (!db.look(c.from.id).vip) {
          await tg('sendInvoice', {
            chat_id: c.from.id, title: '💎 VIP', description: 'VIP: skins + boards',
            payload: `vip:${c.from.id}`, currency: 'XTR', provider_token: '', prices: [{ label: 'VIP', amount: SHOP.vip.stars }]
          });
        }
      } catch (e) { console.log(e.message); }
      return tg('answerCallbackQuery', { callback_query_id: c.id });
    }
    if (c.data === 'tj') return tour.join(c);
    if (c.data?.startsWith('lang:')) {
      const l = c.data.slice(5);
      if (Object.hasOwn(L, l)) db.setLang(c.from.id, l);
      return tg('answerCallbackQuery', { callback_query_id: c.id, text: NAMES[l] || '' });
    }
    if (c.game_short_name !== GAME_SHORT_NAME) return tg('answerCallbackQuery', { callback_query_id: c.id });
    const name = c.from.first_name.slice(0, 24);
    db.touch(c.from.id, name);
    const t = sign({
      l: c.from.language_code, u: c.from.id, n: name, r: c.inline_message_id || `${c.message.chat.id}_${c.message.message_id}`,
      c: c.message?.chat.id, m: c.message?.message_id, i: c.inline_message_id, exp: Date.now() + 86400e3
    });
    return tg('answerCallbackQuery', { callback_query_id: c.id, url: `${base()}/?t=${t}` });
  }
  if (up.inline_query) return tg('answerInlineQuery', {
    inline_query_id: up.inline_query.id, results: [{ type: 'game', id: '1', game_short_name: GAME_SHORT_NAME }]
  });
  if (up.pre_checkout_query) {
    const p = up.pre_checkout_query, [item, uid, room] = p.invoice_payload.split(':');
    const valid = item === 'resume' ? p.total_amount === RESUME && G.canReturn(rooms.get(room), p.from.id)
      : Object.hasOwn(SHOP, item) && p.total_amount === SHOP[item].stars && !db.inventory(p.from.id)[item];
    const ok = valid && +uid === p.from.id && p.currency === 'XTR';
    return tg('answerPreCheckoutQuery', {
      pre_checkout_query_id: p.id, ok, ...(!ok && { error_message: L[langOf(p.from.id, p.from.language_code)].invalid })
    });
  }
  const m = up.message;
  if (!m) return;
  const T = L[langOf(m.from.id, m.from.language_code)];
  const say = (text, extra) => tg('sendMessage', { chat_id: m.chat.id, text, ...extra });
  if (m.successful_payment) {
    const p = m.successful_payment, [item, , room] = p.invoice_payload.split(':');
    if (item === 'resume') {
      const g = rooms.get(room);
      const status = db.resumePay(p.telegram_payment_charge_id, m.from.id, p.total_amount, () => {
        if (!G.rejoin(g, m.from.id)) return false;
        g.used = Date.now(); save(room, g); return true;
      });
      if (status === 'paid') return say(T.restored).catch(e => console.log(e.message));
      if (status === 'refund_due') await settleRefunds();
      return;
    }
    if (db.credit(p.telegram_payment_charge_id, m.from.id, item, p.total_amount, SHOP[item].qty))
      return say(fill(T.paid, { n: SHOP[item].qty, e: SHOP[item].e }));
    return;
  }
  if (m.refunded_payment) {
    const id = m.refunded_payment.telegram_payment_charge_id;
    return db.refund(id, SHOP[db.payment(id)?.item]?.qty || 0);
  }
  const [cmd, arg] = (m.text || '').split(' '), c = cmd.split('@')[0];
  if (c === '/start' || c === '/play') {
    const priv = m.chat.type === 'private', room = newRoom(priv ? m.from.id : m.chat.id);
    return say('🎲 Ludo', {
      reply_markup: {
        inline_keyboard: [[priv
          ? { text: '▶️ Play', web_app: { url: `${base()}/?room=${room}` } } : { text: '▶️ Play', url: link(room) }]]
      }
    });
  }
  if (c === '/help') return say(fill(T.help, { fee: RESUME }));
  if (c === '/lang') return say(T.choose, { reply_markup: { inline_keyboard: Object.entries(NAMES).map(([k, v]) => [{ text: v, callback_data: 'lang:' + k }]) } });
  if (c === '/exit') {
    let n = 0;
    for (const [k, g] of rooms) {
      if (m.chat.type !== 'private' && !k.startsWith(`${m.chat.id}_`)) continue;
      if (G.leave(g, m.from.id)) { g.used = Date.now(); save(k, g); n++; }
    }
    return say(n ? fill(T.left, { n, fee: RESUME }) : T.nogame);
  }
  if (c === '/profile') {
    if (m.chat.type !== 'private') return;
    const u = db.user(m.from.id) || { games: 0, wins: 0, score: 0 }, look = db.look(m.from.id);
    const rows = Object.entries(db.LOOKS).flatMap(([key, list]) => {
      const b = list.map(v => ({ text: `${key === 'skin' ? '♟' : '🎨'} ${v}${look.vip || db.FREE[key].includes(v) ? '' : ' 🔒'}`, callback_data: `set:${key}:${v}` }));
      return Array.from({ length: Math.ceil(b.length / 3) }, (_, i) => b.slice(i * 3, i * 3 + 3));
    });
    if (!look.vip) rows.push([{ text: `💎 VIP ${SHOP.vip.stars}⭐`, callback_data: 'buy:vip' }]);
    return say(`👤 ${m.from.first_name}${look.vip ? ' 💎' : ''}\n🎮 ${u.games}  🏆 ${u.wins}  📈 ${u.games ? Math.round(u.wins * 100 / u.games) : 0}%  ⭐ ${u.score}\n♟ ${look.skin}  🎨 ${look.theme}`, { reply_markup: { inline_keyboard: rows } });
  }
  if (c === '/turnir' || c === '/turnir_stop') return tour.command(m, c);
  if (c === '/top') return say(db.top().map((r, i) => `${i + 1}. ${r.name}: ${r.score}`).join('\n') || T.notop);
  if (c === '/terms') return say(T.terms);
  if (c === '/paysupport') return say(T.support);
  if (c === '/support' && ADMIN) { await tg('forwardMessage', { chat_id: +ADMIN, from_chat_id: m.chat.id, message_id: m.message_id }); return say(T.forwarded); }
  if (c === '/refund' && String(m.from.id) === ADMIN) {
    const p = db.payment(arg);
    if (!p || p.status !== 'paid') return say('Faol to‘lov topilmadi');
    await tg('refundStarPayment', { user_id: p.user, telegram_payment_charge_id: arg });
    db.refund(arg, SHOP[p.item]?.qty || 0);
    return say('Qaytarildi');
  }
}

async function setup() {
  try {
    BOT = (await tg('getMe')).username;
    await tg('setChatMenuButton', { menu_button: { type: 'web_app', text: '🎲 Ludo', web_app: { url: base() } } });
    for (const l of ['', 'uz', 'en', 'ru', 'kk']) await tg('setMyCommands', {
      ...(l && { language_code: l }),
      commands: ['play', 'turnir', 'profile', 'top', 'help', 'exit', 'lang', 'terms', 'paysupport'].map(c => ({
        command: c, description: c === 'turnir' ? '🏆 Turnir' : c === 'profile' ? '👤 Profil' : L[l || 'kaa'][c === 'paysupport' ? 'c_support' : 'c_' + c]
      }))
    });
  } catch (e) { console.log(e.message); setTimeout(setup, 30000); }
}

(async () => {
  setup();
  await settleRefunds().catch(e => console.log(e.message));
  setInterval(() => settleRefunds().catch(e => console.log(e.message)), 60000);
  let offset = 0;
  for (;;) {
    try {
      for (const up of await tg('getUpdates', { offset, timeout: 30 })) {
        if (up.message?.successful_payment) await handle(up);
        else handle(up).catch(e => console.log(e.message));
        offset = up.update_id + 1;
      }
    } catch (e) { console.log(e.message); await new Promise(r => setTimeout(r, 3000)); }
  }
})();
