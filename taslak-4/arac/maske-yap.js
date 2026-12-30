/* Fotoğraflardaki ön planı (gemi, tır, tren, uçak, vinç, silüet) gökten ayırır.
   Çıkan dosyalar yalnızca saydamlık haritasıdır; fotoğrafın kendisi saklanmaz.
   Gök, seçilen temiz parçalardan düzgün bir yüzeyle modellenir. Modelden ayrılan her şey ön plandır. */
export const SAHNE = {
  deniz: { id: '1699860939375-2c99db6f6843', yer: .64, taban: .652, mod: 'kizil', alt: .44, t: [.05, .17] },
  kara: { id: '1786108503365-1db9f6500a95', yer: .79, taban: .79, cokgen: [
    [[.3945, .811], [.3938, .8], [.396, .79], [.4, .7835], [.405, .7775], [.4095, .772], [.4098, .758], [.4125, .748], [.417, .7405], [.4235, .7365], [.434, .7345], [.448, .7345], [.4505, .7325], [.461, .731], [.491, .7318], [.514, .7355], [.538, .7412], [.548, .7462], [.5497, .7515], [.5497, .784], [.606, .786], [.6075, .8], [.6055, .811]],
    [[.9024, .608], [.9085, .6072], [.917, .6105], [.917, .6135], [.9125, .6145], [.9135, .65], [.9155, .72], [.9188, .79], [.9205, .82], [.9165, .82], [.915, .79], [.9118, .72], [.91, .66], [.909, .6145], [.9024, .6115]],
    [[.9092, .82], [.9092, .78], [.9098, .7595], [.9125, .7585], [.9135, .77], [.918, .77], [.9185, .745], [.9205, .731], [.925, .7265], [.96, .7265], [.9615, .73], [1, .7295], [1, .82]]] },
  demir: { id: '1790522341542-2b5aa727497c', yer: .668, taban: .664, gok: [[0, 0, 1, .16], [0, .16, .5, .36], [.5, .3, 1, .5]], mod: 'koyu', t: [.075, .2], cokgen: [[[.103, .69], [.105, .56], [.118, .49], [.15, .476], [.2, .472], [.26, .47], [.33, .478], [.452, .497], [.455, .519], [.528, .523], [.62, .54], [.71, .558], [.83, .578], [1, .602], [1, .67]]] },
  hava: { id: '1520437358207-323b43b50729', yer: .832, taban: .832, bol: .812, gok: [[0, 0, 1, .4], [0, .4, .3, .56], [.72, .4, 1, .56], [0, .66, .06, .74], [.94, .66, 1, .74], [.16, .7, .36, .79], [.7, .7, .92, .79]], mod: 'fark', t: [.05, .13], isik: [.36, .78], bul: 1, cokgen: [
    [[.5332, .4531], [.5214, .4564], [.5089, .4695], [.499, .4881], [.4943, .5068], [.4915, .5278], [.4921, .5534], [.4943, .5768], [.4965, .6], [.4965, .646], [.42, .6445], [.42, .7], [.453, .7135], [.4959, .7225], [.5027, .7447], [.5089, .7727], [.5183, .7914], [.5307, .8007], [.5431, .8031], [.5556, .7998], [.568, .7891], [.5758, .7727], [.5804, .7494], [.5835, .7237], [.62, .7115], [.66, .697], [.66, .6438], [.5785, .646], [.5779, .6048], [.5773, .5721], [.5761, .5348], [.5742, .5091], [.5696, .4881], [.5618, .4741], [.5493, .4611], [.54, .4555]]] },
  depo: { id: '1551617508-65a8e1cddcc2', yer: .527, taban: .527, gok: [[0, 0, 1, .06], [.33, .05, .7, .26], [.42, .26, .54, .4], [.94, .1, 1, .36], [0, .05, .16, .2], [.64, .3, .7, .38], [.88, .36, .98, .39]], mod: 'fark', t: [.04, .1], bul: .6, sis: 1 },
  istanbul: { id: '1687960526041-d5e00d54e72e', yer: .86, taban: .815, gok: [[0, 0, 1, .66]], mod: 'koyu', t: [.05, .13], bul: 1 },
  gece: { id: '1783990901633-08d22d3f7eda', yer: .6, taban: .497, gok: [[0, 0, .24, .43], [.32, 0, 1, .43], [0, .43, .2, .47], [.34, .43, .62, .475], [.7, .43, .84, .475]], mod: 'fark', t: [.09, .2], isik: [.13, .34], bul: 1.5, cokgen: [[[.2747, .28], [.2763, .28], [.2766, .3386], [.2784, .3467], [.2803, .3584], [.2814, .3677], [.2811, .3817], [.2797, .3934], [.28, .412], [.2803, .4237], [.2809, .4354], [.2797, .47], [.2719, .47], [.2707, .4354], [.27, .4237], [.2711, .412], [.2714, .3934], [.2704, .3817], [.2688, .3677], [.2704, .3584], [.2722, .3467], [.2744, .3386]], [[.6486, .4435], [.664, .4435], [.664, .5], [.6486, .5]], [[0, .489], [.06, .487], [.12, .484], [.15, .478], [.19, .466], [.22, .46], [.2567, .456], [.2847, .456], [.3064, .4634], [.34, .4708], [.38, .48], [.45, .49], [.55, .497], [.65, .493], [.8, .497], [.87, .494], [.92, .486], [1, .48], [1, .7], [0, .7]]] },
};
const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* gök yüzeyi: düşeyde beşinci, yatayda üçüncü derece */
const T = (x, y) => [1, x, y, x * x, x * y, y * y, x * x * x, x * x * y, x * y * y, y * y * y, y ** 4, y ** 5]; const N = 12;
function coz(or, ch) {
  const M = Array.from({ length: N }, () => new Float64Array(N + 1));
  for (const o of or) { const t = T(o[0], o[1]); for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) M[i][j] += t[i] * t[j]; M[i][N] += t[i] * o[ch]; } }
  for (let i = 0; i < N; i++) { M[i][i] += 1e-5; let p = i; for (let r = i + 1; r < N; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < N; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let q = i; q <= N; q++) M[r][q] -= f * M[i][q]; } }
  return M.map((r, i) => r[N] / r[i]);
}
const bitmap = (c, tip = 'image/webp', q = .8) => new Promise((z) => c.toBlob(z, tip, q));
export async function maskeYap(ad, en = 1800) {
  const s = SAHNE[ad], im = new Image(); im.crossOrigin = 'anonymous'; im.src = `https://images.unsplash.com/photo-${s.id}?w=${en}&q=85&fm=jpg`; await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight, yeni = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const c = yeni(), g = c.getContext('2d', { willReadFrequently: true }); if (s.bul) g.filter = `blur(${s.bul * .8}px)`; g.drawImage(im, 0, 0); g.filter = 'none'; const P = g.getImageData(0, 0, W, H).data, A = new Float32Array(W * H); let K = null;
  const gok = (x, y, m) => { const t = T(x, Math.min(y, s.yer)); for (let ch = 0; ch < 3; ch++) { let q = 0; for (let i = 0; i < N; i++) q += t[i] * K[ch][i]; m[ch] = Math.min(1, Math.max(0, q)); } return m; };
  if (s.mod === 'kizil') for (let y = Math.floor(s.alt * H); y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; A[y * W + x] = 1 - yum(s.t[0], s.t[1], (P[k] - P[k + 2]) / 255); }
  if (s.gok) {
    const or = []; for (const [a, b, d, e] of s.gok) { const n = Math.ceil(Math.sqrt((d - a) * (e - b)) * 90) + 6; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = a + (d - a) * (i + .5) / n, y = b + (e - b) * (j + .5) / n, k = (Math.floor(y * H) * W + Math.floor(x * W)) * 4; or.push([x, y, P[k] / 255, P[k + 1] / 255, P[k + 2] / 255]); } }
    let sec = or; const m = [0, 0, 0]; for (let tur = 0; tur < 3; tur++) { K = [2, 3, 4].map((ch) => coz(sec, ch)); sec = or.filter((o) => { gok(o[0], o[1], m); return [0, 1, 2].every((ch) => Math.abs(m[ch] - o[ch + 2]) < .08); }); if (sec.length < or.length * .3) sec = or; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, r = P[k] / 255, gg = P[k + 1] / 255, b = P[k + 2] / 255; gok(x / W, y / H, m); const lum = .3 * r + .5 * gg + .2 * b, lm = .3 * m[0] + .5 * m[1] + .2 * m[2]; const d = s.mod === 'koyu' ? Math.max(lm - lum, (Math.abs(m[0] - r) + Math.abs(m[2] - b)) * .35 * (lum < lm ? 1 : 0)) : Math.hypot(m[0] - r, m[1] - gg, m[2] - b) * .75; const e = s.isik && lum > lm ? s.isik : s.t; A[y * W + x] = yum(e[0], e[1], d); }
  }
  /* ince parçaların kenarında harf rengi sızmasın diye maske bir piksel büyütülür */
  if (s.sis) { const E = A.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let m = E[i]; for (const d of [-1, 1, -W, W]) if (E[i + d] * .85 > m) m = E[i + d] * .85; A[i] = m; } }
  const q = yeni(), h = q.getContext('2d', { willReadFrequently: true }); h.fillStyle = '#fff'; for (const p of s.cokgen || []) { h.beginPath(); p.forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x * W, y * H)); h.closePath(); h.fill(); } const Q = h.getImageData(0, 0, W, H).data;
  /* 16 basamağa yuvarlanır: gözle fark edilmez, dosya küçülür */
  const yaz = async (ag) => { const D = new ImageData(W, H); for (let y = 0; y < H; y++) { const zy = yum(s.yer * H - 1.5, s.yer * H + 1.5, y), sabit = ag && !s.bol ? ag(y / H, 0) : 1; for (let x = 0; x < W; x++) { const i = y * W + x, w = ag ? ag(y / H, x / W) : sabit; let a = Math.max(A[i], Q[i * 4 + 3] / 255, zy); a = a < .06 ? 0 : a > .94 ? 1 : a; D.data[i * 4 + 3] = Math.round(Math.round(a * w * 15) * 17); } } const o = yeni(), og = o.getContext('2d'); og.putImageData(D, 0, 0); return o; };
  const tam = await yaz(), dosya = { [ad]: await bitmap(tam) };
  if (s.bol) {
    /* kenardaki ağaç ve direkler yerde kalır, uçakla kalkmaz */
    const kenar = (x) => x < .2 || x > .86 ? .68 : s.bol; dosya[ad + '-ust'] = await bitmap(await yaz((y, x) => 1 - yum(kenar(x) - .004, kenar(x) + .004, y))); dosya[ad + '-yer'] = await bitmap(await yaz((y, x) => kenar(x) < s.bol ? yum(.676, .684, y) : yum(s.yer - .002, s.yer, y)));
    const u = yeni(120, 80), ug = u.getContext('2d'), D = new ImageData(120, 80), m = [0, 0, 0]; for (let y = 0; y < 80; y++) for (let x = 0; x < 120; x++) { gok((x + .5) / 120, (y + .5) / 80, m); const k = (y * 120 + x) * 4; D.data[k] = m[0] * 255; D.data[k + 1] = m[1] * 255; D.data[k + 2] = m[2] * 255; D.data[k + 3] = 255; } ug.putImageData(D, 0, 0); dosya[ad + '-gok'] = await bitmap(u, 'image/webp', .95);
  }
  return { dosya, tam, W, H, im, s };
}
/* denetim: ön planın arkasına sözü koyar */
export async function onizle(ad, yazi, boy) {
  const { dosya, tam, W, H, im, s } = await maskeYap(ad), k = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = k.getContext('2d'), o = Object.assign(document.createElement('canvas'), { width: W, height: H }), og = o.getContext('2d'); og.drawImage(im, 0, 0); og.globalCompositeOperation = 'destination-in'; og.drawImage(tam, 0, 0);
  g.drawImage(im, 0, 0); g.fillStyle = '#fff'; g.font = `800 ${W * boy}px "Mona Sans"`; g.textAlign = 'center'; g.fillText(yazi, W / 2, s.taban * H); g.drawImage(o, 0, 0); return { dosya, k, W, H };
}
