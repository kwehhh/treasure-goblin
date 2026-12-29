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

## For programmers

```bash
npm install   # also runs the tests and builds dist/treasure-goblin.js
npm test      # the tests only
npm run build # the tests, then the bundle
```

- Needs Node 16 to 22. On Node 26 the test runner in this repository (mocha 9) does not start.
- One bundle, `dist/treasure-goblin.js` (UMD). Every tool is on the default export, and the box-resize and rainbow-text functions are also exported by name.
- Adding a tool: the code in `src/util/`, its tests in `test/`, its export in `src/export.js`, and a plain-words page in `docs/` linked from the table above.
