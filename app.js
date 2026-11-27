'use strict';
/* Word Garden — a calm sensory word game for non-speaking (and minimally speaking) children.
   Design rules: no timers on the child, no fail sounds, no scores, every tap answered with
   voice + soft sound, predictable layout, grown-up controls behind a press-and-hold. */
(() => {

// ---------------------------------------------------------------- vocabulary
// k = Fitzgerald Key word type (colour): person, verb, noun, desc, social, misc
const VOCAB = [
  { id: 'core', label: 'Core', icon: '⭐', words: [
    { w: 'more', e: '➕', k: 'misc' },   { w: 'stop', e: '✋', k: 'social' },
    { w: 'help', e: '🙋', k: 'social' }, { w: 'all done', e: '👐', k: 'social' },
    { w: 'yes', e: '👍', k: 'social' },  { w: 'no', e: '👎', k: 'social' },
    { w: 'go', e: '🟢', k: 'verb' },     { w: 'please', e: '🙏', k: 'social' } ] },
  { id: 'food', label: 'Food', icon: '🍎', words: [
    { w: 'apple', e: '🍎' }, { w: 'banana', e: '🍌' }, { w: 'water', e: '💧' }, { w: 'milk', e: '🥛' },
    { w: 'cookie', e: '🍪' }, { w: 'bread', e: '🍞' }, { w: 'juice', e: '🧃' }, { w: 'grapes', e: '🍇' } ] },
  { id: 'animals', label: 'Animals', icon: '🐶', words: [
    { w: 'dog', e: '🐶' }, { w: 'cat', e: '🐱' }, { w: 'fish', e: '🐟' }, { w: 'bird', e: '🐦' },
    { w: 'cow', e: '🐮' }, { w: 'duck', e: '🦆' }, { w: 'horse', e: '🐴' }, { w: 'frog', e: '🐸' } ] },
  { id: 'feelings', label: 'Feelings', icon: '😊', words: [
    { w: 'happy', e: '😊' }, { w: 'sad', e: '😢' }, { w: 'angry', e: '😠' }, { w: 'tired', e: '🥱' },
    { w: 'scared', e: '😨' }, { w: 'calm', e: '😌' }, { w: 'sick', e: '🤒' }, { w: 'hurt', e: '🤕' } ] },
  { id: 'actions', label: 'Actions', icon: '🏃', words: [
    { w: 'eat', e: '🍽️' }, { w: 'drink', e: '🥤' }, { w: 'play', e: '🪁' }, { w: 'sleep', e: '😴' },
    { w: 'wash', e: '🧼' }, { w: 'jump', e: '🤸' }, { w: 'hug', e: '🤗' }, { w: 'walk', e: '🚶' } ] },
  { id: 'things', label: 'Things', icon: '⚽', words: [
    { w: 'ball', e: '⚽' }, { w: 'book', e: '📖' }, { w: 'car', e: '🚗' }, { w: 'blocks', e: '🧱' },
    { w: 'music', e: '🎵' }, { w: 'bath', e: '🛁' }, { w: 'bed', e: '🛏️' }, { w: 'shoes', e: '👟' } ] },
];
const DEFAULT_K = { food: 'noun', animals: 'noun', things: 'noun', feelings: 'desc', actions: 'verb', core: 'misc' };
VOCAB.forEach(c => c.words.forEach(w => { w.k = w.k || DEFAULT_K[c.id]; w.cat = c.id; }));

// Mo: the friendly garden creature in Feed Me. Simple shapes, soft colours, no scary teeth.
const MO_SVG = `<svg class="mo" viewBox="0 0 200 200" role="button" aria-label="Mo">
  <ellipse cx="100" cy="191" rx="62" ry="7" fill="rgba(0,0,0,.08)"/>
  <g class="mo-body">
    <path d="M100 50 C 96 28 108 12 130 8 C 128 28 118 42 100 50Z" fill="#5f9c86"/>
    <path d="M100 40 C 158 40 184 84 184 128 C 184 170 150 188 100 188 C 50 188 16 170 16 128 C 16 84 42 40 100 40Z" fill="#8cc98a"/>
    <ellipse cx="100" cy="150" rx="52" ry="32" fill="#b9e0b2"/>
    <g class="mo-eye"><circle cx="72" cy="100" r="12" fill="#2f3a33"/><circle cx="76" cy="96" r="4" fill="#fff"/></g>
    <g class="mo-eye"><circle cx="128" cy="100" r="12" fill="#2f3a33"/><circle cx="132" cy="96" r="4" fill="#fff"/></g>
    <circle cx="54" cy="124" r="10" fill="#f3a5b8" opacity=".6"/><circle cx="146" cy="124" r="10" fill="#f3a5b8" opacity=".6"/>
    <ellipse class="mo-mouth" cx="100" cy="128" rx="16" ry="6" fill="#6b3442"/>
  </g>
</svg>`;

const STARTERS = [
  { w: 'I want', e: '🤲', k: 'person' }, { w: 'I like', e: '💛', k: 'person' },
  { w: 'I feel', e: '💭', k: 'person' }, { w: 'I see', e: '👀', k: 'person' },
  { w: 'I am', e: '🧒', k: 'person' },
];

// ---------------------------------------------------------------- storage
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const DEFAULTS = {
  volume: 0.6, voice: true, rate: 0.85, voiceName: '',
  choices: 2, hintDelay: 5, labels: true, upper: false,
  reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  theme: 'light', haptics: true, name: '',
  cats: { core: true, food: true, animals: true, feelings: true, actions: true, things: true },
};
const S = Object.assign({}, DEFAULTS, store.get('wg-settings', {}));
S.cats = Object.assign({}, DEFAULTS.cats, S.cats || {});
const saveS = () => store.set('wg-settings', S);
const ST = Object.assign({ heard: {}, find: {} }, store.get('wg-stats', {}));
const saveST = () => store.set('wg-stats', ST);

// ---------------------------------------------------------------- helpers
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const findPool = () => {
  const p = VOCAB.filter(c => S.cats[c.id] && c.id !== 'core').flatMap(c => c.words);
  return p.length >= 2 ? p : VOCAB[1].words;
};
const cats = () => VOCAB.filter(c => S.cats[c.id]);

// ---------------------------------------------------------------- voice
let voices = [];
const hasTTS = 'speechSynthesis' in window;
const isUK = v => /^en[-_]GB/i.test(v.lang);
// Devices ship both old robotic voices and modern natural ones; pick the most natural.
// Edge: "Sonia/Libby Online (Natural)", Chrome: "Google UK English", Apple: "Serena/Daniel (Enhanced)".
const QUALITY = [/natural|neural/i, /premium|enhanced/i, /google uk english/i, /siri/i, /online/i, /google/i];
const voiceScore = v => {
  const q = QUALITY.findIndex(r => r.test(v.name));
  return (q < 0 ? 0 : (QUALITY.length - q) * 10)
    + (isUK(v) ? 5 : 0)
    + (/sonia|libby|serena|kate|hazel|uk english female/i.test(v.name) ? 2 : 0);   // calm, clear voices
};
const isNatural = v => voiceScore(v) >= 10;
// English voices only, best first.
function loadVoices() { if (hasTTS) voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a)); }
if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
// Online voices go silent with no internet, so fall back to one built into the device.
const bestVoice = () => voices.find(v => navigator.onLine || v.localService) || voices[0];
function say(text, { queue = false } = {}) {
  if (!S.voice || !hasTTS) return;
  if (!queue) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = S.rate; u.pitch = 1; u.volume = Math.max(0.3, S.volume);
  // The grown-up's chosen voice, otherwise the most natural one available.
  const chosen = voices.find(x => x.name === S.voiceName);
  const v = (chosen && (navigator.onLine || chosen.localService)) ? chosen : bestVoice();
  if (v) u.voice = v;
  u.lang = v ? v.lang : 'en-GB';
  speechSynthesis.speak(u);
}
const hush = () => { if (hasTTS) speechSynthesis.cancel(); };

// ---------------------------------------------------------------- sound (soft synth tones, no samples)
let ac;
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur = 0.7, gain = 0.12, { type = 'sine', slideTo, attack = 0.02 } = {}) {
  if (S.volume <= 0) return;
  const a = audio(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * S.volume), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]; // C major pentatonic: nothing ever clashes
const chime = i => { const f = PENTA[i % PENTA.length]; tone(f, 0.9, 0.1); tone(f * 2, 0.5, 0.025); };
const popSound = () => tone(720, 0.14, 0.12, { slideTo: 260 });
const success = () => [0, 2, 4].forEach((n, i) => setTimeout(() => chime(n), i * 140));
const buzz = (ms = 12) => { if (S.haptics && navigator.vibrate) navigator.vibrate(ms); };

// ---------------------------------------------------------------- stats (for grown-ups only)
function countHeard(w) { ST.heard[w] = (ST.heard[w] || 0) + 1; saveST(); }

// ---------------------------------------------------------------- shared UI bits
function card(word) {
  const b = el('button', 'card k-' + word.k);
  b.dataset.w = word.w;
  b.setAttribute('aria-label', word.w);
  b.innerHTML = `<span class="emoji" aria-hidden="true">${word.e}</span>${S.labels ? `<span class="label">${word.w}</span>` : ''}`;
  return b;
}
function ripple(node, e) {
  const r = node.getBoundingClientRect();
  const x = e && e.clientX ? e.clientX - r.left : r.width / 2;
  const y = e && e.clientY ? e.clientY - r.top : r.height / 2;
  const s = el('span', 'ripple'); s.style.left = x + 'px'; s.style.top = y + 'px';
  node.append(s); setTimeout(() => s.remove(), 850);
}
function bounce(node) { node.classList.remove('tapped'); void node.offsetWidth; node.classList.add('tapped'); }
function sparkle(node, ch = '✦', count = 10) {
  const r = node.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2, d = r.width * 0.75;
    const s = el('span', 'spark', ch);
    s.style.left = cx + 'px'; s.style.top = cy + 'px';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.append(s); setTimeout(() => s.remove(), 950);
  }
}
// Ignore rapid repeat taps on the same thing (children often tap many times quickly).
function guard(node, ms = 450) { const now = performance.now(); if (node._t && now - node._t < ms) return true; node._t = now; return false; }

function holdButton(btn, ms, onDone) {
  let t0, raf;
  const cancel = () => { cancelAnimationFrame(raf); btn.style.setProperty('--p', 0); };
  const step = () => {
    const p = Math.min(1, (performance.now() - t0) / ms);
    btn.style.setProperty('--p', p);
    if (p >= 1) { cancel(); onDone(); } else raf = requestAnimationFrame(step);
  };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(step); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, cancel));
}

function topbar(title, isHome = false) {
  const bar = el('div', 'topbar');
  if (isHome) {
    const gear = el('button', 'icon-btn gear', '⚙️');
    gear.setAttribute('aria-label', 'Grown-up settings (press and hold)');
    holdButton(gear, 1800, openSettings);
    bar.append(gear);
  } else {
    const h = el('button', 'icon-btn', '🏠');
    h.setAttribute('aria-label', 'Home');
    h.onclick = () => { say('home'); go('home'); };
    bar.append(h);
  }
  bar.append(el('div', 'title', title));
  const calm = el('button', 'icon-btn', '🌙');
  calm.setAttribute('aria-label', 'Calm break');
  calm.onclick = openCalm;
  bar.append(calm);
  return bar;
}
function catTabs(list, activeId, onPick) {
  const row = el('div', 'tabs');
  list.forEach(c => {
    const t = el('button', 'tab' + (c.id === activeId ? ' active' : ''), `<span class="emoji">${c.icon}</span><span class="label">${c.label}</span>`);
    t.onclick = () => { row.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t)); say(c.label); chime(hash(c.id)); onPick(c.id); };
    row.append(t);
  });
  return row;
}

// ---------------------------------------------------------------- router
const app = $('#app');
let cleanups = [], current = 'home';
const later = (fn, ms) => { const id = setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); return id; };
const every = (fn, ms) => { const id = setInterval(fn, ms); cleanups.push(() => clearInterval(id)); return id; };
function go(screen) {
  cleanups.forEach(f => f()); cleanups = [];
  app.innerHTML = '';
  current = screen;
  SCREENS[screen]();
}

// ---------------------------------------------------------------- screens
const SCREENS = {
  home() {
    app.append(topbar(S.name ? `${S.name}'s Garden` : 'Word Garden', true));
    const tiles = el('div', 'tiles');
    [['explore', 'Look & Listen', '👀', '#bfe0bd'], ['find', 'Find It', '🔍', '#f4c6a0'],
     ['feed', 'Feed Me', '😋', '#f2e2a0'],
     ['bubbles', 'Bubbles', '🫧', '#b9d3ef'], ['talk', 'Talk', '💬', '#efc1d3']].forEach(([id, label, e, c]) => {
      const b = el('button', 'tile', `<span class="emoji" aria-hidden="true">${e}</span><span class="tile-label">${label}</span>`);
      b.style.setProperty('--tc', c);
      b.onclick = () => { chime(hash(id)); buzz(); say(label); go(id); };
      tiles.append(b);
    });
    app.append(tiles);
  },

  // Free exploration: tap any picture, hear the word. Nothing to get wrong.
  explore() {
    const list = cats();
    let cur = list[0];
    app.append(topbar('Look & Listen'));
    const grid = el('div', 'grid');
    app.append(catTabs(list, cur.id, id => { cur = list.find(c => c.id === id); render(); }), grid);
    function render() {
      grid.innerHTML = '';
      cur.words.forEach(word => {
        const c = card(word);
        c.addEventListener('click', e => {
          if (guard(c)) return;
          say(word.w); chime(hash(word.w)); buzz(); ripple(c, e); bounce(c); countHeard(word.w);
        });
        grid.append(c);
      });
    }
    render();
  },

  // Receptive language with errorless learning: hear a word, touch the picture.
  // Wrong taps just fade that card and name it; the right card glows as a hint.
  find() {
    app.append(topbar('Find It'));
    const prompt = el('button', 'prompt');
    const grid = el('div', 'grid find-grid');
    const garden = el('div', 'garden');
    garden.setAttribute('aria-label', 'Your garden');
    app.append(prompt, grid, garden);

    const FL = ['🌷', '🌼', '🌸', '🌻', '🌺'];
    let target = null, last = null, wrong = 0, locked = false, hintT = null, flowers = 0;
    const promptText = t => (t.k === 'noun' ? `Find the ${t.w}` : `Find ${t.w}`);
    const speakPrompt = () => say(promptText(target));
    cleanups.push(() => clearTimeout(hintT));

    function renderGarden() {
      garden.innerHTML = '';
      for (let i = 0; i < FL.length; i++) garden.append(el('span', 'plot' + (i < flowers ? ' grown' : ''), i < flowers ? FL[i] : '🌱'));
    }
    function showHint() { const c = grid.querySelector(`[data-w="${CSS.escape(target.w)}"]`); if (c) c.classList.add('hint'); }
    function scheduleHint() {
      clearTimeout(hintT);
      if (S.hintDelay === 0) showHint();
      else if (S.hintDelay > 0) hintT = setTimeout(showHint, S.hintDelay * 1000);
    }
    function round() {
      locked = false; wrong = 0;
      const pool = findPool();
      let t; do { t = pick(pool); } while (pool.length > 1 && last && t.w === last.w);
      target = last = t;
      const n = Math.min(S.choices, pool.length);
      const opts = shuffle([t, ...shuffle(pool.filter(x => x.w !== t.w)).slice(0, n - 1)]);
      prompt.innerHTML = `<span class="ear" aria-hidden="true">👂</span><span>Find${S.labels ? ` <b>${t.w}</b>` : ''}</span>`;
      grid.style.setProperty('--cols', n);
      grid.innerHTML = '';
      opts.forEach(w => { const c = card(w); c.onclick = e => choose(w, c, e); grid.append(c); });
      later(speakPrompt, 350);
      scheduleHint();
    }
    function choose(w, c, e) {
      if (locked) return;
      ripple(c, e); buzz();
      if (w.w === target.w) {
        locked = true; clearTimeout(hintT);
        c.classList.remove('hint'); c.classList.add('right');
        grid.querySelectorAll('.card').forEach(x => { if (x !== c) x.classList.add('fade'); });
        success(); sparkle(c); say(`Yes! ${target.w}`);
        const rec = ST.find[target.w] || (ST.find[target.w] = { n: 0, first: 0 });
        rec.n++; if (wrong === 0) rec.first++; saveST();
        flowers++; renderGarden();
        if (flowers >= FL.length) {
          later(() => { garden.classList.add('bloom'); [0, 1, 2, 3, 4, 5].forEach((n, i) => setTimeout(() => chime(n), i * 160)); say('Your garden is growing!'); }, 1300);
          later(() => { flowers = 0; garden.classList.remove('bloom'); renderGarden(); round(); }, 4600);
        } else later(round, 2100);
      } else {
        if (c.classList.contains('dim')) return;
        wrong++;
        c.classList.add('dim');
        say(w.w);                                   // name what they touched — still language input
        later(() => say(promptText(target), { queue: true }), 150);
        if (S.hintDelay >= 0) showHint();
      }
    }
    prompt.onclick = () => { if (target) speakPrompt(); };
    renderGarden(); round();
  },

  // Cause and effect plus request modelling: Mo asks "I want apple". The child drags (or just
  // taps) any food to Mo. Mo happily eats anything; the food he asked for earns an extra celebration.
  feed() {
    app.append(topbar('Feed Me'));
    const stage = el('div', 'stage');
    stage.innerHTML = `<button class="want" aria-label="What Mo wants"></button>${MO_SVG}`;
    const tray = el('div', 'tray');
    app.append(stage, tray);
    const mo = $('.mo', stage), mouth = $('.mo-mouth', stage), want = $('.want', stage);
    const foods = VOCAB.find(c => c.id === 'food').words;
    let wanted = null, busy = false;

    const flash = (cls, ms) => { mo.classList.remove(cls); void mo.getBoundingClientRect(); mo.classList.add(cls); later(() => mo.classList.remove(cls), ms); };
    const overMo = (x, y) => { const r = mo.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; };
    const center = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const place = (g, x, y) => { g.style.left = x + 'px'; g.style.top = y + 'px'; };

    function newWant() {
      wanted = pick(foods.filter(f => !wanted || f.w !== wanted.w));
      want.innerHTML = `<span class="emoji" aria-hidden="true">${wanted.e}</span>${S.labels ? `<span class="label">${wanted.w}</span>` : ''}`;
      want.classList.remove('pop'); void want.offsetWidth; want.classList.add('pop');
      tray.innerHTML = '';
      shuffle([wanted, ...shuffle(foods.filter(f => f.w !== wanted.w)).slice(0, 3)]).forEach(f => tray.append(makeFood(f)));
      later(() => say(`I want ${wanted.w}`), 450);
      busy = false;
    }
    function makeFood(f) {
      const b = card(f);
      b.classList.add('food');
      b.addEventListener('pointerdown', e => startDrag(e, b, f));
      return b;
    }
    function startDrag(e, b, f) {
      if (busy || b.classList.contains('lifted')) return;
      e.preventDefault();
      say(f.w); chime(hash(f.w)); buzz();
      const r = b.getBoundingClientRect();
      const ghost = b.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
      place(ghost, e.clientX, e.clientY);
      document.body.append(ghost);
      b.classList.add('lifted');
      mo.classList.add('open');
      const sx = e.clientX, sy = e.clientY;
      let moved = false;
      const move = ev => {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 14) moved = true;
        place(ghost, ev.clientX, ev.clientY);
        mo.classList.toggle('near', overMo(ev.clientX, ev.clientY));
      };
      const up = ev => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (ev.type !== 'pointercancel' && (!moved || overMo(ev.clientX, ev.clientY))) {
          // A plain tap also works: the food flies to Mo by itself (dragging is hard for many kids).
          busy = true;
          ghost.classList.add('fly');
          const [mx, my] = center(mouth);
          requestAnimationFrame(() => { place(ghost, mx, my); ghost.classList.add('small'); });
          setTimeout(() => { ghost.remove(); eat(f, b); }, 480);
        } else {
          ghost.classList.add('fly');
          const [bx, by] = center(b);
          requestAnimationFrame(() => place(ghost, bx, by));
          setTimeout(() => { ghost.remove(); b.classList.remove('lifted'); }, 480);
          mo.classList.remove('open', 'near');
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }
    function eat(f, b) {
      mo.classList.remove('open', 'near');
      flash('chomp', 950);
      [0, 180, 360].forEach(ms => later(() => tone(196, 0.09, 0.09, { type: 'triangle' }), ms));
      buzz(25); countHeard(f.w);
      if (f.w === wanted.w) {
        later(() => { success(); flash('happy', 1300); sparkle(mo, '💚', 8); say(`Yum! ${f.w}! Thank you!`); }, 500);
        later(newWant, 2800);
      } else {
        later(() => say(`Mmm, ${f.w}!`), 450);
        later(() => { b.classList.remove('lifted'); busy = false; say(`I want ${wanted.w}`, { queue: true }); }, 1300);
      }
    }
    mo.addEventListener('pointerdown', () => { if (busy) return; flash('giggle', 600); tone(880, 0.25, 0.07, { slideTo: 1320 }); say(pick(['Hee hee!', 'Hi!', 'That tickles!'])); });
    want.onclick = () => { if (wanted) say(`I want ${wanted.w}`); };
    later(() => say("Hi! I'm Mo. I'm hungry!"), 300);
    later(newWant, 1900);
  },

  // Pure sensory play: slow bubbles carry pictures; pop one to hear its word.
  bubbles() {
    app.append(topbar('Bubbles'));
    const pond = el('div', 'pond');
    pond.append(el('div', 'pond-hint', 'Touch the bubbles'));
    app.append(pond);
    const pool = findPool();
    const MAX = S.reduceMotion ? 5 : 7;

    function spawn() {
      if (pond.querySelectorAll('.bubble:not(.popping)').length >= MAX) return;
      const w = pick(pool), size = Math.round(rand(110, 170));
      const W = pond.clientWidth, H = pond.clientHeight;
      const b = el('div', 'bubble k-' + w.k, `<span class="emoji" aria-hidden="true">${w.e}</span>`);
      b.setAttribute('role', 'button'); b.setAttribute('aria-label', w.w);
      b.style.width = b.style.height = size + 'px';
      b.style.setProperty('--size', size + 'px');
      b.style.left = rand(8, Math.max(9, W - size - 8)) + 'px';
      if (S.reduceMotion) {
        b.classList.add('still');
        b.style.top = rand(10, Math.max(11, H - size - 50)) + 'px';
      } else {
        b.style.setProperty('--dur', rand(12, 17).toFixed(1) + 's');
        b.style.setProperty('--sway', rand(-45, 45).toFixed(0) + 'px');
        b.style.setProperty('--rise', -(H + size + 40) + 'px');
        b.addEventListener('animationend', ev => { if (ev.animationName === 'rise') b.remove(); });
      }
      b.addEventListener('pointerdown', e => { e.stopPropagation(); popBubble(b, w); });
      pond.append(b);
    }
    function popBubble(b, w) {
      if (b.classList.contains('popping')) return;
      const pr = pond.getBoundingClientRect(), r = b.getBoundingClientRect();
      const tf = getComputedStyle(b).transform;
      b.style.transform = tf === 'none' ? '' : tf;
      b.style.animation = 'none';
      void b.offsetWidth;
      b.classList.add('popping');
      b.style.transform = (tf === 'none' ? '' : tf + ' ') + 'scale(1.45)';
      popSound(); later(() => chime(hash(w.w)), 90); buzz(18);
      say(w.w); countHeard(w.w);
      const fw = el('div', 'float-word', S.labels ? w.w : w.e);
      fw.style.left = (r.left - pr.left + r.width / 2) + 'px';
      fw.style.top = (r.top - pr.top + r.height / 2) + 'px';
      pond.append(fw);
      setTimeout(() => fw.remove(), 1500);
      setTimeout(() => b.remove(), 400);
      if (S.reduceMotion) later(spawn, 900);
    }
    // Touching the water itself makes a ripple and a note (higher on the right).
    pond.addEventListener('pointerdown', e => {
      const pr = pond.getBoundingClientRect();
      const rp = el('span', 'pond-ripple');
      rp.style.left = (e.clientX - pr.left) + 'px'; rp.style.top = (e.clientY - pr.top) + 'px';
      pond.append(rp); setTimeout(() => rp.remove(), 1250);
      tone(PENTA[Math.min(5, Math.floor(((e.clientX - pr.left) / pr.width) * 6))] / 2, 1.1, 0.08);
    });
    [0, 700, 1400].forEach(ms => later(spawn, ms));
    every(spawn, 1900);
  },

  // AAC-style sentence builder: "I want" + "apple" → spoken sentence.
  talk() {
    app.append(topbar('Talk'));
    const wrap = el('div', 'strip-wrap');
    const strip = el('button', 'strip');
    strip.setAttribute('aria-label', 'Say my sentence');
    const play = el('button', 'icon-btn play', '🔊'); play.setAttribute('aria-label', 'Say it');
    const back = el('button', 'icon-btn', '⌫');     back.setAttribute('aria-label', 'Remove last');
    const clear = el('button', 'icon-btn', '🧹');   clear.setAttribute('aria-label', 'Clear');
    wrap.append(strip, play, back, clear);
    const starters = el('div', 'starters');
    const list = cats();
    let cur = list[0], words = [];
    const grid = el('div', 'grid');
    app.append(wrap, starters, catTabs(list, cur.id, id => { cur = list.find(c => c.id === id); renderGrid(); }), grid);

    function renderStrip() {
      strip.innerHTML = '';
      if (!words.length) { strip.append(el('span', 'placeholder', 'Touch pictures to make a sentence')); return; }
      words.forEach(w => strip.append(el('span', 'chip k-' + w.k, `<span class="emoji" aria-hidden="true">${w.e}</span>${S.labels ? `<span class="label">${w.w}</span>` : ''}`)));
      strip.scrollLeft = strip.scrollWidth;
    }
    function add(w, node, e) {
      if (guard(node)) return;
      say(w.w); chime(hash(w.w)); buzz(); ripple(node, e); bounce(node); countHeard(w.w);
      if (words.length < 6) { words.push(w); renderStrip(); }
    }
    function speakAll() {
      if (!words.length) return;
      say(words.map(w => w.w).join(' '));
      strip.classList.add('speaking');
      later(() => strip.classList.remove('speaking'), 600 + words.length * 450);
    }
    function renderGrid() {
      grid.innerHTML = '';
      cur.words.forEach(w => { const c = card(w); c.addEventListener('click', e => add(w, c, e)); grid.append(c); });
    }
    STARTERS.forEach(w => { const c = card(w); c.addEventListener('click', e => add(w, c, e)); starters.append(c); });
    play.onclick = speakAll; strip.onclick = speakAll;
    back.onclick = () => { words.pop(); renderStrip(); tone(392, 0.3, 0.06); };
    clear.onclick = () => { words = []; renderStrip(); tone(330, 0.4, 0.06); };
    renderStrip(); renderGrid();
  },
};

// ---------------------------------------------------------------- calm corner (available everywhere)
function openCalm() {
  hush();
  const o = el('div', 'overlay calm');
  o.innerHTML = `<button class="icon-btn close" aria-label="Close">✖️</button><div class="breath"></div><div class="breath-text">breathe in</div>`;
  document.body.append(o);
  const txt = $('.breath-text', o);
  let inhale = true;
  const cycle = () => {
    txt.textContent = inhale ? 'breathe in' : 'breathe out';
    tone(inhale ? 196 : 174.61, 3.9, 0.06, { attack: 1.6 });
    inhale = !inhale;
  };
  cycle();
  const iv = setInterval(cycle, 4000);
  $('.close', o).onclick = () => { clearInterval(iv); o.remove(); };
}

// ---------------------------------------------------------------- grown-up settings
function openSettings() {
  hush();
  const o = el('div', 'overlay settings-wrap');
  const p = el('div', 'panel');
  o.append(p);
  document.body.append(o);

  const row = (label, control) => { const r = el('div', 'row'); r.append(el('span', '', label), control); return r; };
  const toggle = (key, after) => {
    const i = el('input'); i.type = 'checkbox'; i.checked = !!S[key];
    i.onchange = () => { S[key] = i.checked; saveS(); applySettings(); after && after(); };
    return i;
  };
  const range = (key, min, max, step) => {
    const i = el('input'); i.type = 'range'; Object.assign(i, { min, max, step }); i.value = S[key];
    i.oninput = () => { S[key] = parseFloat(i.value); saveS(); };
    i.onchange = () => (key === 'rate' ? say('apple') : chime(2));
    return i;
  };
  const seg = (key, options) => {
    const s = el('div', 'seg');
    options.forEach(([val, label]) => {
      const b = el('button', S[key] === val ? 'on' : '', label);
      b.onclick = () => { S[key] = val; saveS(); applySettings(); s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
      s.append(b);
    });
    return s;
  };

  p.append(el('h2', '', 'Grown-up settings'),
    el('p', 'sub', 'Word Garden has no timers, scores, ads or fail sounds. Every touch is answered with the word.'));

  p.append(el('h3', '', 'Child'));
  const nameIn = el('input');
  Object.assign(nameIn, { type: 'text', value: S.name, placeholder: 'e.g. Mia', maxLength: 20 });
  nameIn.oninput = () => { S.name = nameIn.value.trim(); saveS(); };
  p.append(row("Child's name (shown on the home screen)", nameIn));

  p.append(el('h3', '', 'Sound & voice'));
  p.append(row('Sound volume', range('volume', 0, 1, 0.05)));
  p.append(row('Speak words', toggle('voice')));
  const sel = el('select');
  const fillVoices = () => {
    sel.innerHTML = '<option value="">Best available (automatic)</option>' + voices.map(v =>
      `<option value="${v.name}"${v.name === S.voiceName ? ' selected' : ''}>${isNatural(v) ? '★ ' : ''}${v.name}${isNatural(v) ? '' : ' (basic)'}</option>`).join('');
  };
  fillVoices();
  if (hasTTS) speechSynthesis.addEventListener('voiceschanged', fillVoices);
  sel.onchange = () => { S.voiceName = sel.value; saveS(); say('Hello. Apple.'); };
  p.append(row('Voice', sel));
  p.append(row('Speech speed', range('rate', 0.6, 1.2, 0.05)));
  p.append(row('Vibration (tablets)', toggle('haptics')));

  p.append(el('h3', '', 'Look & feel'));
  p.append(row('Show word labels', toggle('labels')));
  p.append(row('CAPITAL letters', toggle('upper')));
  p.append(row('Calm motion (less movement)', toggle('reduceMotion')));
  p.append(row('Theme', seg('theme', [['light', 'Light'], ['dim', 'Dim']])));

  p.append(el('h3', '', 'Find It'));
  p.append(row('Pictures to choose from', seg('choices', [[2, '2'], [3, '3'], [4, '4'], [6, '6']])));
  p.append(row('Glow hint on the right picture', seg('hintDelay', [[0, 'Right away'], [3, 'After 3s'], [6, 'After 6s'], [-1, 'Never']])));

  p.append(el('h3', '', 'Word groups'));
  VOCAB.forEach(c => {
    const i = el('input'); i.type = 'checkbox'; i.checked = S.cats[c.id];
    i.onchange = () => {
      S.cats[c.id] = i.checked;
      if (!Object.values(S.cats).some(Boolean)) { S.cats[c.id] = true; i.checked = true; } // keep at least one
      saveS();
    };
    p.append(row(`${c.icon}  ${c.label}`, i));
  });

  p.append(el('h3', '', 'Progress'));
  const prog = el('div');
  p.append(prog);
  function renderProgress() {
    const heard = Object.entries(ST.heard).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const finds = Object.entries(ST.find).sort((a, b) => b[1].n - a[1].n).slice(0, 12);
    prog.innerHTML =
      '<p><b>Most-touched words</b> (shows what your child is drawn to)</p>' +
      (heard.length ? `<table class="stats"><tr><th>Word</th><th>Touches</th></tr>${heard.map(([w, n]) => `<tr><td>${w}</td><td>${n}</td></tr>`).join('')}</table>` : '<p class="empty">Nothing yet.</p>') +
      '<p><b>Find It</b> (found on the first touch)</p>' +
      (finds.length ? `<table class="stats"><tr><th>Word</th><th>Rounds</th><th>First touch</th></tr>${finds.map(([w, r]) => `<tr><td>${w}</td><td>${r.n}</td><td>${Math.round((r.first / r.n) * 100)}%</td></tr>`).join('')}</table>` : '<p class="empty">Nothing yet.</p>');
  }
  renderProgress();

  const actions = el('div', 'actions');
  const reset = el('button', 'btn ghost', 'Clear progress');
  reset.onclick = () => { if (confirm('Clear all progress? This cannot be undone.')) { ST.heard = {}; ST.find = {}; saveST(); renderProgress(); } };
  const done = el('button', 'btn', 'Done');
  done.onclick = () => { if (hasTTS) speechSynthesis.removeEventListener('voiceschanged', fillVoices); o.remove(); go(current); };
  actions.append(reset, done);
  p.append(actions);
}

function applySettings() {
  document.body.classList.toggle('theme-dim', S.theme === 'dim');
  document.body.classList.toggle('reduce-motion', !!S.reduceMotion);
  document.body.classList.toggle('upper', !!S.upper);
  $('meta[name=theme-color]').setAttribute('content', S.theme === 'dim' ? '#1e2430' : '#f4f1ea');
}

// ---------------------------------------------------------------- boot
document.addEventListener('pointerdown', () => audio(), { once: true });   // browsers need a touch before sound
document.addEventListener('contextmenu', e => e.preventDefault());          // no long-press menus
applySettings();
go('home');
// Offline support (network-first, so updates always show when online).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
