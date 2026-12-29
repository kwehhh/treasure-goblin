# Resize a box

**What it does, in one sentence:** you tell it where a box was, which handle was grabbed and how far it was dragged, and it tells you the box's new place and size.

It only does sums. It draws nothing and listens to no mouse: the app does that, then asks this for the numbers.

- File: `src/util/rect-resize.ts`
- Try it: `npm run playground` opens a page where you drag a box and flip each rule below (`playground/index.html`).
- Used by: nothing yet. It was lifted from **WordMe.sh** (the drawing's paper) and it can do what **Image Slicer** does today (picture layers, groups of slices). Each app keeps its own rules by setting the options below.

## The picture

A box has eight handles: four corners and four sides. They are named like a compass.

<img src="img/handles.svg" alt="A box with eight handles: nw, n, ne, e, se, s, sw, w" width="520">

Two things are always true:

- **The side across from the handle stays where it is.** Drag the right side and the left side does not move. Drag the bottom right corner and the top left corner does not move.
- **The box never flips and never vanishes.** Drag a side past the one across from it and the box stops at its smallest size.

## Everyday examples

A box that is 1000 wide and 750 tall:

| You do this | You get |
| --- | --- |
| Drag the right side 200 to the right | 1200 × 750 |
| Drag the left side 200 to the left | 1200 × 750, and the box starts 200 further left |
| Drag the bottom right corner 200 right and 100 down | 1200 × 850 |
| Drag the bottom right corner 200 right, **proportions kept** | 1200 × 900 |
| Drag the right side 200 to the right, **proportions kept** | 1200 × 900 (the height follows, growing down) |

### What "proportions kept" means

The box keeps the shape it had when you pressed the handle. 1000 × 750 is 4 to 3, so it stays 4 to 3: make it 200 wider (a fifth more) and it gets 150 taller (a fifth more).

<img src="img/corner-keep.svg" alt="1000 by 750 dragged 200 to the right becomes 1200 by 900" width="560">

## The choices an app makes

These are the options. Each one is a rule two apps do differently, so neither has to change.

### 1. What Shift means: `shiftMeans`

- `'keeps'`: the box is free, and **holding Shift keeps the proportions**. WordMe.sh.
- `'frees'`: the proportions are kept, and **holding Shift frees them**. Image Slicer's picture layers.

The app passes this once, plus whether Shift is down right now (`shiftKey`). Example: with `'frees'` and Shift not held, dragging the corner of 1000 × 750 by 200 gives 1200 × 900; with Shift held it gives 1200 × 750.

An app with no Shift at all (a phone, a checkbox) can say `keepRatio: true` or `false` directly.

### 2. Which way a corner goes: `cornerRule`

With the proportions kept, a corner can only follow one of its two sides. Which one?

- `'further-moved'`: the side the pointer moved further, as a share of that side. Moving in counts as much as moving out. WordMe.sh.
- `'larger-box'`: whichever side asks for the bigger box. Image Slicer.

They agree most of the time. They part when one side is dragged in and the other out:

<img src="img/corner-rules.svg" alt="Same drag, two answers: 100 by 50 with further-moved, 220 by 110 with larger-box" width="640">

### 3. Do the side handles keep proportions too: `sidesKeepRatio`

- `true` (the default): drag the right side with proportions kept and the height follows. 1000 × 750 becomes 1200 × 900. WordMe.sh.
- `false`: a side handle only ever changes one dimension. 1000 × 750 becomes 1200 × 750, Shift or no Shift. Image Slicer.

### 4. The smallest and the largest: `min`, `max`

- Both are optional. Left out, a side can be as small as 1 and there is no largest.
- With the proportions kept, the **whole box stops** when either side reaches a limit, so the shape still holds at the limit.
  - 1000 × 750 with a largest side of 2500: it stops at **2500 × 1875**, not 2500 × 2500.
  - 1000 × 750 with a smallest side of 100: it stops at **133 × 100**.
- The answer also says which side was stopped (`held`), so the app can show "Largest width reached".
- A width and a height can have their own limits (`width: { min, max }`, `height: { min, max }`).

| App | Smallest | Largest |
| --- | --- | --- |
| WordMe.sh paper | 100 | 2500 |
| Image Slicer layer | 8 | none |
| Image Slicer slice group | set by its smallest slice | the canvas edge |

### 5. A grid: `snap`

Optional. `snap: 50` makes a dragged side land on 0, 50, 100, 150 and so on. Drag the right side of a 1000-wide box by 30 and it goes to 1050; by 13 and it stays at 1000.

### 6. Whole numbers: `whole`

On by default: 1013 × 760, not 1013 × 759.75. Turn it off (`whole: false`) to get the exact fractions.

## Arrow keys

`resizeKeyStep` turns an arrow key on a handle into a move: 10 a press, 50 with the "big step" key (the app picks the key and the sizes). Right on the left handle makes the box narrower, as the arrow points. A key the handle has no use for (Up on the right side) gives nothing.

Example: the right handle, Right arrow, big step, proportions kept: 1000 × 750 becomes 1050 × 788.

## The settings each app uses

| | `shiftMeans` | `cornerRule` | `sidesKeepRatio` | `min` | `max` | `whole` |
| --- | --- | --- | --- | --- | --- | --- |
| WordMe.sh paper | `'keeps'` | `'further-moved'` | `true` | 100 | 2500 | yes |
| Image Slicer layer | `'frees'` | `'larger-box'` | `false` | 8 | none | yes |
| Image Slicer slice group | `'keeps'` | `'larger-box'` | `false` | varies | canvas | no |

## For programmers

```ts
import { resizeRect, resizeKeyStep, keepsRatio, handleDelta } from '@unfocused/treasure-goblin'

// start: the box when the handle was pressed. dx, dy: how far the handle has gone since.
const { rect, held, keptRatio } = resizeRect(start, 'se', dx, dy, {
  shiftMeans: 'keeps', // or 'frees'
  shiftKey: event.shiftKey,
  cornerRule: 'further-moved', // or 'larger-box'
  sidesKeepRatio: true,
  min: 100,
  max: 2500,
})
```

| Function | What it gives back |
| --- | --- |
| `resizeRect(start, handle, dx, dy, options?)` | `{ rect, held, keptRatio }`. The one to call. |
| `keepsRatio(shiftMeans, shiftKey)` | `true` or `false`: are the proportions kept right now |
| `handleDelta(start, handle, pointerX, pointerY)` | `{ dx, dy }` when the app knows where the pointer is, not how far it moved |
| `resizeKeyStep(handle, key, { step?, bigStep?, big? })` | `{ dx, dy }` for an arrow key, or `null` |
| `isCornerHandle(handle)` | `true` for `ne`, `se`, `sw`, `nw` |
| `resizeRectInRatio(start, handle, dx, dy, width?, height?, cornerRule?, whole?)` | `{ rect, held }`, proportions always kept |
| `resizeRectFree(start, handle, dx, dy, width?, height?, whole?)` | `{ rect, held }`, proportions never kept |

- `rect` is `{ x, y, width, height }`. `handle` is one of `'n' 'ne' 'e' 'se' 's' 'sw' 'w' 'nw'`.
- `held` is `{ width?: 'min' | 'max', height?: 'min' | 'max' }`.
- Always pass the box as it was **when the handle was pressed**, and the whole distance since then. Do not feed the last answer back in: that is what lets a pointer go past a limit and come back, and lets Shift be pressed or let go in the middle of a drag.
- No screen, no events, no framework. Every function is also on the default export (`goblin.resizeRect`).
- Tests: `test/rect-resize.js` holds WordMe.sh's own cases and Image Slicer's, each with its settings.
