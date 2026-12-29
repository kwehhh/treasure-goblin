const expect = require("chai").expect;
const _ = require("../src/util/common.ts").default;

describe('Utils', function () {
  it('camel2Kebab', () => {
    const value = _.camel2Kebab('pizzaTime');
    expect(value).to.equal('pizza-time');
  });

  it('camel2Kebab: only a capital letter gets a dash', () => {
    expect(_.camel2Kebab('backgroundColor')).to.equal('background-color');
    expect(_.camel2Kebab('borderTopLeftRadius')).to.equal('border-top-left-radius');
    expect(_.camel2Kebab('WebkitTransform')).to.equal('-webkit-transform');
    // digits, spaces and dashes are not capitals (these were margin-2-top, my- name, margin--top)
    expect(_.camel2Kebab('margin2Top')).to.equal('margin2-top');
    expect(_.camel2Kebab('my name')).to.equal('my name');
    expect(_.camel2Kebab('margin-top')).to.equal('margin-top');
    expect(_.camel2Kebab('grid_area')).to.equal('grid_area');
    expect(_.camel2Kebab('')).to.equal('');
  });

  it('getStyleName: the names Respawn writes come out as before', () => {
    expect(_.getStyleName('fontSize')).to.equal('font-size');
    expect(_.getStyleName('whiteSpace')).to.equal('white-space');
    expect(_.getStyleName('zIndex')).to.equal('z-index');
    expect(_.getStyleName('color')).to.equal('color');
    expect(_.getStyleName('-webkit-box')).to.equal('-webkit-box');
    expect(_.getStyleName('--my-colour')).to.equal('--my-colour');
    expect(_.getStyleName('margin-top')).to.equal('margin-top');
  });

  it('trimLeadingZeroes', () => {
    const value = _.trimLeadingZeroes('0001');
    expect(value).to.equal('1');
  });

  it('trimLeadingZeroes: all zeroes is 0, and only the whole part is trimmed', () => {
    // these two stopped with "DEFAULT_VALUE is not defined"
    expect(_.trimLeadingZeroes('000')).to.equal('0');
    expect(_.trimLeadingZeroes('00.5')).to.equal('0.5');
    expect(_.trimLeadingZeroes('0')).to.equal('0');
    expect(_.trimLeadingZeroes('0.5')).to.equal('0.5');
    expect(_.trimLeadingZeroes('10')).to.equal('10');
    expect(_.trimLeadingZeroes('1000')).to.equal('1000');
    // after the point a zero is part of the number (these were 7.50 and 0.5)
    expect(_.trimLeadingZeroes('007.050')).to.equal('7.050');
    expect(_.trimLeadingZeroes('0.05')).to.equal('0.05');
    expect(_.trimLeadingZeroes('-007')).to.equal('-7');
    expect(_.trimLeadingZeroes('')).to.equal('');
  });

  it('getLabel: the first value with something to show, as text', () => {
    // every one of these was the text "null"
    expect(_.getLabel(['Save', 'Other'])).to.equal('Save');
    expect(_.getLabel([null, undefined, '', 'Second'])).to.equal('Second');
    expect(_.getLabel([undefined, 12])).to.equal('12');
    expect(_.getLabel([null, 0, 'x'])).to.equal('0');
    expect(_.getLabel([false, NaN, true, 'x'])).to.equal('x');
    expect(_.getLabel([null, '', undefined])).to.equal('');
    expect(_.getLabel([])).to.equal('');
    expect(_.getLabel(undefined)).to.equal('');
  });

  it('isElement: outside a browser the answer is no, not an error', () => {
    expect(typeof Element).to.equal('undefined');
    expect(_.isElement({})).to.equal(false);
    expect(_.isElement(null)).to.equal(false);
    expect(_.isElement('div')).to.equal(false);
  });

  it('isElement: in a browser, an element and the document are yes', () => {
    class FakeElement {}
    class FakeDocument {}
    global.Element = FakeElement;
    global.HTMLDocument = FakeDocument;
    try {
      expect(_.isElement(new FakeElement())).to.equal(true);
      expect(_.isElement(new FakeDocument())).to.equal(true);
      expect(_.isElement({})).to.equal(false);
      expect(_.isElement(null)).to.equal(false);
    } finally {
      delete global.Element;
      delete global.HTMLDocument;
    }
  });
});
