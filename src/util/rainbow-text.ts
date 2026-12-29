const DEFAULT_INTERVAL_SPEED = 150;

export type RainbowTextOptions = {
  text?: string | number;
  intervalSpeed?: number;
  saturation?: number;
  lightness?: number;
  hueOffset?: number;
};

/** The colour settings on their own, for `generateRainbowColors`. */
export type RainbowColorOptions = { saturation?: number; lightness?: number; hueOffset?: number };

/** What the app hands to `start`: it is given a function that says the colour of letter `index` right now. */
export type RainbowPaint = (colorAtIndex: (index: number) => string) => void;

/** What `createRainbowTextEngine` gives back. */
export type RainbowTextEngine = {
  /** The text, one letter an entry. */
  chars: string[];
  /** The colours, one a letter. */
  palette: string[];
  /** The tick, in thousandths of a second. */
  intervalSpeed: number;
  /** The colour of letter `index` right now. */
  getColorAt: (index: number) => string;
  /** Moves every letter on by one colour; gives the tick number. */
  nextTick: () => number;
  /** Paints at once and on every tick; gives back a function that stops it. */
  start: (apply: RainbowPaint) => () => void;
};

export function toHsl(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
}

export function generateRainbowColors(
  count: number,
  options: RainbowColorOptions = {}
): string[] {
  const safeCount = Math.max(1, Number(count) || 1);
  const s = typeof options.saturation === 'number' ? options.saturation : 100;
  const l = typeof options.lightness === 'number' ? options.lightness : 50;
  const offset = typeof options.hueOffset === 'number' ? options.hueOffset : 0;

  const step = 360 / safeCount;
  return Array.from({ length: safeCount }, (_, i) => toHsl(offset + i * step, s, l));
}

/**
 * Create a DOM-agnostic "engine" for RainbowText.
 *
 * This module contains NO DOM usage and can be shared across runtimes.
 * Consumers provide `paint(colorsByIndex)` to apply colors however they want
 * (DOM spans, canvas, terminal, etc).
 */
export function createRainbowTextEngine(options: RainbowTextOptions = {}): RainbowTextEngine {
  const {
    text = '',
    intervalSpeed = DEFAULT_INTERVAL_SPEED,
    saturation = 100,
    lightness = 50,
    hueOffset = 0,
  } = options;

  const value = String(text);
  const chars = value.split('');
  const palette = generateRainbowColors(chars.length, { saturation, lightness, hueOffset });

  let tick = 0;

  const getColorAt = (index: number) => {
    if (!palette.length) return '';
    return palette[(index + tick) % palette.length];
  };

  const nextTick = () => {
    if (!palette.length) return tick;
    tick = (tick + 1) % palette.length;
    return tick;
  };

  const paint = (apply: RainbowPaint) => apply(getColorAt);

  const start = (apply: RainbowPaint) => {
    // initial
    paint(apply);
    const id = setInterval(() => {
      nextTick();
      paint(apply);
    }, intervalSpeed);
    return () => clearInterval(id);
  };

  return {
    chars,
    palette,
    intervalSpeed,
    getColorAt,
    nextTick,
    start,
  };
}

