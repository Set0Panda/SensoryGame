'use strict';
/* Word Garden — a calm sensory word game for non-speaking (and minimally speaking) children.
   Design rules: no timers on the child, no fail sounds, no scores, every tap answered with
   voice + soft sound, predictable layout, grown-up controls behind a press-and-hold. */
(() => {

// ---------------------------------------------------------------- vocabulary
// k = Fitzgerald Key word type (colour): person, verb, noun, desc, social, misc
// q = an optional riddle used at the "Think" level of Find It.
const VOCAB = [
  { id: 'core', label: 'Core', icon: '⭐', words: [
    { w: 'more', e: '➕', k: 'misc' },    { w: 'stop', e: '✋', k: 'social' },
    { w: 'help', e: '🙋', k: 'social' },  { w: 'all done', e: '👐', k: 'social' },
    { w: 'yes', e: '👍', k: 'social' },   { w: 'no', e: '👎', k: 'social' },
    { w: 'go', e: '➡️', k: 'verb' },      { w: 'please', e: '🙏', k: 'social' },
    { w: 'again', e: '🔁', k: 'misc' },   { w: 'wait', e: '⏳', k: 'social' },
    { w: 'my turn', e: '☝️', k: 'social' }, { w: 'look', e: '👀', k: 'verb' } ] },
  // Words a grown-up adds (with a photo and/or their own voice). Filled from the device at start-up.
  { id: 'mine', label: 'My Words', icon: '💖', words: [] },
  { id: 'people', label: 'People', icon: '👪', words: [
    { w: 'mum', e: '👩' }, { w: 'dad', e: '👨' }, { w: 'baby', e: '👶' }, { w: 'grandma', e: '👵' },
    { w: 'grandad', e: '👴' }, { w: 'teacher', e: '🧑‍🏫' }, { w: 'friend', e: '🧑‍🤝‍🧑' },
    { w: 'boy', e: '👦' }, { w: 'girl', e: '👧' } ] },
  { id: 'food', label: 'Food', icon: '🍎', words: [
    { w: 'apple', e: '🍎', q: 'Find the red fruit' }, { w: 'banana', e: '🍌', q: 'Find the yellow fruit' },
    { w: 'water', e: '💧' }, { w: 'milk', e: '🥛', q: 'What comes from a cow?' },
    { w: 'biscuit', e: '🍪' }, { w: 'bread', e: '🍞', q: 'What do we make toast with?' },
    { w: 'juice', e: '🧃' }, { w: 'grapes', e: '🍇' }, { w: 'pizza', e: '🍕' }, { w: 'chips', e: '🍟' },
    { w: 'ice cream', e: '🍦', q: 'Find something cold to eat' }, { w: 'cheese', e: '🧀', q: 'What do mice like?' },
    { w: 'egg', e: '🥚', q: 'What does a chicken lay?' }, { w: 'carrot', e: '🥕', q: 'What do rabbits love to eat?' },
    { w: 'strawberry', e: '🍓' }, { w: 'sweets', e: '🍬' } ] },
  { id: 'animals', label: 'Animals', icon: '🐶', words: [
    { w: 'dog', e: '🐶', q: 'Who says woof?' }, { w: 'cat', e: '🐱', q: 'Who says meow?' },
    { w: 'fish', e: '🐟', q: 'Who has fins?' }, { w: 'bird', e: '🐦', q: 'Who can fly and tweet?' },
    { w: 'cow', e: '🐮', q: 'Who says moo?' }, { w: 'duck', e: '🦆', q: 'Who says quack?' },
    { w: 'horse', e: '🐴', q: 'Who says neigh?' }, { w: 'frog', e: '🐸', q: 'Who says ribbit?' },
    { w: 'pig', e: '🐷', q: 'Who says oink?' }, { w: 'sheep', e: '🐑', q: 'Who says baa?' },
    { w: 'lion', e: '🦁', q: 'Who has a big roar?' }, { w: 'elephant', e: '🐘', q: 'Who has a long trunk?' },
    { w: 'monkey', e: '🐵', q: 'Who loves bananas?' }, { w: 'rabbit', e: '🐰', q: 'Who has long ears and hops?' },
    { w: 'bee', e: '🐝', q: 'Who buzzes?' }, { w: 'butterfly', e: '🦋' } ] },
  { id: 'feelings', label: 'Feelings', icon: '😊', words: [
    { w: 'happy', e: '😊' }, { w: 'sad', e: '😢', q: 'Who is crying?' }, { w: 'angry', e: '😠' },
    { w: 'tired', e: '🥱', q: 'Who is yawning?' }, { w: 'scared', e: '😨' }, { w: 'calm', e: '😌' },
    { w: 'sick', e: '🤒', q: 'Who has a temperature?' }, { w: 'hurt', e: '🤕' }, { w: 'excited', e: '🤩' },
    { w: 'silly', e: '🤪' }, { w: 'worried', e: '😟' }, { w: 'surprised', e: '😮' } ] },
  { id: 'actions', label: 'Actions', icon: '🏃', words: [
    { w: 'eat', e: '🍽️' }, { w: 'drink', e: '🥤' }, { w: 'play', e: '🪁' }, { w: 'sleep', e: '😴' },
    { w: 'wash', e: '🧼' }, { w: 'jump', e: '🤸' }, { w: 'hug', e: '🤗' }, { w: 'walk', e: '🚶' },
    { w: 'run', e: '🏃' }, { w: 'swim', e: '🏊' }, { w: 'sing', e: '🎤' }, { w: 'dance', e: '💃' },
    { w: 'draw', e: '🖍️' }, { w: 'brush teeth', e: '🪥' }, { w: 'sit', e: '🪑' }, { w: 'cook', e: '🍳' } ] },
  { id: 'body', label: 'Body', icon: '🖐️', words: [
    { w: 'eyes', e: '👁️', q: 'What do you see with?' }, { w: 'ear', e: '👂', q: 'What do you hear with?' },
    { w: 'nose', e: '👃', q: 'What do you smell with?' }, { w: 'mouth', e: '👄', q: 'What do you eat with?' },
    { w: 'hand', e: '🖐️' }, { w: 'foot', e: '🦶' }, { w: 'leg', e: '🦵' }, { w: 'arm', e: '💪' },
    { w: 'tooth', e: '🦷' } ] },
  { id: 'colours', label: 'Colours', icon: '🎨', words: [
    { w: 'red', e: '🔴' }, { w: 'blue', e: '🔵' }, { w: 'green', e: '🟢' }, { w: 'yellow', e: '🟡' },
    { w: 'orange', e: '🟠' }, { w: 'purple', e: '🟣' }, { w: 'pink', e: '💗' }, { w: 'black', e: '⚫' },
    { w: 'white', e: '⚪' }, { w: 'brown', e: '🟤' } ] },
  { id: 'describe', label: 'Describing', icon: '🔥', words: [
    { w: 'hot', e: '🔥' }, { w: 'cold', e: '🧊' }, { w: 'wet', e: '💦' }, { w: 'fast', e: '🚀' },
    { w: 'slow', e: '🐢' }, { w: 'loud', e: '📢' }, { w: 'quiet', e: '🤫' }, { w: 'yummy', e: '😋' },
    { w: 'yucky', e: '🤢' }, { w: 'up', e: '⬆️' }, { w: 'down', e: '⬇️' }, { w: 'clean', e: '✨' } ] },
  { id: 'things', label: 'Things', icon: '🧸', words: [
    { w: 'ball', e: '⚽' }, { w: 'book', e: '📖', q: 'What do you read?' }, { w: 'car', e: '🚗' },
    { w: 'blocks', e: '🧱' }, { w: 'music', e: '🎵' }, { w: 'bath', e: '🛁' }, { w: 'bed', e: '🛏️', q: 'Where do you sleep?' },
    { w: 'shoes', e: '👟', q: 'What goes on your feet?' }, { w: 'teddy', e: '🧸' }, { w: 'bike', e: '🚲' },
    { w: 'tablet', e: '📱' }, { w: 'telly', e: '📺' }, { w: 'toilet', e: '🚽' }, { w: 'coat', e: '🧥' },
    { w: 'hat', e: '🧢', q: 'What goes on your head?' }, { w: 'train', e: '🚂' }, { w: 'bubbles', e: '🫧' } ] },
  { id: 'places', label: 'Places', icon: '🏠', words: [
    { w: 'home', e: '🏠' }, { w: 'school', e: '🏫' }, { w: 'park', e: '🏞️' }, { w: 'shop', e: '🏪' },
    { w: 'beach', e: '🏖️', q: 'Where is the sand and sea?' }, { w: 'garden', e: '🌳' },
    { w: 'hospital', e: '🏥', q: 'Where do doctors work?' }, { w: 'outside', e: '🌤️' } ] },
];
const DEFAULT_K = { mine: 'noun', food: 'noun', animals: 'noun', things: 'noun', body: 'noun', places: 'noun',
  feelings: 'desc', colours: 'desc', describe: 'desc', actions: 'verb', people: 'person', core: 'misc' };
VOCAB.forEach(c => c.words.forEach(w => { w.k = w.k || DEFAULT_K[c.id]; w.cat = c.id; }));
let ALL_WORDS = VOCAB.flatMap(c => c.words);
const rebuildAll = () => { ALL_WORDS = VOCAB.flatMap(c => c.words); };
// A word's picture: their own photo if a grown-up added one, otherwise the emoji.
const pic = x => x.img ? `<img class="pic" src="${x.img}" alt="">` : `<span class="emoji" aria-hidden="true">${x.e}</span>`;
const picKey = x => x.img || x.e;
const FIND_LEVELS = [
  { name: 'Listen', mode: 'listen', choices: 2 },
  { name: 'Listen', mode: 'listen', choices: 3 },
  { name: 'Listen', mode: 'listen', choices: 4 },
  { name: 'Think',  mode: 'think',  choices: 3 },
  { name: 'Read',   mode: 'read',   choices: 3 },
  { name: 'Read',   mode: 'word',   choices: 3 },
];
// Category riddles for the "Think" level: the answer is any word from that group.
const CAT_Q = { food: 'Find something you can eat', animals: 'Find an animal', body: 'Find a part of your body',
  colours: 'Find a colour', places: 'Find a place', people: 'Find a person', feelings: 'Find a feeling' };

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

// Talk: core words stay on screen all the time (like a real AAC board), so she can build any sentence.
const CORE_ROW = [
  { w: 'I', e: '🧒', k: 'person' }, { w: 'you', e: '👉', k: 'person' },
  { w: 'want', e: '🤲', k: 'verb' }, { w: 'like', e: '💛', k: 'verb' }, { w: 'need', e: '❗', k: 'verb' },
  { w: 'feel', e: '💭', k: 'verb' }, { w: 'see', e: '👀', k: 'verb' }, { w: 'go', e: '➡️', k: 'verb' },
  { w: 'have', e: '✊', k: 'verb' }, { w: 'am', e: '🟰', k: 'verb' }, { w: 'is', e: '🟰', k: 'verb' },
  { w: 'not', e: '🚫', k: 'misc' }, { w: "don't", e: '🙅', k: 'misc' }, { w: 'more', e: '➕', k: 'misc' },
  { w: 'and', e: '➕', k: 'misc' }, { w: 'the', e: '▫️', k: 'misc' }, { w: 'a', e: '▫️', k: 'misc' },
  { w: 'stop', e: '✋', k: 'social' }, { w: 'help', e: '🙋', k: 'social' },
  { w: 'yes', e: '👍', k: 'social' }, { w: 'no', e: '👎', k: 'social' }, { w: 'please', e: '🙏', k: 'social' },
];
// Whole phrases for things she needs to say quickly.
const QUICK = { id: 'quick', label: 'Quick', icon: '⚡', words: [
  { w: 'Hello', e: '👋' }, { w: 'Goodbye', e: '🫡' }, { w: 'Thank you', e: '🙏' },
  { w: 'I need the toilet', e: '🚽' }, { w: "I'm hungry", e: '🍽️' }, { w: "I'm thirsty", e: '🥤' },
  { w: 'I need a break', e: '🌙' }, { w: 'It hurts', e: '🤕' }, { w: 'Too loud', e: '🙉' },
  { w: 'I love you', e: '❤️' }, { w: 'Play with me', e: '🧸' }, { w: 'My turn', e: '☝️' },
  { w: 'Your turn', e: '👉' }, { w: "I don't know", e: '🤷' }, { w: "I'm finished", e: '👐' },
  { w: 'Leave me alone, please', e: '🫥' }, { w: 'Again!', e: '🔁' }, { w: 'Look at me', e: '👀' },
].map(x => ({ ...x, k: 'social', cat: 'quick' })) };

// ---------------------------------------------------------------- storage
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const DEFAULTS = {
  volume: 0.6, voice: true, rate: 0.85, voiceName: '',
  hintDelay: 5, labels: true, upper: false,
  reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  theme: 'light', haptics: true, name: '',
  findLevel: 0, spellLevel: 0,          // 0 = automatic (adapts to how she's doing)
  cats: Object.fromEntries(VOCAB.map(c => [c.id, true])),
};
const S = Object.assign({}, DEFAULTS, store.get('wg-settings', {}));
S.cats = Object.assign({}, DEFAULTS.cats, S.cats || {});
const saveS = () => store.set('wg-settings', S);
// heard: touches per word · find: Find It results · learned: words collected in My Garden
// lv: where the automatic levels have got to
const ST = Object.assign({ heard: {}, find: {}, learned: {}, recent: [], lv: { find: 1, spell: 1 } }, store.get('wg-stats', {}));
const saveST = () => store.set('wg-stats', ST);
function learn(w) {
  if (ST.learned[w]) return false;
  ST.learned[w] = Date.now(); saveST(); return true;
}

// ---------------------------------------------------------------- helpers
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const findPool = () => {
  const p = VOCAB.filter(c => S.cats[c.id] && c.id !== 'core').flatMap(c => c.words);
  return p.length >= 4 ? p : VOCAB.find(c => c.id === 'food').words;
};
// Distractors never share the target's picture (e.g. "go" and "next" both using an arrow).
const others = (pool, t, n) => shuffle(pool.filter(x => x.w !== t.w && picKey(x) !== picKey(t))).slice(0, n);
const cats = () => VOCAB.filter(c => S.cats[c.id] && c.words.length);

// ---------------------------------------------------------------- my own words
// Stored on this device only (IndexedDB), so photos and recordings never leave it.
const DB = {
  conn: null,
  open() {
    return this.conn || (this.conn = new Promise((res, rej) => {
      const r = indexedDB.open('wordgarden', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('words', { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
  },
  async run(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('words', mode), req = fn(t.objectStore('words'));
      t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error);
    });
  },
  all() { return this.run('readonly', s => s.getAll()); },
  put(x) { return this.run('readwrite', s => s.put(x)); },
  del(id) { return this.run('readwrite', s => s.delete(id)); },
};
let CUSTOM = [];
const blobUrls = [];
function applyCustom(records) {
  VOCAB.forEach(c => { c.words = c.words.filter(w => !w.custom); });
  blobUrls.splice(0).forEach(u => URL.revokeObjectURL(u));
  records.sort((a, b) => a.created - b.created).forEach(r => {
    const cat = VOCAB.find(c => c.id === r.cat) || VOCAB.find(c => c.id === 'mine');
    const w = { w: r.w, e: r.e || '⭐', k: DEFAULT_K[cat.id] || 'noun', cat: cat.id, custom: true, id: r.id };
    if (r.img) blobUrls.push(w.img = URL.createObjectURL(r.img));
    if (r.audio) blobUrls.push(w.audio = URL.createObjectURL(r.audio));
    cat.words.push(w);
  });
  CUSTOM = records;
  rebuildAll();
}
async function loadCustom() { try { applyCustom(await DB.all()); } catch { /* storage unavailable */ } }
// Shrink photos so hundreds of words still fit comfortably on a tablet.
function shrinkImage(file, max = 360) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => (b ? res(b) : rej(new Error('image'))), 'image/jpeg', 0.85);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
    im.src = url;
  });
}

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
let clip = null;
function say(text, { queue = false } = {}) {
  if (!S.voice) return;
  // A word with a family recording plays that recording instead of the computer voice.
  const key = String(text).toLowerCase().replace(/[!?.,]/g, '').trim();
  const rec = ALL_WORDS.find(x => x.audio && x.w.toLowerCase() === key);
  if (rec) {
    if (!queue) hush();
    clip = new Audio(rec.audio); clip.volume = Math.max(0.3, S.volume);
    clip.play().catch(() => {});
    return;
  }
  if (!hasTTS) return;
  if (!queue) hush();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = S.rate; u.pitch = 1; u.volume = Math.max(0.3, S.volume);
  // The grown-up's chosen voice, otherwise the most natural one available.
  const chosen = voices.find(x => x.name === S.voiceName);
  const v = (chosen && (navigator.onLine || chosen.localService)) ? chosen : bestVoice();
  if (v) u.voice = v;
  u.lang = v ? v.lang : 'en-GB';
  speechSynthesis.speak(u);
}
function hush() { if (hasTTS) speechSynthesis.cancel(); if (clip) { clip.pause(); clip = null; } }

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
function card(word, { label = S.labels } = {}) {
  const b = el('button', 'card k-' + word.k);
  b.dataset.w = word.w;
  b.setAttribute('aria-label', word.w);
  b.innerHTML = `${pic(word)}${label ? `<span class="label">${word.w}</span>` : ''}`;
  return b;
}
// Mix up letter tiles properly. A plain shuffle often leaves short words readable
// ("cat" → "cta", or even "cat"), so try many shuffles and keep the most muddled one:
// no letter in its own place, no pair of letters still side by side, and not simply backwards
// ("walk" → "klaw"). 3-letter words always keep one pair, so the tiles are also scattered on screen.
function muddle(letters, word) {
  const score = arr => {
    let s = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === word[i]) s += 2;                                     // letter in its own place
      if (i < arr.length - 1) {
        if (word.includes(arr[i] + arr[i + 1])) s += 1;                   // pair still in order
        if (word.includes(arr[i + 1] + arr[i])) s += 1;                   // pair backwards
      }
    }
    if (arr.join('') === [...word].reverse().join('')) s += 3;            // whole word backwards
    return s;
  };
  let best = shuffle(letters), bestScore = score(best);
  for (let t = 0; t < 150 && bestScore > 0; t++) {
    const next = shuffle(letters), sc = score(next);
    if (sc < bestScore) { best = next; bestScore = sc; }
  }
  return best;
}

// A card with only the written word (for reading practice).
function wordCard(word) {
  const b = el('button', 'card word-card k-' + word.k, `<span class="label">${word.w}</span>`);
  b.dataset.w = word.w;
  return b;
}
// A short, gentle message that floats in and fades away.
function toast(text) {
  const t = el('div', 'toast', text);
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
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
    const got = ALL_WORDS.filter(x => ST.learned[x.w]).length;
    [['talk', 'Talk', '💬', '#efc1d3'], ['find', 'Find It', '🔍', '#f4c6a0'],
     ['spell', 'Spell It', '🔤', '#c8c0ec'], ['explore', 'Look & Listen', '👀', '#bfe0bd'],
     ['feed', 'Feed Me', '😋', '#f2e2a0'], ['bubbles', 'Bubbles', '🫧', '#b9d3ef'],
     ['garden', 'My Garden', '🌻', '#cfe7c2', got ? `${got} words` : '']].forEach(([id, label, e, c, sub]) => {
      const b = el('button', 'tile', `<span class="emoji" aria-hidden="true">${e}</span><span class="tile-label">${label}</span>${sub ? `<span class="tile-sub">${sub}</span>` : ''}`);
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

  // Receptive language and early reading with errorless learning.
  // Levels: 1-3 hear a word and find the picture (2/3/4 choices) · 4 riddles · 5 read a word,
  // find the picture · 6 see a picture, find the word. Automatic mode moves up after 5 first-touch
  // answers in a row, and quietly back down after 3 tricky rounds in a row.
  // Wrong taps just fade that card and name it; the right card glows as a hint.
  find() {
    app.append(topbar('Find It'));
    const lvBar = el('div', 'levelbar');
    const prompt = el('button', 'prompt');
    const grid = el('div', 'grid find-grid');
    const garden = el('div', 'garden');
    garden.setAttribute('aria-label', 'Your garden');
    app.append(lvBar, prompt, grid, garden);

    const FL = ['🌷', '🌼', '🌸', '🌻', '🌺'];
    let target = null, last = null, wrong = 0, locked = false, hintT = null, flowers = 0;
    let level = S.findLevel || ST.lv.find || 1, streak = 0, misses = 0, mode = 'listen', riddle = '';
    const noun = t => (t.k === 'noun' ? `the ${t.w}` : t.w);
    const promptText = () => ({ listen: `Find ${noun(target)}`, think: riddle, read: 'Find this word', word: 'Which word is this?' })[mode];
    const speakPrompt = () => say(promptText());
    cleanups.push(() => clearTimeout(hintT));

    function renderLevel() {
      const L = FIND_LEVELS[level - 1];
      lvBar.innerHTML = `<span class="dots">${FIND_LEVELS.map((_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span><span>Level ${level} · ${L.name}</span>`;
    }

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
      const L = FIND_LEVELS[level - 1];
      mode = L.mode;
      const pool = findPool();
      let t, opts;
      if (mode === 'think') {
        // Either a word riddle ("Who says moo?") or a group riddle ("Find an animal").
        const wordQs = pool.filter(x => x.q && (!last || x.w !== last.w));
        const groups = Object.keys(CAT_Q).filter(id => S.cats[id] && pool.some(x => x.cat === id));
        if (wordQs.length && (Math.random() < 0.6 || !groups.length)) {
          t = pick(wordQs); riddle = t.q;
          opts = [t, ...others(pool.filter(x => x.cat !== t.cat || x.cat === 'animals'), t, L.choices - 1)];
        } else {
          const g = pick(groups);
          t = pick(pool.filter(x => x.cat === g)); riddle = CAT_Q[g];
          opts = [t, ...others(pool.filter(x => x.cat !== g), t, L.choices - 1)];   // only one right answer
        }
      } else {
        do { t = pick(pool); } while (pool.length > 1 && last && t.w === last.w);
        opts = [t, ...others(pool, t, L.choices - 1)];
      }
      target = last = t;
      opts = shuffle(opts);

      const ear = '<span class="ear" aria-hidden="true">👂</span>';
      prompt.className = 'prompt';
      if (mode === 'listen') prompt.innerHTML = `${ear}<span>Find${S.labels ? ` <b>${t.w}</b>` : ''}</span>`;
      if (mode === 'think') prompt.innerHTML = `${ear}<span>${riddle}</span>`;
      if (mode === 'read') { prompt.classList.add('big-word'); prompt.innerHTML = `<b>${t.w}</b>`; }
      if (mode === 'word') { prompt.classList.add('big-pic'); prompt.innerHTML = pic(t); }

      grid.style.setProperty('--cols', opts.length);
      grid.innerHTML = '';
      opts.forEach(w => {
        // Reading levels hide the matching text on the answer cards, otherwise it is just shape matching.
        const c = mode === 'word' ? wordCard(w) : card(w, { label: mode === 'read' ? false : undefined });
        c.onclick = e => choose(w, c, e);
        grid.append(c);
      });
      // In "read" mode she reads it herself; the word is only spoken if she taps the prompt.
      later(mode === 'read' ? () => say('Find this word') : speakPrompt, 350);
      scheduleHint();
    }
    function setLevel(n, announce) {
      n = Math.max(1, Math.min(FIND_LEVELS.length, n));
      if (n === level) return;
      level = n; ST.lv.find = n; saveST(); renderLevel();
      if (announce) {
        toast(`⭐ Level ${n}!`);
        later(() => { [0, 1, 2, 3, 4, 5].forEach((k, i) => setTimeout(() => chime(k), i * 120)); say(`Level ${n}! Well done!`); }, 900);
      }
    }
    function adapt() {
      if (S.findLevel) return;                       // a grown-up has fixed the level
      if (wrong === 0) { streak++; misses = 0; if (streak >= 5) { streak = 0; setLevel(level + 1, true); return true; } }
      else { streak = 0; misses++; if (misses >= 3) { misses = 0; setLevel(level - 1, false); } }
      return false;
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
        if (wrong === 0 && learn(target.w)) later(() => toast(`🌱 ${target.w} is in your garden`), 700);
        const levelled = adapt();
        flowers++; renderGarden();
        if (flowers >= FL.length) {
          later(() => { garden.classList.add('bloom'); [0, 1, 2, 3, 4, 5].forEach((n, i) => setTimeout(() => chime(n), i * 160)); say('Your garden is growing!', { queue: true }); }, 1300);
          later(() => { flowers = 0; garden.classList.remove('bloom'); renderGarden(); round(); }, 4600);
        } else later(round, levelled ? 3600 : 2100);
      } else {
        if (c.classList.contains('dim')) return;
        wrong++;
        c.classList.add('dim');
        say(w.w);                                   // name what they touched — still language input
        later(() => say(mode === 'read' ? target.w : promptText(), { queue: true }), 150);
        if (S.hintDelay >= 0) showHint();
      }
    }
    prompt.onclick = () => { if (target) say(mode === 'read' || mode === 'word' ? target.w : promptText()); };
    renderLevel(); renderGarden(); round();
  },

  // Spelling with letter tiles. Level 1: faint letters show where each one goes.
  // Level 2: no guide letters. Level 3: extra letters that aren't in the word.
  // Wrong letters wobble and say their name; after a wrong one, the right letter glows.
  spell() {
    app.append(topbar('Spell It'));
    const lvBar = el('div', 'levelbar');
    const top = el('div', 'spell-top');
    const slots = el('div', 'slots');
    const tiles = el('div', 'letter-tiles');
    app.append(lvBar, top, slots, tiles);
    let level = S.spellLevel || ST.lv.spell || 1, word = null, last = null, pos = 0, wrong = 0, streak = 0, busy = false;

    const pool = () => {
      const max = [4, 6, 8][level - 1];
      const p = findPool().filter(x => /^[a-z]+$/.test(x.w) && x.w.length <= max);
      return p.length >= 3 ? p : ALL_WORDS.filter(x => /^[a-z]{3,4}$/.test(x.w));
    };
    function renderLevel() {
      lvBar.innerHTML = `<span class="dots">${[1, 2, 3].map(i => `<i class="${i <= level ? 'on' : ''}"></i>`).join('')}</span><span>Level ${level} · ${['Copy', 'Spell', 'Tricky'][level - 1]}</span>`;
    }
    function round() {
      busy = false; pos = 0; wrong = 0;
      const p = pool();
      do { word = pick(p); } while (p.length > 1 && last && word.w === last.w);
      last = word;
      top.innerHTML = `<button class="spell-pic card k-${word.k}" aria-label="Hear the word">${pic(word)}</button>`;
      $('.spell-pic', top).onclick = () => say(word.w);
      slots.innerHTML = '';
      [...word.w].forEach(ch => slots.append(el('span', 'slot' + (level === 1 ? ' guide' : ''), level === 1 ? ch : '')));
      let letters = [...word.w];
      if (level === 3) {
        const extra = shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(ch => !word.w.includes(ch))).slice(0, 2);
        letters = letters.concat(extra);
      }
      tiles.innerHTML = '';
      muddle(letters, word.w).forEach(ch => {
        const t = el('button', 'tile-letter', ch);
        // A little tilt and height change so the tiles look jumbled rather than in a neat line.
        t.style.setProperty('--tilt', rand(-10, 10).toFixed(0) + 'deg');
        t.style.setProperty('--lift', rand(-16, 16).toFixed(0) + 'px');
        t.onclick = e => tap(ch, t, e);
        tiles.append(t);
      });
      later(() => say(`Spell ${word.w}`), 350);
    }
    function tap(ch, t, e) {
      if (busy || t.classList.contains('used')) return;
      ripple(t, e); buzz();
      if (ch === word.w[pos]) {
        t.classList.add('used'); t.classList.remove('hint');
        const s = slots.children[pos];
        s.textContent = ch; s.classList.remove('guide'); s.classList.add('filled');
        say(ch.toUpperCase()); chime(pos);
        pos++;
        tiles.querySelectorAll('.hint').forEach(x => x.classList.remove('hint'));
        if (pos === word.w.length) done();
      } else {
        wrong++;
        t.classList.remove('wobble'); void t.offsetWidth; t.classList.add('wobble');
        say(ch.toUpperCase());
        const right = [...tiles.children].find(x => !x.classList.contains('used') && x.textContent === word.w[pos]);
        if (right) right.classList.add('hint');
      }
    }
    function done() {
      busy = true;
      slots.classList.add('complete');
      later(() => { success(); sparkle($('.spell-pic', top), '✦', 12); say(`${word.w}! You spelled ${word.w}!`); }, 450);
      if (learn(word.w)) later(() => toast(`🌱 ${word.w} is in your garden`), 1200);
      let levelled = false;
      if (!S.spellLevel) {
        if (wrong === 0) { streak++; if (streak >= 4 && level < 3) { streak = 0; level++; ST.lv.spell = level; saveST(); levelled = true; } }
        else streak = 0;
      }
      if (levelled) later(() => { renderLevel(); toast(`⭐ Level ${level}!`); say(`Level ${level}! Well done!`, { queue: true }); }, 2200);
      later(() => { slots.classList.remove('complete'); round(); }, levelled ? 4600 : 3000);
    }
    renderLevel(); round();
  },

  // My Garden: every word she has learned (found first time, or spelled) grows here.
  garden() {
    const total = ALL_WORDS.length, got = ALL_WORDS.filter(x => ST.learned[x.w]).length;
    app.append(topbar('My Garden'));
    const head = el('div', 'garden-head', `<span class="big-flower">${got >= 100 ? '🌳' : got >= 40 ? '🌻' : got >= 10 ? '🌷' : '🌱'}</span><span><b>${got}</b> of ${total} words</span>`);
    const bar = el('div', 'garden-progress', `<i style="width:${Math.round((got / total) * 100)}%"></i>`);
    const grid = el('div', 'grid garden-grid');
    app.append(head, bar, grid);
    // Learned words first (newest first), then the rest so she can see what is still to grow.
    const sorted = ALL_WORDS.slice().sort((a, b) => (ST.learned[b.w] || 0) - (ST.learned[a.w] || 0));
    sorted.forEach(x => {
      const c = card(x);
      if (!ST.learned[x.w]) c.classList.add('seed');
      c.addEventListener('click', e => { if (guard(c)) return; say(x.w); chime(hash(x.w)); ripple(c, e); bounce(c); });
      grid.append(c);
    });
    later(() => say(got ? `You have ${got} words in your garden!` : 'Play Find It and Spell It to grow your garden!'), 400);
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
      want.innerHTML = `${pic(wanted)}${S.labels ? `<span class="label">${wanted.w}</span>` : ''}`;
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
      ghost.classList.add('drag-ghost');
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
      const b = el('div', 'bubble k-' + w.k, pic(w));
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
      const fw = el('div', 'float-word', S.labels ? w.w : pic(w));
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

  // AAC communication board. Core words always on screen + word groups + quick phrases + recent
  // sentences. Touch pictures to build a sentence, then touch the bar (or 🔊) to say it.
  talk() {
    app.append(topbar('Talk'));
    const wrap = el('div', 'strip-wrap');
    const strip = el('button', 'strip');
    strip.setAttribute('aria-label', 'Say my sentence');
    const play = el('button', 'icon-btn play', '🔊'); play.setAttribute('aria-label', 'Say it');
    const back = el('button', 'icon-btn', '⌫');     back.setAttribute('aria-label', 'Remove last');
    const clear = el('button', 'icon-btn', '🧹');   clear.setAttribute('aria-label', 'Clear');
    wrap.append(strip, play, back, clear);
    const core = el('div', 'core-grid');
    const RECENT = { id: 'recent', label: 'Recent', icon: '⏱️', words: [] };
    const list = [QUICK, ...cats().filter(c => c.id !== 'core'), RECENT];
    let cur = QUICK, words = [];
    const grid = el('div', 'grid talk-grid');
    app.append(wrap, core, catTabs(list, cur.id, id => { cur = list.find(c => c.id === id); renderGrid(); }), grid);

    function renderStrip() {
      strip.innerHTML = '';
      if (!words.length) { strip.append(el('span', 'placeholder', 'Touch pictures to make a sentence')); return; }
      words.forEach(w => strip.append(el('span', 'chip k-' + w.k, `${pic(w)}${S.labels ? `<span class="label">${w.w}</span>` : ''}`)));
      strip.scrollLeft = strip.scrollWidth;
    }
    function add(w, node, e) {
      if (guard(node)) return;
      say(w.w); chime(hash(w.w)); buzz(); ripple(node, e); bounce(node); countHeard(w.w);
      if (words.length < 10) { words.push(w); renderStrip(); }
    }
    function speakAll() {
      if (!words.length) return;
      const text = words.map(w => w.w).join(' ');
      say(text);
      strip.classList.add('speaking');
      later(() => strip.classList.remove('speaking'), 600 + words.length * 450);
      // Remember it so she can say it again quickly from "Recent".
      if (words.length > 1 || words[0].cat === 'quick') {
        ST.recent = [{ text, items: words.map(({ w, e, k }) => ({ w, e, k })) }, ...ST.recent.filter(r => r.text !== text)].slice(0, 12);
        saveST();
      }
    }
    function renderGrid() {
      grid.innerHTML = '';
      if (cur === RECENT) {
        if (!ST.recent.length) { grid.append(el('p', 'empty-note', 'Sentences you say will appear here.')); return; }
        ST.recent.forEach(r => {
          const c = el('button', 'card sentence-card', `<span class="emojis">${r.items.map(i => pic(ALL_WORDS.find(x => x.w === i.w) || i)).join('')}</span><span class="label">${r.text}</span>`);
          c.addEventListener('click', e => { if (guard(c)) return; ripple(c, e); words = r.items.slice(); renderStrip(); speakAll(); });
          grid.append(c);
        });
        return;
      }
      cur.words.forEach(w => { const c = card(w); c.addEventListener('click', e => add(w, c, e)); grid.append(c); });
    }
    CORE_ROW.forEach(w => { const c = card(w); c.classList.add('core-card'); c.addEventListener('click', e => add(w, c, e)); core.append(c); });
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

  p.append(el('h3', '', 'My words'));
  p.append(el('p', 'sub', 'Add the words that matter in her life — her cup, her dog, Nana, the park — with a photo and your own voice. They join the games straight away and stay on this device only.'));
  const mineList = el('div', 'mine-list');
  const addBtn = el('button', 'btn', '+ Add a word');
  addBtn.onclick = () => openWordEditor(null, renderMine);
  p.append(mineList, addBtn);
  function renderMine() {
    mineList.innerHTML = '';
    ALL_WORDS.filter(x => x.custom).forEach(x => {
      const r = el('div', 'mine-row');
      const cat = VOCAB.find(c => c.id === x.cat);
      r.innerHTML = `<span class="mine-pic">${pic(x)}</span><span class="mine-w"><b>${x.w}</b><small>${cat.icon} ${cat.label}${x.audio ? ' · 🎙️ your voice' : ''}</small></span>`;
      const ed = el('button', 'btn ghost', 'Edit');
      ed.onclick = () => openWordEditor(CUSTOM.find(c => c.id === x.id), renderMine);
      r.append(ed);
      mineList.append(r);
    });
  }
  renderMine();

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

  p.append(el('h3', '', 'Levels'));
  p.append(el('p', 'sub', `Automatic moves her up after a run of right answers and gently back down if it gets too hard. Find It is on level ${ST.lv.find}, Spell It on level ${ST.lv.spell}.`));
  p.append(row('Find It level', seg('findLevel', [[0, 'Auto'], ...FIND_LEVELS.map((L, i) => [i + 1, `${i + 1} ${L.name}`])])));
  p.append(row('Spell It level', seg('spellLevel', [[0, 'Auto'], [1, '1 Copy'], [2, '2 Spell'], [3, '3 Tricky']])));
  p.append(row('Glow hint on the right answer', seg('hintDelay', [[0, 'Right away'], [3, 'After 3s'], [6, 'After 6s'], [-1, 'Never']])));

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
    const learned = Object.keys(ST.learned).length;
    prog.innerHTML =
      `<p><b>My Garden:</b> ${learned} of ${ALL_WORDS.length} words learned (found first time in Find It, or spelled).</p>` +
      (ST.recent.length ? `<p><b>Recent sentences in Talk</b></p><ul class="recent-list">${ST.recent.slice(0, 6).map(r => `<li>${r.text}</li>`).join('')}</ul>` : '') +
      '<p><b>Most-touched words</b> (shows what your child is drawn to)</p>' +
      (heard.length ? `<table class="stats"><tr><th>Word</th><th>Touches</th></tr>${heard.map(([w, n]) => `<tr><td>${w}</td><td>${n}</td></tr>`).join('')}</table>` : '<p class="empty">Nothing yet.</p>') +
      '<p><b>Find It</b> (found on the first touch)</p>' +
      (finds.length ? `<table class="stats"><tr><th>Word</th><th>Rounds</th><th>First touch</th></tr>${finds.map(([w, r]) => `<tr><td>${w}</td><td>${r.n}</td><td>${Math.round((r.first / r.n) * 100)}%</td></tr>`).join('')}</table>` : '<p class="empty">Nothing yet.</p>');
  }
  renderProgress();

  const actions = el('div', 'actions');
  const reset = el('button', 'btn ghost', 'Clear progress');
  reset.onclick = () => { if (confirm('Clear all progress? This cannot be undone.')) { Object.assign(ST, { heard: {}, find: {}, learned: {}, recent: [], lv: { find: 1, spell: 1 } }); saveST(); renderProgress(); } };
  const done = el('button', 'btn', 'Done');
  done.onclick = () => { if (hasTTS) speechSynthesis.removeEventListener('voiceschanged', fillVoices); o.remove(); go(current); };
  actions.append(reset, done);
  p.append(actions);
}

// Add or edit one of "my words": the word, a photo or emoji, a group, and an optional recording.
function openWordEditor(rec, onDone) {
  const o = el('div', 'overlay settings-wrap');
  const p = el('div', 'panel editor');
  o.append(p); document.body.append(o);
  let img = rec ? rec.img || null : null, audio = rec ? rec.audio || null : null;
  let previewUrl = null, mr = null, stream = null;

  p.append(el('h2', '', rec ? 'Edit word' : 'Add a word'));
  const row = (label, control) => { const r = el('div', 'row'); r.append(el('span', '', label), control); return r; };

  const wordIn = el('input');
  Object.assign(wordIn, { type: 'text', value: rec ? rec.w : '', placeholder: 'e.g. Nana, my cup, swing', maxLength: 30 });
  p.append(row('Word', wordIn));

  // Picture: a photo (camera or gallery on a tablet) or an emoji.
  const preview = el('div', 'editor-pic');
  const fileIn = el('input'); Object.assign(fileIn, { type: 'file', accept: 'image/*' }); fileIn.hidden = true;
  const photoBtn = el('button', 'btn ghost', '📷 Photo');
  const emojiIn = el('input');
  Object.assign(emojiIn, { type: 'text', value: rec ? rec.e || '' : '', placeholder: 'or an emoji 🐻', maxLength: 8 });
  emojiIn.className = 'emoji-in';
  const clearPic = el('button', 'btn ghost', 'Remove photo');
  const picCtl = el('div', 'editor-pic-ctl');
  picCtl.append(photoBtn, emojiIn, clearPic, fileIn);
  const picRow = el('div', 'editor-pic-row'); picRow.append(preview, picCtl);
  p.append(el('div', 'row-label', 'Picture'), picRow);
  function showPic() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = img ? URL.createObjectURL(img) : null;
    preview.innerHTML = previewUrl ? `<img src="${previewUrl}" alt="">` : `<span>${emojiIn.value || '⭐'}</span>`;
    clearPic.hidden = !img;
  }
  photoBtn.onclick = () => fileIn.click();
  fileIn.onchange = async () => {
    const f = fileIn.files[0]; if (!f) return;
    try { img = await shrinkImage(f); showPic(); } catch { alert('Sorry, that picture could not be opened.'); }
  };
  emojiIn.oninput = showPic;
  clearPic.onclick = () => { img = null; showPic(); };
  showPic();

  const catSel = el('select');
  catSel.innerHTML = VOCAB.filter(c => c.id !== 'core').map(c => `<option value="${c.id}"${(rec ? rec.cat : 'mine') === c.id ? ' selected' : ''}>${c.icon} ${c.label}</option>`).join('');
  p.append(row('Group', catSel));

  // Voice: record a grown-up saying the word. Played instead of the computer voice.
  const recBtn = el('button', 'btn ghost', audio ? '🎙️ Record again' : '🎙️ Record');
  const playBtn = el('button', 'btn ghost', '▶ Play');
  const delAudio = el('button', 'btn ghost', 'Remove');
  const status = el('span', 'rec-status', audio ? 'Your voice is saved.' : 'Optional: say the word in your own voice.');
  const voiceCtl = el('div', 'editor-voice'); voiceCtl.append(recBtn, playBtn, delAudio);
  p.append(el('div', 'row-label', 'Voice'), voiceCtl, status);
  const syncAudio = () => { playBtn.hidden = delAudio.hidden = !audio; };
  syncAudio();
  if (!(navigator.mediaDevices && window.MediaRecorder)) { recBtn.disabled = true; status.textContent = 'Recording is not available in this browser.'; }
  recBtn.onclick = async () => {
    if (mr && mr.state === 'recording') { mr.stop(); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { status.textContent = 'Microphone not allowed. You can allow it in the browser settings.'; return; }
    const chunks = [];
    mr = new MediaRecorder(stream);
    mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      audio = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
      recBtn.textContent = '🎙️ Record again'; status.textContent = 'Got it! Press Play to listen.';
      syncAudio();
    };
    mr.start();
    recBtn.textContent = '■ Stop'; status.textContent = 'Recording… say the word now.';
    setTimeout(() => { if (mr && mr.state === 'recording') mr.stop(); }, 4000);   // short and sweet
  };
  playBtn.onclick = () => { if (audio) { const a = new Audio(URL.createObjectURL(audio)); a.play().catch(() => {}); } };
  delAudio.onclick = () => { audio = null; status.textContent = 'Recording removed.'; syncAudio(); };

  const actions = el('div', 'actions');
  const left = el('div', 'actions-left');
  if (rec) {
    const del = el('button', 'btn ghost danger', 'Delete word');
    del.onclick = async () => {
      if (!confirm(`Delete "${rec.w}"? This cannot be undone.`)) return;
      await DB.del(rec.id); await loadCustom(); close(); onDone && onDone();
    };
    left.append(del);
  }
  const cancel = el('button', 'btn ghost', 'Cancel');
  const save = el('button', 'btn', 'Save');
  const right = el('div', 'actions-left'); right.append(cancel, save);
  actions.append(left, right);
  p.append(actions);

  function close() {
    if (mr && mr.state === 'recording') mr.stop();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    o.remove();
  }
  cancel.onclick = close;
  save.onclick = async () => {
    const w = wordIn.value.replace(/[<>&"]/g, '').trim();
    if (!w) { wordIn.focus(); wordIn.classList.add('need'); return; }
    const record = {
      id: rec ? rec.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      w, e: emojiIn.value.trim() || (img ? '' : '⭐'), cat: catSel.value, img, audio,
      created: rec ? rec.created : Date.now(),
    };
    try { await DB.put(record); }
    catch { alert('Sorry, this device would not save the word. It may be out of space.'); return; }
    await loadCustom();
    close(); onDone && onDone();
    toast(`💖 ${w} added`);
  };
  setTimeout(() => wordIn.focus(), 50);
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
loadCustom().then(() => { if (CUSTOM.length && !document.querySelector('.overlay')) go(current); });
// Offline support (network-first, so updates always show when online).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
