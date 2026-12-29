const expect = require("chai").expect;
const { createRainbowTextEngine, generateRainbowColors, toHsl } = require("../src/util/rainbow-text.ts");
const exported = require("../src/export.ts");

describe('rainbow-text', function () {
  it('toHsl: a colour as text, in whole numbers', () => {
    expect(toHsl(120, 100, 50)).to.equal('hsl(120 100% 50%)');
    expect(toHsl(119.6, 99.5, 49.4)).to.equal('hsl(120 100% 49%)');
  });

  it('generateRainbowColors: the colour wheel cut into even steps', () => {
    expect(generateRainbowColors(4)).to.deep.equal([
      'hsl(0 100% 50%)',
      'hsl(90 100% 50%)',
      'hsl(180 100% 50%)',
      'hsl(270 100% 50%)'
    ]);
    expect(generateRainbowColors(2, { saturation: 80, lightness: 40, hueOffset: 30 })).to.deep.equal([
      'hsl(30 80% 40%)',
      'hsl(210 80% 40%)'
    ]);
  });

  it('generateRainbowColors: always at least one colour', () => {
    expect(generateRainbowColors(0)).to.deep.equal(['hsl(0 100% 50%)']);
    expect(generateRainbowColors(-3)).to.have.length(1);
    expect(generateRainbowColors('x')).to.have.length(1);
  });

  it('engine: one colour a letter, and each tick moves every letter on to the next colour', () => {
    const engine = createRainbowTextEngine({ text: 'abcd' });
    expect(engine.chars).to.deep.equal(['a', 'b', 'c', 'd']);
    expect(engine.palette).to.deep.equal(generateRainbowColors(4));
    expect(engine.intervalSpeed).to.equal(150);
    expect(engine.getColorAt(0)).to.equal('hsl(0 100% 50%)');
    expect(engine.getColorAt(3)).to.equal('hsl(270 100% 50%)');
    expect(engine.nextTick()).to.equal(1);
    expect(engine.getColorAt(0)).to.equal('hsl(90 100% 50%)');
    expect(engine.getColorAt(3)).to.equal('hsl(0 100% 50%)');
    // after as many ticks as there are letters, it is back where it began
    engine.nextTick();
    engine.nextTick();
    expect(engine.nextTick()).to.equal(0);
    expect(engine.getColorAt(0)).to.equal('hsl(0 100% 50%)');
  });

  it('engine: what Respawn passes (text, intervalSpeed, saturation, lightness, hueOffset)', () => {
    const engine = createRainbowTextEngine({ text: 'hi', intervalSpeed: 40, saturation: 90, lightness: 60, hueOffset: 10 });
    expect(engine.chars).to.deep.equal(['h', 'i']);
    expect(engine.intervalSpeed).to.equal(40);
    expect(engine.palette).to.deep.equal(['hsl(10 90% 60%)', 'hsl(190 90% 60%)']);
  });

  it('engine: a number is read as text, and no text gives no letters', () => {
    expect(createRainbowTextEngine({ text: 2026 }).chars).to.deep.equal(['2', '0', '2', '6']);
    const empty = createRainbowTextEngine();
    expect(empty.chars).to.deep.equal([]);
    expect(empty.getColorAt(0)).to.be.a('string');
  });

  it('engine.start: paints at once, again on every tick, and stops when told', (done) => {
    const engine = createRainbowTextEngine({ text: 'abc', intervalSpeed: 5 });
    const seen = [];
    const stop = engine.start((colorAt) => seen.push(colorAt(0)));
    expect(seen).to.deep.equal(['hsl(0 100% 50%)']);
    setTimeout(() => {
      stop();
      const count = seen.length;
      expect(count).to.be.at.least(2);
      expect(seen[1]).to.equal('hsl(120 100% 50%)');
      setTimeout(() => {
        expect(seen.length).to.equal(count);
        done();
      }, 30);
    }, 40);
  });

  it('is on the package\'s default export and by name', () => {
    expect(exported.default.createRainbowTextEngine).to.equal(createRainbowTextEngine);
    expect(exported.default.generateRainbowColors).to.equal(generateRainbowColors);
    expect(exported.default.toHsl).to.equal(toHsl);
    expect(exported.createRainbowTextEngine).to.equal(createRainbowTextEngine);
  });
});
