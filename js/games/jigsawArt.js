const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join("");
const group = (x,y,k,body,angle=0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${body}</g>`;
const dot = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d,stroke,width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const rect = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const shadow = (x,y,w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="25" fill="#192139" opacity=".18"/>`;
export { repeat, group, dot, path, line, rect, shadow };

export const makePictures = (scenes, prefix) => scenes.map(([title,cols,rows,render],index) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700"
    viewBox="0 0 1000 700" stroke-linecap="round" stroke-linejoin="round">${render()}</svg>`;
  return {id: prefix + "-" + index, title, cols, rows, src: "data:image/svg+xml," + encodeURIComponent(svg)};
});
