// Builds annotation target selectors in the formats the client stores

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const decodeEntities = (text) =>
  text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, code) => {
    if (code[0] !== '#') {
      return ENTITIES[code] ?? entity;
    }
    const isHex = code[1].toLowerCase() === 'x';
    return String.fromCodePoint(
      parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10)
    );
  });

const findQuote = (text, quote) => {
  const start = text.indexOf(quote);

  if (start < 0) {
    throw new Error(`Quote not found: "${quote}"`);
  }
  if (text.indexOf(quote, start + 1) >= 0) {
    throw new Error(`Quote appears more than once: "${quote}"`);
  }

  return { start, end: start + quote.length };
};

const textSelector = (text, quote) => [{ quote, ...findQuote(text, quote) }];

// Splits TEI into its text nodes, recording where each one sits in the tree
const readTextNodes = (xml) => {
  const nodes = [];
  const stack = [{ path: '', position: [], start: 0, counts: {}, index: -1 }];
  let length = 0;

  const tokens =
    /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(\/?)([^\s/>]+)((?:"[^"]*"|'[^']*'|[^"'>])*?)(\/?)>|([^<]+)/g;

  for (const [, closing, name, attributes, selfClosing, raw] of xml.matchAll(
    tokens
  )) {
    const parent = stack[stack.length - 1];

    if (raw) {
      // Whitespace around the root element isn't part of the document
      if (stack.length === 1) continue;

      const text = decodeEntities(raw.replace(/\r\n?/g, '\n'));

      // Text split by a comment still counts as a single node
      if (!parent.text) {
        parent.index += 1;
        parent.text = {
          element: parent,
          position: [...parent.position, parent.index],
          start: length,
          text: '',
        };
        nodes.push(parent.text);
      }
      parent.text.text += text;
      length += text.length;
    } else if (closing) {
      stack.pop();
    } else if (name) {
      parent.text = null;
      parent.index += 1;
      parent.counts[name] = (parent.counts[name] || 0) + 1;

      if (!selfClosing) {
        const id = attributes.match(/\sxml:id\s*=\s*["']([^"']*)["']/)?.[1];

        stack.push({
          path: id
            ? `//${name}[@xml:id='${id}']`
            : `${parent.path}/${name}[${parent.counts[name]}]`,
          position: [...parent.position, parent.index],
          start: length,
          counts: {},
          index: -1,
        });
      }
    }
  }

  return nodes;
};

const teiSelector = (xml, quote) => {
  const nodes = readTextNodes(xml);
  const { start, end } = findQuote(
    nodes.map(({ text }) => text).join(''),
    quote
  );

  const startNode = nodes.findLast((node) => node.start <= start);
  const endNode = nodes.findLast((node) => node.start < end);

  const xpath = ({ element }, offset) => ({
    type: 'XPathSelector',
    value: `${element.path}::${offset - element.start}`,
  });

  const position = startNode.position
    .map((index) => String(index).padStart(6, '0'))
    .join('/');
  const offset = String(start - startNode.start).padStart(10, '0');

  return [
    {
      position: `${position}::${offset}`,
      start,
      startSelector: xpath(startNode, start),
      end,
      endSelector: xpath(endNode, end),
      quote: quote.replace(/\s+/g, ' '),
    },
  ];
};

const rectangleSelector = ({ x, y, w, h }) => ({
  type: 'RECTANGLE',
  geometry: {
    bounds: { minX: x, minY: y, maxX: x + w, maxY: y + h },
    rot: 0,
    x,
    y,
    w,
    h,
  },
});

module.exports = { rectangleSelector, teiSelector, textSelector };
