# treasure-goblin
Plenty of utilities to last days or even weeks!

A box of small tools that several apps share, so each sum is written and tested once. There is nothing to look at here: no screen, no buttons. Apps ask it questions and get numbers or text back.

## What is in the box

Each page says what the tool does in plain words first, with an everyday example, and the code comes last.

| Tool | In one sentence | Used by | Page |
| --- | --- | --- | --- |
| Resize a box | Drag a handle of a box and get its new place and size: free or with proportions kept, with limits, a grid and arrow keys. | Nothing yet; made for WordMe.sh and Image Slicer | [docs/resize-a-box.md](docs/resize-a-box.md) |
| Rainbow text | Give it some text and it says what colour each letter is right now, so a rainbow travels along the word. | Respawn | [docs/rainbow-text.md](docs/rainbow-text.md) |
| Small helpers | One-line tools: names with dashes, "px" on a number, a list cut into pieces, yes-or-no checks. | Respawn | [docs/small-helpers.md](docs/small-helpers.md) |

## Try it

There is one page to play with: a box you drag by its handles, with a switch for each rule and a button for each app's settings ("WordMe.sh", "Image Slicer"). The numbers on it come straight from the tool.

- On this Mac: `npm run playground` builds the bundle and opens [playground/index.html](playground/index.html) in the browser.
- It is a single file with nothing to install. It is not part of the npm package.

## For programmers

```bash
npm install   # also runs the tests and builds dist/treasure-goblin.js
npm test      # the tests only
npm run build # the tests, then the bundle and its types
npm run playground # the bundle, then the try-it page in the browser (macOS `open`)
```

- Tested on Node 22 and Node 26.
- One bundle, `dist/treasure-goblin.js` (UMD), which is the default export itself: one object with every tool on it. `require()`, `import goblin from` and a `<script>` tag (`window['treasure-goblin']`) all give that object.
- The box-resize and rainbow-text functions are also exported by name (`import { resizeRect } from '@unfocused/treasure-goblin'`), in Node and through a bundler.
- TypeScript types come with the package (`dist/types/`, made from the source by `npm run build`): the default export, the named functions, and types such as `ResizeRect`, `ResizeOptions`, `ResizeResult`, `RainbowTextEngine` and `TreasureGoblin`.
- Adding a tool: the code in `src/util/`, its tests in `test/`, its export in `src/export.ts`, and a plain-words page in `docs/` linked from the table above.
