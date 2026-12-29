# Small helpers

Little one-line tools, mostly for turning one kind of text into another. They all live in `src/util/common.ts` and come on the package's default export (`goblin.toPx(12)`).

**Used by:** Respawn uses three of them (`getStyleName`, `isPxImpliedValue`, `toPx`) to write styles onto the page. The rest have no user yet.

## Words and numbers as text

| Helper | What it does | Example |
| --- | --- | --- |
| `camel2Kebab(text)` | Turns a joinedUpName into a name-with-dashes (how style names are written). Only a capital letter gets a dash. | `backgroundColor` becomes `background-color`; `margin2Top` becomes `margin2-top` |
| `getStyleName(name)` | The same, but a name that already starts with a dash is left alone. | `fontSize` becomes `font-size`; `-webkit-box` stays |
| `toPx(number)` | Adds "px" (screen dots) to a number. | `12` becomes `12px` |
| `toStr(value)` | Turns anything into text. | the number `12` becomes the text `12` |
| `num2Str(value)` | Keeps the whole number at the front and makes it text. | `12.7px` becomes `12`; `3.9` becomes `3` (cut, not rounded) |
| `trimLeadingZeroes(text)` | Takes the extra zeroes off the front of a number. One zero is kept when that is all there is, and nothing after the point is touched. | `0001` becomes `1`; `000` becomes `0`; `007.050` becomes `7.050`; `0.5` stays |
| `getLabel(list)` | Gives the first thing in a list that has something to show, as text. The number 0 counts; empty text and "nothing" do not. | nothing, empty, `Second`: `Second`. All empty: empty text |

## Cutting a list into pieces

```
splitToChunks([1, 2, 3, 4, 5], 2)        [1, 2]  [3, 4]  [5]        counted from the front
splitToChunksRight([1, 2, 3, 4, 5], 2)   [1]  [2, 3]  [4, 5]        counted from the back
```

| Helper | What it does | Example |
| --- | --- | --- |
| `splitToChunks(list, size)` | Cuts a list, or a piece of text, into pieces of the same size, from the front. The last piece gets what is left. | `abcde` by 2: `ab`, `cd`, `e` |
| `splitToChunksRight(list, size)` | The same, counted from the back. The first piece gets what is left. Handy for digits: thousands are counted from the right. | `1234567` by 3: `1`, `234`, `567` |

## Yes-or-no checks

| Helper | The question it answers | Example |
| --- | --- | --- |
| `isNumber(value)` | Is this a number, not text that looks like one? | `4` yes; `"4"` no |
| `isPxImpliedValue(value, name)` | Should "px" be added to this style value? Yes for a bare number, except for `opacity` and `zIndex`, which are plain numbers. | `12` for `width`: yes; `0.5` for `opacity`: no |
| `isNode(value)` | Is this a piece of a web page (an element)? | a button on the page: yes; the text `"x"`: no |
| `isElement(value)` | The same question, asked the browser's own way. The page itself (its document) is a yes too. Outside a browser the answer is always no. | a button on the page: yes |

## Known quirks

None open.

Fixed in 0.1.0-alpha.1 (each has tests in `test/test.js`):

- `camel2Kebab` treated digits, spaces and dashes as capital letters: `margin2Top` became `margin-2-top`, `my name` became `my- name`, `margin-top` became `margin--top`. Now only a capital letter gets a dash. Names made of letters only, which is all Respawn passes, come out as before.
- `trimLeadingZeroes` stopped with an error on a number that is all zeroes (`000`, `00.5`). Now `000` is `0`. It also trimmed after the decimal point, which changed the number (`0.05` became `0.5`). Now only the whole part is trimmed.
- `getLabel` always answered the text `null`. Now it gives the first value with something to show, or empty text.
- `isElement` stopped with an error outside a browser. Now it answers no there.

## For programmers

```js
import goblin from '@unfocused/treasure-goblin'

goblin.camel2Kebab('pizzaTime') // 'pizza-time'
goblin.splitToChunksRight('1234567', 3) // ['1', '234', '567']
```

| Signature | Returns |
| --- | --- |
| `camel2Kebab(str: string)` | `string` |
| `getStyleName(name: string)` | `string` |
| `toPx(num: number)` | `string` |
| `toStr(val: any)` | `string` |
| `num2Str(val: string \| number)` | `string` |
| `trimLeadingZeroes(string: string)` | `string` |
| `splitToChunks(arr: string \| any[], chunkSize: number)` | `array` of pieces |
| `splitToChunksRight(arr: string \| any[], chunkSize: number)` | `array` of pieces |
| `isNumber(value: any)` | `boolean` |
| `isPxImpliedValue(value: any, key: string)` | `boolean` |
| `isNode(val: any)` | `boolean` |
| `isElement(element: any)` | `boolean` |
| `getLabel(arr: any[])` | `string` (`''` when nothing fits) |

Tests: `test/test.js` covers `camel2Kebab`, `getStyleName`, `trimLeadingZeroes`, `getLabel` and `isElement`.
