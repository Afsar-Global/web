/* Maketi ekrana çizer. Zaman çizgisi Z: her sahne i için [i, i+.5] bekleme (a: 0→1), [i+.5, i+1] sonraki sahneye geçiş. */
import * as G from './golgelendirici.js';
import { GUNES, UFUK, TEPE, ALB, GUNES_R } from './isik.js';
import { ALAN, YUVA, VINC_X, DEMIR_Z, OTO_Z, DEPO, DEPO_B, APRON, VAGON_Y, yolY } from './maket.js';

const PI = Math.PI, kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), kar = (a, b, t) => a + (b - a) * t, yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); }, yum5 = (x) => { x = kis(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const vek = { kar: (a, b, t) => a.map((v, i) => kar(v, b[i], t)), top: (a, b) => a.map((v, i) => v + b[i]), nok: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cap: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], bir: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); } };
const carp = (a, b, c = new Float32Array(16)) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return c; };
/* konum, sapma (y), eğim (z), yatış (x), ölçek */
const yerles = (p, y = 0, z = 0, x = 0, s = [1, 1, 1]) => { const cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z), cx = Math.cos(x), sx = Math.sin(x); // Ry * Rz * Rx
  const r = [cy * cz, sz, -sy * cz, -cy * sz * cx + sy * sx, cz * cx, sy * sz * cx + cy * sx, cy * sz * sx + sy * cx, -cz * sx, -sy * sz * sx + cy * cx]; return new Float32Array([r[0] * s[0], r[1] * s[0], r[2] * s[0], 0, r[3] * s[1], r[4] * s[1], r[5] * s[1], 0, r[6] * s[2], r[7] * s[2], r[8] * s[2], 0, p[0], p[1], p[2], 1]); };
const BIRIM = yerles([0, 0, 0]);
export const FORM_YER = [-420, -3, 900], TIR_APRON = [-52, 0, -321], TIR_DEPO = [DEPO[0], 0, DEPO[1] + DEPO_B[2] / 2 + 8.1];

/* turuncu konteynerin her sahnedeki yeri */
const POZ = [
  (a) => ({ p: [VINC_X, 34 - 3.4 * a, YUVA[2]], y: 0, as: 1 }),
  (a) => ({ p: [VINC_X, kar(29, YUVA[1], yum(a * 1.15)), YUVA[2]], y: 0, as: a < .87 ? 1 : 1 - yum((a - .87) / .13) }),
  (a) => { const x = kar(352, 452, a); return { p: [x, yolY(x) + 1.3, OTO_Z + 6.75], y: PI }; },
  (a) => ({ p: [kar(-96, 26, a), VAGON_Y, DEMIR_Z], y: 0 }),
  () => ({ p: [TIR_APRON[0], 1.3, TIR_APRON[2]], y: PI }),
  () => ({ p: [TIR_DEPO[0], 1.3, TIR_DEPO[2]], y: PI / 2 }),
  () => ({ p: [TIR_DEPO[0], 1.3, TIR_DEPO[2]], y: PI / 2 }),
  () => ({ p: FORM_YER, y: 0 }),
];
/* çekimler: h hedefi konteynere göre (b: dünya), yon/egim derece, uz metre, kay: hedefin ekrandaki yeri */
const D2 = PI / 180;
const CEKIM = {
  genis: [
    (a) => ({ h: [8, -14 + a * 2, 0], yon: -27 + a * 6, egim: 10.5 + a * 5, uz: 272 - a * 40, fov: 25, kay: [.17, -.44] }),
    (a) => ({ h: [0, kar(-5, 1, a), 0], yon: 56 - a * 9, egim: 33 + a * 6, uz: 142 - a * 24, fov: 25, kay: [.47, .04] }),
    (a) => ({ h: [8, 4, 0], yon: -34 + a * 12, egim: 15 + a * 2, uz: 134, fov: 25, kay: [.14, -.42] }),
    (a) => ({ h: [0, 2, 0], yon: -8 + a * 14, egim: 11.5, uz: 74, fov: 25, kay: [.16, -.42] }),
    (a) => ({ b: [APRON[0] + 12, 4, APRON[1] + 10], yon: -16 + a * 10, egim: 21 + a * 3, uz: 158, fov: 25, kay: [-.2, -.3] }),
    (a) => ({ b: [DEPO[0] + 2, 3, DEPO[1] + 6], yon: 24 - a * 8, egim: 38 + a * 11, uz: 180 - a * 12, fov: 25, kay: [.36, -.02] }),
    (a) => ({ b: [118, 0, -205], yon: 0, egim: 89.5, uz: 2160 - a * 60, fov: 22, kay: [0, .33] }),
    (a) => ({ h: [0, 1.2, 0], yon: -24 + a * 8, egim: 12, uz: 42, fov: 22, kay: [-.43, -.04] }),
  ],
  dar: [ // telefonda kay[1], metnin üstünde kalan boşluğun ortasına göredir
    (a) => ({ h: [4, -9, 0], yon: -33 + a * 6, egim: 17 + a * 4, uz: 420 - a * 40, fov: 26, kay: [.16, .02] }),
    (a) => ({ h: [0, kar(-4, 0, a), 0], yon: -28 + a * 8, egim: 31 + a * 6, uz: 262 - a * 34, fov: 26, kay: [.06, -.02] }),
    (a) => ({ h: [6, 6, 0], yon: -30 + a * 10, egim: 17, uz: 262, fov: 26, kay: [0, -.1] }),
    (a) => ({ h: [0, 3, 0], yon: -12 + a * 14, egim: 15, uz: 128, fov: 26, kay: [0, -.1] }),
    (a) => ({ b: [APRON[0] + 8, 2, APRON[1] + 10], yon: -20 + a * 10, egim: 30, uz: 330, fov: 26, kay: [0, 0] }),
    (a) => ({ b: [DEPO[0], 3, DEPO[1] + 6], yon: 24 - a * 8, egim: 40 + a * 11, uz: 470, fov: 26, kay: [0, -.02] }),
    (a) => ({ b: [60, 0, -186], yon: 90, egim: 89.5, uz: 2050 - a * 60, fov: 26, kay: [0, 0] }),
    (a) => ({ h: [0, 1.2, 0], yon: -20 + a * 8, egim: 13, uz: 78, fov: 24, kay: [0, 0] }),
  ],
};
export const SAHNE_SAY = POZ.length;

export async function sahneKur({ tuval, azalt, darMi, dil }) {
  const gl = tuval.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2 yok');
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  /* geometri başka iş parçacığında kurulur */
  const veri = await new Promise((coz, red) => { const w = new Worker(new URL('./isci.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => { w.terminate(); e.data.hata ? red(new Error(e.data.hata)) : coz(e.data); }; w.onerror = (e) => { w.terminate(); red(new Error(e.message || 'işçi açılmadı')); }; w.postMessage(1); });
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); p.q = [...(p.q || []), q]; } gl.linkProgram(p); return p; };
  const PR = { golge: prog(G.GOLGE_V, G.GOLGE_F), ana: prog(G.ANA_V, G.ANA_F), cizgi: prog(G.CIZGI_V, G.CIZGI_F), yazi: prog(G.YAZI_V, G.YAZI_F), leke: prog(G.LEKE_V, G.LEKE_F), bul: prog(G.EKRAN_V, G.BULANIK_F), son: prog(G.EKRAN_V, G.SON_F) };
  const u = {}; for (const [k, p] of Object.entries(PR)) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ': ' + p.q.map((q) => gl.getShaderInfoLog(q)).join('\n') + gl.getProgramInfoLog(p)); u[k] = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[k][n] = gl.getUniformLocation(p, n); } }
  const tampon = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const O = {}; for (const [ad, m] of Object.entries(veri.parcalar)) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); tampon(gl.ARRAY_BUFFER, m.kose);
    for (const [i, n, t, no, o] of [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, false, 16], [3, 2, gl.FLOAT, false, 20], [4, 4, gl.UNSIGNED_BYTE, true, 28]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, no, 32, o); }
    tampon(gl.ELEMENT_ARRAY_BUFFER, m.I); O[ad] = { vao, n: m.n, tip: m.genis ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, b: m.genis ? 4 : 2, bol: m.bol };
  }
  const cz = gl.createVertexArray(); gl.bindVertexArray(cz); tampon(gl.ARRAY_BUFFER, veri.cizgi.V); for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); } tampon(gl.ELEMENT_ARRAY_BUFFER, veri.cizgi.I); const czN = veri.cizgi.I.length;
  const kareV = gl.createVertexArray(); gl.bindVertexArray(kareV); tampon(gl.ARRAY_BUFFER, new Float32Array([-.5, 0, .5, .5, 0, .5, .5, 0, -.5, -.5, 0, .5, .5, 0, -.5, -.5, 0, -.5])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
  const bosV = gl.createVertexArray();

  /* dokular */
  const doku = (o = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (o.mip && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; };
  const acik = (() => { let t = [0, 0, 0], w = 0; for (let i = 0; i < 64; i++) { const c = Math.sqrt((i + .5) / 64), k = Math.pow(c, .7); t = t.map((v, j) => v + kar(UFUK[j], TEPE[j], k)); w++; } return t.map((v) => v / w); })();
  const zemin = doku(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 204, 206, 255]));
  const resim = await fetch(new URL('./zemin.webp', import.meta.url)).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).catch(() => null);
  if (resim) { gl.bindTexture(gl.TEXTURE_2D, zemin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, resim); }
  /* sayfanın mavisi: açık denizin aydınlanmış rengi */
  const sayfa = ALB[1].map((v, i) => v * (acik[i] + GUNES_R[i] * GUNES[1]) * G.POZ);
  const srgb = (x) => Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055));

  /* konteynerin boyası */
  const BO = document.createElement('canvas'); BO.width = 2048; BO.height = 1296; const bx = BO.getContext('2d'), boyaT = doku({ mip: true });
  const logo = await new Promise((c) => { const i = new Image(); i.onload = () => c(i); i.onerror = () => c(null); i.src = new URL('../ortak/logo-yatay-beyaz.svg', import.meta.url); });
  const YAZI = '"Barlow Semi Condensed", "Arial Narrow", sans-serif'; let son = null;
  const sigdir = (t, w, en, x, y, h = 'left') => { let p = en; bx.font = `600 ${p}px ${YAZI}`; const g = bx.measureText(t).width; if (g > w) { p = Math.max(40, p * w / g); bx.font = `600 ${p}px ${YAZI}`; } bx.textAlign = h; bx.fillText(t, x, y, w); return p; };
  function boya(f) {
    son = f; bx.clearRect(0, 0, 2048, 1296); bx.fillStyle = '#fff'; bx.textBaseline = 'alphabetic';
    const LG = (x, y, h) => logo && bx.drawImage(logo, x, y, h * 1690 / 568, h);
    if (f && (f.nereye || f.nereden || f.yuk || f.kim)) {
      const a = (f.nereden || '').toLocaleUpperCase(dil()), b = (f.nereye || '').toLocaleUpperCase(dil()); LG(74, 46, 92);
      if (f.kim) sigdir(f.kim.toLocaleUpperCase(dil()), 1240, 62, 1960, 112, 'right');
      const p = sigdir(a, 760, 150, 84, 292), ga = bx.measureText(a).width, x = 84 + Math.min(ga, 760) + (a ? 46 : 0), y = 292 - p * .36; bx.beginPath(); bx.moveTo(x, y); bx.lineTo(x + 34, y - 15); bx.lineTo(x + 176, y); bx.lineTo(x + 34, y + 15); bx.closePath(); bx.fill();
      if (b) sigdir(b, 2048 - (x + 222) - 80, 150, x + 222, 292); else bx.fillRect(x + 222, 284, 2048 - (x + 222) - 90, 8); // varış yazılana kadar boş satır
      if (f.yuk) sigdir(f.yuk.toLocaleUpperCase(dil()), 1870, 62, 86, 384);
    } else LG(560, 62, 312);
    bx.save(); bx.translate(0, 440); if (logo) { bx.drawImage(logo, 0, 0, 1690 * .36, 568, 470, 92, 226 * 1690 * .36 / 568, 226); bx.font = `600 190px ${YAZI}`; bx.textAlign = 'left'; bx.fillText('AFŞAR', 800, 268, 760); } bx.restore();
    bx.textAlign = 'center'; bx.font = `600 52px ${YAZI}`; bx.fillText('AFŞAR GLOBAL', 205, 860 + 118); if (logo) bx.drawImage(logo, 0, 0, 1690 * .34, 568, 512 + 118, 860 + 108, 200 * 1690 * .34 / 568, 200);
    gl.bindTexture(gl.TEXTURE_2D, boyaT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, BO); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  }
  /* plan yazıları */
  const yaziT = doku({ mip: true }), yaziV = gl.createVertexArray(), yaziB = gl.createBuffer(); gl.bindVertexArray(yaziV); gl.bindBuffer(gl.ARRAY_BUFFER, yaziB); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); let yaziN = 0;
  function yazilar() {
    const en = dil() === 'en', L = [[en ? 'SEA PORT' : 'LİMAN', -232, -19, 9, 0], [en ? 'RAIL LINE' : 'DEMİRYOLU', 128, -233, 8, 0], [en ? 'AIRPORT' : 'HAVALİMANI', -196, -303, 0, 0], [en ? 'WAREHOUSE' : 'DEPO', -350, -112, 8, 0], [en ? 'STRAIT' : 'BOĞAZ', 386, -96, 11, 1.45, -2.94], ['200 m', -6, 56, 6, 0, -2.94], ['100 m', -184, 53.4, 6, 0, -2.94], [en ? '12.19 m' : '12,19 m', FORM_YER[0] - 1.3, FORM_YER[2] + 4.15, .8, 0, -2.94], ['09', -300, -436, 13, -PI / 2], ['27', 150, -436, 13, PI / 2]];
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `600 84px ${YAZI}`; const V = [];
    L.forEach(([t, px, pz, h, a, y = .06], i) => { if (!h) return; const w = Math.min(1000, x.measureText(t).width), sy = i * 108 + 54; x.fillText(t, 8, sy, 1000); const k = h / 60, W = (w + 16) * k, H = 104 * k, cs = Math.cos(a), sn = Math.sin(a), n = (lx, lz) => [px + lx * cs + lz * sn, y, pz - lx * sn + lz * cs], u0 = 0, u1 = (w + 16) / 1024, v0 = (sy - 52) / 1024, v1 = (sy + 52) / 1024; for (const [lx, lz, uu, vv] of [[0, H / 2, u0, v1], [W, H / 2, u1, v1], [W, -H / 2, u1, v0], [0, H / 2, u0, v1], [W, -H / 2, u1, v0], [0, -H / 2, u0, v0]]) V.push(...n(lx, lz), uu, vv); });
    gl.bindTexture(gl.TEXTURE_2D, yaziT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.bindBuffer(gl.ARRAY_BUFFER, yaziB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); yaziN = V.length / 5;
  }
  await Promise.race([Promise.all(['600 80px "Barlow Semi Condensed"', '600 80px Barlow'].map((f) => document.fonts.load(f, 'AFŞARĞİı'))), new Promise((c) => setTimeout(c, 2500))]).catch(() => {});
  boya(null); yazilar();

  /* gölge haritası ve ekran tamponları */
  let kal = { olc: 1, golge: darMi() ? 1536 : 2048, yum: true, dof: !darMi() }; const GB = { fb: gl.createFramebuffer(), t: null, n: 0 };
  const sKar = gl.createSampler(), sDer = gl.createSampler(); for (const [s, k] of [[sKar, true], [sDer, false]]) { gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, k ? gl.LINEAR : gl.NEAREST); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, k ? gl.LINEAR : gl.NEAREST); gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (k) { gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(s, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); } }
  const golgeKur = () => { if (GB.n === kal.golge) return; GB.n = kal.golge; if (GB.t) gl.deleteTexture(GB.t); GB.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, GB.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, GB.n, GB.n); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, GB.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, GB.t, 0); gl.drawBuffers([gl.NONE]); };
  let W = 0, H = 0, ek = null;
  function tamponlar() {
    const o = Math.min(devicePixelRatio || 1, 2), ust = darMi() ? 1.9e6 : 4.2e6; let s = o * kal.olc; const cw = tuval.clientWidth, ch = tuval.clientHeight; s = Math.min(s, Math.sqrt(ust / (cw * ch))); const w = Math.max(2, Math.round(cw * s)), h = Math.max(2, Math.round(ch * s)); if (w === W && h === H) return; W = tuval.width = w; H = tuval.height = h;
    if (ek) { [ek.r, ek.d].forEach((q) => gl.deleteRenderbuffer(q)); [ek.t, ek.b1, ek.b2].forEach((q) => gl.deleteTexture(q)); [ek.f, ek.ft, ek.f1, ek.f2].forEach((q) => gl.deleteFramebuffer(q)); }
    const rb = (f) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f, W, H); return r; }, tx = (a, b) => { const t = doku(); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); return t; }, fb = (t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
    const bw = W >> 1, bh = H >> 1, r = rb(gl.RGBA8), d = rb(gl.DEPTH_COMPONENT24), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); const t = tx(W, H), b1 = tx(bw, bh), b2 = tx(bw, bh); ek = { r, d, f, t, b1, b2, ft: fb(t), f1: fb(b1), f2: fb(b2), bw, bh };
  }

  /* kamera */
  const fare = { x: 0, y: 0, hx: 0, hy: 0 };
  const cekim = (i, a, p) => { const c = (darMi() ? CEKIM.dar : CEKIM.genis)[i](a); return { h: c.b || vek.top(p, c.h), yon: c.yon, egim: c.egim, uz: c.uz * (darMi() ? 1 : Math.max(1, 1.62 / (W / H)) ** (i === 7 ? 1.5 : .7) * (i === 7 ? 1 + kis((1400 - innerWidth) / 1000, 0, .1) : 1)), fov: c.fov, kay: darMi() ? [c.kay[0], c.kay[1] + (api.orta ? api.orta(i) : .3)] : i === 7 ? [c.kay[0] - kis((1.62 - W / H) * .2, 0, .05), c.kay[1]] : c.kay }; };
  function kamera(c) {
    const y = (c.yon + fare.x * 2.4) * D2, e = kis(c.egim + fare.y * 1.5, 2, 89.6) * D2, cy = Math.cos(y), sy = Math.sin(y), ce = Math.cos(e), se = Math.sin(e), goz = [c.h[0] + c.uz * sy * ce, c.h[1] + c.uz * se, c.h[2] + c.uz * cy * ce], f = [-sy * ce, -se, -cy * ce], r = [cy, 0, -sy], v = vek.cap(r, f);
    const V = new Float32Array([r[0], v[0], -f[0], 0, r[1], v[1], -f[1], 0, r[2], v[2], -f[2], 0, -vek.nok(r, goz), -vek.nok(v, goz), vek.nok(f, goz), 1]), n = c.uz * .12, z = c.uz + 1900, t = 1 / Math.tan(c.fov * D2 / 2), or = W / H, P = new Float32Array([t / or, 0, 0, 0, 0, t, 0, 0, -c.kay[0], -c.kay[1], (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    return { goz, f, r, v, VP: carp(P, V), t, or, c };
  }
  const SAG = vek.bir(vek.cap(GUNES.map((q) => -q), [0, 1, 0])), YUK = vek.cap(SAG, GUNES.map((q) => -q));
  function gunesMat(K) { // görünen zemini saran, ışık yönünden dik izdüşüm
    let a = [1e9, 1e9], b = [-1e9, -1e9]; const c = K.c; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]]) { const d = [0, 1, 2].map((i) => K.f[i] + K.r[i] * (x + c.kay[0] * -1) * K.or / K.t + K.v[i] * (y - c.kay[1]) / K.t), sn = c.uz * 1.9; let s = d[1] < -1e-3 ? (0 - K.goz[1]) / d[1] : 1e9; s = Math.min(s, sn); const p = [0, 1, 2].map((i) => K.goz[i] + d[i] * s), q = [vek.nok(p, SAG), vek.nok(p, YUK)]; a = [Math.min(a[0], q[0]), Math.min(a[1], q[1])]; b = [Math.max(b[0], q[0]), Math.max(b[1], q[1])]; }
    let R = Math.max(b[0] - a[0], b[1] - a[1]) / 2 * 1.04; R = 12 * Math.pow(1.05, Math.ceil(Math.log(Math.max(R, 12) / 12) / Math.log(1.05))); R = Math.min(R, 620); const tx = 2 * R / GB.n, m = [Math.round((a[0] + b[0]) / 2 / tx) * tx, Math.round((a[1] + b[1]) / 2 / tx) * tx], dz = 460 + R * .6, orta = vek.nok(c.h, GUNES);
    return { M: new Float32Array([SAG[0] / R, YUK[0] / R, -GUNES[0] / dz, 0, SAG[1] / R, YUK[1] / R, -GUNES[1] / dz, 0, SAG[2] / R, YUK[2] / R, -GUNES[2] / dz, 0, -m[0] / R, -m[1] / R, orta / dz, 1]), R, dz };
  }
  const gorunur = (M, b) => { const c = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 8; i++) { const x = i & 1 ? b.k1[0] : b.k0[0], y = i & 2 ? b.k1[1] : b.k0[1], z = i & 4 ? b.k1[2] : b.k0[2], X = M[0] * x + M[4] * y + M[8] * z + M[12], Y = M[1] * x + M[5] * y + M[9] * z + M[13], Z = M[2] * x + M[6] * y + M[10] * z + M[14], w = M[3] * x + M[7] * y + M[11] * z + M[15]; if (X < -w) c[0]++; if (X > w) c[1]++; if (Y < -w) c[2]++; if (Y > w) c[3]++; if (Z < -w) c[4]++; if (Z > w) c[5]++; } return !c.some((q) => q === 8); };

  /* trafik */
  const TR = []; { const s = [['kamyon', 3.05, 0, 11], ['otomobil', 3.05, 58, 11], ['kamyonet', 3.05, 150, 11], ['kamyon', 3.05, 300, 11], ['otomobil', 3.05, 395, 11], ['kamyon', 3.05, 520, 11], ['otomobil', 3.05, 690, 11], ['kamyon', 3.05, 800, 11], ['otomobil', 10.35, 40, 8.4], ['kamyonet', 10.35, 330, 8.4], ['otomobil', 10.35, 610, 8.4], ['kamyon', 10.35, 900, 8.4]]; for (const [m, z, x, v] of s) { TR.push({ m, z, x, v }); TR.push({ m: m === 'kamyonet' ? 'otomobil' : m, z: -z, x: x + 77, v: -v * .94 }); } }
  const YOL0 = -470, YOLB = 1220;

  /* zaman */
  let Z = 0, Zh = 0, t = 0, ac = azalt ? 99 : -1, kes = null, dur = false, sallan = { a: 0, v: 0, oz: 0 }, sonP = null; const sp = { a: 0 };
  const coz = (z) => { z = kis(z, 0, POZ.length - .501); const i = Math.floor(z), f = z - i; return f < .5 ? { i, a: f * 2, g: 0 } : { i, a: 1, g: (f - .5) * 2 }; };
  function durum(z) {
    const { i, a, g } = coz(z), A = POZ[i](a), ka = cekim(i, a, A.p); if (g <= 0 || i + 1 >= POZ.length) return { p: A.p, y: A.y, e: 0, as: A.as || 0, K: ka, i, a, g };
    const B = POZ[i + 1](0), e = yum5(g), kb = cekim(i + 1, 0, B.p); return { ...birles({ p: A.p, y: A.y, K: ka }, { p: B.p, y: B.y, K: kb }, e), as: i === 0 ? 1 : 0, i, a, g };
  }
  function birles(A, B, e) { // konteyner kavis çizerek geçer, kamera onu izler
    const uz = Math.hypot(A.p[0] - B.p[0], A.p[2] - B.p[2]), yk = uz < 2 ? 0 : 18 + uz * .13, p = vek.kar(A.p, B.p, e); p[1] += Math.sin(PI * e) * yk; let dy = ((B.y - A.y + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; const k = A.K, q = B.K, hu = Math.hypot(k.h[0] - q.h[0], k.h[2] - q.h[2]), s = Math.sin(PI * e);
    const K = { h: vek.kar(k.h, q.h, e), yon: kar(k.yon, q.yon, e), egim: kar(k.egim, q.egim, e) + s * Math.min(16, hu * .05), uz: Math.exp(kar(Math.log(k.uz), Math.log(q.uz), e)) * (1 + s * Math.min(1.1, hu / 420)), fov: kar(k.fov, q.fov, e), kay: vek.kar(k.kay, q.kay, e) }; K.h[1] += s * yk * .55;
    return { p, y: A.y + dy * e, e, K, ucus: s };
  }

  let kahM = BIRIM, kalk = 0, kalkHedef = 0;
  function parcalar(d, dt) { // bu karede çizilecek hareketli parçalar: [ad, matris, boya, leke]
    const L = []; let kon = d.p, m;
    if (d.i === 7 && kalk > 0) { // teklif gönderilince vinç iner, kutuyu alır, yukarı çeker
      const in1 = yum5(kalk / .42), cik = yum5((kalk - .5) / .5), us = kon[1] + 2.591 + (1 - in1) * 24 + cik * 26; kon = [kon[0], kon[1] + cik * 26, kon[2]]; L.push(['tutucu', yerles([kon[0], us, kon[2]])]);
      for (const s of [-1, 1]) for (const q of [-1, 1]) L.push(['halat', new Float32Array([.09, 0, 0, 0, s * .6, 60, q * 1.1, 0, 0, 0, .09, 0, kon[0] + s * .95, us + 1.75, kon[2] + q * .5, 1])]);
    }
    /* konteyner; vinçteyken sarkaç gibi salınır */
    const boyu = Math.max(4, 44.2 - (kon[1] + 4)), hiz = sonP && dt ? (kon[1] - sonP[1]) / dt : 0; sallan.v += (-(9.8 / boyu) * sallan.a * 1.6 - sallan.v * .55 + (fare.hx * .06 + hiz * .0009) * d.as) * dt; sallan.a = kis(sallan.a + sallan.v * dt, -.12, .12); if (d.as < .01) sallan.a *= .9; const sa = azalt ? 0 : (sallan.a + Math.sin(t * .62) * .011) * d.as, sx = Math.sin(sa) * boyu, sy = (1 - Math.cos(sa)) * boyu; sonP = kon;
    const eg = d.ucus ? d.ucus * .1 : 0; m = yerles([kon[0] + sx, kon[1] + sy, kon[2]], d.y, sa + eg * .6, eg * .5); kahM = m; L.push(['kahraman', m, 1]);
    /* vinç arabası, tutucu, halatlar */
    L.push(['araba', yerles([VINC_X, 0, YUVA[2]])]); const bag = d.as > .001, tb = bag && d.i <= 1 && !(d.i === 1 && d.g > 0), ty = tb ? kon[1] + 2.591 + (1 - d.as) * 9 : 31, tx = tb ? sx * d.as : 0; L.push(['tutucu', yerles([VINC_X + tx, ty + (tb ? sy : 0), YUVA[2]], 0, tb ? sa : 0)]);
    for (const s of [-1, 1]) for (const q of [-1, 1]) { const a = [VINC_X + tx + s * .95, ty + 1.75, YUVA[2] + q * .5], b = [VINC_X + s * 1.6, 44.4, YUVA[2] + q * 1.6], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; L.push(['halat', new Float32Array([.09, 0, 0, 0, dx, dy, dz, 0, 0, 0, .09, 0, a[0], a[1], a[2], 1])]); }
    /* tırlar: köprüdeki yükle birlikte yürür */
    const kx = d.i === 2 ? kon[0] : d.i === 1 && d.g ? 352 : d.i === 3 || d.i > 2 ? 452 + Math.min(120, (d.i - 2) * 60) : 352, bx2 = d.i === 2 && d.g ? 452 : kx, by = yolY(bx2), eg2 = Math.atan((yolY(bx2 + 4) - yolY(bx2 - 4)) / 8);
    L.push(['tir', yerles([bx2, by, OTO_Z + 6.75], 0, eg2), 0, [16.4, 2.6, 1.1, by]]); L.push(['tir', yerles(TIR_APRON, 0), 0, [16.4, 2.6, 1.1, 0]]); L.push(['tir', yerles(TIR_DEPO, -PI / 2), 0, [16.4, 2.6, 1.1, 0]]);
    const tx3 = d.i === 3 ? (d.g ? 26 : kon[0]) : d.i < 3 ? -96 : 26; L.push(['tren', yerles([tx3, 0, DEMIR_Z]), 0, [236, 2.7, 1.2, 0, -26]]);
    /* depo çatısı */
    const cat = d.i === 5 ? yum5(kis((d.a - .06) / .8)) * (d.g ? 1 - yum(d.g * 1.6) : 1) : 0; L.push(['cati', yerles([DEPO[0], DEPO_B[1] + .4 + cat * 34, DEPO[1] - cat * 16], 0, 0, -cat * .16), 0, null, 'cati']);
    for (const v of TR) { if (!azalt) v.x += v.v * dt; let x = ((v.x - YOL0) % YOLB + YOLB) % YOLB + YOL0; const y = yolY(x), e = Math.atan((yolY(x + 3) - yolY(x - 3)) / 6), uzn = v.m === 'kamyon' ? 16.4 : v.m === 'kamyonet' ? 5.9 : 4.3; L.push([v.m, yerles([x, y, OTO_Z + v.z], v.v > 0 ? 0 : PI, v.v > 0 ? e : -e), 0, [uzn, v.m === 'kamyon' ? 2.5 : 1.8, .8, y]]); }
    return L;
  }
  const ciz = (o, VP, U, M) => { gl.uniformMatrix4fv(U.uM, false, M || BIRIM); gl.bindVertexArray(o.vao); if (o.bol && o.bol.length) { for (const b of o.bol) if (gorunur(VP, b)) gl.drawElements(gl.TRIANGLES, b.n, o.tip, b.a * o.b); } else gl.drawElements(gl.TRIANGLES, o.n, o.tip, 0); };

  function kare(dt) {
    tamponlar(); golgeKur(); const d = durum(Z); let D = d;
    if (kes) { kes.t += dt / kes.sure; const e = yum5(kes.t); if (e >= 1) kes = null; else D = { ...d, ...birles(kes.A, { p: d.p, y: d.y, K: d.K }, e), as: 0 }; }
    /* açılışta kamera biraz uzaktan ve yukarıdan yaklaşır */
    const aK = azalt ? 1 : yum5(kis(ac / 3)), KC = aK < 1 ? { ...D.K, uz: D.K.uz * (1 + .34 * (1 - aK)), egim: D.K.egim + 17 * (1 - aK), yon: D.K.yon - 10 * (1 - aK) } : D.K, K = kamera(KC), L = parcalar(D, dt); if (ac >= 0 && ac < 3 && !azalt) { const q = yum5(kis((ac - 1.15) / 1.5)); if (q < 1) { const y = (1 - q) * 9; for (const p of L) if (p[0] === 'kahraman' || p[0] === 'tutucu') p[1][13] += y; if (ac < 1.15) for (let i = L.length - 1; i >= 0; i--) if (['kahraman', 'tutucu', 'halat', 'araba'].includes(L[i][0])) L.splice(i, 1); } }
    sonK = K; const GM = gunesMat(K), acs = azalt ? 99 : Math.max(0, ac - .35);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND);
    /* 1: güneşten derinlik */
    gl.bindFramebuffer(gl.FRAMEBUFFER, GB.fb); gl.viewport(0, 0, GB.n, GB.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.golge); let U = u.golge; gl.uniformMatrix4fv(U.uVP, false, GM.M); gl.uniform1f(U.uAc, acs); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.2, 2); gl.disable(gl.CULL_FACE); ciz(O.sabit, GM.M, U); gl.uniform1f(U.uAc, 99); for (const p of L) ciz(O[p[0]], GM.M, U, p[1]); gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE);
    /* 2: sahne */
    gl.bindFramebuffer(gl.FRAMEBUFFER, ek.f); gl.viewport(0, 0, W, H); gl.clearColor(...sayfa.map((v) => srgb(v) / 255), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, GB.t); gl.bindSampler(0, sKar); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, GB.t); gl.bindSampler(1, sDer); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, zemin); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, boyaT); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, yaziT);
    const odak = Math.hypot(K.goz[0] - D.p[0], K.goz[1] - D.p[1], K.goz[2] - D.p[2]), od = kar(K.c.uz, Math.min(odak, K.c.uz * 1.3), D.i === 4 || D.i === 5 || D.i === 6 ? 0 : 1), ortak = (k) => { gl.useProgram(PR[k]); const U = u[k]; gl.uniformMatrix4fv(U.uVP, false, K.VP); gl.uniform3fv(U.uGoz, K.goz); gl.uniform1i(U.uG, 0); gl.uniform1i(U.uGd, 1); gl.uniform1i(U.uZ, 2); gl.uniformMatrix4fv(U.uGVP, false, GM.M); gl.uniform3f(U.uGs, 1 / GB.n, 1 / (2 * GM.R), 2 * GM.dz); gl.uniform1f(U.uYum, kal.yum ? 1 : 0); gl.uniform3fv(U.uSayfa, sayfa); gl.uniform4f(U.uNet, od, kal.dof ? .62 * kis(420 / K.c.uz, 0, 1.3) : 0, K.c.uz + 260, K.c.uz + 760); gl.uniform4f(U.uAlan, ALAN.x0, ALAN.z0, ALAN.x1, ALAN.z1); gl.uniform3fv(U.uAcik, acik); return U; };
    U = ortak('ana'); gl.uniform1i(U.uB, 3); gl.uniform1f(U.uBoya, 0); gl.uniform1f(U.uAc, 99); ciz(O.kara, K.VP, U); gl.uniform1f(U.uAc, acs); ciz(O.sabit, K.VP, U); gl.uniform1f(U.uAc, 99); for (const p of L) { gl.uniform1f(U.uBoya, p[2] ? 1 : 0); if (p[0] === 'halat') gl.disable(gl.CULL_FACE); ciz(O[p[0]], K.VP, U, p[1]); gl.enable(gl.CULL_FACE); }
    /* 3: zemindeki çizgiler, yazılar, temas gölgeleri */
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    const pik = 2 / (K.t * H); U = ortak('cizgi'); gl.uniform1f(U.uPik, pik); gl.uniform1f(U.uCiz, azalt ? 9 : Math.max(0, ac * .62)); gl.uniform1f(U.uGuc, 1); gl.bindVertexArray(cz); gl.drawElements(gl.TRIANGLES, czN, gl.UNSIGNED_SHORT, 0);
    U = ortak('yazi'); gl.uniform1i(U.uY, 4); gl.uniform1f(U.uGuc, azalt ? .8 : .8 * kis(ac - 1.4)); gl.bindVertexArray(yaziV); gl.drawArrays(gl.TRIANGLES, 0, yaziN);
    gl.useProgram(PR.leke); U = u.leke; gl.uniformMatrix4fv(U.uVP, false, K.VP); gl.bindVertexArray(kareV); for (const p of L) if (p[3]) { const [a, b, e, y, ox = 0] = p[3], M = new Float32Array(p[1]); if (ox) { M[12] += M[0] * ox; M[14] += M[2] * ox; } gl.uniformMatrix4fv(U.uM, false, M); gl.uniform3f(U.uBoy, a / 2 - .3, b / 2 - .3, e); gl.uniform1f(U.uGuc, .5); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindSampler(0, null); gl.bindSampler(1, null);
    /* 4: alan derinliği ve ekrana aktarma */
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ek.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, ek.ft); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(bosV);
    if (kal.dof) { gl.useProgram(PR.bul); gl.uniform1i(u.bul.uR, 0); gl.viewport(0, 0, ek.bw, ek.bh); const k = Math.min(2.2, H / 900 * 1.05); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ek.t); gl.bindFramebuffer(gl.FRAMEBUFFER, ek.f1); gl.uniform2f(u.bul.uYon, k / ek.bw, 0); gl.uniform1f(u.bul.uIlk, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, ek.b1); gl.bindFramebuffer(gl.FRAMEBUFFER, ek.f2); gl.uniform2f(u.bul.uYon, 0, k / ek.bh); gl.uniform1f(u.bul.uIlk, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(PR.son); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ek.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ek.b2); gl.uniform1i(u.son.uR, 0); gl.uniform1i(u.son.uBu, 1); gl.uniform1f(u.son.uDof, kal.dof ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let sonK = null, on = 0, id = 0; const olc = [];
  function don(n) {
    id = 0; if (dur) return; const dt = kis((n - on) / 1000, 0, .05); if (on && n - on < 200 && n > on) { olc.push(n - on); if (olc.length >= 45) { olc.sort((a, b) => a - b); const o = olc[22]; olc.length = 0; if (o > 24 && ac > 4) { if (kal.dof) kal.dof = false; else if (kal.yum) { kal.yum = false; } else if (kal.olc > .55) kal.olc *= .82; } } } on = n; t += dt; if (ac >= 0 && ac < 90) ac += dt;
    fare.x += (fare.hx - fare.x) * (1 - Math.exp(-dt * 3.2)); fare.y += (fare.hy - fare.y) * (1 - Math.exp(-dt * 3.2)); kalk = kalkHedef > kalk ? Math.min(kalkHedef, kalk + dt / 3.4) : Math.max(kalkHedef, kalk - dt / 2.2); Z += (Zh - Z) * (1 - Math.exp(-dt * 7)); if (Math.abs(Zh - Z) < 1e-4) Z = Zh; kare(dt); api.kareSonu?.(); id = requestAnimationFrame(don);
  }
  const tek = () => requestAnimationFrame(() => { kare(0); api.kareSonu?.(); });
  const baslat = () => { if (!id && !dur) { on = 0; id = requestAnimationFrame(don); } };
  const api = {
    renk: `rgb(${sayfa.map(srgb).join(',')})`, isikVar: veri.tamam && !!resim,
    /* z: zaman çizgisi; hemen: ara sahneleri atlayıp doğrudan geç */
    hedef(z, hemen) { if (azalt) { const c = coz(z), q = c.i + (c.g > .5 ? 1 : 0); z = Math.min(q, POZ.length - 1) + (q === 1 || q === 5 ? .49 : .25); if (z !== Z) { Z = Zh = z; if (!dur) tek(); } return; } if (hemen && Math.abs(z - Z) > .9) { const d = durum(Z); kes = { A: { p: d.p, y: d.y, K: d.K }, t: 0, sure: 1.5 }; Z = z; } Zh = z; },
    atla(z) { Z = Zh = z; ac = 99; kes = null; }, fare(x, y) { if (!azalt) { fare.hx = x; fare.hy = y; } },
    ac() { if (ac < 0) ac = 0; baslat(); }, durdur(q) { if (dur === q) return; dur = q; if (!q) (azalt ? tek() : baslat()); }, yazilar: () => { yazilar(); boya(son); if (azalt) tek(); }, boyut() { if (azalt || dur) tek(); },
    boya(f) { boya(f); if (azalt) tek(); }, kaldir(q) { kalkHedef = q ? 1 : 0; if (azalt) { kalk = kalkHedef; tek(); } },
    /* kamera yerleşti mi, yük nerede */
    get Z() { return Z; }, get ucuyor() { return !!kes && kes.t < .74; }, get geldi() { return ac > 2.35; }, get yer() { return [kahM[12], kahM[14]]; },
    nokta(l) { const M = kahM; return api.ekran([0, 1, 2].map((i) => M[i] * l[0] + M[4 + i] * l[1] + M[8 + i] * l[2] + M[12 + i])); },
    ekran(p) { if (!sonK) return null; const M = sonK.VP, w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15]; return [((M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]) / w * .5 + .5) * tuval.clientWidth, (.5 - (M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]) / w * .5) * tuval.clientHeight]; },
    deney: { cekim: (i, c) => { CEKIM.genis[i] = CEKIM.dar[i] = () => c; }, kal, get Z() { return Z; }, get W() { return [W, H]; } },
  };
  tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dur = true; api.koptu?.(); });
  if (azalt) { ac = 99; }
  return api;
}
