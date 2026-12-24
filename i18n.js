const K = 'expired wait nostock sent startfirst reaction rdesc rtitle rret invalid paid restored left nogame notop terms support forwarded yourturn moving joinhint join start roll again paused ret exit confirm won score lost choose help c_play c_top c_help c_exit c_lang c_terms c_support'.split(' ');
const L = {
  uz: ['Havola eskirgan. O‘yinni botdan qayta oching.', 'Biroz kuting', 'Reaksiya qolmagan, do‘kondan oling', 'Hisob bot chatiga yuborildi', 'Avval botda /start bosing', 'reaksiya', '{n} ta reaksiya', 'O‘yinga qaytish', 'O‘yindagi o‘rningizni tiklash', 'Hisob yaroqsiz yoki o‘yin tugagan', 'To‘lov qabul qilindi: {n} × {e}', 'O‘rningiz tiklandi. O‘yin xabaridagi Play tugmasini bosing.', '{n} ta o‘yindan chiqdingiz. Qaytish: {fee} ⭐ (Play → Qaytish).', 'Faol o‘yiningiz yo‘q', 'Reyting hali bo‘sh', 'Reaksiyalar virtual mahsulot, ustunlik bermaydi. To‘lov Telegram Stars orqali.', 'To‘lov muammosi: /support matn', 'Yuborildi', 'Sizning navbatingiz', '{name} yurmoqda', 'O‘yinga qo‘shiling', 'Qo‘shilish', 'O‘yinni boshlash', 'Zar tashlash', 'Yana o‘ynash', 'O‘yin to‘xtatilgan', 'Qaytish ({fee}⭐)', 'Chiqish', 'Chiqasizmi? Qaytish {fee}⭐.', '{name} g‘olib!', '{s} ball, {w} g‘alaba', 'Aloqa uzildi…', 'Tilni tanlang',
    `🎲 Qoidalar
• 2–4 o‘yinchi, har birida 4 tosh. Yolg‘iz bo‘lsangiz bot qo‘shiladi.
• Tosh uydan faqat 6 bilan chiqadi.
• Zar tashlang va belgilangan toshni bosing.
• Raqib ustiga tushsangiz, u uyiga qaytadi. Rangli start va ★ kataklar xavfsiz.
• 6, urish yoki marra yana yurish beradi. Ketma-ket uchinchi 6 navbatni kuydiradi.
• Marraga aniq son bilan kiriladi. 4 toshni birinchi yetkazgan yutadi.
• Yurishga 30 soniya, so‘ng avtomatik.
• Ball: urish 10, marra 25, g‘alaba 100 (botlarga qarshi 30).
🚪 /exit — chiqish. O‘rningizda bot o‘ynaydi, odam qolmasa o‘yin to‘xtaydi. Qaytish {fee} ⭐. 7 kun harakatsiz o‘yin o‘chadi.`,
    'Ludo o‘ynash', 'Reyting', 'Qoidalar', 'O‘yindan chiqish', 'Tilni tanlash', 'Shartlar', 'To‘lov yordami'],
  kaa: ['Silteme eskirgen. Oyındı bottan qayta ashıń.', 'Biraz kútiń', 'Reakciya qalmadı, dúkannan alıń', 'Esap bot chatına jiberildi', 'Aldın botta /start basıń', 'reakciya', '{n} reakciya', 'Oyınǵa qaytıw', 'Oyındaǵı ornıńızdı tiklew', 'Esap jaramsız yamasa oyın tamamlanǵan', 'Tólem qabıl etildi: {n} × {e}', 'Ornıńız tiklendi. Oyın xabarındaǵı Play túymesin basıń.', '{n} oyınnan shıqtıńız. Qaytıw: {fee} ⭐ (Play → Qaytıw).', 'Aktiv oyınıńız joq', 'Reyting ele bos', 'Reakciyalar virtual ónim, artıqmashlıq bermeydi. Tólem Telegram Stars arqalı.', 'Tólem máselesi: /support tekst', 'Jiberildi', 'Sizdiń náwbetińiz', '{name} júrip atır', 'Oyınǵa qosılıń', 'Qosılıw', 'Oyındı baslaw', 'Súyek taslaw', 'Jáne oynaw', 'Oyın toqtatılǵan', 'Qaytıw ({fee}⭐)', 'Shıǵıw', 'Shıǵasız ba? Qaytıw {fee}⭐.', '{name} jeńdi!', '{s} ball, {w} jeńis', 'Baylanıs úzildi…', 'Tildi saylań',
    `🎲 Qaǵıydalar
• 2–4 oyınshı, hár birinde 4 tas. Jalǵız bolsańız bot qosıladı.
• Tas úyden tek 6 menen shıǵadı.
• Súyek taslań hám belgilengen tastı basıń.
• Qarsılas ústine tússeńiz, ol úyine qaytadı. Reńli start hám ★ ketekler qáwipsiz.
• 6, urıw yamasa márre jáne júriw beredi. Izbe-iz úshinshi 6 náwbetti kúydiredi.
• Márrege anıq san menen kiriledi. 4 tasın birinshi jetkizgen jeńedi.
• Júriwge 30 sekund, soń avtomat júriledi.
• Ball: urıw 10, márre 25, jeńis 100 (botlarǵa qarsı 30).
🚪 /exit — shıǵıw. Ornıńızda bot oynaydı, adam qalmasa oyın toqtaydı. Qaytıw {fee} ⭐. 7 kún háreketsiz oyın óshiriledi.`,
    'Ludo oynaw', 'Reyting', 'Qaǵıydalar', 'Oyınnan shıǵıw', 'Tildi saylań', 'Shártler', 'Tólem járdemi'],
  en: ['Link expired. Reopen the game from the bot.', 'Please wait', 'No reactions left, buy more', 'Invoice sent to the bot chat', 'Press /start in the bot first', 'reaction', '{n} reactions', 'Return to game', 'Restore your seat in the game', 'Invalid invoice or game is over', 'Payment received: {n} × {e}', 'Seat restored. Tap Play on the game message.', 'You left {n} game(s). Return: {fee} ⭐ (Play → Return).', 'You have no active game', 'Leaderboard is empty', 'Reactions are virtual items and give no advantage. Paid with Telegram Stars.', 'Payment problem: /support text', 'Sent', 'Your turn', '{name} is moving', 'Join the game', 'Join', 'Start game', 'Roll', 'Play again', 'Game paused', 'Return ({fee}⭐)', 'Leave', 'Leave? Returning costs {fee}⭐.', '{name} wins!', '{s} points, {w} wins', 'Connection lost…', 'Choose a language',
    `🎲 Rules
• 2–4 players, 4 tokens each. Play alone and a bot joins.
• A token leaves home only on a 6.
• Roll, then tap a highlighted token.
• Land on a rival to send it home. Coloured start and ★ squares are safe.
• A 6, a capture or finishing gives another turn. A third 6 in a row loses the turn.
• You need the exact number to finish. First to bring all 4 wins.
• 30 seconds per turn, then it plays automatically.
• Points: capture 10, finish 25, win 100 (30 vs bots only).
🚪 /exit — leave. A bot takes your seat; with no humans the game pauses. Return: {fee} ⭐. Games idle for 7 days are deleted.`,
    'Play Ludo', 'Leaderboard', 'Rules', 'Leave game', 'Language', 'Terms', 'Payment support'],
  ru: ['Ссылка устарела. Откройте игру из бота заново.', 'Подождите немного', 'Реакции закончились, купите ещё', 'Счёт отправлен в чат с ботом', 'Сначала нажмите /start в боте', 'реакция', '{n} реакций', 'Возврат в игру', 'Восстановить своё место в игре', 'Счёт недействителен или игра окончена', 'Оплата получена: {n} × {e}', 'Место восстановлено. Нажмите Play в сообщении с игрой.', 'Вы вышли из игр: {n}. Вернуться: {fee} ⭐ (Play → Вернуться).', 'Активных игр нет', 'Рейтинг пока пуст', 'Реакции — виртуальный товар без преимуществ. Оплата в Telegram Stars.', 'Проблема с оплатой: /support текст', 'Отправлено', 'Ваш ход', 'Ходит {name}', 'Присоединяйтесь к игре', 'Присоединиться', 'Начать игру', 'Бросить кубик', 'Играть снова', 'Игра на паузе', 'Вернуться ({fee}⭐)', 'Выйти', 'Выйти? Возврат стоит {fee}⭐.', 'Победил {name}!', 'Очки: {s}, победы: {w}', 'Связь потеряна…', 'Выберите язык',
    `🎲 Правила
• 2–4 игрока, по 4 фишки. Одному добавится бот.
• Фишка выходит из дома только на 6.
• Бросьте кубик и нажмите подсвеченную фишку.
• Встаньте на чужую фишку, и она вернётся домой. Цветные старты и клетки ★ безопасны.
• 6, взятие или финиш дают ещё ход. Третья 6 подряд сжигает ход.
• Для финиша нужно точное число. Побеждает тот, кто первым довёл все 4.
• На ход 30 секунд, потом автоход.
• Очки: взятие 10, финиш 25, победа 100 (только против ботов 30).
🚪 /exit — выход. За вас играет бот; без людей игра ставится на паузу. Возврат: {fee} ⭐. Игры без активности 7 дней удаляются.`,
    'Играть в Лудо', 'Рейтинг', 'Правила', 'Выйти из игры', 'Язык', 'Условия', 'Помощь с оплатой'],
  kk: ['Сілтеме ескірген. Ойынды боттан қайта ашыңыз.', 'Сәл күтіңіз', 'Реакция бітті, дүкеннен алыңыз', 'Шот бот чатына жіберілді', 'Алдымен ботта /start басыңыз', 'реакция', '{n} реакция', 'Ойынға қайту', 'Ойындағы орныңызды қалпына келтіру', 'Шот жарамсыз немесе ойын аяқталған', 'Төлем қабылданды: {n} × {e}', 'Орныңыз қалпына келді. Ойын хабарламасындағы Play түймесін басыңыз.', '{n} ойыннан шықтыңыз. Қайту: {fee} ⭐ (Play → Қайту).', 'Белсенді ойын жоқ', 'Рейтинг әзірге бос', 'Реакциялар — виртуалды тауар, артықшылық бермейді. Төлем Telegram Stars арқылы.', 'Төлем мәселесі: /support мәтін', 'Жіберілді', 'Сіздің кезегіңіз', '{name} жүріп жатыр', 'Ойынға қосылыңыз', 'Қосылу', 'Ойынды бастау', 'Сүйек лақтыру', 'Қайта ойнау', 'Ойын тоқтатылды', 'Қайту ({fee}⭐)', 'Шығу', 'Шығасыз ба? Қайту {fee}⭐.', '{name} жеңді!', '{s} ұпай, {w} жеңіс', 'Байланыс үзілді…', 'Тілді таңдаңыз',
    `🎲 Ережелер
• 2–4 ойыншы, әрқайсысында 4 тас. Жалғыз болсаңыз бот қосылады.
• Тас үйден тек 6 түскенде шығады.
• Сүйекті лақтырып, белгіленген тасты басыңыз.
• Қарсылас тасына түссеңіз, ол үйіне қайтады. Түсті старт пен ★ шаршылары қауіпсіз.
• 6, ұру немесе мәре тағы жүріс береді. Қатарынан үшінші 6 кезекті күйдіреді.
• Мәреге дәл санмен кіресіз. 4 тасын бірінші жеткізген жеңеді.
• Жүріске 30 секунд, кейін автоматты жүріс.
• Ұпай: ұру 10, мәре 25, жеңіс 100 (боттарға қарсы 30).
🚪 /exit — шығу. Орныңызда бот ойнайды, адам қалмаса ойын тоқтайды. Қайту {fee} ⭐. 7 күн әрекетсіз ойын өшіріледі.`,
    'Лудо ойнау', 'Рейтинг', 'Ережелер', 'Ойыннан шығу', 'Тіл', 'Шарттар', 'Төлем көмегі']
};
for (const l in L) {
  if (L[l].length !== K.length) throw new Error('i18n: ' + l);
  L[l] = Object.fromEntries(K.map((k, i) => [k, L[l][i]]));
}
const fill = (s, v = {}) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
module.exports = { L, fill, NAMES: { uz: 'O‘zbekcha', kaa: 'Qaraqalpaqsha', en: 'English', ru: 'Русский', kk: 'Қазақша' } };
