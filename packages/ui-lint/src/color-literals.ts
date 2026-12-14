// CSS named colors. `transparent` and `currentcolor` are intentionally absent: they carry no hue.
const namedColors = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet
  brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue
  darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange
  darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise
  darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen
  fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred
  indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
  lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen
  lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta
  maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue
  mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin
  navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen
  paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple
  red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet
  wheat white whitesmoke yellow yellowgreen`.split(/\s+/),
);

export type ColorLiteralOptions = {
  /** Treat `oklch()` as acceptable. Token enforcement reports it; format enforcement does not. */
  allowOklch: boolean;
};

const hex = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const colorFunction = /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi;
const word = /(?<![\w#.-])[a-z]+(?![\w(-])/gi;

/** Remove `var()` and `url()` calls, balanced, so their arguments are never read as colors. */
function withoutReferences(value: string): string {
  let result = "";
  for (let index = 0; index < value.length;) {
    const match = /(?<![\w-])(?:var|url)\(/i.exec(value.slice(index));
    if (!match) return result + value.slice(index);
    const start = index + match.index;
    result += value.slice(index, start);
    let depth = 0;
    let end = start + match[0].length - 1;
    for (; end < value.length; end++) {
      if (value[end] === "(") depth++;
      else if (value[end] === ")" && --depth === 0) break;
    }
    index = end + 1;
  }
  return result;
}

/**
 * Static color syntax in a CSS value: hex, color functions and named colors.
 * Values built from template expressions are never passed here; provenance needs a data-flow check.
 */
export function colorLiterals(value: string, options: ColorLiteralOptions): string[] {
  const text = withoutReferences(value);
  const found = [...text.matchAll(hex)].map((match) => match[0]);
  for (const match of text.matchAll(colorFunction))
    if (!(options.allowOklch && match[1].toLowerCase() === "oklch")) found.push(`${match[1]}()`);
  for (const match of text.matchAll(word))
    if (namedColors.has(match[0].toLowerCase())) found.push(match[0]);
  return found;
}
