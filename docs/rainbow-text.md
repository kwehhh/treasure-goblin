# Rainbow text

**What it does, in one sentence:** you give it some text, and it tells you what colour each letter should be right now, so the rainbow appears to travel along the word.

It only picks colours and keeps time. It draws nothing: the app puts the letters on the screen and paints each one with the colour it is told.

- File: `src/util/rainbow-text.ts`
- Used by: **Respawn**'s `RainbowText` (the moving rainbow words on Nurvus Realm).

## The picture

Take the word `GOBLIN`: six letters, so the colour wheel is cut into six even steps.

| Letter | G | O | B | L | I | N |
| --- | --- | --- | --- | --- | --- | --- |
| At the start | red | yellow | green | cyan | blue | pink |
| One tick later | yellow | green | cyan | blue | pink | red |
| Two ticks later | green | cyan | blue | pink | red | yellow |

- **One colour a letter.** A short word gets colours far apart; a long sentence gets a smooth rainbow.
- **Every tick, each letter takes the next colour along.** After as many ticks as there are letters, it is back where it began and goes round again.
- **A tick is 150 thousandths of a second** unless the app says otherwise: about seven a second.

## The choices an app makes

All optional.

| Option | What it changes | Left out |
| --- | --- | --- |
| `text` | The words. A number is read as text. | no letters |
| `intervalSpeed` | How long a tick lasts, in thousandths of a second. Smaller is faster. | 150 |
| `saturation` | How strong the colours are, 0 (grey) to 100 (full). | 100 |
| `lightness` | How light they are, 0 (black) to 100 (white). 50 is the pure colour. | 50 |
| `hueOffset` | Where on the colour wheel the first letter starts, 0 to 360. 0 is red, 120 green, 240 blue. | 0 |

## Good to know

- A space counts as a letter: it takes a colour, though nothing shows.
- Some emoji and rare signs are stored as two halves, and each half is counted as a letter. Plain letters, numbers and accents are fine.
- The clock keeps going until the app stops it. `start` hands back a stop button for that.

## For programmers

```js
import goblin from '@unfocused/treasure-goblin'

const engine = goblin.createRainbowTextEngine({ text: 'GOBLIN', intervalSpeed: 150 })

// engine.chars is ['G', 'O', 'B', 'L', 'I', 'N']: make one piece of the page a letter (spans here)
const stop = engine.start((colorAt) => {
  spans.forEach((span, i) => { span.style.color = colorAt(i) })
})

// later, when the text leaves the page
stop()
```

| Function | What it gives back |
| --- | --- |
| `createRainbowTextEngine({ text?, intervalSpeed?, saturation?, lightness?, hueOffset? })` | the engine below |
| `generateRainbowColors(count, { saturation?, lightness?, hueOffset? })` | a list of `count` colours, evenly round the wheel (at least one) |
| `toHsl(h, s, l)` | the colour as text for a style: `toHsl(120, 100, 50)` is `'hsl(120 100% 50%)'` |

The engine:

| Piece | What it is |
| --- | --- |
| `chars` | the text, one letter an entry |
| `palette` | the colours, one a letter |
| `intervalSpeed` | the tick, in thousandths of a second |
| `getColorAt(index)` | the colour of letter `index` right now |
| `nextTick()` | moves every letter on by one colour; gives the tick number |
| `start(paint)` | calls `paint(colorAt)` at once and on every tick; gives back a function that stops it |

- No screen, no page, no framework: it works anywhere that has a timer.
- All three functions are on the default export and exported by name.
- Tests: `test/rainbow-text.js`.
