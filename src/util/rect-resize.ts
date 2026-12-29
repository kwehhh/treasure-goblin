/**
 * Resize a box by one of its eight handles. Numbers only: no screen, no pointer events, no framework, so any app can
 * use it (a drawing's paper, a picture layer, a crop box, a group of slices).
 *
 * The box is always worked out from where it was when the move began (`start`) and how far the handle has gone since
 * (`dx`, `dy`), never from the last answer. So a pointer that passes a limit and comes back picks the box up where it
 * is, and turning "keep proportions" on or off in the middle of a move is only a matter of asking again.
 *
 * Apps differ in a few rules. Each is an option here, so each app keeps the behaviour it has:
 *   - `shiftMeans`      'keeps': holding Shift keeps the proportions. 'frees': proportions are kept until Shift is held.
 *   - `cornerRule`      'further-moved': a corner follows the side the pointer moved further, as a share of that side.
 *                       'larger-box': a corner takes whichever of the two sides asks for the larger box.
 *   - `sidesKeepRatio`  true: a side handle takes the other dimension with it. false: a side handle is always free.
 *   - `min` / `max`     the least and the most a side may be (or `width` / `height` for a range a side). Optional.
 *   - `snap`            a grid the dragged sides land on. Optional.
 *   - `whole`           whole numbers come back (the default), or the exact fractions.
 *
 * Plain-words page: docs/resize-a-box.md
 */
export interface ResizeRect {
  x: number
  y: number
  width: number
  height: number
}

/** The eight handles, by compass: the four sides and the four corners. */
export type ResizeHandle = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw'

/** The least and the most a side may be. Left out: at least 1, and no most. */
export interface SideRange {
  min?: number
  max?: number
}

/** What holding Shift means in an app: it keeps the proportions, or it frees them. */
export type ShiftMeaning = 'keeps' | 'frees'

/** How a corner picks the side it follows when the proportions are kept. */
export type CornerRule = 'further-moved' | 'larger-box'

export interface ResizeOptions {
  /** Keep the proportions the box had when the move began. Wins over `shiftMeans` + `shiftKey` when given. */
  keepRatio?: boolean
  /** What Shift means in this app. With `shiftKey`, decides `keepRatio` when that is left out. */
  shiftMeans?: ShiftMeaning
  /** Whether Shift is held now (the event's `shiftKey`). */
  shiftKey?: boolean
  /** Which side a corner follows with the proportions kept. Default 'further-moved'. */
  cornerRule?: CornerRule
  /** A side handle takes the other dimension with it when the proportions are kept. Default true. */
  sidesKeepRatio?: boolean
  /** The least either side may be. Default 1. */
  min?: number
  /** The most either side may be. Default: no most. */
  max?: number
  /** The width's own range, in place of `min` and `max`. */
  width?: SideRange
  /** The height's own range, in place of `min` and `max`. */
  height?: SideRange
  /** A grid: a dragged side lands on a multiple of this. */
  snap?: number
  /** Whole numbers come back. Default true. */
  whole?: boolean
}

export interface ResizeResult {
  rect: ResizeRect
  /** The side or sides whose limit stopped the box, when it was asked to go further than it went. */
  held: { width?: 'min' | 'max'; height?: 'min' | 'max' }
  /** Whether the proportions were kept on this move. */
  keptRatio: boolean
}

/** The same answer without `keptRatio`: what `resizeRectInRatio` gives. */
export interface RatioResize {
  rect: ResizeRect
  held: { width?: 'min' | 'max'; height?: 'min' | 'max' }
}

const NEAR = 1e-9
const DEFAULT_MIN = 1

const has = (handle: string, side: string) => handle.indexOf(side) > -1
const finite = (n: number) => (typeof n === 'number' && isFinite(n) ? n : 0)
const copy = (r: ResizeRect): ResizeRect => ({ x: r.x, y: r.y, width: r.width, height: r.height })
const least = (range: SideRange | undefined) => (range && typeof range.min === 'number' ? range.min : DEFAULT_MIN)
const most = (range: SideRange | undefined) => (range && typeof range.max === 'number' ? range.max : Infinity)

/** A length inside its range, as a whole number when asked. */
function fit(n: number, lo: number, hi: number, whole: boolean) {
  if (!whole) return Math.min(Math.max(n, lo), hi)
  return Math.min(Math.max(Math.round(n), Math.ceil(lo - NEAR)), Math.floor(hi + NEAR))
}

/** True for the four corners, false for the four sides. */
export function isCornerHandle(handle: ResizeHandle): boolean {
  return (has(handle, 'e') || has(handle, 'w')) && (has(handle, 'n') || has(handle, 's'))
}

/**
 * Whether the proportions are kept, from what Shift means in the app and whether it is held.
 *   keepsRatio('keeps', true)  -> true    keepsRatio('keeps', false) -> false   (Shift keeps)
 *   keepsRatio('frees', true)  -> false   keepsRatio('frees', false) -> true    (Shift frees)
 */
export function keepsRatio(shiftMeans: ShiftMeaning, shiftKey: boolean): boolean {
  return shiftMeans === 'frees' ? !shiftKey : Boolean(shiftKey)
}

/**
 * How far a handle has gone when the app knows where the pointer IS, not how far it moved: the distance from the
 * handle's own side of `start` to the pointer. Zero for a direction the handle does not go.
 */
export function handleDelta(start: ResizeRect, handle: ResizeHandle, pointerX: number, pointerY: number): { dx: number; dy: number } {
  const dx = has(handle, 'e') ? pointerX - (start.x + start.width) : has(handle, 'w') ? pointerX - start.x : 0
  const dy = has(handle, 's') ? pointerY - (start.y + start.height) : has(handle, 'n') ? pointerY - start.y : 0
  return { dx, dy }
}

/** (dx, dy) changed so that each dragged side lands on the grid. */
function snapMove(start: ResizeRect, handle: ResizeHandle, dx: number, dy: number, grid: number) {
  const to = (at: number, by: number) => Math.round((at + by) / grid) * grid - at
  return {
    dx: has(handle, 'e') ? to(start.x + start.width, dx) : has(handle, 'w') ? to(start.x, dx) : dx,
    dy: has(handle, 's') ? to(start.y + start.height, dy) : has(handle, 'n') ? to(start.y, dy) : dy,
  }
}

/**
 * `start` after `handle` was moved by (dx, dy), each dragged side on its own: a side handle moves its side, a corner
 * both of its sides, and the sides across stay where they are. Each side stays inside its range (it never flips).
 */
export function resizeRectFree(start: ResizeRect, handle: ResizeHandle, dx: number, dy: number, width: SideRange = {}, height: SideRange = {}, whole = true): RatioResize {
  const rect = copy(start)
  const held: RatioResize['held'] = {}
  if (has(handle, 'e') || has(handle, 'w')) {
    const west = has(handle, 'w')
    const want = start.width + (west ? -finite(dx) : finite(dx))
    rect.width = fit(want, least(width), most(width), whole)
    if (want > most(width) + NEAR) held.width = 'max'
    else if (want < least(width) - NEAR) held.width = 'min'
    if (west) rect.x = start.x + start.width - rect.width
  }
  if (has(handle, 'n') || has(handle, 's')) {
    const north = has(handle, 'n')
    const want = start.height + (north ? -finite(dy) : finite(dy))
    rect.height = fit(want, least(height), most(height), whole)
    if (want > most(height) + NEAR) held.height = 'max'
    else if (want < least(height) - NEAR) held.height = 'min'
    if (north) rect.y = start.y + start.height - rect.height
  }
  return { rect, held }
}

/**
 * `start` after `handle` was moved by (dx, dy), with the proportions of `start` kept and each side inside its range.
 *
 *   - A corner follows one of its two sides and the corner across stays where it is. Which side: with
 *     'further-moved', the one the pointer moved further as a share of that side (200 of a 1000 width is less than
 *     300 of a 750 height), out or in; with 'larger-box', the one that asks for the larger box.
 *   - A side: that side follows the pointer and the other dimension follows it. The side across stays, and of the
 *     other two the top and the left stay: the box grows to the right or down.
 *   - Limits: the whole box stops when EITHER side reaches one, so the proportions hold at the limits too. `held`
 *     says which side stopped it.
 *
 * A box with no width or no height, or ranges no size fits, comes back as it was.
 */
export function resizeRectInRatio(
  start: ResizeRect,
  handle: ResizeHandle,
  dx: number,
  dy: number,
  width: SideRange = {},
  height: SideRange = {},
  cornerRule: CornerRule = 'further-moved',
  whole = true,
): RatioResize {
  const W = start.width
  const H = start.height
  if (!(W > 0) || !(H > 0)) return { rect: copy(start), held: {} }
  const across = has(handle, 'e') || has(handle, 'w')
  const down = has(handle, 'n') || has(handle, 's')
  const west = has(handle, 'w')
  const north = has(handle, 'n')
  // how many times its first size each dragged side is asked to be
  const byWidth = across ? (W + (west ? -finite(dx) : finite(dx))) / W : null
  const byHeight = down ? (H + (north ? -finite(dy) : finite(dy))) / H : null
  // the side the box follows: the width unless the height leads
  let widthLeads = byWidth !== null
  if (byWidth !== null && byHeight !== null) {
    widthLeads = cornerRule === 'larger-box' ? byWidth >= byHeight : Math.abs(byWidth - 1) >= Math.abs(byHeight - 1)
  }
  const want = widthLeads ? (byWidth as number) : byHeight !== null ? byHeight : 1
  const minW = least(width)
  const maxW = most(width)
  const minH = least(height)
  const maxH = most(height)
  // the box is as many times its first size both ways: the least and the most that keep both sides in their ranges
  const lo = Math.max(minW / W, minH / H)
  const hi = Math.min(maxW / W, maxH / H)
  const held: RatioResize['held'] = {}
  if (lo > hi + NEAR) {
    if (want !== 1) {
      const which = want > 1 ? 'max' : 'min'
      held.width = which
      held.height = which
    }
    return { rect: copy(start), held }
  }
  let by = want
  if (want > hi) {
    by = hi
    if (maxW / W <= hi + NEAR) held.width = 'max'
    if (maxH / H <= hi + NEAR) held.height = 'max'
  } else if (want < lo) {
    by = lo
    if (minW / W >= lo - NEAR) held.width = 'min'
    if (minH / H >= lo - NEAR) held.height = 'min'
  }
  // the side that leads is worked out first and the other from it, so a fraction asked for is the fraction given
  // (and when no limit is in the way, the length is the first one plus the move itself, with no rounding to lose)
  const free = by === want
  const leadW = free && widthLeads && across ? W + (west ? -finite(dx) : finite(dx)) : W * by
  const leadH = free && !widthLeads && down ? H + (north ? -finite(dy) : finite(dy)) : H * by
  const w = fit(widthLeads ? leadW : (leadH * W) / H, minW, maxW, whole)
  const h = fit(widthLeads ? (leadW * H) / W : leadH, minH, maxH, whole)
  return {
    rect: {
      // a dragged left or top side moves; the side across it stays. A side that only follows grows right or down
      x: west ? start.x + W - w : start.x,
      y: north ? start.y + H - h : start.y,
      width: w,
      height: h,
    },
    held,
  }
}

/**
 * The one to call from an app: `start` after `handle` was moved by (dx, dy), by the app's own rules (`options`).
 *
 *   // Shift keeps the proportions, sides too, 100 to 2500 a side
 *   resizeRect(board, 'se', 200, 0, { shiftMeans: 'keeps', shiftKey: e.shiftKey, min: 100, max: 2500 })
 *   // proportions kept until Shift is held, corners only, the larger box wins, at least 8
 *   resizeRect(layer, 'se', dx, dy, { shiftMeans: 'frees', shiftKey: e.shiftKey, cornerRule: 'larger-box', sidesKeepRatio: false, min: 8 })
 */
export function resizeRect(start: ResizeRect, handle: ResizeHandle, dx: number, dy: number, options: ResizeOptions = {}): ResizeResult {
  const width: SideRange = options.width || { min: options.min, max: options.max }
  const height: SideRange = options.height || { min: options.min, max: options.max }
  const whole = options.whole !== false
  const asked = typeof options.keepRatio === 'boolean' ? options.keepRatio : options.shiftMeans ? keepsRatio(options.shiftMeans, Boolean(options.shiftKey)) : false
  const inRatio = asked && start.width > 0 && start.height > 0 && (isCornerHandle(handle) || options.sidesKeepRatio !== false)
  let move = { dx: finite(dx), dy: finite(dy) }
  if (typeof options.snap === 'number' && options.snap > 0) move = snapMove(start, handle, move.dx, move.dy, options.snap)
  const out = inRatio
    ? resizeRectInRatio(start, handle, move.dx, move.dy, width, height, options.cornerRule || 'further-moved', whole)
    : resizeRectFree(start, handle, move.dx, move.dy, width, height, whole)
  return { rect: out.rect, held: out.held, keptRatio: inRatio }
}

export interface KeyStepOptions {
  /** How far one press moves the handle. Default 10. */
  step?: number
  /** How far with the "big step" key held. Default 50. */
  bigStep?: number
  /** Whether the "big step" key is held. */
  big?: boolean
}

/**
 * An arrow key on a handle, as a move for `resizeRect`: the side moves the way the arrow points (Right on the left
 * handle makes the box narrower). Null for a key the handle has no use for (Up on a side that only goes left and
 * right, or any key that is not an arrow).
 */
export function resizeKeyStep(handle: ResizeHandle, key: string, options: KeyStepOptions = {}): { dx: number; dy: number } | null {
  const small = typeof options.step === 'number' ? options.step : 10
  const large = typeof options.bigStep === 'number' ? options.bigStep : 50
  const step = options.big ? large : small
  const across = has(handle, 'e') || has(handle, 'w')
  const down = has(handle, 'n') || has(handle, 's')
  if (key === 'ArrowLeft' && across) return { dx: -step, dy: 0 }
  if (key === 'ArrowRight' && across) return { dx: step, dy: 0 }
  if (key === 'ArrowUp' && down) return { dx: 0, dy: -step }
  if (key === 'ArrowDown' && down) return { dx: 0, dy: step }
  return null
}
