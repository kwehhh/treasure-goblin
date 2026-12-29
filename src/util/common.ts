export default {
  /**
   * Convert camelCase to kebab-case. Only a capital letter gets a dash: digits, spaces, dashes and other signs are
   * left as they are (margin2Top -> margin2-top, margin-top -> margin-top).
   * @param {string} str - input string
   * @returns {string} converted to kebab-case.
   */
   camel2Kebab(str) {
    // a capital letter is one that has a small form: a digit or a sign does not
    return str.split('').map(s => s !== s.toLowerCase() ? `-${s.toLowerCase()}` : s).join('')
   },
  /**
   * Split input into array of even sized chunks
   * @param {string|array} input - input to chunk
   * @param {number} chunkSize - chunk input by every n size
   * @returns {array} of chunks from source input
   */
  splitToChunks: (arr, chunkSize) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i+=chunkSize) {
      chunks.push(arr.slice(i, i + chunkSize));
    }
    return chunks;
  },
  /**
   * Split input into array of even sized chunks starting from the last value
   * @param {string|array} input - input to chunk
   * @param {number} chunkSize - chunk input by every n size
   * @returns {array} of chunks from source input
   */
  splitToChunksRight: (arr, chunkSize) => {
    const chunks = [];
    for (let i = arr.length; i > 0; i-=chunkSize) {
      // chunks.push(arr.slice(i, i + chunkSize));
      chunks.unshift(arr.slice(Math.max(0, i - chunkSize), i));
      // console.log('splitToChunksRight', i - chunkSize, i, arr[i]);
    }


    // console.log('splitToChunksRight', chunks, arr, arr.length, chunkSize);

    return chunks;
  },
  /**
   * The first value in the list that has something to show, as text. The number 0 counts; null, undefined, false,
   * NaN and empty text do not.
   * @param {array} arr - values to pick from, in order of preference
   * @returns {string} the first usable value as text, or '' when there is none.
   */
  getLabel: arr => {
    if (!arr || typeof arr.length !== 'number') {
      return '';
    }
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (item === 0 || (Boolean(item) && item !== true)) {
        return `${item}`;
      }
    }

    return '';
  },
  /**
   * Check if value is a page element (or the page's document). Outside a browser there are none, so the answer is no.
   * @param {*} element - value to check
   * @returns {boolean} true if element or document
   */
  isElement(element) {
    if (typeof Element !== 'undefined' && element instanceof Element) {
      return true;
    }
    return typeof HTMLDocument !== 'undefined' && element instanceof HTMLDocument;
  },
  getStyleName(name) {
    if (name.charAt(0) === '-') {
      return name;
    }
    return this.camel2Kebab(name);
  },
  isNode: val => {
    return typeof val === 'object' ? Boolean(val && val.nodeType === 1) : false;
  },
  /**
   * Check if value is number
   * @param {*} value - value to check
   * @returns {boolean} true if number
   */
  isNumber: value => typeof value === 'number',
  isPxImpliedValue(value, key) {
    if (this.isNumber(value) && (key !== 'opacity' && key !== 'zIndex')) {
      return true;
    }

    return false;
  },
  num2Str: val => `${parseInt(val, 10)}`,
  toPx: num => `${num}px`,
  toStr: val => `${val}`,
  /**
   * Trim leading zeroes from number string. Only the whole part is trimmed, and one zero is kept when that is all
   * there is: 0001 -> 1, 000 -> 0, 007.050 -> 7.050, 0.05 -> 0.05, -007 -> -7.
   * @param {string} string - number string
   * @returns {string} of trimmed leading zeroes
   */
  trimLeadingZeroes: string => {
    return `${string}`.replace(/^(-?)0+(?=\d)/, '$1');
  }
};
