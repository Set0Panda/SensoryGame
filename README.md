# Word Garden 🌷

A calm, sensory word-learning game for autistic and other non-speaking or minimally speaking children.
Every touch is answered with a spoken word and a soft sound, so the child builds the link between
**picture → sound → word** at their own pace.

It runs in any modern browser (tablet first) and needs no install, account or internet connection once loaded.

## Play modes

| Mode | What the child does | Language goal |
|---|---|---|
| 👀 **Look & Listen** | Touches any picture and hears its name. Nothing can go wrong. | Vocabulary exposure, cause and effect |
| 🔍 **Find It** | Hears "Find the apple" and touches the matching picture. Each correct answer grows a flower; 5 flowers make the garden bloom. | Understanding words (receptive language) |
| 😋 **Feed Me** | Mo, a friendly garden creature, says "I want apple". The child drags food to Mo, or just taps it and it flies over. Mo happily eats anything; the food he asked for earns hearts and a hop. Tickle Mo to make him giggle. | Cause and effect; hearing requests like "I want ___" modelled |
| 🫧 **Bubbles** | Pops slow, floating bubbles to hear each word. Touching the "water" plays notes. | Sensory regulation, and words learned through play |
| 💬 **Talk** | Builds sentences like *I want + apple* and plays them aloud. | Expressive communication (AAC-style) |
| 🌙 **Calm break** | A breathing circle with a low hum, available on every screen. | Self-regulation |

## Design principles

- **Errorless learning.** No fail buzzers, red crosses or scores. A wrong touch in Find It gently fades that card, *says its name* (still useful language input), repeats the question and makes the right picture glow.
- **Low stimulation.** Soft colours, slow movement, quiet sine-wave tones in a pentatonic scale (no two sounds ever clash), no flashing, no timers on the child.
- **Predictable.** The layout is the same on every screen: Home on the left, Calm on the right. Each word always plays the same note.
- **AAC conventions.** Card colours follow a muted Fitzgerald Key: people are yellow, actions green, things orange, describing words blue and social words pink. So the colours carry over to the communication boards children may already use.
- **Repeat-tap friendly.** Fast repeated taps are slowed down, so the voice doesn't stutter.
- **Grown-up gate.** Settings open only when the ⚙️ button is **held for 2 seconds**, so children don't change them by accident.

## Grown-up settings

- The child's name (the home screen becomes "Mia's Garden")
- Volume, voice on/off, voice choice, speech speed, vibration
- Word labels on/off, CAPITAL letters, calm motion (respects the device's reduced-motion setting), light/dim theme
- Find It: 2, 3, 4 or 6 choices; glow hint right away, after 3s, after 6s or never
- Turn word groups on or off (Core, Food, Animals, Feelings, Actions, Things)
- Progress: the most-touched words, and the first-touch success rate in Find It. This is useful to share with a speech therapist.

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

- Record the family's own voice and photos (a real "our cup" or "our dog" generalises better than an emoji)
- A first/then visual schedule, and more word groups (people, places, body parts, colours)
- A Capacitor or TWA wrapper for app-store builds on Android and iPad
