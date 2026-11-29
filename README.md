# Word Garden 🌷

A calm, sensory word-learning game for autistic and other non-speaking or minimally speaking children.
Every touch is answered with a spoken word and a soft sound, so the child builds the link between
**picture → sound → word** at their own pace.

It runs in any modern browser (tablet first) and needs no install, account or internet connection once loaded.

## Play modes

| Mode | What the child does | Language goal |
|---|---|---|
| 💬 **Talk** | A real AAC communication board: 22 core words always on screen (I, you, want, don't, like, need…), every word group, ⚡ quick phrases ("I need the toilet", "Too loud", "I love you") and ⏱️ recent sentences. She builds a sentence, then touches the bar to say it. | Expressive communication |
| 🔍 **Find It** | Six levels: 1–3 hear a word and find the picture (2, 3, then 4 choices) · 4 **Think**: riddles ("Who says moo?", "Find a part of your body") · 5 **Read**: read a word and find the picture · 6 **Read**: see a picture and find the word. | Understanding words, reasoning, early reading |
| 🔤 **Spell It** | Spells the word for a picture with letter tiles. Level 1 shows faint guide letters, level 2 has none, level 3 adds extra letters. Each letter says its name. | Spelling, which in time lets her say *anything* |
| 👀 **Look & Listen** | Touches any picture and hears its name. Nothing can go wrong. | Vocabulary exposure, cause and effect |
| 🌻 **My Garden** | Every word she learns (found first time, or spelled) grows into her garden: 137 words to collect. | Motivation; shows grown-ups what she knows |
| 😋 **Feed Me** | Mo, a friendly garden creature, says "I want apple". The child drags food to Mo, or just taps it and it flies over. Mo happily eats anything; the food he asked for earns hearts and a hop. Tickle Mo to make him giggle. | Cause and effect; hearing requests like "I want ___" modelled |
| 🫧 **Bubbles** | Pops slow, floating bubbles to hear each word. Touching the "water" plays notes. | Sensory regulation, and words learned through play |
| 🌙 **Calm break** | A breathing circle with a low hum, available on every screen. | Self-regulation |

### Levels that adapt

Find It and Spell It are set to **Automatic** by default. After 5 first-touch answers in a row (4 in Spell It) she moves up a level, with a small celebration. In Find It, after 3 tricky rounds in a row she quietly moves back down, with no message. Grown-ups can fix a level in settings instead.

**Vocabulary:** 137 words in 11 groups (Core, People, Food, Animals, Feelings, Actions, Body, Colours, Describing, Things, Places), using UK English (mum, biscuit, chips, telly).

## Design principles

- **Errorless learning.** No fail buzzers, red crosses or scores. A wrong touch in Find It gently fades that card, *says its name* (still useful language input), repeats the question and makes the right picture glow.
- **Low stimulation.** Soft colours, slow movement, quiet sine-wave tones in a pentatonic scale (no two sounds ever clash), no flashing, no timers on the child.
- **Predictable.** The layout is the same on every screen: Home on the left, Calm on the right. Each word always plays the same note.
- **AAC conventions.** Card colours follow a muted Fitzgerald Key: people are yellow, actions green, things orange, describing words blue and social words pink. So the colours carry over to the communication boards children may already use.
- **Repeat-tap friendly.** Fast repeated taps are slowed down, so the voice doesn't stutter.
- **Grown-up gate.** Settings open only when the ⚙️ button is **held for 2 seconds**, so children don't change them by accident.

## Add your own words

In grown-up settings (hold ⚙️ for 2 seconds) → **My words** → **+ Add a word**:

- **Word:** anything, e.g. *Nana*, *my cup*, *swing*, *Biscuit the dog*
- **Picture:** take a photo or pick one from the gallery, or type an emoji. Photos are shrunk to save space.
- **Group:** *My Words* (default) or any other group, e.g. *People* or *Food*
- **Voice:** tap 🎙️ **Record** and say the word (up to 4 seconds). Your recording then plays instead of the computer voice, everywhere in the game.

Your words appear straight away in Talk, Look & Listen, Find It, Bubbles and My Garden, and in Spell It if they are a single word with only letters. Food words also appear in Feed Me. Photos and recordings stay on this device only (in the browser's storage). They are not uploaded anywhere.

Children usually learn faster from photos of their own things and a familiar voice than from emoji and a computer voice.

## Grown-up settings

- The child's name (the home screen becomes "Mia's Garden")
- Volume, voice on/off, voice choice, speech speed, vibration
- Word labels on/off, CAPITAL letters, calm motion (respects the device's reduced-motion setting), light/dim theme
- Find It and Spell It levels (Automatic, or fixed at any level); glow hint right away, after 3s, after 6s or never
- Turn word groups on or off (Core, Food, Animals, Feelings, Actions, Things)
- Progress: words learned, recent sentences from Talk, the most-touched words, and the first-touch success rate in Find It. This is useful to share with a speech therapist.

Settings and progress are stored only on the device (`localStorage`).

## Run it

Open `index.html` in a browser, or serve the folder:

```
py -m http.server 8124
```

Then open http://localhost:8124. On a tablet, use **Add to Home Screen** to get a full-screen app.

## Files

- `index.html`: page shell
- `app.js`: vocabulary, screens, speech (Web Speech API) and sound (Web Audio)
- `styles.css`: all styling, including the calm-motion overrides
- `manifest.json` and `icon.svg`: installable web app (PWA) metadata
- `sw.js`: offline support. It is network-first, so the app works with no internet after the first visit, and updates still show when online.

## Ideas for next steps

- Back up and restore *My words* to a file, so they can move to a new tablet
- A first/then visual schedule, and more word groups (people, places, body parts, colours)
- A Capacitor or TWA wrapper for app-store builds on Android and iPad
