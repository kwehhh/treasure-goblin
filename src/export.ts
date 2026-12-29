import util from './util/common';

import { createRainbowTextEngine, generateRainbowColors, toHsl } from './util/rainbow-text';

import {
  resizeRect,
  resizeRectFree,
  resizeRectInRatio,
  keepsRatio,
  handleDelta,
  isCornerHandle,
  resizeKeyStep
} from './util/rect-resize';

// Everything is attached to the default export too, so CommonJS/UMD consumers can reach it safely.
const goblin = Object.assign(util, {
  // Rainbow text (docs/rainbow-text.md)
  createRainbowTextEngine,
  generateRainbowColors,
  toHsl,
  // Resize a box by its handles (docs/resize-a-box.md)
  resizeRect,
  resizeRectFree,
  resizeRectInRatio,
  keepsRatio,
  handleDelta,
  isCornerHandle,
  resizeKeyStep
});

export { createRainbowTextEngine, generateRainbowColors, toHsl };
export { resizeRect, resizeRectFree, resizeRectInRatio, keepsRatio, handleDelta, isCornerHandle, resizeKeyStep };

// The types, by name, for TypeScript apps
export type { RainbowTextOptions, RainbowTextEngine, RainbowColorOptions, RainbowPaint } from './util/rainbow-text';
export type {
  ResizeRect,
  ResizeHandle,
  SideRange,
  ShiftMeaning,
  CornerRule,
  ResizeOptions,
  ResizeResult,
  RatioResize,
  KeyStepOptions
} from './util/rect-resize';

/** Everything in the box, as one object: what `import goblin from '@unfocused/treasure-goblin'` gives. */
export type TreasureGoblin = typeof goblin;

// The bundle hands out this one object as the whole package (webpack.lib.config.js, `export: 'default'`), so
// `require()`, a default import and a named import through a bundler all reach the same things. It also points at
// itself as `default`, for tools that look there.
(goblin as TreasureGoblin & { default?: TreasureGoblin }).default = goblin;

export default goblin;
