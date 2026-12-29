# Changelog

## 0.1.0-alpha.1 (28 December 2026)

New

- **Resize a box** (`resizeRect` and friends): drag a handle, get the box's new place and size. Free or with proportions kept, limits, a grid, arrow keys. Each app's rule is an option. [docs/resize-a-box.md](docs/resize-a-box.md)
- **Rainbow text** (`createRainbowTextEngine`, `generateRainbowColors`, `toHsl`): the colour of each letter, tick by tick. Respawn's `RainbowText` needs this version. [docs/rainbow-text.md](docs/rainbow-text.md)
- **TypeScript types** come with the package: the default export, the named functions and their types.
- **Named imports** work in Node and through a bundler (`import { resizeRect } from '@nurvus/treasure'`).
- **A try-it page** for Resize a box: `npm run playground` (in the repository, not in the npm package).
- A plain-words page for every tool, in `docs/`.

Fixed

- `camel2Kebab`: only a capital letter gets a dash. `margin2Top` is `margin2-top` (was `margin-2-top`), `margin-top` stays (was `margin--top`).
- `trimLeadingZeroes`: `000` is `0` (it stopped with an error). Only the whole part is trimmed: `0.05` stays (was `0.5`).
- `getLabel`: gives the first value with something to show, or empty text (it always gave the text `null`).
- `isElement`: answers no outside a browser (it stopped with an error).
- A default import from an ES module in Node now has every helper on it (`toPx` and the rest were missing).

Changed

- The bundle is the default export itself: `require('@nurvus/treasure')` gives the object with every tool on it. `.default` still works and is the same object.
- The package has no dependencies of its own now: `ts-mocha` and `@babel/register` were test tools and are no longer installed into apps.
- The package holds `dist`, `docs` and the tools' source only.
- Tests run on Node 22 and Node 26 (mocha 11).

## 0.1.0-alpha.0

- The small helpers (`camel2Kebab`, `toPx`, `splitToChunks` and others).

## Name

- Published as `@nurvus/treasure` from 0.1.0-alpha.1. `@unfocused/treasure-goblin@0.1.0-alpha.0` stays on npm as it was.
