/* Maketi arka planda kurar, ışığı ekler, ekran kartına hazır diziler olarak yollar. */
import { maketKur, PARCALAR } from './maket.js';
const paket = (o, isik, k) => {
  const n = o.P.length / 3, b = new ArrayBuffer(n * 32), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b);
  for (let i = 0; i < n; i++) {
    const q = i * 8, w = i * 32; f[q] = o.P[i * 3]; f[q + 1] = o.P[i * 3 + 1]; f[q + 2] = o.P[i * 3 + 2];
    for (let c = 0; c < 3; c++) { i8[w + 12 + c] = Math.round(o.N[i * 3 + c] * 127); u8[w + 28 + c] = isik ? isik[k + i * 3 + c] : 160; }
    u8[w + 16] = o.K[i * 4]; u8[w + 17] = o.K[i * 4 + 1]; u8[w + 18] = o.K[i * 4 + 2]; f[q + 5] = o.U[i * 2]; f[q + 6] = o.U[i * 2 + 1];
  }
  const I = n > 65535 ? Uint32Array.from(o.I) : Uint16Array.from(o.I), bol = [];
  if (o.par) for (let j = 0; j < o.par.length - 1; j++) { const [ad, a] = o.par[j], e = o.par[j + 1][1], k0 = [1e9, 1e9, 1e9], k1 = [-1e9, -1e9, -1e9]; for (let i = a; i < e; i++) for (let c = 0; c < 3; c++) { const v = o.P[o.I[i] * 3 + c]; if (v < k0[c]) k0[c] = v; if (v > k1[c]) k1[c] = v; } bol.push({ ad, a, n: e - a, k0, k1 }); }
  return { kose: b, I, n: I.length, genis: n > 65535, bol };
};
onmessage = async (e) => {
  try {
    const ham = fetch(new URL('./isik.bin', import.meta.url)).then((r) => { if (!r.ok) throw new Error('isik.bin ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then((b) => new Uint8Array(b)).catch(() => null);
    const M = maketKur(), isik = await ham, cik = {}, tas = []; let k = 0;
    for (const ad of ['sabit', 'kara', ...Object.keys(PARCALAR)]) { cik[ad] = paket(M[ad], isik, k); k += M[ad].P.length; tas.push(cik[ad].kose, cik[ad].I.buffer); }
    const V = Float32Array.from(M.cizgi.V), I = Uint16Array.from(M.cizgi.I); tas.push(V.buffer, I.buffer);
    postMessage({ parcalar: cik, cizgi: { V, I }, tamam: !!isik && isik.length === k }, tas);
  } catch (h) { postMessage({ hata: String(h && h.stack || h) }); }
};
