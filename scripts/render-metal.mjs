// Offline, original studio render. WebGL is used only by this development tool;
// the deployed page receives responsive, pre-rendered WebP images.
import fs from "node:fs";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
const render = await page.evaluate(() => {
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 1000;
  const gl = canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) throw Error("Offline rendering requires WebGL");
  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(
    program,
    shader(
      gl.VERTEX_SHADER,
      `
    attribute vec3 position; attribute vec3 normal;
    varying vec3 p; varying vec3 n;
    void main(){p=position;n=normal;gl_Position=vec4(position.x/3.95,position.y/2.2,-position.z/8.,1.);}
  `,
    ),
  );
  gl.attachShader(
    program,
    shader(
      gl.FRAGMENT_SHADER,
      `
    precision highp float;
    varying vec3 p; varying vec3 n;
    float box(vec3 ray,vec3 light,float width,float height){
      vec3 direction=normalize(light);
      vec3 right=normalize(cross(direction,vec3(0.,1.,0.)));
      vec3 up=cross(right,direction);
      float forward=dot(ray,direction);
      vec2 uv=vec2(dot(ray,right),dot(ray,up))/max(.01,forward);
      float edge=smoothstep(width+.055,width-.055,abs(uv.x))*smoothstep(height+.04,height-.04,abs(uv.y));
      float falloff=.18+.82*exp(-pow(uv.y/(height*.66),2.));
      return edge*falloff*(.65+.35*cos(uv.x/width))*step(0.,forward);
    }
    void main(){
      vec3 norm=normalize(n); if(!gl_FrontFacing)norm=-norm;
      vec3 eye=normalize(vec3(0.,.25,10.)-p);
      vec3 r=reflect(-eye,norm);
      // Reflected large photographic softboxes and narrow orange strip lights.
      vec3 env=vec3(.0025,.003,.004)+vec3(.07)*pow(max(0.,r.y),3.);
      env+=vec3(1.35,1.37,1.4)*box(r,vec3(-1.5,3.,2.),.85,.19);
      env+=vec3(.62,.65,.7)*box(r,vec3(2.6,2.,-1.),.38,.6);
      env+=vec3(.45)*box(r,vec3(.4,-2.,3.),1.8,.055);
      env+=vec3(4.8,.17,.003)*box(r,vec3(-3.,.1,1.),.09,1.2);
      env+=vec3(3.6,.12,.002)*box(r,vec3(3.,-.4,.3),.075,.95);
      float fresnel=.7+.3*pow(1.-max(dot(norm,eye),0.),5.);
      vec3 color=env*fresnel;
      color=pow(color/(color+vec3(.65)),vec3(.4545));
      gl_FragColor=vec4(color,1.);
    }
  `,
    ),
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const norm = (v) => {
    const l = Math.hypot(...v);
    return v.map((x) => x / l);
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const minus = (a, b) => a.map((x, i) => x - b[i]);
  function surface(t, u) {
    const c = [2.85 * Math.cos(t), 0.82 * Math.sin(2 * t), 0.72 * Math.sin(t)];
    const tangent = norm([
      -2.85 * Math.sin(t),
      1.64 * Math.cos(2 * t),
      0.72 * Math.cos(t),
    ]);
    const side = norm(cross(tangent, [0, 0, 1]));
    const up = cross(tangent, side);
    const twist = 0.72 * Math.cos(t) + 0.18 * Math.sin(2 * t);
    const a = 0.43 * Math.cos(u),
      b = 0.15 * Math.sin(u);
    return c.map(
      (v, i) =>
        v +
        side[i] * (a * Math.cos(twist) - b * Math.sin(twist)) +
        up[i] * (a * Math.sin(twist) + b * Math.cos(twist)),
    );
  }
  const vertices = [],
    normals = [];
  const vertex = (t, u) => {
    const p = surface(t, u);
    vertices.push(...p);
    normals.push(
      ...norm(
        cross(
          minus(surface(t + 0.0001, u), surface(t - 0.0001, u)),
          minus(surface(t, u + 0.0001), surface(t, u - 0.0001)),
        ),
      ),
    );
  };
  const nt = 720,
    nu = 80,
    tau = Math.PI * 2;
  for (let i = 0; i < nt; i++)
    for (let j = 0; j < nu; j++) {
      const t = (i / nt) * tau,
        t1 = ((i + 1) / nt) * tau,
        u = (j / nu) * tau,
        u1 = ((j + 1) / nu) * tau;
      vertex(t, u);
      vertex(t1, u);
      vertex(t, u1);
      vertex(t1, u);
      vertex(t1, u1);
      vertex(t, u1);
    }
  for (const [name, data] of [
    ["position", vertices],
    ["normal", normals],
  ]) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 3);
  const output = document.createElement("canvas");
  output.width = 1800;
  output.height = 1000;
  const ctx = output.getContext("2d");
  // A subdued floor reflection establishes weight without adding a second hero.
  ctx.save();
  ctx.translate(0, 1590);
  ctx.scale(1, -1);
  ctx.globalAlpha = 0.19;
  ctx.filter = "blur(3px)";
  ctx.drawImage(canvas, 0, 0);
  ctx.restore();
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 770, 0, 990);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 1800, 1000);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(canvas, 0, 0);
  const result = {};
  for (const width of [1600, 800]) {
    const target = document.createElement("canvas");
    target.width = width;
    target.height = Math.round((width * 1000) / 1800);
    target
      .getContext("2d")
      .drawImage(output, 0, 0, target.width, target.height);
    result[width] = target.toDataURL("image/webp", 0.94).split(",")[1];
  }
  return result;
});
for (const width of [1600, 800])
  fs.writeFileSync(
    `assets/sculpture${width === 800 ? "-mobile" : ""}.webp`,
    Buffer.from(render[width], "base64"),
  );
await browser.close();
console.log(
  "Rendered smooth chrome ribbon, bevels, strip lighting and floor reflection.",
);
