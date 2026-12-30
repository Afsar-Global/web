/* Maketin dolaylı ışığını hesaplar (gök + tek sekme) ve ../isik.bin ile zemin haritasını yazar.
   node isik-hesapla.mjs <zemin çıktısı .rgb> [hizli]   maket.js değişince yeniden çalıştırılır. */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs'; import os from 'node:os'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { maketKur, PARCALAR, ALAN } from '../maket.js'; import { GUNES, GUNES_R, UFUK, TEPE, OLCEK, ALB } from '../isik.js';

/* ---------- ışın ağacı ---------- */
function agacKur(P, I, K) {
  const n = I.length / 3, sab = (T, l) => new T(new SharedArrayBuffer(l * T.BYTES_PER_ELEMENT)), U = sab(Float32Array, n * 9), M = sab(Uint8Array, n), kut = new Float32Array(n * 6), mer = new Float32Array(n * 3), sira = Uint32Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = P[I[i * 3] * 3 + k], b = P[I[i * 3 + 1] * 3 + k], c = P[I[i * 3 + 2] * 3 + k]; kut[i * 6 + k] = Math.min(a, b, c); kut[i * 6 + 3 + k] = Math.max(a, b, c); mer[i * 3 + k] = (kut[i * 6 + k] + kut[i * 6 + 3 + k]) / 2; }
  const B = sab(Float32Array, n * 2 * 6), L = sab(Int32Array, n * 2), C = sab(Int32Array, n * 2); let say = 1; const yig = [[0, 0, n]], NB = 16;
  while (yig.length) {
    const [d, a, b] = yig.pop(), k = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = a; i < b; i++) { const t = sira[i]; for (let q = 0; q < 3; q++) { k[q] = Math.min(k[q], kut[t * 6 + q]); k[q + 3] = Math.max(k[q + 3], kut[t * 6 + 3 + q]); m[q] = Math.min(m[q], mer[t * 3 + q]); m[q + 3] = Math.max(m[q + 3], mer[t * 3 + q]); } }
    B.set(k, d * 6); if (b - a <= 3) { L[d] = a; C[d] = b - a; continue; }
    let en = 1e30, ek = -1, eb = 0;
    for (let q = 0; q < 3; q++) { const g = m[q + 3] - m[q]; if (g < 1e-6) continue; const bk = Array.from({ length: NB }, () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0]); for (let i = a; i < b; i++) { const t = sira[i], j = Math.min(NB - 1, ((mer[t * 3 + q] - m[q]) / g * NB) | 0), e = bk[j]; e[6]++; for (let w = 0; w < 3; w++) { if (kut[t * 6 + w] < e[w]) e[w] = kut[t * 6 + w]; if (kut[t * 6 + 3 + w] > e[w + 3]) e[w + 3] = kut[t * 6 + 3 + w]; } }
      const al = (e) => { const x = e[3] - e[0], y = e[4] - e[1], z = e[5] - e[2]; return x < 0 ? 0 : x * y + y * z + z * x; }, bir = (e, f) => [Math.min(e[0], f[0]), Math.min(e[1], f[1]), Math.min(e[2], f[2]), Math.max(e[3], f[3]), Math.max(e[4], f[4]), Math.max(e[5], f[5]), e[6] + f[6]], sg = []; let r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0]; for (let j = NB - 1; j > 0; j--) { r = bir(r, bk[j]); sg[j] = r; } let l = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9, 0];
      for (let j = 0; j < NB - 1; j++) { l = bir(l, bk[j]); const s = al(l) * l[6] + al(sg[j + 1]) * sg[j + 1][6]; if (l[6] && sg[j + 1][6] && s < en) { en = s; ek = q; eb = m[q] + g * (j + 1) / NB; } } }
    let o = a; if (ek < 0) o = (a + b) >> 1; else { let i = a, j = b - 1; while (i <= j) { if (mer[sira[i] * 3 + ek] < eb) i++; else { const t = sira[i]; sira[i] = sira[j]; sira[j] = t; j--; } } o = i; if (o === a || o === b) o = (a + b) >> 1; }
    const s = say; say += 2; L[d] = s; C[d] = 0; yig.push([s, a, o], [s + 1, o, b]);
  }
  for (let i = 0; i < n; i++) { const t = sira[i], a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3; for (let k = 0; k < 3; k++) { U[i * 9 + k] = P[a + k]; U[i * 9 + 3 + k] = P[b + k] - P[a + k]; U[i * 9 + 6 + k] = P[c + k] - P[a + k]; } M[i] = K[I[t * 3] * 4]; }
  return { U, M, B, L, C };
}
const yg = new Int32Array(96); let vT = 0, vU = -1;
function isin(A, ox, oy, oz, dx, dy, dz, tm, her) {
  const { U, B, L, C } = A, ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let s = 0; yg[s++] = 0; vT = tm; vU = -1;
  const kut = (d) => { const q = d * 6; let a = (B[q] - ox) * ix, b = (B[q + 3] - ox) * ix, n = a < b ? a : b, f = a < b ? b : a; a = (B[q + 1] - oy) * iy; b = (B[q + 4] - oy) * iy; if (a > b) { const t = a; a = b; b = t; } if (a > n) n = a; if (b < f) f = b; a = (B[q + 2] - oz) * iz; b = (B[q + 5] - oz) * iz; if (a > b) { const t = a; a = b; b = t; } if (a > n) n = a; if (b < f) f = b; return f >= n && f > 0 && n < vT ? (n > 0 ? n : 0) : -1; };
  while (s) {
    const d = yg[--s], c = C[d];
    if (c) { for (let i = L[d], e = i + c; i < e; i++) { const q = i * 9, e1x = U[q + 3], e1y = U[q + 4], e1z = U[q + 5], e2x = U[q + 6], e2y = U[q + 7], e2z = U[q + 8], px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-10 && det < 1e-10) continue; const k = 1 / det, tx = ox - U[q], ty = oy - U[q + 1], tz = oz - U[q + 2], u = (tx * px + ty * py + tz * pz) * k; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * k; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * k; if (t > 1e-3 && t < vT) { vT = t; vU = i; if (her) return true; } } }
    else { const a = L[d], ta = kut(a), tb = kut(a + 1); if (ta >= 0 && tb >= 0) { if (ta < tb) { yg[s++] = a + 1; yg[s++] = a; } else { yg[s++] = a; yg[s++] = a + 1; } } else if (ta >= 0) yg[s++] = a; else if (tb >= 0) yg[s++] = a + 1; }
  }
  return vU >= 0;
}
/* p noktasında, n yönünde toplanan dolaylı ışık. duz: ağaç dışında kalan sonsuz zemin [y, malzeme] */
const TOP = new Float64Array(4), [GX, GY, GZ] = GUNES, AMB = [.36, .44, .6];
function topla(A, x, y, z, nx, ny, nz, N, fx, fy, duz) {
  const sx = Math.abs(nx) > .9 ? 0 : 1, sy = sx ? 0 : 1; let tx = sy * nz, ty = -sx * nz, tz = sx * ny - sy * nx; { const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; } const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
  let r = 0, g = 0, b = 0, ic = 0; const ox = x + nx * .025, oy = y + ny * .025, oz = z + nz * .025;
  for (let i = 0; i < N; i++) {
    const u = (fx + i * .7548776662466927) % 1, v = (fy + i * .5698402909980532) % 1, q = Math.sqrt(u), w = v * 6.283185307179586, a = Math.cos(w) * q, c = Math.sin(w) * q, h = Math.sqrt(1 - u), dx = tx * a + bx * c + nx * h, dy = ty * a + by * c + ny * h, dz = tz * a + bz * c + nz * h;
    let vur = isin(A, ox, oy, oz, dx, dy, dz, 900, false), t = vT, tri = vU, hx, hy, hz, al;
    if (duz && dy < 0) { const td = (duz[0] - oy) / dy; if (td > 0 && td < t) { t = td; vur = true; tri = -2; } }
    if (!vur) { const k = Math.pow(dy > 0 ? dy : 0, .7); r += UFUK[0] + (TEPE[0] - UFUK[0]) * k; g += UFUK[1] + (TEPE[1] - UFUK[1]) * k; b += UFUK[2] + (TEPE[2] - UFUK[2]) * k; continue; }
    if (tri === -2) { hx = 0; hy = 1; hz = 0; al = ALB[duz[1]]; } else { const U = A.U, q9 = tri * 9, ax = U[q9 + 3], ay = U[q9 + 4], az = U[q9 + 5], cx = U[q9 + 6], cy = U[q9 + 7], cz = U[q9 + 8]; hx = ay * cz - az * cy; hy = az * cx - ax * cz; hz = ax * cy - ay * cx; const l = Math.hypot(hx, hy, hz) || 1; hx /= l; hy /= l; hz /= l; al = ALB[A.M[tri]]; if (hx * dx + hy * dy + hz * dz > 0) { if (t < 1.2) ic++; hx = -hx; hy = -hy; hz = -hz; } }
    const nl = hx * GX + hy * GY + hz * GZ; let s = 0; if (nl > 0) { const px = ox + dx * t + hx * .03, py = oy + dy * t + hy * .03, pz = oz + dz * t + hz * .03; if (!isin(A, px, py, pz, GX, GY, GZ, 500, true)) s = nl; }
    const am = .55 + .45 * hy; r += al[0] * (GUNES_R[0] * s + AMB[0] * am); g += al[1] * (GUNES_R[1] * s + AMB[1] * am); b += al[2] * (GUNES_R[2] * s + AMB[2] * am);
  }
  TOP[0] = r / N; TOP[1] = g / N; TOP[2] = b / N; TOP[3] = ic / N;
}
const hash = (i) => { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

if (!isMainThread) {
  parentPort.on('message', (is) => {
    if (is.tur === 'kose') { const { A, S, N, C, a, b, n, duz } = is; for (let i = a; i < b; i++) { topla(A, S[i * 3], S[i * 3 + 1], S[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], n, hash(i), hash(i + 7919), duz); C[i * 4] = TOP[0]; C[i * 4 + 1] = TOP[1]; C[i * 4 + 2] = TOP[2]; C[i * 4 + 3] = TOP[3]; } }
    else { const { A, K, C, W, H, a, b, n, al } = is; for (let j = a; j < b; j++) for (let i = 0; i < W; i++) { const x = al.x0 + (i + .5) / W * (al.x1 - al.x0), z = al.z0 + (j + .5) / H * (al.z1 - al.z0), q = j * W + i, y = isin(K, x, 60, z, 0, -1, 0, 100, false) ? 60 - vT : -3; topla(A, x, y, z, 0, 1, 0, n, hash(q), hash(q + 104729), null); C[q * 4] = TOP[0]; C[q * 4 + 1] = TOP[1]; C[q * 4 + 2] = TOP[2]; C[q * 4 + 3] = TOP[3]; } }
    parentPort.postMessage(1);
  });
} else {
  const cikti = process.argv[2], hizli = process.argv[3] === 'hizli', t0 = Date.now(), NV = hizli ? 40 : 224, NZ = hizli ? 10 : 72, OR = hizli ? 1 : .5, isci = Array.from({ length: Math.max(1, os.cpus().length - 1) }, () => new Worker(fileURLToPath(import.meta.url)));
  const calis = (isler) => new Promise((coz) => { let k = isler.length, i = 0; for (const w of isci) { w.removeAllListeners('message'); w.on('message', () => { if (!--k) return coz(); if (i < isler.length) w.postMessage(isler[i++]); }); if (i < isler.length) w.postMessage(isler[i++]); } });
  const pay = (d) => { const s = new Float32Array(new SharedArrayBuffer(d.length * 4)); s.set(d); return s; }, bir = (l) => { const P = [], I = [], K = []; for (const o of l) { const n = P.length / 3; for (const v of o.P) P.push(v); for (const v of o.K) K.push(v); for (const v of o.I) I.push(v + n); } return agacKur(P, I, K); };
  const M = maketKur(), A = bir([M.sabit, M.kara]), KA = bir([M.kara]); console.log('ağaç', Date.now() - t0, 'ms');
  const kose = async (o, ag, duz, n = NV) => {
    const a = o.adet, S = pay(o.S), N = pay(o.N), C = new Float32Array(new SharedArrayBuffer(a * 16)), is = []; for (let i = 0; i < a; i += 1500) is.push({ tur: 'kose', A: ag, S, N, C, a: i, b: Math.min(a, i + 1500), n, duz }); await calis(is);
    /* başka bir parçanın içinde kalan köşeler: komşularından doldur */
    for (let t = 0; t < 4; t++) { const T = new Map(); for (let i = 0; i < o.I.length; i += 3) for (let k = 0; k < 3; k++) { const v = o.I[i + k]; if (C[v * 4 + 3] < .3) continue; for (let q = 1; q < 3; q++) { const w = o.I[i + (k + q) % 3]; if (C[w * 4 + 3] >= .3) continue; const e = T.get(v) || [0, 0, 0, 0]; for (let c = 0; c < 3; c++) e[c] += C[w * 4 + c]; e[3]++; T.set(v, e); } } if (!T.size) break; for (const [v, e] of T) { for (let c = 0; c < 3; c++) C[v * 4 + c] = e[c] / e[3]; C[v * 4 + 3] = 0; } }
    const b = Buffer.alloc(a * 3); for (let i = 0; i < a; i++) for (let c = 0; c < 3; c++) b[i * 3 + c] = Math.round(Math.sqrt(Math.min(1, C[i * 4 + c] / OLCEK)) * 255); return b;
  };
  const par = [await kose(M.sabit, A, null), await kose(M.kara, A, null, 32)]; console.log('köşeler', Date.now() - t0, 'ms');
  for (const [k, z] of Object.entries(PARCALAR)) par.push(await kose(M[k], bir([M[k]]), z ? [0, 0] : [-26, 1])); console.log('parçalar', Date.now() - t0, 'ms');
  fs.writeFileSync(new URL('../isik.bin', import.meta.url), zlib.gzipSync(Buffer.concat(par), { level: 9 }));
  const W = Math.round((ALAN.x1 - ALAN.x0) / OR), H = Math.round((ALAN.z1 - ALAN.z0) / OR), C = new Float32Array(new SharedArrayBuffer(W * H * 16)), is = []; for (let j = 0; j < H; j += 8) is.push({ tur: 'zemin', A, K: KA, C, W, H, a: j, b: Math.min(H, j + 8), n: NZ, al: ALAN }); await calis(is); console.log('zemin', W, H, Date.now() - t0, 'ms');
  /* hafif yumuşatma: ışın gürültüsünü alır, temas gölgesini bırakır */
  const b = Buffer.alloc(W * H * 3), ag = [.06, .24, .4, .24, .06], g = new Float32Array(W * H * 3); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) { let s = 0; for (let k = -2; k <= 2; k++) s += ag[k + 2] * C[(j * W + Math.min(W - 1, Math.max(0, i + k))) * 4 + c]; g[(j * W + i) * 3 + c] = s; } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) { let s = 0; for (let k = -2; k <= 2; k++) s += ag[k + 2] * g[(Math.min(H - 1, Math.max(0, j + k)) * W + i) * 3 + c]; b[(j * W + i) * 3 + c] = Math.round(Math.sqrt(Math.min(1, s / OLCEK)) * 255); }
  fs.writeFileSync(cikti, b); fs.writeFileSync(cikti + '.json', JSON.stringify({ W, H })); console.log('bitti', Date.now() - t0, 'ms', 'isik.bin', fs.statSync(new URL('../isik.bin', import.meta.url)).size); for (const w of isci) w.terminate();
}
