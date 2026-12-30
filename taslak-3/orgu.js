/* Geometri çekirdeği. Ölçüler metre; x doğu, y yukarı, z güney. Yüzler dışarıdan bakınca saat yönünün tersine. */
export const MAT = { ZEMIN: 0, DENIZ: 1, BEYAZ: 2, KONT: 3, TURUNCU: 4, CEPHE: 5, CATI: 6, GRI: 7, YOL: 8, CAM: 9, KUTU: 10, TIR: 11 };
export const rasgele = (t) => () => { t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const kar = (a, b, t) => a + (b - a) * t;
export const yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const fark = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const top = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const boy = (a) => Math.hypot(a[0], a[1], a[2]);
const bir = (a) => { const l = boy(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/* 3x4 dönüşümler, satır satır */
export const D = {
  birim: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  carp: (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); return c; },
  tas: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z],
  y: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; },
  z: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; },
  x: (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; },
  olc: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  zincir: (...l) => l.reduce(D.carp),
};
const det = (m) => m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]);

/* Kulak kesme: basit çokgeni üçgenlere böler (alan işareti eksi verilen sırada) */
export function ucgenle(p) {
  const n = p.length, d = [...p.keys()], c = [];
  const alan = (a, b, e) => (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]);
  let guv = n * n;
  for (let i = 0; d.length > 3 && guv-- > 0;) {
    const m = d.length, a = d[(i + m - 1) % m], b = d[i % m], e = d[(i + 1) % m];
    let kulak = alan(p[a], p[b], p[e]) < -1e-9;
    if (kulak) for (const q of d) { if (q === a || q === b || q === e) continue; if (alan(p[a], p[b], p[q]) <= 0 && alan(p[b], p[e], p[q]) <= 0 && alan(p[e], p[a], p[q]) <= 0) { kulak = false; break; } }
    if (kulak) { c.push(a, b, e); d.splice(i % m, 1); i = Math.max(0, (i % m) - 1); guv = d.length * d.length; } else i = (i + 1) % m;
  }
  if (d.length === 3) c.push(...d);
  return c;
}
export const yonle = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a > 0 ? [...p].reverse() : p; };

export class Orgu {
  constructor(tohum = 1) { this.P = []; this.S = []; this.N = []; this.U = []; this.K = []; this.I = []; this.m = D.birim(); this.yon = 1; this.mat = MAT.BEYAZ; this.ton = 1; this.dog = 0; this.bol = 8; this.r = rasgele(tohum); }
  get adet() { return this.P.length / 3; }
  it(m, f) { const e = this.m, y = this.yon; this.m = D.carp(e, m); this.yon = det(this.m) < 0 ? -1 : 1; f(this); this.m = e; this.yon = y; return this; }
  yer(x, y, z, a, f) { return this.it(a ? D.carp(D.tas(x, y, z), D.y(a)) : D.tas(x, y, z), f); }
  boya(mat, f, ton = 1) { const e = this.mat, t = this.ton; this.mat = mat; this.ton = ton; f(this); this.mat = e; this.ton = t; return this; }
  kose(p, n, u = 0, v = 0, s = p) {
    const m = this.m, i = this.P.length / 3, g = (q, w) => [m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + m[3] * w, m[4] * q[0] + m[5] * q[1] + m[6] * q[2] + m[7] * w, m[8] * q[0] + m[9] * q[1] + m[10] * q[2] + m[11] * w];
    const a = g(p, 1), b = bir(g(n, 0)), c = s === p ? a : g(s, 1);
    this.P.push(a[0], a[1], a[2]); this.S.push(c[0], c[1], c[2]); this.N.push(b[0], b[1], b[2]); this.U.push(u, v); this.K.push(this.mat, Math.round(this.ton * 200), this.dog, 0);
    return i;
  }
  uc(a, b, c) { this.yon > 0 ? this.I.push(a, b, c) : this.I.push(a, c, b); }
  yuz(a, b, c, d, o = {}) {
    const B = o.bol ?? this.bol, nu = kis(Math.ceil(boy(fark(b, a)) / B - .01), 1, 60), nv = kis(Math.ceil(boy(fark(d, a)) / B - .01), 1, 60), ab = boy(fark(b, a)), ad = boy(fark(d, a));
    const n = bir(cr(fark(c, a), fark(d, b))), mer = [0, 1, 2].map((k) => (a[k] + b[k] + c[k] + d[k]) / 4), [u0, v0] = o.uv || [0, 0], ilk = this.adet;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv, p = [0, 1, 2].map((k) => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t), w = fark(mer, p);
      this.kose(p, n, u0 + s * ab, v0 + t * ad, top(p, w, Math.min(.4, .16 / (boy(w) || 1))));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = ilk + j * (nu + 1) + i; this.uc(q, q + 1, q + nu + 2); this.uc(q, q + nu + 2, q + nu + 1); }
    return this;
  }
  /* cx,cz ortası; y tabanı. o.alt: alt yüz, o.k: konteyner yüz kodları, o.yok: çizilmeyecek yüzler ('xXzZy') */
  kutu(cx, y, cz, w, h, d, o = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y1 = y + h, z0 = cz - d / 2, z1 = cz + d / 2, y0 = y, yok = o.yok || '', k = o.k || [0, 0, 0, 0, 0];
    if (!yok.includes('y')) this.yuz([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], { ...o, uv: [k[4], 0] });
    if (!yok.includes('Z')) this.yuz([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], { ...o, uv: [k[0], 0] });
    if (!yok.includes('z')) this.yuz([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], { ...o, uv: [k[1], 0] });
    if (!yok.includes('X')) this.yuz([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], { ...o, uv: [k[2], 0] });
    if (!yok.includes('x')) this.yuz([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], { ...o, uv: [k[3], 0] });
    if (o.alt) this.yuz([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], { ...o, uv: [0, 0] });
    return this;
  }
  kiris(a, b, w, h = w, o = {}) {
    const d = bir(fark(b, a)), u = Math.abs(d[1]) > .97 ? [1, 0, 0] : [0, 1, 0], r = bir(cr(d, u)), v = cr(r, d), W = w / 2, H = h / 2;
    const k = (p, i, j) => [0, 1, 2].map((q) => p[q] + r[q] * W * i + v[q] * H * j);
    this.yuz(k(a, 1, -1), k(b, 1, -1), k(b, 1, 1), k(a, 1, 1), o); this.yuz(k(a, -1, 1), k(b, -1, 1), k(b, -1, -1), k(a, -1, -1), o);
    this.yuz(k(a, 1, 1), k(b, 1, 1), k(b, -1, 1), k(a, -1, 1), o); this.yuz(k(a, -1, -1), k(b, -1, -1), k(b, 1, -1), k(a, 1, -1), o);
    if (o.uc !== false) { this.yuz(k(b, -1, -1), k(b, -1, 1), k(b, 1, 1), k(b, 1, -1), o); this.yuz(k(a, -1, -1), k(a, 1, -1), k(a, 1, 1), k(a, -1, 1), o); }
    return this;
  }
  boru(a, b, r, o = {}) {
    const n = o.n || 8, r2 = o.r2 ?? r, d = bir(fark(b, a)), u = Math.abs(d[1]) > .97 ? [1, 0, 0] : [0, 1, 0], R = bir(cr(d, u)), V = cr(R, d), L = boy(fark(b, a)), m = Math.max(1, Math.ceil(L / (o.bol ?? this.bol) - .01)), ilk = this.adet;
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      const t = i / m, w = j / n * Math.PI * 2, e = top([R[0] * Math.cos(w), R[1] * Math.cos(w), R[2] * Math.cos(w)], V, Math.sin(w)), q = kar(r, r2, t);
      this.kose(top(top(a, d, L * t), e, q), top(e, d, (r - r2) / (L || 1)), j / n, t * L);
    }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const q = ilk + i * (n + 1) + j; this.uc(q, q + n + 1, q + n + 2); this.uc(q, q + n + 2, q + 1); }
    if (o.kapak) for (const [c, s, q] of [[a, -1, r], [b, 1, r2]]) { const o1 = this.kose(c, [d[0] * s, d[1] * s, d[2] * s]), f = this.adet; for (let j = 0; j <= n; j++) { const w = j / n * Math.PI * 2; this.kose(top(top(c, R, Math.cos(w) * q), V, Math.sin(w) * q), [d[0] * s, d[1] * s, d[2] * s]); } for (let j = 0; j < n; j++) s < 0 ? this.uc(o1, f + j, f + j + 1) : this.uc(o1, f + j + 1, f + j); }
    return this;
  }
  /* y ekseni çevresinde döndürülmüş profil: [[yarıçap, y], …] aşağıdan yukarıya */
  torna(pr, o = {}) {
    const n = o.n || 16;
    for (let i = 0; i < pr.length - 1; i++) {
      const [r0, y0] = pr[i], [r1, y1] = pr[i + 1], dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, ilk = this.adet;
      const nr = (k) => { if (!o.yumusak) return [dy / l, -dr / l]; const a = pr[Math.max(0, k - 1)], b = pr[Math.min(pr.length - 1, k + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / q, -(b[0] - a[0]) / q]; };
      const A = nr(i), B = nr(i + 1);
      for (let j = 0; j <= n; j++) { const w = j / n * Math.PI * 2, c = Math.cos(w), s = Math.sin(w); this.kose([r0 * c, y0, r0 * s], [A[0] * c, A[1], A[0] * s], j / n, y0); this.kose([r1 * c, y1, r1 * s], [B[0] * c, B[1], B[0] * s], j / n, y1); }
      for (let j = 0; j < n; j++) { const q = ilk + j * 2; this.uc(q, q + 1, q + 3); this.uc(q, q + 3, q + 2); }
    }
    return this;
  }
  /* Kesitlerden gövde: H[i][j] = [x,y,z]; normaller iki yönde yumuşak */
  kat(H, o = {}) {
    const a = H.length, b = H[0].length, K = o.kapali, ilk = this.adet, al = (i, j) => H[kis(i, 0, a - 1)][K ? (j + b) % b : kis(j, 0, b - 1)];
    let yon = o.ters ? -1 : 1;
    if (K) { let t = 0; const i = a >> 1, c = [0, 1, 2].map((k) => H[i].reduce((s, p) => s + p[k], 0) / b); for (let j = 0; j < b; j++) { const n = cr(fark(al(i + 1, j), al(i - 1, j)), fark(al(i, j + 1), al(i, j - 1))), w = fark(al(i, j), c); t += n[0] * w[0] + n[1] * w[1] + n[2] * w[2]; } yon = t < 0 ? -1 : 1; }
    const J = K ? b + 1 : b;
    for (let i = 0; i < a; i++) for (let j = 0; j < J; j++) {
      let n = cr(fark(al(i + 1, j), al(i - 1, j)), fark(al(i, j + 1), al(i, j - 1)));
      if (boy(n) < 1e-9) n = i < a / 2 ? fark(H[0][0], H[1][0]) : fark(H[a - 1][0], H[a - 2][0]), n = n.map((q) => q * yon);
      n = bir(n); this.kose(al(i, j), [n[0] * yon, n[1] * yon, n[2] * yon], j, i);
    }
    for (let i = 0; i < a - 1; i++) for (let j = 0; j < J - 1; j++) { const q = ilk + i * J + j; if (yon > 0) { this.uc(q, q + J, q + J + 1); this.uc(q, q + J + 1, q + 1); } else { this.uc(q, q + J + 1, q + J); this.uc(q, q + 1, q + J + 1); } }
    if (o.kapak) for (const i of [0, a - 1]) { const p = H[i], c = [0, 1, 2].map((k) => p.reduce((s, q) => s + q[k], 0) / b), n = bir(fark(c, H[i ? a - 2 : 1].reduce((s, q) => top(s, q, 1 / b), [0, 0, 0]))), f = this.kose(c, n), g = this.adet; for (let j = 0; j <= b; j++) this.kose(p[j % b], n); for (let j = 0; j < b; j++) { const w = cr(fark(p[j], c), fark(p[(j + 1) % b], c)); w[0] * n[0] + w[1] * n[1] + w[2] * n[2] > 0 ? this.uc(f, g + j, g + j + 1) : this.uc(f, g + j + 1, g + j); } }
    return this;
  }
  /* Plan çokgenini [x,z] y0'dan y1'e yükseltir */
  prizma(p, y0, y1, o = {}) {
    p = yonle(p); const n = p.length;
    if (o.ust !== false) { const f = this.adet; p.forEach((q) => this.kose([q[0], y1, q[1]], [0, 1, 0], q[0], q[1])); const t = ucgenle(p); for (let i = 0; i < t.length; i += 3) this.uc(f + t[i], f + t[i + 1], f + t[i + 2]); }
    if (o.yan !== false) for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; this.yuz([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], o); }
    return this;
  }
  /* Yan görünüş çokgenini [x,y] z boyunca uzatır; pah: kenar kırığı */
  profil(p, z0, z1, pah = 0, o = {}) {
    p = [...yonle(p)].reverse(); const n = p.length;
    const ic = p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], m = [n1[0] + n2[0], n1[1] + n2[1]], k = pah * 2 / Math.max(.6, m[0] * m[0] + m[1] * m[1]); return [q[0] + m[0] * k, q[1] + m[1] * k]; });
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], c = ic[i], d = ic[(i + 1) % n]; this.yuz([a[0], a[1], z0 + pah], [b[0], b[1], z0 + pah], [b[0], b[1], z1 - pah], [a[0], a[1], z1 - pah], o); if (pah) { this.yuz([a[0], a[1], z1 - pah], [b[0], b[1], z1 - pah], [d[0], d[1], z1], [c[0], c[1], z1], o); this.yuz([b[0], b[1], z0 + pah], [a[0], a[1], z0 + pah], [c[0], c[1], z0], [d[0], d[1], z0], o); } }
    const t = ucgenle([...ic].reverse());
    for (const [z, s] of [[z1, 1], [z0, -1]]) { const f = this.adet; [...ic].reverse().forEach((q) => this.kose([q[0], q[1], z], [0, 0, s], q[0], q[1])); for (let i = 0; i < t.length; i += 3) s > 0 ? this.uc(f + t[i], f + t[i + 2], f + t[i + 1]) : this.uc(f + t[i], f + t[i + 1], f + t[i + 2]); }
    return this;
  }
  kure(x, y, z, r, o = {}) { const n = o.n || 8, m = o.m || 5, q = []; for (let i = 0; i <= m; i++) { const a = -Math.PI / 2 + Math.PI * i / m; q.push([Math.max(.001, Math.cos(a) * r), y + Math.sin(a) * r * (o.basik || 1)]); } return this.yer(x, 0, z, 0, () => this.torna(q, { n, yumusak: true })); }
}

/* Plan çizgileri: genişliği köşe gölgelendiricisinde açılan şeritler ve saydam dolgular */
export class Cizgi {
  constructor() { this.V = []; this.I = []; this.y = .03; }
  get adet() { return this.V.length / 10; }
  k(x, y, z, nx, nz, g, l, a, kes) { this.V.push(x, y, z, nx, nz, g, l, a, kes[0], kes[1]); }
  /* p: [[x,z(,y)]…]; g: genişlik (m); a: opaklık; kes: [dolu, boş] kesik çizgi */
  ciz(p, g, a, o = {}) {
    const kes = o.kes || [0, 0], n = p.length, K = o.kapali, q = K ? [...p, p[0]] : p, ilk = this.adet; let l = o.bas || 0;
    for (let i = 0; i < q.length; i++) {
      const b = q[i], a0 = i ? q[i - 1] : K ? p[n - 1] : null, c0 = i < q.length - 1 ? q[i + 1] : K ? p[1] : null, u = a0 ? [b[0] - a0[0], b[1] - a0[1]] : [c0[0] - b[0], c0[1] - b[1]], v = c0 ? [c0[0] - b[0], c0[1] - b[1]] : u, lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
      let nx = -u[1] / lu - v[1] / lv, nz = u[0] / lu + v[0] / lv; const s = Math.max(.5, (nx * nx + nz * nz) / 2); nx /= s; nz /= s;
      if (i) l += lu; const y = b[2] ?? o.y ?? this.y;
      this.k(b[0], y, b[1], nx, nz, g / 2, l, a, kes); this.k(b[0], y, b[1], -nx, -nz, g / 2, l, a, kes);
    }
    for (let i = 0; i < q.length - 1; i++) { const s = ilk + i * 2; this.I.push(s, s + 1, s + 3, s, s + 3, s + 2); }
    return this;
  }
  dik(cx, cz, w, d, g, a, o) { return this.ciz([[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]], g, a, { ...o, kapali: true }); }
  dol(p, a, y = this.y - .015) { p = yonle(p); const f = this.adet; p.forEach((q) => this.k(q[0], y, q[1], 0, 0, 0, 0, a, [0, 0])); ucgenle(p).forEach((i) => this.I.push(f + i)); return this; }
}
/* Yumuşak eğri: verilen noktalardan geçen Catmull–Rom */
export function egri(p, adim = 6, kapali = false) {
  const n = p.length, c = [], g = (i) => (kapali ? p[(i + n) % n] : p[kis(i, 0, n - 1)]);
  for (let i = 0; i < (kapali ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2), m = Math.max(1, Math.round(Math.hypot(d[0] - b[0], d[1] - b[1]) / adim)); for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; c.push(b.map((_, q) => .5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t3))); } }
  if (!kapali) c.push(p[n - 1]);
  return c;
}
