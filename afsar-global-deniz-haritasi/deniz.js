// Haritanın zemini: kara dolgusu, kıyı çizgisi, sığlık renkleri ve gravür su çizgileri (WebGL2).
// Kara, halkaların tek-çift kuralıyla şablon tamponunda doldurulur; üçgenleme kütüphanesi gerekmez.
// Kıyıya uzaklık her kamera hareketinde ekran çözünürlüğünün yarısında yeniden hesaplanır (sıçramalı tarama).

const BAS = '#version 300 es\nprecision highp float;\n';
const V_TAM = `${BAS}in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const V_KARA = `${BAS}in vec2 p; uniform vec2 uKam, uOdak, uBoy; uniform float uS, uK;
void main(){ vec2 q = (p + vec2(uK, 0.) - uKam) * uS + uOdak; gl_Position = vec4(q / uBoy * 2. - 1., 0., 1.); gl_Position.y *= -1.; }`;
const V_KIYI = `${BAS}in vec2 kose; in vec4 ab; uniform vec2 uKam, uOdak, uBoy; uniform float uS, uK, uKalin;
void main(){
  vec2 a = (ab.xy + vec2(uK, 0.) - uKam) * uS + uOdak, b = (ab.zw + vec2(uK, 0.) - uKam) * uS + uOdak;
  vec2 d = b - a; float l = max(length(d), 1e-4); d /= l;
  vec2 q = mix(a, b, kose.x) + (vec2(-d.y, d.x) * kose.y + d * (kose.x * 2. - 1.) * .6) * uKalin * .5;
  gl_Position = vec4(q / uBoy * 2. - 1., 0., 1.); gl_Position.y *= -1.;
}`;
const F_DUZ = `${BAS}uniform vec4 uRenk; out vec4 r; void main(){ r = uRenk; }`;
const F_TOHUM = `${BAS}uniform sampler2D uT; out vec4 r;
vec4 yaz(vec2 v){ vec2 h = floor(v / 256.); return vec4(h.x, v.x - h.x * 256., h.y, v.y - h.y * 256.) / 255.; }
void main(){ ivec2 c = ivec2(gl_FragCoord.xy); r = texelFetch(uT, c, 0).r > .5 ? yaz(vec2(c)) : vec4(1.); }`;
const F_SICRA = `${BAS}uniform sampler2D uT; uniform int uAdim; out vec4 r;
vec2 oku(vec4 t){ t = floor(t * 255. + .5); return vec2(t.x * 256. + t.y, t.z * 256. + t.w); }
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy), b = textureSize(uT, 0); float en = 1e9; vec4 iyi = vec4(1.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = c + ivec2(x, y) * uAdim;
    if (q.x < 0 || q.y < 0 || q.x >= b.x || q.y >= b.y) continue;
    vec4 t = texelFetch(uT, q, 0); vec2 v = oku(t);
    if (v.x > 60000.) continue;
    float d = distance(v, vec2(c)); if (d < en) { en = d; iyi = t; }
  }
  r = iyi;
}`;
const F_UZAK = `${BAS}uniform sampler2D uT; uniform float uKat; out vec4 r;
vec2 oku(vec4 t){ t = floor(t * 255. + .5); return vec2(t.x * 256. + t.y, t.z * 256. + t.w); }
void main(){ vec2 v = oku(texelFetch(uT, ivec2(gl_FragCoord.xy), 0)); r = vec4(v.x > 60000. ? 200. : min(200., distance(v, gl_FragCoord.xy - .5) * uKat), 0., 0., 1.); }`;
const F_BULANIK = `${BAS}uniform sampler2D uT; uniform ivec2 uYon; out vec4 r;
void main(){ ivec2 c = ivec2(gl_FragCoord.xy), b = textureSize(uT, 0) - 1; float s = 0., w = 0.;
  for (int i = -3; i <= 3; i++) { float g = exp(-float(i * i) / 5.); s += texelFetch(uT, clamp(c + uYon * i, ivec2(0), b), 0).r * g; w += g; }
  r = vec4(s / w, 0., 0., 1.); }`;
const F_SU = `${BAS}
uniform sampler2D uUzak; uniform vec2 uKam, uOdak, uBoy, uPay; uniform float uS, uDpr, uZaman, uErim, uVar;
out vec4 renk;
float h(vec2 p){ p = fract(p * vec2(127.34, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float gurultu(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uBoy.y * uDpr - gl_FragCoord.y) / uDpr;
  vec3 col = vec3(.968, .984, .988);
  if (uVar > .5) {
    // maske dokusu da alttan üste; y ekseni aynı yönde
    vec2 uv = (vec2(px.x, uBoy.y - px.y) * .5 + uPay) / vec2(textureSize(uUzak, 0));
    float d = texture(uUzak, uv).r;
    vec2 dun = (px - uOdak) / uS + uKam;
    float z = log2(uS), k = floor(z), f = z - k;
    float n = mix(gurultu(dun * exp2(k) * .016), gurultu(dun * exp2(k + 1.) * .016), f) * .65 + mix(gurultu(dun * exp2(k) * .05 + 9.), gurultu(dun * exp2(k + 1.) * .05 + 9.), f) * .35;
    // derinlik basamakları: kıyıya koşut ama düzensiz
    float e = d + (n - .5) * uErim * .62;
    float b1 = uErim * .3, b2 = uErim * .82;
    col = mix(vec3(.882, .944, .966), col, smoothstep(b2 - .7, b2 + .7, e));
    col = mix(vec3(.765, .882, .929), col, smoothstep(b1 - .7, b1 + .7, e));
    // su çizgileri: kıyıdan uzaklaştıkça seyrelir ve solar
    float s0 = 4.1, g = .085, m = log(1. + g * d / s0) / g, ara = s0 + g * d;
    float faz = m + uZaman * .11;
    // iki kıyının ortasında uzaklık düzleşir; eğime bölmek çizginin orada kalınlaşmasını önler
    float eg = length(vec2(dFdx(d), dFdy(d))) * uDpr;
    float u = (.5 - abs(fract(faz) - .5)) * ara / max(eg, .2);
    float kal = mix(.95, .55, d / uErim);
    float c = (1. - smoothstep(kal * .5 - .35, kal * .5 + .55, u)) * (1. - smoothstep(uErim * .12, uErim, d)) * smoothstep(.12, .5, eg);
    col = mix(col, vec3(.14, .37, .54), c * .62);
  }
  renk = vec4(col, 1.);
}`;

export async function kiyiOku(yol) {
  const b = await (await fetch(yol)).arrayBuffer(), dv = new DataView(b), n = dv.getUint32(0, true), bl = [];
  for (let i = 0; i < n; i++) {
    const o = 4 + i * 24;
    bl.push({ halka: dv.getUint32(o, true), nokta: dv.getUint32(o + 4, true), k: [8, 12, 16, 20].map((j) => dv.getFloat32(o + j, true)) });
  }
  const u = new Uint16Array(b, 4 + n * 24);
  let i = 0;
  for (const x of bl) { x.boy = Array.from(u.subarray(i, i + x.halka)); i += x.halka; }
  const nokta = new Float32Array(2 * bl.reduce((s, x) => s + x.nokta, 0)), ucgen = [], kiyi = [], halkalar = [];
  let v = 0;
  bl.forEach((x, no) => {
    const [x0, x1, y0, y1] = x.k, qx = (x1 - x0) / 65535, qy = (y1 - y0) / 65535;
    // pencere kesikleri kıyı değildir, çizgisi çizilmez
    const dik = bl.slice(no, no + 2).flatMap((q) => [q.k[0], q.k[1]]), yat = bl.slice(no, no + 2).flatMap((q) => [q.k[2], q.k[3]]);
    const kesik = (a, c) => dik.some((q) => Math.abs(nokta[a * 2] - q) < qx * .75 && Math.abs(nokta[c * 2] - q) < qx * .75) || yat.some((q) => Math.abs(nokta[a * 2 + 1] - q) < qy * .75 && Math.abs(nokta[c * 2 + 1] - q) < qy * .75);
    for (const boy of x.boy) {
      const ilk = v;
      for (let j = 0; j < boy; j++, i += 2, v++) { nokta[v * 2] = x0 + u[i] * qx; nokta[v * 2 + 1] = y0 + u[i + 1] * qy; }
      const yigin = [[ilk, v - 1]];
      while (yigin.length) { const [a, c] = yigin.pop(); if (c - a < 2) continue; const m = (a + c) >> 1; ucgen.push(a, m, c); yigin.push([a, m], [m, c]); }
      for (let j = ilk; j < v; j++) { const c = j + 1 === v ? ilk : j + 1; if (!kesik(j, c)) kiyi.push(nokta[j * 2], nokta[j * 2 + 1], nokta[c * 2], nokta[c * 2 + 1]); }
      halkalar.push([ilk, v]);
    }
  });
  return { nokta, ucgen: new Uint32Array(ucgen), kiyi: new Float32Array(kiyi), halkalar };
}

const KUM = [.949, .894, .737], MUREKKEP = [.13, .19, .25];

export function denizKur(tuval, veri) {
  const gl = tuval.getContext('webgl2', { antialias: true, stencil: true, alpha: false });
  if (!gl) return duzKur(tuval, veri);
  const yarim = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [t, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ['p', 'kose', 'ab'].forEach((ad, i) => gl.bindAttribLocation(p, i, ad));
    gl.linkProgram(p);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  };
  const P = { kara: program(V_KARA, F_DUZ), duz: program(V_TAM, F_DUZ), kiyi: program(V_KIYI, F_DUZ), su: program(V_TAM, F_SU), tohum: program(V_TAM, F_TOHUM), sicra: program(V_TAM, F_SICRA), uzak: program(V_TAM, F_UZAK), bulanik: program(V_TAM, F_BULANIK) };
  const tampon = (v, hedef = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(hedef, b); gl.bufferData(hedef, v, gl.STATIC_DRAW); return b; };
  const dizi = (kur) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); kur(); gl.bindVertexArray(null); return v; };
  const oz = (yer, n, bol = 0) => { gl.enableVertexAttribArray(yer); gl.vertexAttribPointer(yer, n, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(yer, bol); };
  const vTam = dizi(() => { tampon(new Float32Array([-1, -1, 3, -1, -1, 3])); oz(0, 2); });
  const vKara = dizi(() => { tampon(veri.nokta); oz(0, 2); tampon(veri.ucgen, gl.ELEMENT_ARRAY_BUFFER); });
  const vKiyi = dizi(() => { tampon(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1])); oz(1, 2); tampon(veri.kiyi); oz(2, 4, 1); });

  const PAY = 48;
  let mw = 0, mh = 0, W = 0, H = 0, dpr = 1, D = null;
  const doku = (ic, bi, tur, suz) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ic, mw, mh, 0, bi, tur, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, suz);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f };
  };
  function boyutla(w, h, d) {
    W = w; H = h; dpr = d;
    mw = Math.ceil(w / 2) + 2 * PAY; mh = Math.ceil(h / 2) + 2 * PAY;
    if (D) { for (const x of Object.values(D)) { if (x.t) gl.deleteTexture(x.t); if (x.f) gl.deleteFramebuffer(x.f); if (x.r) gl.deleteRenderbuffer(x.r); } }
    if (!yarim) return;
    D = { maske: doku(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST), a: doku(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST), b: doku(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST), u: doku(gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR), v: doku(gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR) };
    const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, mw, mh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, D.maske.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, r);
    D.r = { r };
  }

  const kopya = (kam) => { const sol = kam.x - kam.ox / kam.S, sag = sol + W / kam.S; return [-1, 0, 1].filter((k) => k + 1.056 > sol && k - .028 < sag); };
  function karaDoldur(kam, olcek, ox, oy, bw, bh, renk) {
    gl.enable(gl.STENCIL_TEST); gl.colorMask(false, false, false, false);
    gl.stencilFunc(gl.ALWAYS, 0, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT); gl.stencilMask(1);
    const { p, u } = P.kara; gl.useProgram(p); gl.bindVertexArray(vKara);
    gl.uniform2f(u.uKam, kam.x, kam.y); gl.uniform2f(u.uOdak, ox, oy); gl.uniform2f(u.uBoy, bw, bh); gl.uniform1f(u.uS, kam.S * olcek);
    for (const k of kopya(kam)) { gl.uniform1f(u.uK, k); gl.drawElements(gl.TRIANGLES, veri.ucgen.length, gl.UNSIGNED_INT, 0); }
    gl.colorMask(true, true, true, true); gl.stencilFunc(gl.EQUAL, 1, 1); gl.stencilOp(gl.ZERO, gl.ZERO, gl.ZERO);
    gl.useProgram(P.duz.p); gl.uniform4f(P.duz.u.uRenk, ...renk, 1); gl.bindVertexArray(vTam); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.STENCIL_TEST);
  }
  const gecis = (pr, hedef, kaynak, ayar) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, hedef.f); gl.useProgram(pr.p); gl.bindTexture(gl.TEXTURE_2D, kaynak.t); ayar?.(pr.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  function uzaklik(kam) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, D.maske.f); gl.viewport(0, 0, mw, mh); gl.clearColor(0, 0, 0, 1); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    // doku satırları alttan üste dizildiği için dikey pay altta kalır
    karaDoldur(kam, .5, kam.ox / 2 + PAY, kam.oy / 2 + (mh - H / 2 - PAY), mw, mh, [1, 1, 1]);
    gl.bindVertexArray(vTam);
    gecis(P.tohum, D.a, D.maske);
    let a = D.a, b = D.b;
    for (const s of [32, 16, 8, 4, 2, 1]) { gecis(P.sicra, b, a, (u) => gl.uniform1i(u.uAdim, s)); [a, b] = [b, a]; }
    gecis(P.uzak, D.u, a, (u) => gl.uniform1f(u.uKat, 2));
    gecis(P.bulanik, D.v, D.u, (u) => gl.uniform2i(u.uYon, 1, 0));
    gecis(P.bulanik, D.u, D.v, (u) => gl.uniform2i(u.uYon, 0, 1));
  }

  let eski = '';
  return {
    boyutla(w, h, d) { boyutla(w, h, d); eski = ''; },
    ciz(kam, zaman) {
      const im = `${kam.x},${kam.y},${kam.S},${kam.ox},${kam.oy}`;
      if (yarim && im !== eski) { uzaklik(kam); eski = im; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tuval.width, tuval.height);
      gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT);
      const { p, u } = P.su; gl.useProgram(p); gl.bindVertexArray(vTam);
      if (yarim) gl.bindTexture(gl.TEXTURE_2D, D.u.t);
      gl.uniform2f(u.uKam, kam.x, kam.y); gl.uniform2f(u.uOdak, kam.ox, kam.oy); gl.uniform2f(u.uBoy, W, H); gl.uniform2f(u.uPay, PAY, PAY);
      gl.uniform1f(u.uS, kam.S); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uZaman, zaman); gl.uniform1f(u.uVar, yarim ? 1 : 0);
      gl.uniform1f(u.uErim, Math.min(74, Math.max(20, 20 + (Math.log2(kam.S) - 10.2) * 9)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      karaDoldur(kam, 1, kam.ox, kam.oy, W, H, KUM);
      const q = P.kiyi; gl.useProgram(q.p); gl.bindVertexArray(vKiyi);
      gl.uniform2f(q.u.uKam, kam.x, kam.y); gl.uniform2f(q.u.uOdak, kam.ox, kam.oy); gl.uniform2f(q.u.uBoy, W, H); gl.uniform1f(q.u.uS, kam.S);
      gl.uniform1f(q.u.uKalin, Math.min(1.5, Math.max(.75, .75 + (Math.log2(kam.S) - 10.5) * .13))); gl.uniform4f(q.u.uRenk, ...MUREKKEP, 1);
      for (const k of kopya(kam)) { gl.uniform1f(q.u.uK, k); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, veri.kiyi.length / 4); }
    },
  };
}

/* WebGL2 yoksa: sade, durağan harita */
function duzKur(tuval, veri) {
  const x = tuval.getContext('2d'); let W = 0, H = 0, dpr = 1, eski = '';
  return {
    boyutla(w, h, d) { W = w; H = h; dpr = d; eski = ''; },
    ciz(kam) {
      const im = `${kam.x},${kam.y},${kam.S},${kam.ox},${kam.oy}`; if (im === eski) return; eski = im;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#e4f1f6'; x.fillRect(0, 0, W, H); x.beginPath();
      for (const [a, b] of veri.halkalar) { for (let i = a; i < b; i++) x[i === a ? 'moveTo' : 'lineTo']((veri.nokta[i * 2] - kam.x) * kam.S + kam.ox, (veri.nokta[i * 2 + 1] - kam.y) * kam.S + kam.oy); x.closePath(); }
      x.fillStyle = '#f2e4bc'; x.fill('evenodd');
      x.beginPath(); const k = veri.kiyi, X = (v) => (v - kam.x) * kam.S + kam.ox, Y = (v) => (v - kam.y) * kam.S + kam.oy;
      for (let i = 0; i < k.length; i += 4) { x.moveTo(X(k[i]), Y(k[i + 1])); x.lineTo(X(k[i + 2]), Y(k[i + 3])); }
      x.lineWidth = 1; x.strokeStyle = '#213040'; x.stroke();
    },
  };
}
