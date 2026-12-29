import util from './util/common';

import { createRainbowTextEngine, generateRainbowColors, toHsl } from './util/rainbow-text';

// Attach to default util export so CommonJS/UMD consumers can access it safely.
util.createRainbowTextEngine = createRainbowTextEngine;
util.generateRainbowColors = generateRainbowColors;
util.toHsl = toHsl;

export { createRainbowTextEngine, generateRainbowColors, toHsl };

import {
  resizeRect,
  resizeRectFree,
  resizeRectInRatio,
  keepsRatio,
  handleDelta,
  isCornerHandle,
  resizeKeyStep
} from './util/rect-resize';

// Resize a box by its handles (docs/resize-a-box.md). On the default export too, for CommonJS/UMD consumers.
util.resizeRect = resizeRect;
util.resizeRectFree = resizeRectFree;
util.resizeRectInRatio = resizeRectInRatio;
util.keepsRatio = keepsRatio;
util.handleDelta = handleDelta;
util.isCornerHandle = isCornerHandle;
util.resizeKeyStep = resizeKeyStep;

export { resizeRect, resizeRectFree, resizeRectInRatio, keepsRatio, handleDelta, isCornerHandle, resizeKeyStep };

export default util;
