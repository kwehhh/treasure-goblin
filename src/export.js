import util from './util/common';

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
