/* Işık ve renk sabitleri: ışık hesabı (arac/isik-hesapla.mjs) ile ekrandaki gölgelendirici aynı değerleri kullanır. */
const bir = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export const GUNES = bir([-.6, .8, .36]);
export const GUNES_R = [2.62, 2.5, 2.3];
export const UFUK = [.58, .72, .94], TEPE = [1.02, 1.05, 1.08];
export const OLCEK = 1.7;                                   // dolaylı ışık 8 bite sığsın diye: bayt = sqrt(E / OLCEK)
/* malzeme sırası orgu.js içindeki MAT ile aynı */
export const ALB = [[.0166, .114, .352], [.0114, .087, .29], [.86, .87, .88], [.83, .845, .86], [.88, .165, .022], [.8, .82, .85], [.82, .84, .86], [.5, .56, .63], [.62, .68, .75], [.24, .34, .47], [.83, .84, .86], [.3, .36, .43]];
