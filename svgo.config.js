/* eslint-env node */

// Returns the absolute vertices of a path made of straight segments.
const getVertices = (d) => {
  const tokens = d.match(/[a-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi);
  const vertices = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  let command = "";
  let i = 0;

  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) command = tokens[i++];
    const relative = command === command.toLowerCase();
    const next = (origin) => Number(tokens[i++]) + (relative ? origin : 0);

    switch (command.toLowerCase()) {
      case "m":
        [x, y] = [next(x), next(y)];
        [startX, startY] = [x, y];
        command = relative ? "l" : "L";
        break;
      case "l":
        [x, y] = [next(x), next(y)];
        break;
      case "h":
        x = next(x);
        break;
      case "v":
        y = next(y);
        break;
      case "z":
        [x, y] = [startX, startY];
        break;
      default:
        throw new Error(`expandMarkers: unsupported path command ${command}`);
    }
    vertices.push([x, y]);
  }
  return vertices;
};

// Figma ignores <marker>, which drops the stars from the US flags.
// Replace marker-mid references with real copies of the marker content.
const expandMarkers = {
  name: "expandMarkers",
  fn: () => {
    const markers = new Map();
    return {
      element: {
        enter: (node, parent) => {
          if (node.name === "marker") {
            markers.set(`url(#${node.attributes.id})`, node);
            parent.children = parent.children.filter((c) => c !== node);
          }
        },
        exit: (node, parent) => {
          const marker = markers.get(node.attributes["marker-mid"]);
          if (!marker) return;
          const copies = getVertices(node.attributes.d)
            .slice(1, -1)
            .map(([x, y]) => ({
              type: "element",
              name: "g",
              attributes: { transform: `translate(${x} ${y})` },
              children: structuredClone(marker.children),
            }));
          delete node.attributes["marker-mid"];
          parent.children.splice(
            parent.children.indexOf(node) + 1,
            0,
            ...copies,
          );
        },
      },
    };
  },
};

// Figma draws strokes too thin when they are scaled unevenly (Catalonia).
// Horizontal lines can have the scale baked into coordinates and stroke width.
const flattenScaledLines = {
  name: "flattenScaledLines",
  fn: () => ({
    element: {
      enter: (node) => {
        const { d, stroke, transform } = node.attributes;
        const scale = /^scale\(([\d.]+)[ ,]+([\d.]+)\)$/.exec(transform || "");
        if (node.name !== "path" || !stroke || !scale) return;
        if (!/^(m[-\d. ]+h[-\d.]+)+$/i.test(d)) return;
        const [scaleX, scaleY] = [Number(scale[1]), Number(scale[2])];
        const vertices = getVertices(d);
        node.attributes.d = vertices
          .map(([x, y], i) => `${i % 2 ? "L" : "M"}${x * scaleX} ${y * scaleY}`)
          .join("");
        node.attributes["stroke-width"] = String(
          Number(node.attributes["stroke-width"] || 1) * scaleY,
        );
        delete node.attributes.transform;
      },
    },
  }),
};

// Figma does not fill the white banner of the East African Community flag.
// Its last point is redundant (it lies on the closing edge), so drop it.
const fixEacBanner = {
  name: "fixEacBanner",
  fn: () => ({
    element: {
      enter: (node) => {
        if (node.attributes.d === "m234.9-428.7 5.1 16.8h159.1l5.1-16.8H275.4z")
          node.attributes.d = "m234.9-428.7 5.1 16.8h159.1l5.1-16.8z";
      },
    },
  }),
};

module.exports = {
  plugins: [expandMarkers, flattenScaledLines, fixEacBanner, "preset-default"],
};
