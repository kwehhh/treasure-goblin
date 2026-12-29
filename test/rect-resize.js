const expect = require("chai").expect;
const {
  resizeRect,
  resizeRectFree,
  resizeRectInRatio,
  keepsRatio,
  handleDelta,
  isCornerHandle,
  resizeKeyStep
} = require("../src/util/rect-resize.ts");
const exported = require("../src/export.ts");

const box = (x, y, width, height) => ({ x, y, width, height });

/**
 * WordMe.sh's drawing board, as it calls the sums today (digital-paper packages/shared drawingBoard.ts + rectResize.ts):
 * Shift KEEPS the proportions, a corner follows the side moved further, a side handle takes the other dimension with
 * it, and a side is 100 to 2500. The expected numbers are the ones in its own tests (packages/client drawingBoard.test.ts).
 */
describe('rect-resize: WordMe.sh rules (Shift keeps, further-moved side leads, sides keep, 100 to 2500)', function () {
  const desk = box(0, 0, 1000, 750);
  const wordme = { shiftMeans: 'keeps', cornerRule: 'further-moved', sidesKeepRatio: true, min: 100, max: 2500 };
  const keep = (start, handle, dx, dy) => resizeRect(start, handle, dx, dy, { ...wordme, shiftKey: true });
  const free = (start, handle, dx, dy) => resizeRect(start, handle, dx, dy, { ...wordme, shiftKey: false });

  it('a corner: both sides grow by the same share, the corner across stays', () => {
    expect(keep(desk, 'se', 200, 150).rect).to.deep.equal(box(0, 0, 1200, 900));
    const nw = keep(desk, 'nw', -200, -150).rect;
    expect(nw).to.deep.equal(box(-200, -150, 1200, 900));
    expect([nw.x + nw.width, nw.y + nw.height]).to.deep.equal([1000, 750]);
    expect(keep(desk, 'ne', 200, -150).rect).to.deep.equal(box(0, -150, 1200, 900));
    expect(keep(desk, 'sw', -200, 150).rect).to.deep.equal(box(-200, 0, 1200, 900));
  });

  it('a corner follows the side the pointer moved further, as a share of that side, out or in', () => {
    // 200 of 1000 across is 20%; 300 of 750 down is 40%: the height leads
    expect(keep(desk, 'se', 200, 300).rect).to.deep.equal(box(0, 0, 1400, 1050));
    // straight across: the height follows
    expect(keep(desk, 'se', 200, 0).rect).to.deep.equal(box(0, 0, 1200, 900));
    // straight in: a crop, without waiting for the pointer to go up as well
    expect(keep(desk, 'se', -300, 0).rect).to.deep.equal(box(0, 0, 700, 525));
    expect(keep(desk, 'nw', 0, 150).rect).to.deep.equal(box(200, 150, 800, 600));
    // in on one side (40%) and out on the other (20%): the one that moved further leads
    expect(keep(desk, 'se', -400, 150).rect).to.deep.equal(box(0, 0, 600, 450));
    expect(keep(desk, 'se', -100, 300).rect).to.deep.equal(box(0, 0, 1400, 1050));
    // a crop: both in
    expect(keep(desk, 'se', -500, -375).rect).to.deep.equal(box(0, 0, 500, 375));
  });

  it('a side handle takes the other dimension with it: the top and the left stay unless they are dragged', () => {
    expect(keep(desk, 'e', 200, 999).rect).to.deep.equal(box(0, 0, 1200, 900));
    expect(keep(desk, 's', 999, 150).rect).to.deep.equal(box(0, 0, 1200, 900));
    expect(keep(desk, 'w', -200, 0).rect).to.deep.equal(box(-200, 0, 1200, 900));
    expect(keep(desk, 'n', 0, -150).rect).to.deep.equal(box(0, -150, 1200, 900));
  });

  it('whole units, the proportions true to half a unit', () => {
    const r = keep(desk, 'e', 13, 0).rect;
    expect(r).to.deep.equal(box(0, 0, 1013, 760));
    expect(Math.abs(r.height - r.width * 0.75)).to.be.at.most(0.5);
  });

  it('stops when either side is at the largest, with the proportions kept, and says which', () => {
    const r = keep(desk, 'se', 5000, 5000);
    expect(r.rect).to.deep.equal(box(0, 0, 2500, 1875));
    expect(r.held).to.deep.equal({ width: 'max' });
    // a tall board: the height stops it
    const tall = keep(box(0, 0, 750, 1000), 'e', 5000, 0);
    expect(tall.rect).to.deep.equal(box(0, 0, 1875, 2500));
    expect(tall.held).to.deep.equal({ height: 'max' });
    // a square one: both
    const sq = keep(box(0, 0, 500, 500), 'se', 5000, 0);
    expect(sq.rect).to.deep.equal(box(0, 0, 2500, 2500));
    expect(sq.held).to.deep.equal({ width: 'max', height: 'max' });
    // exactly at the limit is not past it
    expect(keep(desk, 'e', 1500, 0).held).to.deep.equal({});
    // the left side: the right one stays at 1000
    expect(keep(desk, 'w', -5000, 0).rect).to.deep.equal(box(-1500, 0, 2500, 1875));
  });

  it('stops when either side is at the smallest, 100', () => {
    const r = keep(desk, 'se', -5000, -5000);
    expect(r.rect).to.deep.equal(box(0, 0, 133, 100));
    expect(r.held).to.deep.equal({ height: 'min' });
    expect(keep(desk, 'nw', 5000, 5000).rect).to.deep.equal(box(867, 650, 133, 100));
  });

  it('a pointer that comes back from past a limit picks the board up; without Shift the same move is free', () => {
    expect(keep(desk, 'se', 1400, 0).rect).to.deep.equal(box(0, 0, 2400, 1800));
    expect(free(desk, 'se', 200, 0).rect).to.deep.equal(box(0, 0, 1200, 750));
    expect(free(desk, 'se', 200, 0).keptRatio).to.equal(false);
    expect(keep(desk, 'se', 200, 0).keptRatio).to.equal(true);
  });

  it('a board with no room both ways (100 by 2500) stays as it is', () => {
    const thin = box(0, 0, 100, 2500);
    const r = keep(thin, 'se', 300, 0);
    expect(r.rect).to.deep.equal(thin);
    expect(r.held).to.deep.equal({ height: 'max' });
    expect(keep(thin, 'se', -50, -50).rect).to.deep.equal(thin);
  });

  it('a board already past a limit keeps its size until it is dragged inside (the app widens the range to fit it)', () => {
    const big = box(0, 0, 3000, 1500);
    const ranges = {
      keepRatio: true,
      width: { min: Math.min(100, big.width), max: Math.max(2500, big.width) },
      height: { min: Math.min(100, big.height), max: Math.max(2500, big.height) }
    };
    expect(resizeRect(big, 'se', 500, 0, ranges).rect).to.deep.equal(big);
    expect(resizeRect(big, 'e', -1500, 0, ranges).rect).to.deep.equal(box(0, 0, 1500, 750));
  });

  it('a move that is not a number moves nothing', () => {
    expect(keep(desk, 'se', NaN, Infinity).rect).to.deep.equal(desk);
    expect(free(desk, 'se', NaN, Infinity).rect).to.deep.equal(desk);
  });

  it('free: a side handle moves its side, a corner both, each side 100 to 2500', () => {
    expect(free(desk, 'e', 300, 999).rect).to.deep.equal(box(0, 0, 1300, 750));
    expect(free(desk, 'w', -200, 0).rect).to.deep.equal(box(-200, 0, 1200, 750));
    expect(free(desk, 'se', -225, -200).rect).to.deep.equal(box(0, 0, 775, 550));
    const far = free(desk, 'nw', 5000, -5000);
    expect(far.rect).to.deep.equal(box(900, -1750, 100, 2500));
    expect(far.held).to.deep.equal({ width: 'min', height: 'max' });
  });
});

// The sums on their own, with the same signature WordMe.sh's rectResize.ts has (so it can swap the import).
describe('rect-resize: resizeRectInRatio', function () {
  const any = { min: 1, max: 1e6 };

  it('keeps any box in its own proportions', () => {
    const photo = box(40, 20, 300, 200);
    expect(resizeRectInRatio(photo, 'se', 150, 0, any, any)).to.deep.equal({ rect: box(40, 20, 450, 300), held: {} });
    expect(resizeRectInRatio(photo, 'nw', 150, 100, any, any).rect).to.deep.equal(box(190, 120, 150, 100));
  });

  it('each side has its own least and most; the first to be reached holds the box', () => {
    const photo = box(0, 0, 300, 200);
    const r = resizeRectInRatio(photo, 'se', 5000, 0, { min: 30, max: 900 }, { min: 10, max: 400 });
    expect(r).to.deep.equal({ rect: box(0, 0, 600, 400), held: { height: 'max' } });
    const s = resizeRectInRatio(photo, 'se', -5000, -5000, { min: 30, max: 900 }, { min: 10, max: 400 });
    expect(s).to.deep.equal({ rect: box(0, 0, 30, 20), held: { width: 'min' } });
  });

  it('a box with no width or no height comes back as it was', () => {
    const flat = box(0, 0, 300, 0);
    expect(resizeRectInRatio(flat, 'se', 50, 50, any, any)).to.deep.equal({ rect: flat, held: {} });
  });

  it('limits left out: at least 1 a side, and no most', () => {
    const photo = box(0, 0, 300, 200);
    expect(resizeRectInRatio(photo, 'se', 1e7, 0).rect).to.deep.equal(box(0, 0, 10000300, 6666867));
    expect(resizeRectInRatio(photo, 'se', -1e7, -1e7).rect).to.deep.equal(box(0, 0, 2, 1));
  });
});

/**
 * Image Slicer's picture layers, as its own function works today (imageslicer src/front/util/layerModel.ts,
 * resizeLayerFromHandle, with the pointer events in src/front/views/ImageSlicer.tsx): the proportions are kept by
 * DEFAULT and Shift FREES them, a corner takes whichever side asks for the larger box, a side handle is always free,
 * a side is at least 8 and there is no most. That function is given where the pointer IS, so `handleDelta` turns it
 * into a move first. The expected numbers are the ones in its own tests (src/front/util/layerModel.spec.ts).
 */
describe('rect-resize: Image Slicer layer rules (Shift frees, larger box wins, sides free, at least 8, no most)', function () {
  const layer = box(10, 20, 200, 100);
  const slicer = { shiftMeans: 'frees', cornerRule: 'larger-box', sidesKeepRatio: false, min: 8 };
  const drag = (start, handle, pointerX, pointerY, shiftKey) => {
    const by = handleDelta(start, handle, pointerX, pointerY);
    return resizeRect(start, handle, by.dx, by.dy, { ...slicer, shiftKey }).rect;
  };

  it('Shift held (free): the corner across stays pinned', () => {
    expect(drag(layer, 'se', 110, 70, true)).to.deep.equal(box(10, 20, 100, 50));
    expect(drag(layer, 'nw', 60, 70, true)).to.deep.equal(box(60, 70, 150, 50));
    expect(drag(layer, 'ne', 110, 70, true)).to.deep.equal(box(10, 70, 100, 50));
    expect(drag(layer, 'sw', 110, 70, true)).to.deep.equal(box(110, 20, 100, 50));
    expect(drag(layer, 'se', 110, 220, true)).to.deep.equal(box(10, 20, 100, 200));
  });

  it('no Shift: the proportions are kept, and the side that asks for the larger box wins', () => {
    // the pointer asks for 100 wide by 200 tall: 200 tall is the larger box, so 400 by 200
    expect(drag(layer, 'se', 110, 220, false)).to.deep.equal(box(10, 20, 400, 200));
  });

  it('where the two corner rules part: one side in, the other a little out', () => {
    // the pointer asks for 100 wide (half) by 110 tall (a tenth more)
    const by = handleDelta(layer, 'se', 110, 130);
    // Image Slicer: the larger box wins, so it grows
    expect(resizeRect(layer, 'se', by.dx, by.dy, { keepRatio: true, cornerRule: 'larger-box', min: 8 }).rect).to.deep.equal(box(10, 20, 220, 110));
    // WordMe.sh: the side moved further leads, so it shrinks
    expect(resizeRect(layer, 'se', by.dx, by.dy, { keepRatio: true, cornerRule: 'further-moved', min: 8 }).rect).to.deep.equal(box(10, 20, 100, 50));
  });

  it('carries the shape it has now forward, not the picture\'s first one', () => {
    const squashed = drag(layer, 'se', 110, 120, true);
    expect(squashed).to.deep.equal(box(10, 20, 100, 100));
    expect(drag(squashed, 'se', 210, 130, false)).to.deep.equal(box(10, 20, 200, 200));
    let current = box(10, 20, 400, 100);
    [210, 130, 300].forEach((pointer) => {
      current = drag(current, 'se', pointer, 999, false);
      expect(current.width / current.height).to.be.closeTo(4, 1e-5);
    });
  });

  it('keeps the proportions at the smallest size: 16 by 8, not a squashed 8 by 8', () => {
    expect(drag(layer, 'se', 10, 20, false)).to.deep.equal(box(10, 20, 16, 8));
    expect(drag(layer, 'nw', 5000, 5000, false)).to.deep.equal(box(194, 112, 16, 8));
  });

  it('Shift held, dragged past the corner across: 8 by 8, never flipped', () => {
    expect(drag(layer, 'se', -500, -500, true)).to.deep.equal(box(10, 20, 8, 8));
  });

  it('a side handle changes one dimension only, Shift or no Shift', () => {
    [true, false].forEach((shiftKey) => {
      expect(drag(layer, 'e', 300, 999, shiftKey)).to.deep.equal(box(10, 20, 290, 100));
      expect(drag(layer, 'w', 60, 999, shiftKey)).to.deep.equal(box(60, 20, 150, 100));
      expect(drag(layer, 's', 999, 200, shiftKey)).to.deep.equal(box(10, 20, 200, 180));
      expect(drag(layer, 'n', 999, 50, shiftKey)).to.deep.equal(box(10, 50, 200, 70));
    });
    expect(drag(layer, 'e', -500, 999, false)).to.deep.equal(box(10, 20, 8, 100));
    expect(drag(layer, 'n', 999, 5000, false)).to.deep.equal(box(10, 112, 200, 8));
  });

  it('no most: a layer can grow past any size', () => {
    expect(drag(layer, 'se', 100010, 20, false)).to.deep.equal(box(10, 20, 100000, 50000));
  });
});

/**
 * Image Slicer's group of slices (resolveGroupResize in src/front/views/ImageSlicer.tsx): here Shift KEEPS, on
 * corners only, the larger box wins, the numbers are not rounded, and the canvas is the most the box may be.
 */
describe('rect-resize: Image Slicer slice-group rules (Shift keeps, corners only, larger box, fractions, canvas as the most)', function () {
  const group = box(0, 0, 100, 50);
  // a 400 by 400 canvas, the box's top left at its top left: 400 of room each way; the smallest member lets it go to 10 by 5
  const rules = { shiftMeans: 'keeps', cornerRule: 'larger-box', sidesKeepRatio: false, whole: false, width: { min: 10, max: 400 }, height: { min: 5, max: 400 } };

  it('Shift on a corner: one scale for both sides, from the side that asks for more', () => {
    // 50 across is 1.5 times, 10 down is 1.2 times: 1.5 wins
    expect(resizeRect(group, 'se', 50, 10, { ...rules, shiftKey: true }).rect).to.deep.equal(box(0, 0, 150, 75));
    expect(resizeRect(group, 'se', 50, 10, { ...rules, shiftKey: false }).rect).to.deep.equal(box(0, 0, 150, 60));
  });

  it('fractions are kept', () => {
    expect(resizeRect(group, 'se', 0.5, 0, { ...rules, shiftKey: true }).rect).to.deep.equal(box(0, 0, 100.5, 50.25));
  });

  it('the canvas stops the box as one scale, so the proportions hold at the edge', () => {
    const r = resizeRect(group, 'se', 5000, 5000, { ...rules, shiftKey: true });
    expect(r.rect).to.deep.equal(box(0, 0, 400, 200));
    expect(r.held).to.deep.equal({ width: 'max' });
  });

  it('Shift on a side does nothing more: one dimension', () => {
    expect(resizeRect(group, 'e', 50, 0, { ...rules, shiftKey: true }).rect).to.deep.equal(box(0, 0, 150, 50));
  });
});

describe('rect-resize: options and helpers', function () {
  const desk = box(0, 0, 1000, 750);

  it('keepsRatio: Shift can mean either', () => {
    expect(keepsRatio('keeps', true)).to.equal(true);
    expect(keepsRatio('keeps', false)).to.equal(false);
    expect(keepsRatio('frees', true)).to.equal(false);
    expect(keepsRatio('frees', false)).to.equal(true);
  });

  it('keepRatio, when given, wins over Shift; with neither the move is free', () => {
    expect(resizeRect(desk, 'se', 200, 0, { keepRatio: false, shiftMeans: 'keeps', shiftKey: true }).rect).to.deep.equal(box(0, 0, 1200, 750));
    expect(resizeRect(desk, 'se', 200, 0, { keepRatio: true, shiftMeans: 'keeps', shiftKey: false }).rect).to.deep.equal(box(0, 0, 1200, 900));
    expect(resizeRect(desk, 'se', 200, 0).rect).to.deep.equal(box(0, 0, 1200, 750));
  });

  it('limits are optional: at least 1 a side so the box never flips, and no most', () => {
    expect(resizeRect(desk, 'se', 99000, 0).rect).to.deep.equal(box(0, 0, 100000, 750));
    const r = resizeRect(desk, 'nw', 5000, 5000);
    expect(r.rect).to.deep.equal(box(999, 749, 1, 1));
    expect(r.held).to.deep.equal({ width: 'min', height: 'min' });
  });

  it('a range a side', () => {
    const r = resizeRect(desk, 'se', 5000, 5000, { width: { min: 200, max: 1600 }, height: { min: 100, max: 900 } });
    expect(r.rect).to.deep.equal(box(0, 0, 1600, 900));
    expect(r.held).to.deep.equal({ width: 'max', height: 'max' });
  });

  it('snap: a dragged side lands on the grid', () => {
    expect(resizeRect(desk, 'e', 13, 0, { snap: 50 }).rect).to.deep.equal(box(0, 0, 1000, 750));
    expect(resizeRect(desk, 'e', 30, 0, { snap: 50 }).rect).to.deep.equal(box(0, 0, 1050, 750));
    expect(resizeRect(desk, 'nw', 30, 70, { snap: 50 }).rect).to.deep.equal(box(50, 50, 950, 700));
    // a box that starts off the grid: its dragged side goes to the grid, the side across stays
    expect(resizeRect(box(7, 0, 100, 100), 'e', 20, 0, { snap: 25 }).rect).to.deep.equal(box(7, 0, 118, 100));
    // with the proportions kept, the side that leads lands on the grid and the other follows
    expect(resizeRect(desk, 'se', 180, 0, { snap: 50, keepRatio: true }).rect).to.deep.equal(box(0, 0, 1200, 900));
  });

  it('whole: false gives the exact fractions', () => {
    expect(resizeRect(desk, 'e', 13, 0, { keepRatio: true, whole: false }).rect).to.deep.equal(box(0, 0, 1013, 759.75));
    expect(resizeRectFree(desk, 'e', 0.4, 0, {}, {}, false).rect).to.deep.equal(box(0, 0, 1000.4, 750));
  });

  it('never changes the box it was given', () => {
    const start = box(0, 0, 1000, 750);
    resizeRect(start, 'nw', 100, 100, { keepRatio: true });
    resizeRect(start, 'nw', 100, 100);
    expect(start).to.deep.equal(box(0, 0, 1000, 750));
  });

  it('isCornerHandle', () => {
    expect(['ne', 'se', 'sw', 'nw'].map(isCornerHandle)).to.deep.equal([true, true, true, true]);
    expect(['n', 'e', 's', 'w'].map(isCornerHandle)).to.deep.equal([false, false, false, false]);
  });

  it('handleDelta: how far the pointer is from the handle\'s own side', () => {
    const layer = box(10, 20, 200, 100);
    expect(handleDelta(layer, 'se', 260, 150)).to.deep.equal({ dx: 50, dy: 30 });
    expect(handleDelta(layer, 'nw', 0, 0)).to.deep.equal({ dx: -10, dy: -20 });
    expect(handleDelta(layer, 'e', 260, 999)).to.deep.equal({ dx: 50, dy: 0 });
    expect(handleDelta(layer, 'n', 999, 5)).to.deep.equal({ dx: 0, dy: -15 });
  });

  it('resizeKeyStep: an arrow moves the side the way it points, 10 units, 50 with the big step', () => {
    expect(resizeKeyStep('e', 'ArrowRight')).to.deep.equal({ dx: 10, dy: 0 });
    expect(resizeKeyStep('w', 'ArrowLeft', { big: true })).to.deep.equal({ dx: -50, dy: 0 });
    expect(resizeKeyStep('s', 'ArrowDown')).to.deep.equal({ dx: 0, dy: 10 });
    expect(resizeKeyStep('nw', 'ArrowUp')).to.deep.equal({ dx: 0, dy: -10 });
    const step = resizeKeyStep('w', 'ArrowLeft');
    expect(resizeRect(desk, 'w', step.dx, step.dy, { min: 100, max: 2500 }).rect).to.deep.equal(box(-10, 0, 1010, 750));
    // an app's own steps: 1, and 10 with Shift
    expect(resizeKeyStep('e', 'ArrowRight', { step: 1, bigStep: 10 })).to.deep.equal({ dx: 1, dy: 0 });
    expect(resizeKeyStep('e', 'ArrowRight', { step: 1, bigStep: 10, big: true })).to.deep.equal({ dx: 10, dy: 0 });
  });

  it('resizeKeyStep: a side has no use for the other two arrows, and no handle for another key', () => {
    expect(resizeKeyStep('e', 'ArrowUp')).to.equal(null);
    expect(resizeKeyStep('n', 'ArrowLeft')).to.equal(null);
    expect(resizeKeyStep('se', 'Enter')).to.equal(null);
  });

  it('an arrow with the proportions kept (a keyboard\'s way to do what Shift does for a pointer)', () => {
    const step = resizeKeyStep('e', 'ArrowRight', { big: true });
    expect(resizeRect(desk, 'e', step.dx, step.dy, { keepRatio: true, min: 100, max: 2500 }).rect).to.deep.equal(box(0, 0, 1050, 788));
  });

  it('is on the package\'s default export and by name', () => {
    expect(exported.resizeRect).to.equal(resizeRect);
    expect(exported.default.resizeRect).to.equal(resizeRect);
    expect(exported.default.keepsRatio('frees', false)).to.equal(true);
    expect(exported.default.resizeKeyStep('e', 'ArrowRight')).to.deep.equal({ dx: 10, dy: 0 });
  });
});
