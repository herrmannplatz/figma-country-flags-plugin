export const includes = (a: string, b: string) =>
  a.toLowerCase().includes(b.toLowerCase());

export const toDataURI = (svg: string) =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`;
