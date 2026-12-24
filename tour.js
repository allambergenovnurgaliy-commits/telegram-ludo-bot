// Gruppa turniri: /turnir (tek adminler). 64 adam tolsa yamasa 10 minutta baslanadı
const MAX = 64, WAIT = 10 * 60e3;
module.exports = ({ tg, db, G, rooms, save, link, gap = 3500 }) => {
  const tours = new Map(db.tours().map(r => [r.chat, JSON.parse(r.data)]));
  const keep = t => db.saveTour(t.chat, JSON.stringify(t));
  const end = t => { tours.delete(t.chat); db.dropTour(t.chat); };
  const say = (chat_id, text, extra) => tg('sendMessage', { chat_id, text, ...extra });
  const button = { reply_markup: { inline_keyboard: [[{ text: '✅ Qosılıw', callback_data: 'tj' }]] } };
  const invite = t => `🏆 Turnir! Qosılǵanlar: ${t.players.length}/${MAX}\n10 minuttan soń yamasa ${MAX} adam tolǵanda baslanadı.`;
  const split = list => {
    const a = [...list].sort(() => Math.random() - .5), out = Array.from({ length: Math.ceil(a.length / 4) }, () => []);
    a.forEach((p, i) => out[i % out.length].push(p));
    return out;
  };
  async function isAdmin(m) {
    if (m.sender_chat?.id === m.chat.id) return true;
    return ['creator', 'administrator'].includes((await tg('getChatMember', { chat_id: m.chat.id, user_id: m.from.id })).status);
  }
  async function command(m, cmd) {
    const chat = m.chat.id;
    if (!['group', 'supergroup'].includes(m.chat.type)) return say(chat, 'Bul buyrıq tek gruppada isleydi.');
    if (!await isAdmin(m)) return say(chat, 'Turnirdi tek adminler basqaradı.');
    if (cmd === '/turnir_stop') { if (!tours.has(chat)) return; end(tours.get(chat)); return say(chat, 'Turnir toqtatıldı.'); }
    if (tours.has(chat)) return say(chat, 'Turnir álleqashan ashılǵan.');
    const t = { chat, players: [], at: Date.now() + WAIT, stage: 'join', queue: [], open: [], won: [], round: 0, next: 0 };
    tours.set(chat, t);
    t.msg = (await say(chat, invite(t), button)).message_id; keep(t);
  }
  async function join(c) {
    const t = tours.get(c.message?.chat.id), answer = text => tg('answerCallbackQuery', { callback_query_id: c.id, text });
    if (!t || t.stage !== 'join' || t.msg !== c.message.message_id) return answer('Dizimge alıw jabılǵan');
    if (t.players.some(p => p.id === c.from.id)) return answer('Siz dizimdesiz');
    if (t.players.length >= MAX) return answer('Orın qalmadı');
    const name = c.from.first_name.slice(0, 24);
    db.touch(c.from.id, name); t.players.push({ id: c.from.id, name }); keep(t);
    await answer('✅');
    if (t.players.length % 4 === 0) await tg('editMessageText', { chat_id: t.chat, message_id: t.msg, text: invite(t), ...button });
  }
  async function round(t, list) {
    t.round++; t.queue = split(list); t.won = []; keep(t);
    await say(t.chat, `⚔️ ${t.round}-basqısh\n` + t.queue.map((g, i) => `${i + 1}-stol: ${g.map(p => p.name).join(', ')}`).join('\n')
      + '\nÓz stolıńızdaǵı Play túymesin basıń. Júrmeseńiz, 30 sekundtan soń avtomat júriledi.');
  }
  async function step(t) {
    if (t.stage === 'join') {
      if (t.players.length < MAX && Date.now() < t.at) return;
      if (t.players.length < 2) { end(t); return say(t.chat, 'Oyınshı jetpedi, turnir biykar etildi.'); }
      t.stage = 'play'; return round(t, t.players);
    }
    if (t.queue.length) {
      if (Date.now() < t.next) return;
      t.next = Date.now() + gap;
      const key = `${t.chat}_t${t.round}_${t.queue.length}_${Date.now().toString(36)}`, g = G.create();
      await say(t.chat, `🎲 ${t.queue[0].map(p => p.name).join(', ')}`, { reply_markup: { inline_keyboard: [[{ text: '▶️ Play', url: link(key) }]] } });
      t.queue.shift().forEach(p => G.join(g, p.id, p.name));
      G.start(g); g.tour = t.chat; rooms.set(key, g); save(key, g);
      t.open.push(key); return keep(t);
    }
    t.open = t.open.filter(key => {
      const g = rooms.get(key);
      if (!g) return false;
      if (g.state === 'paused') { rooms.delete(key); db.dropRoom(key); return false; }
      if (g.state !== 'over') return true;
      const progress = i => g.tokens[i].reduce((a, b) => a + b, 0);
      const seats = [0, 1, 2, 3].filter(i => g.players[i] && !g.players[i].bot);
      const best = seats.includes(g.winner) ? g.winner : seats.sort((a, b) => progress(b) - progress(a))[0];
      if (best !== undefined) t.won.push({ id: g.players[best].id, name: g.players[best].name });
      return false;
    });
    keep(t);
    if (t.open.length) return;
    if (t.won.length > 1) return round(t, t.won);
    end(t);
    return say(t.chat, t.won[0] ? `🏆 Turnir jeńimpazı: ${t.won[0].name}!` : 'Turnir jeńimpazsız tamamlandı.');
  }
  let busy = false;
  async function tick() {
    if (busy) return;
    busy = true;
    for (const t of tours.values()) await step(t).catch(e => console.log('turnir:', e.message));
    busy = false;
  }
  return { command, join, tick, tours };
};
