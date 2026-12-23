// When the game is public on Google Play, change false to true. All buttons on the site then lead to it.
const ON_GOOGLE_PLAY = false;
const PLAY_LINK = 'https://play.google.com/store/apps/details?id=app.fairpaw.gooddogchess';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
document.documentElement.classList.add('js');

if (ON_GOOGLE_PLAY) {
  $$('[data-play]').forEach(a => { a.href = PLAY_LINK; a.textContent = 'Get it on Google Play'; a.classList.remove('wait'); a.removeAttribute('role'); });
  $$('[data-live]').forEach(e => e.textContent = e.dataset.live);
}
if (calm) $$('svg').forEach(s => s.pauseAnimations && s.pauseAnimations());

// ---------------------------------------------------------------- pictures load well before their section is reached
addEventListener('load', () => { const o = new IntersectionObserver(l => l.forEach(x => { if (!x.isIntersecting) return; o.unobserve(x.target); $$('img[loading=lazy]', x.target).forEach(i => i.loading = 'eager'); }), { rootMargin: '2500px 0px' }); $$('section').forEach(s => o.observe(s)); });

// ---------------------------------------------------------------- once something comes into view
const seen = (e, run, part = .35) => { const o = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { o.disconnect(); run(e); } }, { threshold: part }); o.observe(e); };
$$('.trail,.class').forEach(e => seen(e, x => { x.classList.add('seen', 'wave'); setTimeout(() => x.classList.remove('wave'), 2600); }));
const hop = e => { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); };

// ---------------------------------------------------------------- Rex watches the pointer
const dogs = $$('.rex');
let look = null;
addEventListener('pointermove', ev => {
  if (calm || look) return;
  look = requestAnimationFrame(() => {
    look = null;
    for (const d of dogs) {
      const b = d.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue;
      const x = ev.clientX - (b.left + b.width * .46), y = ev.clientY - (b.top + b.height * .3), far = Math.hypot(x, y) || 1, k = Math.min(1, far / 160);
      d.style.setProperty('--ex', (x / far * k * 1.7).toFixed(2)); d.style.setProperty('--ey', (y / far * k * 1.4).toFixed(2)); d.style.setProperty('--tilt', (x / far * k * 3).toFixed(1));
    }
  });
}, { passive: true });
const mood = (dog, m, back) => { clearTimeout(dog.t); dog.dataset.mood = m; if (back) dog.t = setTimeout(() => dog.dataset.mood = 'calm', back); };

// ---------------------------------------------------------------- the scene: everyone has something to say
$$('.scene').forEach(scene => {
  const bubbles = $$('.bubble', scene);
  $$('button', scene).forEach((b, i) => {
    const lines = b.dataset.lines.split('|'); let n = 0;
    b.addEventListener('click', () => {
      bubbles.forEach(x => x.classList.remove('on')); void scene.offsetWidth;
      bubbles[i].textContent = lines[n++ % lines.length]; bubbles[i].classList.add('on');
      const dog = $('.rex', b); if (dog) mood(dog, 'happy', 2600); else hop($('img', b));
    });
  });
});

// ---------------------------------------------------------------- the opponents: a walk on the home page, a class photo on the chess page
const BOTS = [["pip", "Pip", 350, "Hi! I just learned how the horsey moves.", "Pip is brand new to chess and gives pieces away.", 297], ["rosa", "Rosa", 500, "I like taking things. Watch your pieces!", "Rosa grabs whatever she can take and worries later.", 254], ["toby", "Toby", 650, "Slow and steady. I don't like to lose stuff.", "Toby stays home and hopes you make the first mistake.", 276], ["mina", "Mina", 850, "Every move might be a trap. Or not.", "Mina loves checks and small tricks.", 248], ["gus", "Gus", 1050, "Let's have a nice, normal game.", "Gus plays sensible moves but misses tactics.", 248], ["hana", "Hana", 1200, "Kings belong under attack.", "Hana goes straight for your king.", 260], ["otto", "Otto", 1300, "Castle early, then we talk.", "Otto castles, guards everything and waits.", 253], ["lena", "Lena", 1400, "I left that pawn there on purpose. Probably.", "Lena sets traps with pawns that look free.", 260], ["bram", "Bram", 1500, "Good moves first, fancy moves later.", "Bram knows the basics well and punishes loose pieces.", 265], ["zoe", "Zoe", 1600, "I sacrifice first and calculate after.", "Zoe looks for forcing moves in every position.", 276], ["felix", "Felix", 1800, "Try to break my wall.", "Felix is hard to attack and quick to take what you leave.", 276], ["ines", "Ines", 1900, "I study endgames for fun.", "Ines is happy to trade pieces and win slowly.", 276], ["viktor", "Viktor", 2000, "Calculate carefully. I already did.", "Viktor sees tactics that are three moves deep.", 276], ["sol", "Sol", 2100, "Your king looks a bit lonely.", "Sol builds attacks and rarely misses a finish.", 255], ["dara", "Dara", 2200, "Small advantages add up.", "Dara collects tiny edges until they win.", 262], ["kasimir", "Kasimir", 2300, "Patience wins more games than brilliance.", "Kasimir gives you nothing for free.", 255], ["freya", "Freya", 2500, "Initiative is everything.", "Freya makes threat after threat.", 219], ["orion", "Orion", 2650, "I see a few moves further than you.", "Orion sees more than almost any club player.", 219], ["nyx", "Nyx", 2800, "Every position has a hidden resource.", "Nyx finds tactics most people never notice.", 219], ["professor", "The Professor", 2900, "Full strength. Good luck.", "The Leorik engine at full strength for a phone.", 285]];
$$('[data-bots]').forEach(box => {
  const row = $('.parade,.class', box), track = $('.track', row) || row, talk = $('.talk', box), out = $('.bubble', talk), bio = row.classList.contains('class'), hint = out.textContent;
  let who = null;   // the number of the one who is talking
  // The cloud stands above the one who talks, and its tip points at them.
  const point = b => {
    const t = talk.getBoundingClientRect(), r = b.getBoundingClientRect(), w = out.offsetWidth, c = r.left + r.width / 2;
    const from = bio ? t.left : 12, to = (bio ? t.right : document.documentElement.clientWidth - 12) - w, x = Math.max(from, Math.min(to, c - w / 2));
    out.style.left = x - t.left + 'px'; out.style.setProperty('--at', Math.max(20, Math.min(w - 44, c - x - 12)) + 'px');
  };
  const follow = () => {   // on the walk: the cloud goes along until its owner has left the screen
    if (who === null) return;
    const wide = document.documentElement.clientWidth, b = $$(`button[data-n="${who}"]`, row).find(x => { const r = x.getBoundingClientRect(), c = r.left + r.width / 2; return c > 0 && c < wide; });
    if (b) return point(b);
    who = null; out.setAttribute('aria-live', 'off'); out.textContent = hint; out.classList.add('hint'); out.style.left = 0; $$('button', row).forEach(x => x.setAttribute('aria-pressed', 'false'));
  };
  const openRow = b => {   // in the class photo: the cloud moves between the rows, and the one you tapped stays where it is
    const was = b.getBoundingClientRect().top, wide = getComputedStyle(row).gridTemplateColumns.split(' ').length;
    row.insertBefore(talk, $$('button', row)[Math.floor(who / wide) * wide]); scrollBy({ top: b.getBoundingClientRect().top - was, behavior: 'instant' });
  };
  const show = (b, i) => {
    who = i; $$('button', row).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', x.dataset.n == i); }); void row.offsetWidth; b.classList.add('on');
    const [, name, rating, says, about] = BOTS[i];
    out.setAttribute('aria-live', 'polite'); out.classList.remove('hint', 'on');
    out.replaceChildren(el('b', { textContent: name }), `, level ${i + 1}, rated about ${rating}.${bio ? ' ' + about : ''}`, el('br'), `“${says}”`);
    if (bio) openRow(b); point(b); void out.offsetWidth; out.classList.add('on');
  };
  addEventListener('resize', () => { if (who === null) return; const b = $$('button', row)[who]; if (bio) { openRow(b); point(b); } else follow(); });
  const add = (i, copy) => {
    const b = el('button', { type: 'button', title: BOTS[i][1] }, el('img', { src: `img/bots/${BOTS[i][0]}.webp`, alt: BOTS[i][1], loading: 'lazy', width: 200, height: BOTS[i][5] }));
    b.style.setProperty('--i', i % 20); b.dataset.n = i; b.setAttribute('aria-pressed', 'false');
    if (copy) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
    b.addEventListener('click', () => show(b, i)); track.append(b);
  };
  BOTS.forEach((_, i) => add(i));
  if (bio) { row.prepend(talk); return; }
  if (calm) { row.classList.add('still'); return; }

  // They walk by for ever. The line isn't a scroll box, so the page scrolls as usual when the pointer is over it.
  BOTS.forEach((_, i) => add(i, true));
  let at = 0, last = 0, rest = 0, near = false, push = 0, hold = null, dragged = false;
  new IntersectionObserver(l => near = l[0].isIntersecting).observe(row);
  const stop = ms => rest = Math.max(rest, performance.now() + ms), half = () => track.children[20].offsetLeft - track.children[0].offsetLeft;
  const put = () => { const h = half(); at = (at % h + h) % h; track.style.transform = `translate3d(${-at}px,0,0)`; follow(); };
  row.addEventListener('pointermove', e => {
    stop(1200); if (hold === null) return;
    const d = hold - e.clientX; if (!dragged && Math.abs(d) < 7) return;
    if (!dragged) { dragged = true; row.setPointerCapture(e.pointerId); }
    hold = e.clientX; push = d; at += d; put();
  });
  row.addEventListener('pointerdown', e => { hold = e.clientX; dragged = false; push = 0; stop(6000); });
  const letGo = () => hold = null; row.addEventListener('pointerup', letGo); row.addEventListener('pointercancel', letGo);
  row.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  row.addEventListener('dragstart', e => e.preventDefault());
  row.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); stop(2500); at += e.deltaX; put(); }, { passive: false });   // only a clearly sideways swipe moves the line
  row.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; stop(8000); const r = e.target.getBoundingClientRect(); if (r.left < 20 || r.right > innerWidth - 20) { at += r.left - innerWidth / 2 + r.width / 2; put(); } });
  const step = t => {
    const dt = Math.min(50, t - last); last = t;
    if (near && hold === null) {
      if (Math.abs(push) > .3) { at += push; push *= .93; put(); } else if (t > rest) { at += dt * .035; put(); }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// ---------------------------------------------------------------- the board: you move, Rex explains
const DEMO = {"pawn": {"fen": "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", "last": "c6d4", "moves": [{"san": "Nxe5", "uci": "f3e5", "q": "Mistake", "head": "Mistake.", "state": "The position is about equal.", "why": "It lets the opponent play Qg5, which goes after your knight on e5. Better was Nxd4, which keeps your advantage.", "better": "Nxd4", "reply": "Qg5", "ruci": "d8g5", "rsay": "I'm threatening your knight on e5. My queen gets more room there.", "label": "Take the free pawn"}, {"san": "Nxd4", "uci": "f3d4", "q": "Best", "head": "Best move.", "state": "You're slightly better (+1.0).", "why": "You trade knights. If exd4, your next step could be O-O: castling tucks your king away and brings the rook toward the center.", "better": "", "reply": "exd4", "ruci": "e5d4", "rsay": "I'm taking back, so we've traded knights.", "label": "Trade the knights"}, {"san": "O-O", "uci": "e1g1", "q": "Good", "head": "Good move.", "state": "You're slightly better (+0.6).", "why": "Castling tucks your king away and brings the rook toward the center. If Nxf3+, take back with Qxf3.", "better": "", "reply": "Nxf3+", "ruci": "d4f3", "rsay": "Let's trade knights. Check!", "label": "Castle"}], "bot": "lena", "name": "Lena", "level": 8, "rating": 1400, "hello": "I left that pawn there on purpose. Probably.", "ask": "You play White. What is your move?"}, "queen": {"fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", "last": "f1c4", "moves": [{"san": "Nf6", "uci": "g8f6", "q": "Blunder", "head": "Blunder.", "state": "The opponent has a forced checkmate.", "why": "It allows checkmate: Qxf7#. Better was g6: it stops the opponent's threat of checkmate.", "better": "g6", "reply": "Qxf7#", "ruci": "h5f7", "rsay": "Checkmate!", "label": "Attack the queen"}, {"san": "g6", "uci": "g7g6", "q": "Best", "head": "Best move.", "state": "The position is about equal.", "why": "It stops the opponent's threat of checkmate. It threatens to win the queen on h5. If Qe2, your next step could be Nd4: it attacks the queen on e2.", "better": "", "reply": "Qe2", "ruci": "h5e2", "rsay": "Finding a new square for my queen.", "label": "Push the g-pawn"}, {"san": "Qe7", "uci": "d8e7", "q": "Good", "head": "Good move.", "state": "The position is about equal.", "why": "It stops the opponent's threat of checkmate. Your queen is more active: it can go to 9 squares instead of 4. If Qd1, your next step could be Qg5: it attacks the pawn on g2.", "better": "", "reply": "Qd1", "ruci": "h5d1", "rsay": "I like my queen on d1.", "label": "Guard with the queen"}], "bot": "hana", "name": "Hana", "level": 6, "rating": 1200, "hello": "Kings belong under attack.", "ask": "You play Black, and the white queen is out early. What is your move?"}, "fork": {"fen": "r1bqkb1r/pppp1pp1/2n2n1p/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5", "last": "h7h6", "moves": [{"san": "Nf3", "uci": "g5f3", "q": "Blunder", "head": "Blunder.", "state": "You're clearly worse (-1.4).", "why": "The opponent can take your pawn on e4 with Nxe4 for free. Better was Nxf7, which wins the pawn.", "better": "Nxf7", "reply": "Nxe4", "ruci": "f6e4", "rsay": "A free pawn! I'm taking it.", "label": "Go back to safety"}, {"san": "Nxf7", "uci": "g5f7", "q": "Best", "head": "Best move.", "state": "You're winning (+4.6).", "why": "You win a pawn for free. Your knight attacks the queen and rook at the same time: a fork. If Na5, your next step could be Nxd8: you take a queen and come out ahead in the exchange.", "better": "", "reply": "Na5", "ruci": "c6a5", "rsay": "My knight goes to a5.", "label": "Jump into the enemy camp"}, {"san": "d3", "uci": "d2d3", "q": "Blunder", "head": "Blunder.", "state": "You're losing (-3.2).", "why": "Your knight on g5 was already under attack, and now hxg5 takes it. You get only a pawn for it. Better was Nxf7, which wins the pawn.", "better": "Nxf7", "reply": "hxg5", "ruci": "h6g5", "rsay": "I'm taking your knight, and the exchange favors me.", "label": "Protect the knight"}], "bot": "gus", "name": "Gus", "level": 5, "rating": 1050, "hello": "Let's have a nice, normal game.", "ask": "You play White, and your knight is under attack. What is your move?"}};
const TONE = { Best: 'good', Excellent: 'good', Good: 'good', Inaccuracy: 'soso', Mistake: 'bad', Blunder: 'worst' };
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
$$('.demo').forEach(box => {
  const board = $('.board', box), panel = $('.panel', box), dog = $('.coach .rex', box), pick = $('.pick', box), says = $('.says', box), who = $('.who', box), text = $('.coach .text', box), tabs = $$('.tabs button', box.parentNode);
  let game, men, tried, run = 0, flip = false;
  const spot = s => { const x = s.charCodeAt(0) - 97, y = 8 - s[1]; return flip ? [7 - x, 7 - y] : [x, y]; };
  const put = (e, s) => { const [x, y] = spot(s); e.style.setProperty('--x', x); e.style.setProperty('--y', y); return e; };
  const marks = (k, ...at) => { $$('.' + k.split(' ').join('.'), board).forEach(e => e.remove()); at.forEach(s => board.prepend(put(el('div', { className: k }), s))); };
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const speak = (t, move) => { says.replaceChildren(el('span', {}, ...(move ? [el('b', { textContent: move + '. ' })] : []), t)); says.classList.remove('new'); void says.offsetWidth; says.classList.add('new'); };

  const lay = () => {
    men = {}; board.replaceChildren();
    game.fen.split(' ')[0].split('/').forEach((row, y) => { let x = 0; for (const c of row) { if (c > '0' && c < '9') { x += +c; continue; }
      const s = String.fromCharCode(97 + x++) + (8 - y), white = c < 'a';
      board.append(men[s] = put(el('img', { src: `img/pieces/${white ? 'w' : 'b'}${c.toUpperCase()}.webp`, alt: '', draggable: false }), s)); } });
    marks('mark', game.last.slice(0, 2), game.last.slice(2, 4));
  };
  const move = u => {
    const a = u.slice(0, 2), b = u.slice(2, 4), m = men[a]; if (men[b]) { const g = men[b]; g.classList.add('gone'); setTimeout(() => g.remove(), 450); }
    m.classList.add('up'); setTimeout(() => m.classList.remove('up'), 450); men[b] = put(m, b); delete men[a];
    if (u === 'e1g1' && m.src.includes('wK')) { men.f1 = put(men.h1, 'f1'); delete men.h1; }
    marks('mark', a, b);
  };
  const goals = () => game.moves.forEach((m, i) => { const to = m.uci.slice(2, 4), g = put(el('div', { className: men[to] ? 'goal take' : 'goal' }), to); g.addEventListener('click', () => play(i)); board.append(g); });

  const start = again => {
    run++; panel.classList.remove('done'); flip = game.fen.split(' ')[1] === 'b'; lay(); goals(); mood(dog, 'think');
    $('img', who).src = `img/bots/${game.bot}.face.webp`; $('b', who).textContent = game.name; $('small', who).textContent = `Level ${game.level}, rated about ${game.rating}`;
    speak(game.hello);
    pick.replaceChildren(el('p', { textContent: game.ask }), ...game.moves.map((m, i) => {
      const b = el('button', { type: 'button' }, m.label, el('span', { textContent: m.san })); if (tried.has(i)) b.dataset.seen = '';
      b.addEventListener('click', () => play(i));
      const hint = () => marks('mark see', m.uci.slice(0, 2), m.uci.slice(2, 4)), off = () => marks('mark see');
      b.addEventListener('pointerenter', hint); b.addEventListener('focus', hint); b.addEventListener('pointerleave', off); b.addEventListener('blur', off); return b; }));
    text.replaceChildren(el('h3', { textContent: again ? 'Same position, new try.' : 'Your turn.' }), el('p', { textContent: again ? 'What would you play now?' : 'Pick any move. I’ll tell you what I think of it, and there is no penalty for a bad one.' }));
  };
  const play = async i => {
    const m = game.moves[i], me = ++run; tried.add(i);
    $$('.goal', board).forEach(g => g.remove()); marks('mark see');
    $$('button', pick).forEach((b, k) => { b.disabled = true; b.classList.toggle('chosen', k === i); });
    panel.classList.add('done'); move(m.uci); mood(dog, 'think'); await wait(650); if (me !== run) return;
    const tone = TONE[m.q]; mood(dog, tone === 'good' ? 'happy' : tone === 'soso' ? 'think' : 'worried');
    text.replaceChildren(el('h3', { className: tone, textContent: `${m.head.replace(/\.$/, '')}: ${m.san}` }), el('p', { textContent: m.why }));
    const small = matchMedia('(max-width: 700px)').matches, show = () => { if (small) $('.coach', box).scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' }); }; show();
    await wait(1700); if (me !== run) return;
    if (m.ruci) { move(m.ruci); speak(m.rsay, m.reply); }
    await wait(500); if (me !== run) return;
    const next = el('button', { type: 'button', textContent: tried.size < game.moves.length ? 'Try another move' : 'Start again' });
    next.addEventListener('click', () => { if (tried.size === game.moves.length) tried.clear(); start(true); $('button', pick).focus({ preventScroll: true }); }); text.append(next); show();
  };
  const open = k => { game = DEMO[k]; tried = new Set(); tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.k === k)); start(false); };
  tabs.forEach(t => t.addEventListener('click', () => open(t.dataset.k)));
  open(box.dataset.k);
});

// ---------------------------------------------------------------- the phone that changes while you read
$$('.tour').forEach(tour => {
  const shots = $$('.glass img', tour), steps = $$('.step', tour);
  const o = new IntersectionObserver(l => l.forEach(x => { if (!x.isIntersecting) return; const i = steps.indexOf(x.target); steps.forEach((s, k) => s.classList.toggle('now', k === i)); shots.forEach((s, k) => s.classList.toggle('now', k === i)); }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => o.observe(s));
});

// ---------------------------------------------------------------- the squares light up under the pointer
$$('.squares').forEach(area => {
  const lit = el('i', { className: 'lit' }); area.prepend(lit);
  if (!calm) area.addEventListener('pointermove', ev => { const b = area.getBoundingClientRect(), s = 110; lit.style.transform = `translate(${Math.floor((ev.clientX - b.left) / s) * s}px,${Math.floor((ev.clientY - b.top) / s) * s}px)`; lit.style.opacity = 1; }, { passive: true });
  area.addEventListener('pointerleave', () => lit.style.opacity = 0);
});
