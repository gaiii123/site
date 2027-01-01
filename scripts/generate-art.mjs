import fs from "node:fs";
// A closed, twisted ribbon with a lemniscate centreline. Projection, lighting
// and depth sorting are baked into SVG so the hero needs no GPU or runtime library.
const TAU = Math.PI * 2;
const normalize = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const subtract = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
function point(t, w) {
  const c = [Math.cos(t) * 2.9, Math.sin(2 * t) * 1.16, Math.sin(t) * 0.72];
  const tangent = normalize([
    -2.9 * Math.sin(t),
    2.32 * Math.cos(2 * t),
    0.72 * Math.cos(t),
  ]);
  const side = normalize(cross(tangent, [0, 0, 1]));
  const up = normalize(cross(tangent, side));
  const twist = 0.65 * Math.cos(t) + 0.32 * Math.sin(2 * t);
  const p = c.map(
    (x, i) => x + w * (side[i] * Math.cos(twist) + up[i] * Math.sin(twist)),
  );
  const tilt = -0.38;
  return [
    p[0] * Math.cos(tilt) - p[1] * Math.sin(tilt),
    p[0] * Math.sin(tilt) + p[1] * Math.cos(tilt),
    p[2],
  ];
}
function project(p) {
  const scale = 114 * (1 + p[2] * 0.055);
  return [500 + p[0] * scale, 385 + p[1] * scale];
}
const faces = [];
const key = normalize([-0.3, -0.7, 1]);
const rim = normalize([1, 0.3, 0.1]);
const slices = 360,
  bands = 12,
  width = 0.5;
for (let i = 0; i < slices; i++) {
  const t = (i / slices) * TAU,
    t2 = ((i + 1) / slices) * TAU;
  for (let j = 0; j < bands; j++) {
    const a = -width + (j / bands) * width * 2,
      b = -width + ((j + 1) / bands) * width * 2;
    const points = [point(t, a), point(t2, a), point(t2, b), point(t, b)];
    let normal = normalize(
      cross(subtract(points[1], points[0]), subtract(points[3], points[0])),
    );
    if (normal[2] < 0) normal = normal.map((x) => -x);
    const light = Math.max(0, dot(normal, key));
    const spec = Math.pow(
      Math.max(0, dot(normal, normalize([-0.18, -0.42, 1]))),
      24,
    );
    const edge = j === 0 || j === bands - 1;
    const warm =
      Math.pow(Math.max(0, dot(normal, rim)), 5) *
      (Math.sin(t) > 0.1 ? 1 : 0.25);
    const shade = 18 + light * 39 + spec * 135 + (edge ? 45 : 0);
    const color = [
      shade + warm * 145,
      shade * 0.99 + warm * 37,
      shade * 0.96 + warm * 4,
    ].map((x) => Math.round(Math.min(245, x)));
    faces.push({
      z: points.reduce((s, p) => s + p[2], 0) / 4,
      points: points.map(project),
      color: `rgb(${color.join(",")})`,
      wire: i % 12 === 0 || j === 0 || j === bands - 1,
    });
  }
}
faces.sort((a, b) => a.z - b.z);
const path = (points) =>
  "M" + points.map((p) => p.map((n) => n.toFixed(2)).join(",")).join("L") + "Z";
const header =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="800" viewBox="0 0 1000 800">';
fs.writeFileSync(
  "assets/sculpture.svg",
  header +
    "<title>Continuous folded titanium ribbon</title>" +
    faces
      .map(
        (f) =>
          `<path d="${path(f.points)}" fill="${f.color}" stroke="${f.color}" stroke-width="1" stroke-linejoin="round"/>`,
      )
      .join("") +
    "</svg>",
);
fs.writeFileSync(
  "assets/sculpture-wire.svg",
  header +
    faces
      .filter((f) => f.wire)
      .map(
        (f) =>
          `<path d="${path(f.points)}" fill="none" stroke="#d88959" stroke-width=".5" opacity=".6"/>`,
      )
      .join("") +
    "</svg>",
);
const shape =
  '<path d="M4 7H31L25 14H11ZM25 14 10 28H2L17 14ZM10 28H29L23 35H2Z" fill="currentColor"/>';
fs.writeFileSync(
  "assets/zerofold-mark.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 40" color="#f5f3ef">' +
    shape +
    "</svg>",
);
fs.writeFileSync(
  "assets/zerofold-mark-dark.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 40" color="#1a1917">' +
    shape +
    "</svg>",
);
fs.writeFileSync(
  "assets/favicon.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="7" fill="#0d0d0d"/><g transform="translate(3 -1)" color="#ff5c00">' +
    shape +
    "</g></svg>",
);
fs.writeFileSync(
  "assets/zerofold-wordmark.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 205 42" color="#f5f3ef">' +
    shape +
    '<text x="47" y="31" fill="currentColor" font-family="Arial,sans-serif" font-weight="600" font-size="33" letter-spacing="-1.5">zerofold</text></svg>',
);
fs.writeFileSync(
  "assets/zerofold-wordmark-dark.svg",
  fs
    .readFileSync("assets/zerofold-wordmark.svg", "utf8")
    .replace("#f5f3ef", "#1a1917"),
);
console.log(
  "Generated original ribbon, wireframe, brandmark variants and favicon.",
);
