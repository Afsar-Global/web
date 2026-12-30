/* Maketin kendisi. Kara y=0, deniz y=-3. Aynı kod hem tarayıcıda hem ışık hesabında (node) çalışır. */
import { Orgu, Cizgi, D, MAT, rasgele, kis, kar, yum, egri } from './orgu.js';
const { ZEMIN, DENIZ, BEYAZ, KONT, TURUNCU, CEPHE, CATI, GRI, YOL, CAM, KUTU } = MAT, PI = Math.PI;
export const K40 = [12.192, 2.591, 2.438], K20 = [6.058, 2.591, 2.438];
export const ALAN = { x0: -380, x1: 640, z0: -480, z1: 80 };               // zemin ışık haritasının kapsadığı yer
export const YUVA = [-20.5, 17.9, 17], VINC_X = -20.5;                      // turuncu konteynerin gemideki yeri
export const DEMIR_Z = -250, OTO_Z = -290, DEPO = [-303, -166], APRON = [-104, -352];
export const yolY = (x) => 20 * (yum((x - 130) / 170) - yum((x - 520) / 170));

const kont = (o, x, y, z, boy, yok = '', b = boy === 20 ? K20 : K40) => { const [w, h, d] = b, s = boy === 20 ? 300 : 0; o.kutu(x, y, z, w, h, d, { k: [s, s, 100, 400, s ? 500 : 200], yok, bol: 6.2 }); };
function yigin(o, x0, z0, nx, nz, h, a = {}) {
  const { y = 0, dz = 2.55, boy = 40 } = a, dx = a.dx ?? (boy === 20 ? 6.35 : 12.6), H = Array.from({ length: nx }, (_, i) => Array.from({ length: nz }, (_, j) => Math.max(0, Math.round(h(i, j))))), al = (i, j) => H[i]?.[j] ?? 0, w = boy === 20 ? 6.06 : 12.19, bit = dx - w < .7;
  o.boya(KONT, () => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < H[i][j]; k++) {
    let yok = ''; if (k < H[i][j] - 1) yok += 'y'; if (al(i, j + 1) > k) yok += 'Z'; if (al(i, j - 1) > k) yok += 'z'; if (bit && al(i + 1, j) > k) yok += 'X'; if (bit && al(i - 1, j) > k) yok += 'x';
    o.ton = .86 + o.r() * .16; if (yok.length < 5) kont(o, x0 + i * dx, y + k * 2.6, z0 + j * dz, boy, yok, [bit ? dx : w, 2.6, dz]); // bitişik: aradaki çizgiyi gölgelendirici çizer
  } });
}
const tekerlek = (o, x, y, z, r, w) => { o.boya(GRI, () => o.boru([x, y, z - w / 2], [x, y, z + w / 2], r, { n: 14, kapak: true }), .82); o.boru([x, y, z - w / 2 - .015], [x, y, z + w / 2 + .015], r * .52, { n: 10, kapak: true }); };
const korkuluk = (o, p, h = 1.1, ara = 3, k = .06) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / ara)); for (const q of [h, h * .5]) o.kiris([a[0], a[1] + q, a[2]], [b[0], b[1] + q, b[2]], k, k, { uc: false, bol: 30 }); for (let j = 0; j <= n; j++) { const t = j / n, x = kar(a[0], b[0], t), y = kar(a[1], b[1], t), z = kar(a[2], b[2], t); o.kiris([x, y, z], [x, y + h, z], k, k, { uc: false }); } } };
export function kisi(o, x, y, z, a = 0) { o.yer(x, y, z, a, () => { o.boru([0, 0, -.1], [0, .82, -.09], .09, { n: 5 }); o.boru([.06, 0, .1], [0, .82, .09], .09, { n: 5 }); o.boru([0, .8, 0], [.03, 1.45, 0], .2, { n: 6, r2: .23, kapak: true }); o.kure(.04, 1.64, 0, .13, { n: 6, m: 4 }); }); }

/* ---------- gemi: 200 m, baş batıya ---------- */
function gemi(o) {
  o.yer(4, -3, 17, PI, () => {
    const G = 100, B = 15, nok = (s, t) => {
      const bas = G - 9.5 * Math.pow(1 - t, 1.3), kic = -G + 7 * Math.pow(1 - t, 1.5), q = kis((s - .66) / .34);
      return [kic + (bas - kic) * s, t * (9 + 2.4 * yum((s - .86) / .07)), B * Math.pow(Math.max(0, 1 - Math.pow(q, 1.7 + 1.5 * t)), .72) * kar(.6 + .36 * t, 1, yum(s / .16))];
    };
    const S = [0, .02, .05, .09, .14, .2, .3, .42, .54, .66, .7, .74, .78, .82, .86, .88, .9, .92, .94, .96, .975, .987, .996, 1], T = [0, .12, .3, .5, .7, .86, 1];
    for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => o.kat(S.map((q) => T.map((t) => nok(q, t)))));
    for (let j = 0; j < T.length - 1; j++) { const a = nok(0, T[j]), b = nok(0, T[j + 1]); o.yuz([a[0], a[1], -a[2]], a, b, [b[0], b[1], -b[2]]); }
    for (let i = 0; i < S.length - 1; i++) { const a = nok(S[i], 1), b = nok(S[i + 1], 1); o.yuz(a, b, [b[0], b[1], -b[2]], [a[0], a[1], -a[2]], { bol: 5 }); }
    for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => {
      for (let i = 14; i < S.length - 1; i++) { const a = nok(S[i], 1), b = nok(S[i + 1], 1); o.kiris([a[0], a[1] + .55, a[2] - .12], [b[0], b[1] + .55, b[2] - .12], .24, 1.3, { uc: false }); }
      korkuluk(o, S.slice(0, 15).map((q) => { const a = nok(q, 1); return [a[0] + (q ? 0 : .3), a[1], a[2] - .2]; }), 1.1, 3.4, .07);
      o.kutu(86, 6, 6.4, 1.6, 1.5, .8); o.kiris([-95, 4.6, 13.2], [60, 4.6, 15.06], .16, .4, { bol: 20 });
    });
    o.kutu(-1.5, 9, 0, 113, 1.5, 28.2, { bol: 9 }); o.kutu(66, 9, 0, 22, 1.5, 19.6);
    const T9 = [5, 6, 6, 5, 6, 5, 5, 4, 3], R = [11, 11, 11, 11, 11, 11, 11, 9, 7], YUVA_H = [3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 4];
    for (let k = 0; k < 9; k++) {
      const x = -50 + 14.9 * k, n = R[k];
      yigin(o, x, -(n - 1) / 2 * 2.55, 1, n, (_, j) => (k === 5 ? YUVA_H[j] : T9[k] - ((j === 0 || j === n - 1) && o.r() < .55 ? 1 : 0) - (o.r() < .1 ? 1 : 0)), { y: 10.5 });
    }
    for (let k = 0; k <= 9; k++) { const x = -57.45 + 14.9 * k, n = R[Math.min(8, k)], g = (n / 2) * 2.55 + .1; for (let j = 0; j <= n; j += 2) o.kiris([x, 10.5, -g + j * 2.55], [x, 18.6, -g + j * 2.55], .28, .4, { uc: false, bol: 9 }); for (const y of [13.1, 15.7, 18.4]) o.kiris([x, y, -g], [x, y, g], 1, .16, { bol: 9 }); }
    yigin(o, -93, -4 * 2.55, 1, 9, (_, j) => (j % 8 ? 3 : 2), { y: 9.2 });
    /* üst yapı */
    o.boya(CEPHE, () => { o.kutu(-68, 9, 0, 13, 6, 28); o.kutu(-68, 15, 0, 12, 18, 25.4, { bol: 6 }); });
    for (let y = 15; y < 33; y += 3) o.kutu(-68, y - .1, 0, 13.4, .22, 26.8, { alt: true, bol: 14 });
    o.kutu(-67.5, 33, 0, 14, .3, 32, { alt: true }); o.boya(CAM, () => o.kutu(-67, 33.3, 0, 11, 2.1, 30.6)); o.kutu(-67, 35.4, 0, 12, .5, 31.4, { alt: true });
    korkuluk(o, [[-73, 35.9, -15], [-73, 35.9, 15], [-61.4, 35.9, 15], [-61.4, 35.9, -15], [-73, 35.9, -15]], 1.1, 3, .07);
    for (const [a, b] of [[-1.6, -1.2], [1.6, 1.2]]) o.kiris([-69, 35.9, a], [-69, 46, b * .3], .35, .35); o.kiris([-66, 35.9, 0], [-69, 45, 0], .3, .3); o.kiris([-68.9, 41, -4], [-68.9, 41, 4], .5, .2); o.kiris([-68.9, 44, -2.6], [-68.9, 44, 2.6], .4, .2); o.kure(-65, 37.2, 9, 1.2); o.kure(-65, 37, -9, 1);
    o.kutu(-82, 9, 0, 9, 18, 13); o.profil([[-86.6, 27], [-78.6, 27], [-79.8, 36.5], [-86.6, 37.6]], -4.2, 4.2, .5); for (const z of [-2, 0, 2]) o.boru([-83.4, 36, z], [-83.8, 39.4, z], .55, { kapak: true });
    for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => { o.it(D.zincir(D.tas(-68, 13.4, 14.8), D.olc(3.6, 1.35, 1.35)), () => o.kure(0, 0, 0, 1, { n: 10, m: 6 })); o.kiris([-70.6, 10, 14.6], [-70.6, 17, 14.9], .3); o.kiris([-65.4, 10, 14.6], [-65.4, 17, 14.9], .3); });
    /* baş kasarası */
    o.kutu(83, 11.3, 4, 3, 1.6, 2.2); o.kutu(83, 11.3, -4, 3, 1.6, 2.2); o.boru([88, 11.3, 0], [88, 23, 0], .28, { r2: .14 }); o.kiris([88, 20, -1.6], [88, 20, 1.6], .2); o.kutu(79, 11.3, 0, .5, 2.6, 17);
    o.kiris([-60, 9.2, 14.9], [-77, 3.5, 18.4], 1.1, .16); korkuluk(o, [[-60, 9.2, 15.4], [-77, 3.5, 18.9]], 1, 2.4, .06);
    for (const [a, b] of [[[93, 11.6, 4], [120, 3.6, 19]], [[93, 11.6, 4], [66, 3.6, 19]], [[-99, 9.4, 11], [-124, 3.6, 19]], [[-99, 9.4, 11], [-74, 3.6, 19]]]) for (const e of [0, .9]) { let q = a; for (let i = 1; i <= 5; i++) { const t = i / 5, w = [kar(a[0], b[0] + e * 2, t), kar(a[1], b[1], t) - Math.sin(t * PI) * 1.5, kar(a[2], b[2], t)]; o.kiris(q, w, .1, .1, { uc: false, bol: 40 }); q = w; } }
  });
}

/* ---------- rıhtım vinci ---------- */
export const ARABA_Y = 45;
function araba(o) { // vinç arabası, kabin (dönüşüm: z ekseni boyunca)
  o.kutu(0, 45.1, 0, 7.6, .7, 6); o.kutu(0, 45.8, .6, 3.4, 1.7, 3.2); for (const s of [-1, 1]) o.kutu(s * 3.1, 44.3, 0, .7, .9, 5);
  o.kutu(0, 41.4, -5, 2.4, 2.5, 2.8, { alt: true }); o.boya(CAM, () => o.kutu(0, 41.7, -5, 2.44, 1.5, 2.5)); o.kiris([0, 43.9, -5], [0, 45.2, -3.4], .5);
}
function tutucu(o) { // konteyneri kavrayan çerçeve; orijin alt yüzü
  o.kutu(0, .28, 0, 6.2, .55, 1.9, { alt: true }); for (const s of [-1, 1]) { o.kutu(s * 4.4, .3, 0, 3, .4, .8, { alt: true }); o.kutu(s * 5.98, .12, 0, .3, .42, 2.44, { alt: true }); for (const q of [-1, 1]) { o.kutu(s * 6, 0, q * 1.12, .34, .3, .26, { alt: true }); o.kiris([s * 6.15, .3, q * 1.24], [s * 6.32, -.5, q * 1.3], .12, .05); } }
  o.kutu(0, .83, 0, 2.6, .75, 1.7); for (const s of [-1, 1]) o.boru([s * .95, 1.5, -.5], [s * .95, 1.5, .5], .42, { n: 12, kapak: true });
}
function sts(o, x, acik, yuk) {
  o.yer(x, 0, 0, 0, () => {
    const S = -3.2, K = -33;
    for (const z of [S, K]) {
      for (const s of [-1, 1]) { o.kiris([s * 9, 2.2, z], [s * 8.2, 44, z], 1.5, 1.5, { bol: 10 }); o.kutu(s * 9, 1.35, z, 8.8, .85, 1.1, { alt: true }); for (const q of [-3.1, -1.1, 1.1, 3.1]) { o.kutu(s * 9 + q, .5, z, 1.6, .85, .8); o.boya(GRI, () => o.boru([s * 9 + q, .36, z - .3], [s * 9 + q, .36, z + .3], .36, { n: 10, kapak: true }), .8); } }
      o.kiris([-9, 3, z], [9, 3, z], 1.2, 1.7); o.kiris([-8.7, 15.5, z], [8.7, 15.5, z], 1.2, 1.9); o.kiris([-8.2, 43.8, z], [8.2, 43.8, z], 1.2, 1.7);
    }
    for (const s of [-1, 1]) {
      o.kiris([s * 8.72, 15.5, S], [s * 8.72, 15.5, K], 1.1, 1.7); o.kiris([s * 8.2, 43.6, S], [s * 8.2, 43.6, K], 1, 1.5); o.kiris([s * 8.7, 16.3, S - .5], [s * 8.22, 42.9, K + .8], .75, .75, { bol: 10 });
      o.kiris([s * 8.2, 44.6, S], [s * 2.6, 72, S - 2], .95, .95, { bol: 9 }); o.kiris([s * 8.2, 44.4, K], [s * 2.6, 71.4, S - 2.4], .55, .55, { bol: 9 }); o.kiris([s * 2.9, 47.6, -57], [s * 2.6, 71.6, S - 2.4], .3, .3, { bol: 14 });
      if (acik) for (const z of [26, 47]) o.kiris([s * 2.6, 72, S - 1.8], [s * 3.1, 47.6, z], .3, .3, { bol: 14 });
    }
    o.kiris([-3.2, 72, S - 2], [3.2, 72, S - 2], 1.2, 1.4); o.kiris([-5.6, 57.5, S - 1], [5.6, 57.5, S - 1], .6, .7);
    const kol = (a, b) => {
      for (const s of [-1, 1]) o.kiris([s * 3.1, 46.4, a], [s * 3.1, 46.4, b], .9, 2.3, { bol: 9 });
      for (let z = a + 1, i = 0; z < b; z += 6.4, i++) { o.kiris([-3.1, 47.4, z], [3.1, 47.4, z], .4, .4, { uc: false }); if (z + 6.4 < b) o.kiris([i % 2 ? 3 : -3, 47.4, z], [i % 2 ? -3 : 3, 47.4, z + 6.4], .24, .24, { uc: false }); }
      o.kutu(4.25, 45.6, (a + b) / 2, 1.2, .12, b - a, { alt: true, bol: 14 }); korkuluk(o, [[4.85, 45.7, a], [4.85, 45.7, b]], 1.1, 4, .07);
    };
    kol(-60, .6);
    if (acik) kol(.9, 54); else o.it(D.zincir(D.tas(0, 46.4, 1), D.x(-1.36), D.tas(0, -46.4, -1)), () => kol(1.2, 54));
    o.kutu(0, 47.8, -44, 8.8, 5.2, 15, { bol: 5 }); o.kutu(0, 53, -44, 9.2, .3, 15.4, { alt: true });
    for (let i = 0; i < 7; i++) { const y = 3.6 + i * 5.7, a = i % 2 ? 1 : -1; o.kiris([10.4, y, K - a * 2.2], [10.4, y + 5.7, K + a * 2.2], .8, .14); o.kutu(10.2, y + 5.6, K + a * 2.9, 1.5, .12, 1.4, { alt: true }); }
    if (yuk !== null) o.yer(0, 0, yuk[0], 0, () => { araba(o); o.yer(0, yuk[1], 0, 0, () => { tutucu(o); if (yuk[2]) o.boya(KONT, () => kont(o, 0, -2.6, 0, 40)); for (const s of [-1, 1]) for (const q of [-1, 1]) o.kiris([s * 1, 1.6, q * .5], [s * 1.5, 45 - yuk[1], q * 1.6], .09, .09, { uc: false, bol: 40 }); }); });
  });
}
/* ---------- saha vinci ---------- */
function rtg(o, x, z, a = 0) {
  o.yer(x, 0, z, a, () => {
    for (const s of [-1, 1]) for (const q of [-1, 1]) { o.kiris([q * 3.4, 1.6, s * 11.8], [q * 2.9, 20, s * 11.8], .8, .9); o.boya(GRI, () => { for (const e of [-.8, .8]) o.boru([q * 3.4 + e, .72, s * 11.8 - .35], [q * 3.4 + e, .72, s * 11.8 + .35], .72, { n: 12, kapak: true }); }, .82); }
    for (const s of [-1, 1]) { o.kutu(0, 1.4, s * 11.8, 9.4, .9, .9, { alt: true }); o.kiris([s * 2.9, 20.4, -13], [s * 2.9, 20.4, 13], .9, 1.5); o.kutu(0, 9.5, s * 11.8, 6, .6, .6, { alt: true }); }
    o.kiris([-3, 20.4, -12.6], [3, 20.4, -12.6], .7, 1); o.kiris([-3, 20.4, 12.6], [3, 20.4, 12.6], .7, 1); o.kutu(0, 21.2, 3, 6.8, 1.6, 4); o.kutu(1.8, 17.6, 6.2, 2, 2.2, 2, { alt: true });
    o.yer(0, 13.2, 3, 0, () => tutucu(o)); for (const s of [-1, 1]) for (const q of [-1, 1]) o.kiris([s, 14.8, 3 + q * .5], [s * 1.6, 21.2, 3 + q * 1.2], .08, .08, { uc: false });
    o.kutu(4.6, 2.3, 11.8, 1.6, 2.2, 3.2);
  });
}

/* ---------- tır: yükün ortası orijinde, ön +x ---------- */
export function tir(o, a = {}) {
  const F = 9.3, dorse = a.dorse || 'sasi';
  o.profil([[F, .5], [F, 1.4], [F - .06, 1.92], [F - .4, 3.22], [F - .72, 3.66], [F - 1.2, 3.84], [F - 2.32, 3.9], [F - 2.32, 1.02], [F - 2.02, 1.02], [F - 1.98, .92], [F - .78, .92], [F - .72, .5]], -1.23, 1.23, .13, { bol: 2.4 });
  o.boya(CAM, () => { const e = .025; o.yuz([F - .1 + e, 2, 1.04], [F - .1 + e, 2, -1.04], [F - .39 + e, 3.12, -1.0], [F - .39 + e, 3.12, 1.0]); for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => o.yuz([F - 1.5, 2.05, 1.245], [F - .42, 2.05, 1.245], [F - .62, 3.08, 1.245], [F - 1.5, 3.08, 1.245])); });
  o.boya(GRI, () => { for (const y of [.78, 1.02, 1.26]) o.yuz([F + .02, y, .82], [F + .02, y, -.82], [F + .02, y + .14, -.82], [F + .02, y + .14, .82]); });
  for (const s of [1, -1]) { o.kutu(F - .02, .62, s * .96, .14, .3, .42); o.kutu(F - .34, 2.1, s * 1.46, .16, .95, .28, { alt: true }); o.kutu(F - 3.5, .5, s * .92, 1.4, .62, .6, { alt: true }); o.kutu(F - 5.15, 1.08, s * .95, 1.25, .1, .62, { alt: true }); }
  o.kutu(F - 4.1, .72, 0, 4.2, .28, .9, { alt: true }); o.kutu(F - 4.6, 1, 0, 1.2, .2, 1);
  for (const s of [1, -1]) { tekerlek(o, F - 1.38, .5, s * 1.02, .5, .32); tekerlek(o, F - 5.15, .5, s * .92, .5, .6); for (const x of [-2.9, -4.22, -5.54]) tekerlek(o, x, .5, s * 1, .5, .36); }
  if (dorse === 'sasi') {
    for (const s of [1, -1]) { o.kutu(-.1, 1, s * .5, 12.2, .28, .16, { alt: true }); o.kutu(2.5, .28, s * .7, .16, .8, .16); }
    for (const x of [-5.95, -3, 0, 3, 5.95]) o.kutu(x, 1.04, 0, .24, .24, 2.4, { alt: true }); o.kutu(-6.2, .58, 0, .12, .34, 2.36, { alt: true });
    if (a.yuk) o.boya(KONT, () => kont(o, 0, 1.3, 0, 40), .95);
  } else { o.kutu(-.35, 1.12, 0, 13.4, 2.88, 2.54, { alt: true, bol: 3.4 }); o.boya(GRI, () => { o.yuz([-7.07, 1.3, -1.1], [-7.07, 1.3, 1.1], [-7.07, 3.8, 1.1], [-7.07, 3.8, -1.1]); }, 1.05); for (const s of [1, -1]) o.kutu(-.9, .55, s * 1.2, 3.2, .5, .06, { alt: true }); }
}
export function kamyonet(o) { o.profil([[3, .4], [3, 1.05], [2.3, 1.3], [1.6, 2.15], [1.1, 2.3], [-2.8, 2.3], [-2.95, .4]], -.98, .98, .1, { bol: 3 }); o.boya(CAM, () => { o.yuz([2.27, 1.36, .8], [2.27, 1.36, -.8], [1.66, 2.1, -.76], [1.66, 2.1, .76]); for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => o.yuz([.6, 1.35, .99], [1.95, 1.35, .99], [1.45, 2.05, .99], [.6, 2.05, .99])); }); for (const s of [1, -1]) for (const x of [2, -1.9]) tekerlek(o, x, .35, s * .84, .35, .26); }
export function otomobil(o) { o.profil([[2.15, .3], [2.15, .72], [1.2, .92], [.55, 1.4], [-1.05, 1.45], [-1.8, .98], [-2.15, .9], [-2.15, .3]], -.88, .88, .1, { bol: 3 }); o.boya(CAM, () => { for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => o.yuz([-1.35, .95, .89], [1, .95, .89], [.52, 1.34, .89], [-1.02, 1.36, .89])); }); for (const s of [1, -1]) for (const x of [1.32, -1.32]) tekerlek(o, x, .31, s * .8, .31, .22); }

/* ---------- tren: turuncu konteynerin ortası orijinde, ön +x ---------- */
export const VAGON = 19.74, VAGON_Y = 1.24;
function boji(o, x, a = 1.8, r = .46) { for (const s of [1, -1]) { o.kutu(x, .5, s * .98, a + 1, .34, .16, { alt: true }); for (const q of [-a / 2, a / 2]) o.boya(GRI, () => o.boru([x + q, r, s * .72 - .07], [x + q, r, s * .72 + .07], r, { n: 14, kapak: true }), .84); } }
export function tren(o) {
  const w0 = 3.1;
  for (let k = -6; k <= 3; k++) {
    const x = w0 + k * VAGON; for (const s of [1, -1]) o.kutu(x, .92, s * 1.05, 18.4, .3, .16, { alt: true }); o.kutu(x, .96, 0, 18.4, .2, .5, { alt: true }); for (const q of [-9.1, -6.4, -3.1, 0, 3.1, 6.4, 9.1]) o.kutu(x + q, .98, 0, .26, .22, 2.5, { alt: true });
    boji(o, x - 7); boji(o, x + 7); o.kutu(x + 9.6, .8, 0, .7, .3, .4, { alt: true });
    o.boya(KONT, () => { o.ton = .88 + o.r() * .14; if (k) { if (o.r() < .55) { kont(o, x - 3.07, VAGON_Y, 0, 40); o.ton = .88 + o.r() * .14; kont(o, x + 6.15, VAGON_Y, 0, 20); } else { kont(o, x - 6.15, VAGON_Y, 0, 20); o.ton = .88 + o.r() * .14; kont(o, x + 3.07, VAGON_Y, 0, 40); } } else kont(o, x + 6.15, VAGON_Y, 0, 20); });
  }
  o.yer(w0 + 4 * VAGON + .2, 0, 0, 0, () => {
    o.profil([[-9.5, 1.05], [-9.5, 2.1], [-8.85, 3.15], [-8.1, 3.86], [8.1, 3.86], [8.85, 3.15], [9.5, 2.1], [9.5, 1.05]], -1.5, 1.5, .16, { bol: 3.4 });
    o.boya(CAM, () => { for (const s of [1, -1]) o.it(D.olc(s, 1, 1), () => o.yuz([9.44, 2.24, 1.2], [9.44, 2.24, -1.2], [8.94, 3.06, -1.12], [8.94, 3.06, 1.12])); for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => { for (const x of [-7.9, 7.1]) o.yuz([x, 2.2, 1.515], [x + .8, 2.2, 1.515], [x + .8, 2.95, 1.515], [x, 2.95, 1.515]); }); });
    o.boya(GRI, () => { for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => { for (let x = -5.4; x < 5; x += 1.9) o.yuz([x, 2.2, 1.512], [x + 1.4, 2.2, 1.512], [x + 1.4, 3.1, 1.512], [x, 3.1, 1.512]); }); });
    o.kutu(0, .7, 0, 14, .4, 2.5, { alt: true }); boji(o, -5.2, 2.9, .6); boji(o, 5.2, 2.9, .6); o.kutu(1.4, 3.86, 0, 6, .35, 1.6); o.kutu(-3, 3.86, 0, 1.6, .3, 1.2);
    for (const s of [1, -1]) { o.kiris([-5.8, 4, s * .5], [-4.4, 4.75, s * .35], .09, .09); o.kiris([-4.4, 4.75, s * .35], [-5.7, 5.55, s * .25], .07, .07); } o.kiris([-5.7, 5.57, -.85], [-5.7, 5.57, .85], .16, .06); o.kutu(5.4, 3.95, 0, 1.5, .1, 1.2, { alt: true });
  });
}
function demiryolu(o) {
  const z = DEMIR_Z, x0 = -330, x1 = 206;
  o.boya(GRI, () => { for (const s of [1, -1]) o.kutu((x0 + x1) / 2, -.12, z + s * .75, x1 - x0, .17, .075, { bol: 14 }); }, 1.1);
  for (let x = x0 + 20; x < x1 - 8; x += 38) {
    o.dog = 70; o.kiris([x, 0, z - 3.4], [x, 7.4, z - 3.4], .22, .26, { bol: 9 }); o.kiris([x, 6.9, z - 3.4], [x, 7.0, z - .1], .08, .08); o.kiris([x, 5.4, z - 3.4], [x, 6.9, z - .4], .07, .07); o.kutu(x, 0, z - 3.4, .7, .35, .7);
    if (x + 38 < x1 - 8) { let q = null; for (let i = 0; i <= 6; i++) { const t = i / 6, w = [x + 38 * t, 6.95 - 1.1 * 4 * t * (1 - t), z]; if (q) o.kiris(q, w, .05, .05, { uc: false, bol: 40 }); if (i && i < 6) o.kiris(w, [w[0], 5.62, z], .03, .03, { uc: false }); q = w; } o.kiris([x, 5.62, z], [x + 38, 5.62, z], .05, .05, { uc: false, bol: 40 }); }
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) o.yer(x, 0, z, s > 0 ? 0 : PI, () => { const p = [[0, 0]]; o.dog = 90; for (const q of [1, -1]) { o.kutu(9, 0, q * 6.4, 18, 9.2, 5, { bol: 5 }); o.kiris([-.2, 4.4, q * 8.9], [-12, 1.2, q * 11.5], .5, 5, { bol: 6 }); } o.kutu(9, 6.9, 0, 18, 2.3, 7.8, { alt: true }); o.kutu(-.15, 9.2, 0, .6, .7, 18, { alt: true }); o.boya(GRI, () => o.yuz([17.8, 0, 3.9], [17.8, 0, -3.9], [17.8, 7, -3.9], [17.8, 7, 3.9]), .5); });
}

/* ---------- köprü ve viyadük ---------- */
export const KOPRU = { a: 338, b: 492, z: OTO_Z, ust: 63 };
function kopru(o) {
  const z = OTO_Z, W = 12.6;
  for (let x = 124; x < 700; x += 6) {
    const a = yolY(x), b = yolY(x + 6), h = Math.min(2, a), h2 = Math.min(2, b); if (a < .02 && b < .02) continue; o.dog = 60 + Math.abs(x - 415) * .2;
    o.boya(YOL, () => o.yuz([x, a, z + W], [x + 6, b, z + W], [x + 6, b, z - W], [x, a, z - W], { uv: [x, 0], bol: 6.3 }));
    for (const s of [1, -1]) o.it(D.zincir(D.tas(0, 0, z), D.olc(1, 1, s)), () => { o.yuz([x, a - .5, W], [x + 6, b - .5, W], [x + 6, b, W], [x, a, W]); if (a > .6) { o.yuz([x, a - .5, W], [x, a - h, W - 5], [x + 6, b - h2, W - 5], [x + 6, b - .5, W]); o.yuz([x, a - h, W - 5], [x, a - h, 0], [x + 6, b - h2, 0], [x + 6, b - h2, W - 5]); } o.kiris([x, a + .5, W - .2], [x + 6, b + .5, W - .2], .22, 1, { uc: false }); o.kiris([x, a + 1.25, W - .2], [x + 6, b + 1.25, W - .2], .1, .1, { uc: false }); });
    o.kiris([x, a + .4, z], [x + 6, b + .4, z], .5, .8, { uc: false });
  }
  const ayak = (x) => { const y = yolY(x) - 2; if (y < 1.5) return; o.dog = 50; o.kutu(x, 0, z, 2.2, y - 1.4, 5.4, { bol: 6 }); o.kiris([x, y - .8, z - 9], [x, y - .8, z + 9], 2.6, 1.5); };
  for (let x = 184; x < 330; x += 29) ayak(x); for (let x = 512; x < 660; x += 29) ayak(x);
  const { a: A, b: B, ust: Y } = KOPRU, orta = (A + B) / 2, kab = (x) => (x >= A && x <= B ? 28 + (Y - 28) * ((x - orta) / (B - orta)) ** 2 : 0);
  for (const x of [A, B]) { o.dog = 40; for (const s of [1, -1]) { o.kutu(x, -3.4, z + s * 15.4, 9, 5.4, 8); o.kiris([x, 2, z + s * 15.4], [x, Y + 1.5, z + s * 14.2], 3, 3.6, { bol: 6 }); o.kutu(x, Y + 1.5, z + s * 14.2, 3.4, 1.2, 4); } for (const y of [14.6, 42, 59]) o.kiris([x, y, z - 14.6], [x, y, z + 14.6], 2.4, 2.6, { bol: 6 }); }
  for (const s of [1, -1]) {
    let q = null; for (let i = 0; i <= 30; i++) { const x = kar(A, B, i / 30), w = [x, kab(x), z + s * 14]; if (q) o.kiris(q, w, .55, .55, { uc: false, bol: 20 }); q = w; }
    for (const [t, e] of [[A, A - 70], [B, B + 70]]) { q = [t, Y, z + s * 14]; for (let i = 1; i <= 8; i++) { const k = i / 8, w = [kar(t, e, k), kar(Y, yolY(e) + .5, k) - Math.sin(k * PI) * 3.4, z + s * 14]; o.kiris(q, w, .55, .55, { uc: false, bol: 20 }); q = w; } o.kutu(e, 0, z + s * 14.6, 9, yolY(e) + 1.4, 4.4); }
    for (let x = A + 7; x < B - 3; x += 7) o.kiris([x, yolY(x) + .2, z + s * 13], [x, kab(x), z + s * 14], .16, .16, { uc: false, bol: 40 });
  }
}

/* ---------- kargo uçağı: burun +x ---------- */
function ucak(o) {
  const GY = 5.6, halka = (x, r, y, n = 22, ez = 1) => Array.from({ length: n }, (_, j) => { const a = j / n * PI * 2; return [x, GY + y + Math.sin(a) * r * ez, Math.cos(a) * r]; });
  o.kat([[31.85, .04, -.6], [31.7, .42, -.58], [31.2, .86, -.52], [30.2, 1.42, -.4], [28.6, 2.08, -.24], [26.6, 2.62, -.1], [24.2, 2.96, -.02], [21, 3.1, 0], [12, 3.1, 0], [2, 3.1, 0], [-8, 3.1, 0], [-13, 3.04, .06], [-18, 2.72, .36], [-22.5, 2.14, .84], [-26.5, 1.42, 1.36], [-29.6, .78, 1.76], [-31.4, .34, 2], [-31.9, .06, 2.06]].reverse().map((q) => halka(...q)), { kapali: true });
  const kanat = (kes, dik) => o.kat(kes.map(([s, y, x, c, k]) => Array.from({ length: 16 }, (_, j) => { const a = j / 16 * PI * 2, u = (1 - Math.cos(a)) / 2, t = Math.sin(a) * k * c * (1.48 * Math.sqrt(u) * (1 - u) + .06 * (1 - u)); return dik ? [x - u * c, s, t] : [x - u * c, y + t, s]; })), { kapali: true, kapak: true });
  for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => {
    kanat([[1.5, GY - 1.5, 8.5, 15.5, .13], [3.4, GY - 1.35, 7.4, 13.6, .13], [10, GY - .8, 1.8, 8.6, .115], [20, GY + .1, -5.4, 5.5, .1], [29.6, GY + 1.2, -12.2, 2.5, .09], [31.4, GY + 1.6, -14, 1.1, .08]]);
    kanat([[.6, GY + 1.5, -22.6, 7, .1], [5, GY + 1.9, -25.4, 4.8, .1], [10.6, GY + 2.4, -28.8, 2.4, .09]]);
    o.yer(7.4, GY - 3, 9.7, 0, () => { o.it(D.z(PI / 2), () => o.torna([[.9, -4.2], [1.35, -3], [1.78, -.6], [1.92, 1], [1.86, 2.4], [1.62, 2.86], [1.5, 2.7], [1.44, 1.4]], { n: 20, yumusak: true })); o.boya(GRI, () => o.it(D.zincir(D.tas(-1.3, 0, 0), D.z(PI / 2)), () => o.torna([[1.46, 0], [.4, 0], [.02, -.9]].reverse().map(([a, b]) => [a, -b]), { n: 18 })), .6); });
    o.profil([[8.2, GY - 1.2], [1.2, GY - .9], [3, GY - 2.2], [9.4, GY - 1.7]], 9.5, 9.9, .08);
    for (const x of [-2.2, -.7, -3.7]) tekerlek(o, x, .66, 5.1, .66, 1.3); o.boru([-2.2, .7, 5.1], [-1.6, GY - 1.6, 4.2], .22);
  });
  kanat([[GY + 2.2, 0, -19.6, 9.8, .1], [GY + 6, 0, -23, 7.2, .1], [GY + 12.4, 0, -28.4, 3.5, .1]], true);
  tekerlek(o, 24.6, .54, 0, .54, .9); o.boru([24.6, .6, 0], [24.8, GY - 2.6, 0], .16);
  o.boya(CAM, () => { const g = (x, a, r) => [x, GY - .12 + Math.sin(a) * r, Math.cos(a) * r]; for (const [a, b] of [[.42, .86], [.9, 1.5], [PI - 1.5, PI - .9], [PI - .86, PI - .42]]) o.yuz(g(28.3, a, 2.22), g(28.3, b, 2.22), g(26.8, b, 2.66), g(26.8, a, 2.66)); });
  /* arka kargo kapısı: sol yan (+z), açık */
  o.boya(GRI, () => { for (let i = 0; i < 6; i++) { const a = -.42 + i * .2, b = a + .2, r = 3.115, g = (x, w) => [x, GY + Math.sin(w) * r, Math.cos(w) * r]; o.yuz(g(-12.4, a), g(-8.4, a), g(-8.4, b), g(-12.4, b)); } }, .46);
  for (let i = 0; i < 5; i++) { const a = .1 + i * .2, b = a + .2, r = 3.1, g = (x, w) => [x, GY + 2.5 + Math.sin(w) * r * .9, .6 + Math.cos(w - .9) * r + 1]; o.kiris(g(-10.4, a), g(-10.4, b), 4, .12); }
}
export const ULD = [[-1.58, 0], [1.58, 0], [1.58, 1.62], [1.0, 2.42], [-1.58, 2.42]];
const uld = (o, x, y, z, t, a = 0) => o.yer(x, y, z, a, () => o.boya(t ? TURUNCU : BEYAZ, () => { o.profil(ULD, -1.2, 1.2, .05); }, t ? 1 : 1).boya(BEYAZ, () => o.kutu(0, -.1, 0, 3.24, .1, 2.5, { alt: true })));
function apron(o) {
  o.it(D.zincir(D.tas(APRON[0], 0, APRON[1]), D.y(PI + .42), D.olc(1, 1, -1)), () => { // kapı sol yanda, güneye bakar
    ucak(o);
    /* yükleyici platform, kapının önünde (+z) */
    o.yer(-10.4, 0, 0, 0, () => {
      o.kutu(0, 3.95, 7.2, 4, .28, 7.6, { alt: true }); o.kutu(0, 2.1, 15, 4, .28, 7.4, { alt: true }); o.kutu(0, .55, 11, 3.2, .5, 15, { alt: true });
      for (const s of [1, -1]) { o.kiris([s * 1.5, 1, 4.4], [s * 1.5, 3.95, 10], .24); o.kiris([s * 1.5, 1, 10], [s * 1.5, 3.95, 4.4], .24); o.kiris([s * 1.5, 1, 12], [s * 1.5, 2.1, 18], .2); for (const z of [5.5, 11, 16.5]) tekerlek(o, s * 1.5, .45, z, .45, .3); korkuluk(o, [[s * 2, 4.2, 3.6], [s * 2, 4.2, 11]], 1, 2.4, .06); }
      uld(o, 0, 4.33, 6, true); uld(o, 0, 4.33, 9.2, false, 0); uld(o, 0, 2.48, 14.6, true); o.kutu(2.6, 2.2, 17.6, 1.2, 1.9, 1.4);
    });
    for (let i = 0; i < 3; i++) o.yer(-9.6 + i * .2, 0, 21 + i * 4.4, .02, () => { o.kutu(0, .5, 0, 3.4, .16, 2.7, { alt: true }); for (const s of [1, -1]) for (const q of [1, -1]) tekerlek(o, s * 1.3, .26, q * 1.1, .26, .16); uld(o, 0, .76, 0, i !== 1); });
    o.yer(-9, 0, 34.4, -PI / 2 - .1, () => { o.kutu(0, .3, 0, 2.6, .8, 1.5); o.kutu(-.5, 1.1, 0, 1.1, 1, 1.4); for (const s of [1, -1]) for (const q of [.85, -.85]) tekerlek(o, q, .34, s * .7, .34, .24); });
    o.yer(26, 0, -7, .3, () => { o.kutu(0, .4, 0, 4.4, 1.5, 2); o.kutu(1.6, 1.9, 0, 1.1, .7, 1.9); for (const s of [1, -1]) for (const q of [1.4, -1.4]) tekerlek(o, q, .4, s * .9, .4, .26); });
    kisi(o, -13.6, 0, 9.6, 1); kisi(o, -13.2, 0, 11, 2.4); kisi(o, -5.8, 0, 20, 0); kisi(o, 27, 0, 3, 3); kisi(o, -12.4, 0, 24, 1);
  });
}

/* ---------- depo: çatısı ayrı parça ---------- */
export const DEPO_B = [84, 11, 48];
function depo(o) {
  const [W, H, L] = DEPO_B; o.yer(DEPO[0], 0, DEPO[1], 0, () => {
    const t = .5; o.kutu(0, 0, -L / 2 + t / 2, W, H, t, { bol: 5 }); o.kutu(-W / 2 + t / 2, 0, 0, t, H, L - 2 * t, { bol: 5 }); o.kutu(W / 2 - t / 2, 0, 0, t, H, L - 2 * t, { bol: 5 });
    o.kutu(0, 4.6, L / 2 - t / 2, W, H - 4.6, t, { alt: true, bol: 5 }); o.boya(GRI, () => o.kutu(0, .01, 0, W - 2 * t, .05, L - t, { bol: 4, yok: 'xXzZ' }), 1.12);
    const n = 11, ad = W / n; for (let i = 0; i <= n; i++) o.kutu(kis(-W / 2 + i * ad, -W / 2 + 1.6, W / 2 - 1.6), 0, L / 2 - t / 2, i % n ? ad - 3.4 : 3.2, 4.6, t, { bol: 3 });
    for (let i = 0; i < n; i++) { const x = -W / 2 + (i + .5) * ad; for (const s of [1, -1]) o.kutu(x + s * 1.85, .9, L / 2 + .3, .5, 3.9, .7, { alt: true }); o.kutu(x, 4.3, L / 2 + .3, 4.2, .6, .7, { alt: true }); o.boya(GRI, () => o.kutu(x, .7, L / 2 + .25, 2.6, .5, .5, { alt: true }), .8); if (![2, 5, 8].includes(i)) o.boya(CATI, () => o.yuz([x - 1.7, 0, L / 2 - .2], [x + 1.7, 0, L / 2 - .2], [x + 1.7, 4.6, L / 2 - .2], [x - 1.7, 4.6, L / 2 - .2])); }
    for (let i = -3; i <= 3; i++) for (const z of [-8, 8]) o.kutu(i * 12, 0, z, .5, H, .5, { bol: 5 });
    /* raflar */
    const SIR = [-20.6, -17.8, -12.4, -9.6, -4.2, -1.4], bay = 2.8, nb = 24, X0 = -35;
    for (const [q, z] of SIR.entries()) {
      for (let i = 0; i <= nb; i++) for (const s of [-.55, .55]) o.kiris([X0 + i * bay, 0, z + s], [X0 + i * bay, 9, z + s], .1, .1, { uc: false, bol: 10 });
      for (let k = 0; k < 4; k++) { const y = .16 + k * 2.2; for (const s of [-.55, .55]) o.kiris([X0, y, z + s], [X0 + nb * bay, y, z + s], .1, .14, { uc: false, bol: 12 }); for (let i = 0; i < nb; i++) for (const e of [-.68, .68]) if (o.r() < .86) { const h = 1 + o.r() * .75, tur = (q === 5 && ((k === 2 && i === 15) || (k === 1 && i === 16))); o.boya(tur ? TURUNCU : KUTU, () => o.kutu(X0 + (i + .5) * bay + e, y + .1, z, 1.16, h, 1.06), .84 + o.r() * .2); } }
    }
    /* ön alan */
    for (let i = 0; i < 44; i++) { const x = -38 + (i % 22) * 3.5 + o.r(), z = 11.5 + ((i / 22) | 0) * 3.2 + o.r() * .8; if (o.r() < .55 && Math.abs(x - 4) > 5) o.boya(KUTU, () => o.kutu(x, .15, z, 1.2, .9 + o.r() * .9, 1.1), .86 + o.r() * .16); }
    for (const [x, z] of [[2.6, 12.2], [4.4, 12.4], [3.4, 15]]) o.boya(TURUNCU, () => o.kutu(x, .15, z, 1.2, 1.4, 1.1));
    for (const [x, z, a, y] of [[7.4, 13, PI, .3], [-14, 5.6, 1.5, 3.4], [22, 6, -1.6, 0]]) o.yer(x, 0, z, a, () => { o.kutu(0, .28, 0, 1.9, .7, 1.1); o.kutu(-.6, .98, 0, .8, .4, 1); for (const s of [1, -1]) { o.kiris([1.02, .1, s * .35], [1.02, 3.2 + y * .8, s * .35], .12); o.kiris([1.05, y + .12, s * .3], [2.2, y + .12, s * .3], .12, .05); for (const q of [-.6, .6]) tekerlek(o, q, .3, s * .5, .3, .2); o.kiris([.5, .98, s * .45], [.35, 2.15, s * .42], .07); o.kiris([-.75, 1.1, s * .45], [-.6, 2.15, s * .42], .07); } o.kutu(-.12, 2.15, 0, 1.2, .08, 1); if (y) o.boya(y < 1 ? TURUNCU : KUTU, () => o.kutu(1.75, y + .18, 0, 1.1, 1.3, 1.1)); });
    kisi(o, 9.6, 0, 10, 2); kisi(o, .4, 0, 16.4, .5); kisi(o, -20, 0, 14, 1); kisi(o, 27, 0, 12, 3);
    /* rampa önü */
    for (const [i, d] of [[1, 'kapali'], [3, 'kapali'], [5, null], [6, 'kapali'], [9, 'kapali']]) if (d) o.yer(-W / 2 + (i + .5) * ad, 0, L / 2 + 8.1, -PI / 2, () => tir(o, { dorse: d }));
    o.kutu(W / 2 + 7, 0, -10, 13, 8, 20, { bol: 5 }); o.boya(CEPHE, () => o.kutu(W / 2 + 13.6, 0, 6, 14, 9.6, 14));
  });
}
export function depoCati(o) {
  const [W, H, L] = DEPO_B; o.boya(CATI, () => { o.yuz([-W / 2 - .4, 0, L / 2 + .4], [W / 2 + .4, 0, L / 2 + .4], [W / 2 + .4, 2, 0], [-W / 2 - .4, 2, 0], { bol: 6 }); o.yuz([W / 2 + .4, 0, -L / 2 - .4], [-W / 2 - .4, 0, -L / 2 - .4], [-W / 2 - .4, 2, 0], [W / 2 + .4, 2, 0], { bol: 6 }); });
  o.yuz([-W / 2 - .4, -.35, -L / 2 - .4], [W / 2 + .4, -.35, -L / 2 - .4], [W / 2 + .4, -.35, L / 2 + .4], [-W / 2 - .4, -.35, L / 2 + .4], { bol: 8 });
  for (const s of [1, -1]) { o.it(D.olc(1, 1, s), () => o.kutu(0, -.36, L / 2 + .42, W + 1, .7, .2, { alt: true })); o.it(D.olc(s, 1, 1), () => { o.yuz([W / 2 + .4, -.35, L / 2 + .4], [W / 2 + .4, -.35, 0], [W / 2 + .4, 2, 0], [W / 2 + .4, 0, L / 2 + .4]); o.yuz([W / 2 + .4, -.35, 0], [W / 2 + .4, -.35, -L / 2 - .4], [W / 2 + .4, 0, -L / 2 - .4], [W / 2 + .4, 2, 0]); }); }
  o.boya(CAM, () => { for (let i = 0; i < 7; i++) for (const s of [1, -1]) o.yer(-33 + i * 11, 0, 0, s > 0 ? 0 : PI, () => o.yuz([-1, .42, 19.4], [1, .42, 19.4], [1, 1.72, 4], [-1, 1.72, 4])); });
  for (const x of [-26, -6, 14, 30]) { o.kutu(x, 1.4, 2.6, 2.4, 1.6, 2); o.boru([x + 5, 1.6, -4], [x + 5, 2.9, -4], .5, { kapak: true }); }
}

/* ---------- şehir, ağaç, direk ---------- */
const bina = (o, x, z, w, d, h, a = 0) => o.yer(x, 0, z, a, () => { o.dog = 90 + o.r() * 60; o.boya(CEPHE, () => o.kutu(0, 0, 0, w, h, d, { yok: 'y', bol: 9 }), .94 + o.r() * .1); o.kutu(0, h, 0, w + .3, .5, d + .3, { yok: 'y' }); o.yuz([-w / 2, h + .06, d / 2], [w / 2, h + .06, d / 2], [w / 2, h + .06, -d / 2], [-w / 2, h + .06, -d / 2], { bol: 9 }); if (o.r() < .7) o.kutu((o.r() - .5) * w * .4, h, (o.r() - .5) * d * .4, w * .28, 2.4, d * .3); });
/* ağaç: birbirine geçen iki karton; planda tepe çapı kadar bir çember */
const AGAC = [];
const agac = (o, x, z, r) => {
  o.dog = 110 + o.r() * 60; const h = r * (.45 + o.r() * .3), rh = r * (1.2 + o.r() * .3), n = 13, p = [[-.13, 0], [.13, 0]]; AGAC.push([x, z, r]);
  for (let i = 0; i <= n; i++) { const w = -PI / 2 + .16 + i / n * (PI * 2 - .32), c = Math.cos(w), s = Math.sin(w); p.push([c * r * (1 - .13 * s), h + rh * (1 + s)]); }
  o.yer(x, 0, z, o.r() * 1.5, () => { for (const a of [0, PI / 2]) o.yer(0, 0, 0, a, () => o.profil(p, -.09, .09, 0, { bol: 99 })); });
};
function sehir(o) {
  const blok = (x0, x1, z0, z1, a, ad) => { for (let x = x0; x < x1; x += 26) for (let z = z0; z < z1; z += 23) for (let i = 0; i < ad; i++) if (o.r() < .82) bina(o, x + 5 + i * 11 + o.r() * 2, z + 6 + (i % 2) * 7 + o.r() * 2, 8.5 + o.r() * 3, 9 + o.r() * 4, 9 + o.r() * o.r() * 26, a + (o.r() < .1 ? .3 : 0)); };
  blok(222, 306, -472, -336, .06, 2); blok(250, 306, -236, -160, -.04, 2); blok(520, 640, -474, -330, -.05, 2); blok(520, 640, -244, -60, .08, 2);
  o.dog = 100; o.yer(313, 0, -322, 0, () => { o.torna([[8, 0], [8, 3], [7.2, 3.2], [7, 34], [7.9, 35], [7.9, 38.5], [7, 38.8], [7, 45], [8, 45.6], [8, 46.4], [5.2, 47], [.4, 61], [.05, 65]], { n: 24 }); o.boya(CAM, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, c = Math.cos(a), s = Math.sin(a), q = [-s, c]; o.yuz([7.05 * c - q[0] * .6, 40.2, 7.05 * s - q[1] * .6].map((v, k) => (k === 1 ? 40.2 : v)), [7.05 * c + q[0] * .6, 40.2, 7.05 * s + q[1] * .6], [7.05 * c + q[0] * .6, 44, 7.05 * s + q[1] * .6], [7.05 * c - q[0] * .6, 44, 7.05 * s - q[1] * .6]); } }); });
  o.yer(533, 0, -290 + 62, .35, () => { o.dog = 105; o.kutu(0, 0, 0, 27, 12, 27, { bol: 6 }); o.kutu(0, 12, 0, 19, 4, 19); o.torna([[9.6, 16], [9.6, 18.4], [9.2, 21], [7.7, 24.4], [5, 27], [2, 28.3], [.05, 28.7]], { n: 24, yumusak: true }); for (const s of [1, -1]) for (const q of [1, -1]) o.yer(s * 10.4, 0, q * 10.4, 0, () => o.torna([[2.7, 12], [2.6, 13.4], [1.9, 14.8], [.05, 15.5]], { n: 14, yumusak: true })); o.kutu(0, 0, 21, 25, 8, 15); for (const s of [1, -1]) o.yer(s * 15.4, 0, 14, 0, () => o.torna([[1.9, 0], [1.9, 10], [1.15, 12], [1.1, 25], [1.8, 26], [1.8, 27], [1, 27.2], [.95, 35], [1.5, 35.8], [1.5, 36.6], [.85, 36.8], [.8, 41], [.04, 48]], { n: 12 })); });
}
export const yukselti = (x, z) => { const g = (a, b, s, h) => h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * s * s)); return g(-300, -560, 78, 64) + g(-120, -590, 90, 50) + g(120, -585, 86, 58) + g(-420, -400, 60, 46) + g(-440, -240, 62, 34) + g(620, -560, 80, 52) + g(700, -400, 60, 44) + g(690, -170, 56, 34); };
function yesil(o) {
  const r = o.r; let n = 0;
  for (let i = 0; i < 5200 && n < 230; i++) { const x = -470 + r() * 1180, z = -600 + r() * 560, h = yukselti(x, z); if (h > 7 && r() < .16 + h * .012 && !(x > 300 && x < 520) && !(z > -262 && z < -238 && x > -345) && !(Math.abs(z - OTO_Z) < 22) && !(x > -375 && x < 225 && z > -474 && z < -300) && !(x > -385 && x < -240 && z > -205 && z < -90)) { agac(o, x, z, 2 + r() * 1.7); n++; } }
  for (let x = -330; x < 150; x += 13) { if (r() < .8) agac(o, x + r() * 4, OTO_Z + 21 + r() * 2, 1.7 + r()); if (r() < .7 && !(x > -150 && x < 0)) agac(o, x + r() * 4, OTO_Z - 19 - r() * 2, 1.6 + r()); }
  for (let z = -230; z < -40; z += 11) if (r() < .85) agac(o, 250 + r() * 3, z, 1.8 + r());
  for (let x = -350; x < -250; x += 9) if (r() < .9) agac(o, x, -205 + r() * 5, 1.9 + r());
}
function direkler(o) {
  for (const [x, z] of [[-78, -45], [68, -45], [-78, -126], [68, -126], [-222, -72], [212, -72]]) { o.dog = 60; o.boru([x, 0, z], [x, 31, z], .42, { r2: .22, n: 7 }); o.yer(x, 31, z, 0, () => { o.torna([[1.7, -.2], [1.9, .1], [.2, .5]], { n: 10 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; o.kutu(Math.cos(a) * 1.8, -.5, Math.sin(a) * 1.8, .6, .4, .6, { alt: true }); } }); }
  for (let x = -340; x < 700; x += 34) { const y = yolY(x); o.dog = 80; o.boru([x, y, OTO_Z], [x, y + 11, OTO_Z], .16, { r2: .09, n: 5 }); for (const s of [1, -1]) { o.kiris([x, y + 10.8, OTO_Z], [x, y + 11.6, OTO_Z + s * 2.6], .1); o.kutu(x, y + 11.5, OTO_Z + s * 3, .34, .14, 1, { alt: true }); } }
}
function tekneler(o) {
  const tekne = (x, z, a, k) => o.it(D.zincir(D.tas(x, -3, z), D.y(a), D.olc(k)), () => { const S = [0, .1, .3, .6, .8, .9, .97, 1]; for (const s of [1, -1]) o.it(D.olc(1, 1, s), () => o.kat(S.map((q) => [0, .5, 1].map((t) => [(q - .5) * (30 + t * 3), t * 2.6 + t * yum((q - .7) / .3), 3.7 * Math.pow(Math.max(0, 1 - Math.pow(kis((q - .4) / .6), 2.2 + t)), .8) * kar(.7, 1, yum(q / .2))])))); o.kutu(-3, 2.3, 0, 22, .3, 6.6); o.boya(CEPHE, () => { o.kutu(-3.4, 2.6, 0, 19, 2.6, 5.6); o.kutu(-3.6, 5.2, 0, 15, 2.4, 5); }); o.kutu(3, 7.6, 0, 3.4, 2, 4); o.boru([-6, 7.6, 0], [-6.6, 11, 0], .8, { kapak: true }); });
  o.dog = 120; tekne(398, -150, 1.35, 1); tekne(436, -400, -1.7, .9); tekne(-160, 46, .1, .8);
}

/* ---------- kahraman konteyner: ortası orijinde, tabanı y=0 ---------- */
export function kahraman(o) {
  const [L, H, W] = K40, x = L / 2, z = W / 2; o.boya(TURUNCU, () => {
    for (const s of [1, -1]) for (const q of [1, -1]) { o.kutu(s * (x - .08), .12, q * (z - .08), .16, H - .24, .16); for (const y of [0, H - .12]) { o.kutu(s * (x - .09), y, q * (z - .08), .2, .12, .18, { alt: true }); } }
    for (const q of [1, -1]) { o.kutu(0, .02, q * (z - .06), L - .3, .16, .1, { alt: true }); o.kutu(0, H - .11, q * (z - .05), L - .3, .09, .09, { alt: true }); }
    for (const s of [1, -1]) { o.kutu(s * (x - .06), .02, 0, .1, .16, W - .3, { alt: true }); o.kutu(s * (x - .06), H - .12, 0, .1, .1, W - .3, { alt: true }); }
    const dalga = (uz, n, f) => { const a = uz / n; for (let i = 0; i < n; i++) { const u = -uz / 2 + i * a, q = [[0, 0], [.26, 0], [.5, 1], [.76, 1], [1, 0]]; for (let k = 0; k < 4; k++) f(u + q[k][0] * a, q[k][1] * .036, u + q[k + 1][0] * a, q[k + 1][1] * .036); } };
    for (const s of [1, -1]) o.yer(0, 0, 0, s > 0 ? 0 : PI, () => dalga(L - .3, 42, (a, da, b, db) => o.yuz([a, .17, z - .03 - da], [b, .17, z - .03 - db], [b, H - .1, z - .03 - db], [a, H - .1, z - .03 - da])));
    o.yer(0, 0, 0, -PI / 2, () => dalga(W - .3, 8, (a, da, b, db) => o.yuz([a, .17, x - .03 - da], [b, .17, x - .03 - db], [b, H - .1, x - .03 - db], [a, H - .1, x - .03 - da])));
    dalga(L - .2, 46, (a, da, b, db) => o.yuz([a, H - .05 - da * .6, z - .08], [b, H - .05 - db * .6, z - .08], [b, H - .05 - db * .6, -z + .08], [a, H - .05 - da * .6, -z + .08]));
    o.yuz([-x, .02, -z], [x, .02, -z], [x, .02, z], [-x, .02, z], { bol: 3 });
    for (const s of [1, -1]) { o.kutu(x - .05, .2, s * .57, .06, H - .36, 1.1); for (const y of [.35, .95, 1.55, 2.15]) o.kutu(x + .005, y, s * 1.1, .04, .12, .16); }
  });
  o.boya(GRI, () => { for (const s of [1, -1]) for (const q of [.3, .82]) { o.boru([x + .02, .16, s * q], [x + .02, H - .14, s * q], .024, { n: 6 }); o.kiris([x + .045, 1.12, s * q], [x + .045, 1.06, s * (q - (q > .5 ? .34 : -.3))], .05, .03); for (const y of [.3, 1, 1.7, 2.3]) o.kutu(x + .02, y, s * q, .06, .07, .12); } for (const s of [1, -1]) for (const q of [1, -1]) for (const y of [.03, H - .09]) { o.kutu(s * (x + .012), y, q * (z - .08), .01, .06, .1); o.kutu(s * (x - .09), y, q * (z + .012), .11, .06, .01); } }, .9);
}

/* ---------- plan çizgileri ---------- */
export const KIYI_B = [[-900, 24], [-520, 10], [-330, 4], [-262, 0], [250, 0], [292, -10], [318, -52], [328, -130], [322, -220], [330, -300], [316, -380], [296, -450], [286, -640], [280, -900]];
export const KIYI_D = [[498, -900], [494, -640], [486, -440], [480, -340], [494, -250], [508, -160], [500, -80], [530, -18], [604, 26], [720, 54], [1100, 70]];
const kiyi = (p, duz) => { const a = egri(p, 9); return duz ? a.map((q) => (q[0] > -262 && q[0] < 250 && Math.abs(q[1]) < 2 ? [q[0], 0] : q)) : a; };
function esyukselti(c, h) { // yürüyen kareler
  const A = 7, K = new Map(), an = (a) => a.map((v) => Math.round(v * 8)).join(), par = [];
  for (let x = -560; x < 760; x += A) for (let z = -700; z < -100; z += A) {
    const p = [[x, z], [x + A, z], [x + A, z + A], [x, z + A]], v = p.map((q) => yukselti(...q) - h), k = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if ((v[i] > 0) !== (v[j] > 0)) { const t = v[i] / (v[i] - v[j]); k.push([kar(p[i][0], p[j][0], t), kar(p[i][1], p[j][1], t)]); } }
    if (k.length === 2) par.push(k); else if (k.length === 4) par.push([k[0], k[1]], [k[2], k[3]]);
  }
  for (const s of par) for (const e of s) { const k = an(e); (K.get(k) || K.set(k, []).get(k)).push(s); }
  const gor = new Set();
  for (const s of par) { if (gor.has(s)) continue; gor.add(s); const l = [s[0], s[1]]; for (const uc of [1, 0]) for (;;) { const e = uc ? l[l.length - 1] : l[0], n = (K.get(an(e)) || []).find((q) => !gor.has(q)); if (!n) break; gor.add(n); const o = an(n[0]) === an(e) ? n[1] : n[0]; uc ? l.push(o) : l.unshift(o); } if (l.length > 5) c.ciz(l.filter((_, i) => i % 2 === 0 || i === l.length - 1), h % 25 ? .28 : .6, h % 25 ? .34 : .5); }
}
function plan(c) {
  const B = kiyi(KIYI_B, true), E = kiyi(KIYI_D);
  c.ciz(B, .7, .75); c.ciz(E, .7, .75); c.ciz(B.map((q) => [q[0], q[1] - 2.2]).filter((q) => q[0] < 250), .2, .4);
  for (let h = 5; h <= 60; h += 5) esyukselti(c, h);
  /* rıhtım */
  for (const z of [-3.2, -33]) for (const s of [-.35, .35]) c.ciz([[-255, z + s], [244, z + s]], .12, .55); c.ciz([[-255, -40], [230, -40]], .25, .4, { kes: [6, 4] }); for (const z of [-11, -17.5, -24]) c.ciz([[-255, z], [238, z]], .16, .32, { kes: [3, 3] });
  for (let x = -250; x < 246; x += 25) c.dik(x, -1.2, 1, .7, .16, .7);
  for (const [x, w] of [[-150, 126], [-5, 126], [140, 126]]) for (const z of [-58, -85, -112]) { c.dik(x, z, w + 2.4, 17.4, .3, .55); for (let i = 1; i < 10; i++) c.ciz([[x - w / 2 + i * 12.6, z - 8.7], [x - w / 2 + i * 12.6, z + 8.7]], .12, .3); c.ciz([[x - w / 2 - 3, z + 13.2], [x + w / 2 + 3, z + 13.2]], .16, .35, { kes: [4, 4] }); }
  /* yollar */
  const yol = (p, w, orta = true) => { const q = egri(p, 5), n = q.map((a, i) => { const b = q[Math.min(q.length - 1, i + 1)], e = q[Math.max(0, i - 1)], l = Math.hypot(b[0] - e[0], b[1] - e[1]) || 1; return [-(b[1] - e[1]) / l, (b[0] - e[0]) / l]; }); for (const s of [1, -1]) c.ciz(q.map((a, i) => [a[0] + n[i][0] * w / 2 * s, a[1] + n[i][1] * w / 2 * s]), .26, .6); if (orta) c.ciz(q, .18, .5, { kes: [3, 4.5] }); };
  for (const [a, b] of [[-900, 131], [690, 1200]]) { for (const s of [1, -1]) { c.ciz([[a, OTO_Z + s * 12.2], [b, OTO_Z + s * 12.2]], .28, .7); c.ciz([[a, OTO_Z + s * 1.1], [b, OTO_Z + s * 1.1]], .2, .6); for (const q of [4.9, 8.6]) c.ciz([[a, OTO_Z + s * q], [b, OTO_Z + s * q]], .16, .55, { kes: [6, 9] }); } }
  yol([[238, -276], [238, -200], [238, -120], [236, -60], [226, -44]], 9); yol([[90, -277.5], [160, -270], [212, -262], [234, -240], [238, -200]], 7, false); yol([[234, -134], [100, -132], [-100, -132], [-215, -130], [-250, -118], [-262, -100]], 8); yol([[-262, -100], [-300, -96], [-352, -100], [-366, -130], [-364, -190], [-352, -262], [-318, -277.5]], 8);
  c.dik(DEPO[0], DEPO[1], DEPO_B[0] + 3, DEPO_B[2] + 3, .3, .6); for (let i = 0; i <= 11; i++) c.ciz([[DEPO[0] - 42 + i * 84 / 11, DEPO[1] + 26], [DEPO[0] - 42 + i * 84 / 11, DEPO[1] + 43]], .16, .5);
  /* demiryolu: travers ve tünel */
  for (let x = -330; x < 206; x += .62) c.ciz([[x, DEMIR_Z - 1.3], [x, DEMIR_Z + 1.3]], .24, .5, { y: .02 }); for (const s of [1, -1]) c.ciz([[-330, DEMIR_Z + s * 2.6], [206, DEMIR_Z + s * 2.6]], .16, .4); for (const s of [.75, -.75]) { c.ciz([[-900, DEMIR_Z + s], [-349, DEMIR_Z + s]], .2, .45, { kes: [4, 4] }); c.ciz([[225, DEMIR_Z + s], [326, DEMIR_Z + s]], .2, .45, { kes: [4, 4] }); c.ciz([[500, DEMIR_Z + s], [900, DEMIR_Z + s]], .2, .4, { kes: [4, 4] }); }
  /* havalimanı */
  const RZ = -436, r0 = -345, r1 = 190; c.dik((r0 + r1) / 2, RZ, r1 - r0, 45, .4, .75); c.dol([[r0, RZ - 22.5], [r1, RZ - 22.5], [r1, RZ + 22.5], [r0, RZ + 22.5]], .06); c.ciz([[r0 + 70, RZ], [r1 - 70, RZ]], .9, .8, { kes: [30, 20] });
  for (const [x, s] of [[r0 + 6, 1], [r1 - 6, -1]]) { for (let i = -5; i <= 5; i++) if (i) c.dol([[x, RZ + i * 3.6 - .9], [x + s * 30, RZ + i * 3.6 - .9], [x + s * 30, RZ + i * 3.6 + .9], [x, RZ + i * 3.6 + .9]], .75, .03); for (const q of [1, -1]) c.dol([[x + s * 110, RZ + q * 9 - 3], [x + s * 155, RZ + q * 9 - 3], [x + s * 155, RZ + q * 9 + 3], [x + s * 110, RZ + q * 9 + 3]], .6, .03); }
  for (const s of [1, -1]) c.ciz([[r0 + 10, -394 + s * 11], [r1 - 10, -394 + s * 11]], .22, .5); c.ciz([[r0 + 10, -394], [r1 - 10, -394]], .3, .7);
  for (const x of [r0 + 24, r1 - 24, -40]) c.ciz(egri([[x, RZ], [x, -418], [x, -404], [x + (x > 100 ? -10 : 10), -395], [x + (x > 100 ? -26 : 26), -394]], 3), .3, .65);
  c.ciz(egri([[-20, -394], [-44, -392], [-62, -380], [-76, -362], [APRON[0] + 26, APRON[1] - 11.5], [APRON[0], APRON[1]], [APRON[0] - 22, APRON[1] + 9.8]], 3), .34, .75); c.dik(-104, -346, 170, 68, .24, .5); for (const x of [-20, 40, 100]) c.ciz(egri([[x + 60, -394], [x + 34, -390], [x + 18, -376], [x + 14, -352]], 3), .3, .55);
  /* köprü geçişi ve gemi yolu */
  c.ciz(egri([[414, -900], [410, -420], [402, -240], [408, -60], [380, 80], [220, 240], [-300, 420], [-900, 520]], 12), .4, .38, { kes: [14, 9], y: -2.95 });
  /* gemi ölçüsü */
  const oy = -2.95; c.ciz([[-96, 44], [104, 44]], .3, .75, { y: oy }); for (const x of [-96, 104]) { c.ciz([[x, 35], [x, 47]], .2, .55, { y: oy }); c.ciz([[x - 1.6, 45.6], [x + 1.6, 42.4]], .5, .85, { y: oy }); }
  /* plan artıları, ölçek ve kuzey */
  for (let x = -500; x <= 800; x += 100) for (let z = -500; z <= 300; z += 100) { const den = z > 24 || (x > 330 && x < 490), y = den ? oy : .03; c.ciz([[x - 3, z], [x + 3, z]], .24, .5, { y }); c.ciz([[x, z - 3], [x, z + 3]], .24, .5, { y }); }
  /* kuzey oku: logodaki iğne */
  { const x = -330, z = 44, n = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * PI * 2; return [x + Math.cos(a) * 17, z + Math.sin(a) * 17]; }); c.ciz(n, .5, .8, { y: oy }); c.dol([[x, z - 25], [x + 3.4, z + 3], [x, z + 10], [x - 3.4, z + 3]], .92, oy); }
  /* teklif sahnesi: kutunun yeri ve ölçüsü */
  { const [x, z] = [-420, 900], w = 6.096; c.dik(x, z, 13.6, 3.9, .035, .8, { y: oy }); for (const s of [-1, 1]) { c.ciz([[x + s * w, z + 1.5], [x + s * w, z + 3.5]], .03, .8, { y: oy }); c.ciz([[x + s * w - .16, z + 3.36], [x + s * w + .16, z + 3.04]], .05, .95, { y: oy }); } c.ciz([[x - w, z + 3.2], [x + w, z + 3.2]], .03, .85, { y: oy }); for (let i = -5; i <= 0; i++) for (let j = -7; j <= 0; j++) if ((i || j) && Math.abs(i) + Math.abs(j) > 1) { const p = x + i * 10, q = z + j * 10; c.ciz([[p - .5, q], [p + .5, q]], .035, .5, { y: oy }); c.ciz([[p, q - .5], [p, q + .5]], .035, .5, { y: oy }); } }
  /* ölçek çubuğu */
  for (let i = 0; i < 5; i++) { const x = -290 + i * 20, p = [[x, 52], [x + 20, 52], [x + 20, 54.4], [x, 54.4]]; if (i % 2 === 0) c.dol(p, .85, oy); c.ciz(p, .24, .8, { y: oy, kapali: true }); }
}

/* Bütün sabit maket + hareketli parçalar */
export function maketKur() {
  AGAC.length = 0;
  const sabit = new Orgu(7), kara = new Orgu(1), dogum = (x, z, k = 0) => { sabit.dog = Math.round(kis((Math.hypot(x - VINC_X, z - 10) - 60) / 420) * 150) + k; };
  const B = kiyi(KIYI_B, true), E = kiyi(KIYI_D);
  kara.mat = ZEMIN; kara.bol = 40; kara.prizma([...B, [-900, -900]], -3.6, 0); kara.prizma([...E, [1100, -900]], -3.6, 0); kara.mat = DENIZ; kara.yuz([-5000, -3, 5000], [5000, -3, 5000], [5000, -3, -5000], [-5000, -3, -5000], { bol: 1e5 });
  const par = [], bol = (ad) => { par.push([ad, sabit.I.length]); };
  bol('gemi'); sabit.dog = 14; gemi(sabit); bol('vinc'); sabit.dog = 26; sts(sabit, VINC_X, true, null); sabit.dog = 40; sts(sabit, 40, true, [-14, 27, true]); sabit.dog = 46; sts(sabit, -118, false, [-30, 34, false]); sabit.dog = 62; sts(sabit, 168, false, [-26, 34, false]);
  /* saha */
  bol('saha'); const g = rasgele(21), dal = (s) => { const f = [g() * 6, g() * 6, g() * 6]; return (i, j) => { const n = Math.sin(i * .62 + f[0]) + Math.sin(j * .9 + f[1]) + Math.sin(i * .27 - j * .5 + f[2]); return kis(s + n * .95 + (g() - .5) * 1.1, 0, 5); }; };
  [-150, -5, 140].forEach((x, a) => [-58, -85, -112].forEach((z, b) => { dogum(x, z, 6); const kis20 = a === 2 && b !== 1; yigin(sabit, x - 63 + (kis20 ? 3.15 : 6.3), z - 6.375, kis20 ? 20 : 10, 6, dal([2.9, 3.1, 2.4][a] - b * .15), { boy: kis20 ? 20 : 40 }); }));
  for (const [x, z] of [[-172, -54], [-24, -54], [22, -81], [118, -54], [160, -108], [-120, -108]]) { dogum(x, z, 20); rtg(sabit, x, z); }
  for (const [x, z, a, y] of [[-52, -11, 0, 1], [6, -11, 0, 0], [66, -17.5, 0, 1], [-150, -17.5, 0, 1], [120, -24, PI, 0], [-110, -71.8, PI, 1], [150, -71.8, 0, 1], [30, -98.8, 0, 1]]) { dogum(x, z, 30); sabit.yer(x, 0, z, a, () => tir(sabit, { yuk: !!y })); }
  for (const [x, z, a] of [[-31, -7, 1], [-33.5, -7.6, 2], [-9, -20, 0], [-12, -37, 3], [36, -30, 1], [58, -7, 2], [-100, -28, 1]]) { dogum(x, z, 40); kisi(sabit, x, 0, z, a); }
  for (let x = -250; x < 246; x += 25) { dogum(x, 0, 20); sabit.yer(x, 0, -1.2, 0, () => sabit.torna([[.42, 0], [.32, .1], [.28, .5], [.5, .62], [.46, .82], [.05, .9]], { n: 10 })); }
  sabit.boya(GRI, () => { for (let x = -248; x < 246; x += 10) { sabit.dog = 20; sabit.kutu(x, -2.7, .25, 1.4, 1.9, .5); } }, .86);
  dogum(230, -80); sabit.boya(CEPHE, () => sabit.kutu(222, 0, -96, 13, 14, 26, { bol: 6 })); sabit.kutu(222, 14, -96, 13.6, .6, 26.6);
  bol('demir'); demiryolu(sabit); bol('kopru'); kopru(sabit); bol('apron'); sabit.dog = 74; apron(sabit); bol('depo'); sabit.dog = 74; depo(sabit);
  bol('hangar'); sabit.dog = 80; sabit.boya(CATI, () => { for (const [x, w] of [[-178, 40], [34, 62]]) sabit.kutu(x, 0, -322, w, 12, 26, { bol: 6 }); }); sabit.boya(CEPHE, () => sabit.kutu(92, 0, -326, 18, 9, 18, { bol: 6 })); sabit.yer(92, 9, -326, 0, () => { sabit.torna([[3.2, 0], [2.8, 26], [5.4, 29], [5.8, 30], [5.8, 33], [6.2, 33.4], [6.2, 34], [.4, 35.6], [.12, 43]], { n: 16 }); });
  bol('sehir'); sehir(sabit); bol('yesil'); yesil(sabit); bol('direk'); direkler(sabit); bol('tekne'); tekneler(sabit); bol('son'); sabit.par = par;
  const parca = (f, t = 3) => { const o = new Orgu(t); f(o); return o; }, cizgi = new Cizgi(); plan(cizgi);
  for (const [x, z, r] of AGAC) cizgi.ciz(Array.from({ length: 11 }, (_, i) => [x + Math.cos(i / 11 * PI * 2) * r, z + Math.sin(i / 11 * PI * 2) * r]), .11, .5, { kapali: true, y: .05 });
  return { kara, sabit, cizgi, kahraman: parca(kahraman), araba: parca(araba), tutucu: parca(tutucu), tir: parca((o) => tir(o)), tren: parca(tren, 11), cati: parca(depoCati), kamyon: parca((o) => tir(o, { dorse: 'kapali' })), kamyonet: parca(kamyonet), otomobil: parca(otomobil), halat: parca((o) => o.kutu(0, 0, 0, 1, 1, 1)) };
}
/* Işık hesabında zeminle birlikte düşünülecek hareketli parçalar: ad → zemin var mı */
export const PARCALAR = { kahraman: false, araba: false, tutucu: false, tir: true, tren: true, cati: false, kamyon: true, kamyonet: true, otomobil: true, halat: false };
