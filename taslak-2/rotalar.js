// Rota motoru: deniz, kara ve demiryolu için ayrı birer ağ, havada büyük daire.
// Mesafeler ağ üzerinden hesaplanır ve yaklaşıktır; sefer planı değildir.

const D = Math.PI / 180;
export const mx = (lon) => (lon + 180) / 360;
export const my = (lat) => .5 - Math.log(Math.tan(Math.PI / 4 + lat * D / 2)) / (2 * Math.PI);
export const boylam = (x) => x * 360 - 180;
export const enlem = (y) => (2 * Math.atan(Math.exp((.5 - y) * 2 * Math.PI)) - Math.PI / 2) / D;

export function km(a, b) {
  const s = Math.sin((b[1] - a[1]) * D / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin((b[0] - a[0]) * D / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(s));
}
export function kerteriz(a, b) {
  const l = (b[0] - a[0]) * D, f = a[1] * D, g = b[1] * D;
  return (Math.atan2(Math.sin(l) * Math.cos(g), Math.cos(f) * Math.sin(g) - Math.sin(f) * Math.cos(g) * Math.cos(l)) / D + 360) % 360;
}
function buyukDaire(a, b, adim) {
  const v = ([lo, la]) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)];
  const A = v(a), B = v(b), w = km(a, b) / 6371, n = Math.max(1, Math.ceil(km(a, b) / adim)), o = [];
  for (let i = 0; i <= n; i++) {
    const p = Math.sin((1 - i / n) * w) / Math.sin(w), q = Math.sin(i / n * w) / Math.sin(w);
    const [x, y, z] = [0, 1, 2].map((k) => A[k] * p + B[k] * q);
    o.push([Math.atan2(y, x) / D, Math.asin(z) / D]);
  }
  return o;
}

/* Yerler: [Türkçe ad, İngilizce ad, boylam, enlem, etiket yönü, Türkçe ayrılma eki gerekmez] */
export const YER = {
  istanbul: ['İstanbul', 'Istanbul', 28.98, 41.01, 'sag'],
  pendik: ['Pendik', 'Pendik', 29.235, 40.875, 'sag'],
  trieste: ['Trieste', 'Trieste', 13.77, 45.65, 'ust'],
  rotterdam: ['Rotterdam', 'Rotterdam', 4.1, 51.97, 'sag'],
  hamburg: ['Hamburg', 'Hamburg', 9.95, 53.54, 'sag'],
  anvers: ['Anvers', 'Antwerp', 4.35, 51.27, 'sag'],
  felixstowe: ['Felixstowe', 'Felixstowe', 1.32, 51.95, 'sol'],
  lehavre: ['Le Havre', 'Le Havre', .12, 49.48, 'sag'],
  barselona: ['Barselona', 'Barcelona', 2.17, 41.35, 'ust'],
  valensiya: ['Valensiya', 'Valencia', -.33, 39.45, 'sol'],
  marsilya: ['Marsilya', 'Marseille', 5.33, 43.33, 'ust'],
  cenova: ['Cenova', 'Genoa', 8.92, 44.41, 'ust'],
  iskenderiye: ['İskenderiye', 'Alexandria', 29.88, 31.18, 'sol'],
  cidde: ['Cidde', 'Jeddah', 39.17, 21.48, 'sag'],
  dubai: ['Dubai', 'Dubai', 55.2, 25.2, 'sol'],
  mumbai: ['Mumbai', 'Mumbai', 72.86, 18.95, 'sag'],
  singapur: ['Singapur', 'Singapore', 103.84, 1.28, 'alt'],
  hongkong: ['Hong Kong', 'Hong Kong', 114.17, 22.32, 'ust'],
  sanghay: ['Şanghay', 'Shanghai', 121.6, 31.23, 'ust'],
  busan: ['Busan', 'Busan', 129.05, 35.12, 'ust'],
  yokohama: ['Yokohama', 'Yokohama', 139.65, 35.45, 'ust'],
  newyork: ['New York', 'New York', -74.02, 40.68, 'alt'],
  santos: ['Santos', 'Santos', -46.32, -23.94, 'sol'],
  lagos: ['Lagos', 'Lagos', 3.38, 6.46, 'ust'],
  kostence: ['Köstence', 'Constanta', 28.64, 44.16, 'sol'],
  sofya: ['Sofya', 'Sofia', 23.32, 42.7, 'ust'],
  bukres: ['Bükreş', 'Bucharest', 26.1, 44.43, 'ust'],
  belgrad: ['Belgrad', 'Belgrade', 20.46, 44.8, 'sag'],
  budapeste: ['Budapeşte', 'Budapest', 19.05, 47.5, 'sag'],
  viyana: ['Viyana', 'Vienna', 16.37, 48.2, 'ust'],
  munih: ['Münih', 'Munich', 11.58, 48.14, 'ust'],
  frankfurt: ['Frankfurt', 'Frankfurt', 8.68, 50.11, 'ust'],
  koln: ['Köln', 'Cologne', 6.96, 50.94, 'ust'],
  paris: ['Paris', 'Paris', 2.35, 48.86, 'sol'],
  milano: ['Milano', 'Milan', 9.19, 45.46, 'sol'],
  prag: ['Prag', 'Prague', 14.43, 50.08, 'ust'],
  varsova: ['Varşova', 'Warsaw', 21.01, 52.23, 'ust'],
  londra: ['Londra', 'London', -.12, 51.5, 'sol'],
  ankara: ['Ankara', 'Ankara', 32.85, 39.93, 'alt'],
  tiflis: ['Tiflis', 'Tbilisi', 44.8, 41.7, 'ust'],
  baku: ['Bakü', 'Baku', 49.87, 40.4, 'sag'],
  erbil: ['Erbil', 'Erbil', 44.01, 36.19, 'sag'],
  bagdat: ['Bağdat', 'Baghdad', 44.37, 33.31, 'sag'],
  tahran: ['Tahran', 'Tehran', 51.39, 35.69, 'sag'],
  taskent: ['Taşkent', 'Tashkent', 69.24, 41.3, 'ust'],
  almati: ['Almatı', 'Almaty', 76.9, 43.24, 'alt'],
  xian: ['Xi’an', 'Xi’an', 108.94, 34.27, 'ust'],
};

/* Geçitler: rota cümlesinde ve haritada adı geçen yerler */
export const GECIT = {
  canakkale: ['Çanakkale', 'the Dardanelles', 26.4, 40.15, 'sol'],
  bogaz: ['İstanbul Boğazı', 'the Bosphorus', 29.07, 41.12, 'sag'],
  otranto: ['Otranto', 'the Strait of Otranto', 18.75, 40.2, 'sol'],
  cebelitarik: ['Cebelitarık', 'Gibraltar', -5.6, 35.95, 'alt'],
  mans: ['Manş', 'the English Channel', -6.3, 49.1, 'sol'],
  suveys: ['Süveyş', 'Suez', 32.45, 30.3, 'sol'],
  babulmendep: ['Babülmendep', 'Bab el-Mandeb', 43.35, 12.6, 'sol'],
  hurmuz: ['Hürmüz', 'Hormuz', 56.5, 26.45, 'ust'],
  malakka: ['Malakka', 'the Strait of Malacca', 100.4, 3.4, 'ust'],
  habur: ['Habur', 'Habur', 42.57, 37.15, 'ust'],
  hazar: ['Hazar Denizi', 'the Caspian Sea', 50.6, 42.1, 'sag'],
};

/* Deniz ağı. Her satır bir hat; noktalar sırayla bağlanır. "ad" ortak düğüm, "#ad" geçit. */
const DENIZ = `
istanbul=28.99,40.98 ist2=28.93,40.93 28.2,40.8 27.6,40.74 27.25,40.6 27.0,40.49 26.74,40.41 26.55,40.29 26.39,40.2 26.4,40.13#canakkale 26.27,40.05 can=26.05,39.98 ae1=25.72,39.72
pendik=29.22,40.86 29.0,40.86 ist2
istanbul 28.995,41.022 29.018,41.037 29.043,41.05 29.05,41.07 29.061,41.09#bogaz 29.062,41.102 29.074,41.114 29.078,41.126 29.066,41.139 29.06,41.155 29.078,41.174 29.1,41.19 29.125,41.215 kad=29.2,41.35 28.95,43.2 kostence=28.68,44.14
ae1 25.2,38.95 24.74,38.14 24.64,38.02 24.46,37.86 24.28,37.77 24.19,37.62 23.95,37.1 23.32,36.4 23.1,36.42 22.95,36.42 22.75,36.36 mat=22.4,36.25
mat 20.35,37.3 19.25,39.35 18.78,40.2#otranto 17.6,41.8 15.9,43.05 14.2,44.3 13.2,45.05 13.33,45.48 13.52,45.6 trieste=13.72,45.63
mat 19.0,36.2 sic=14.95,36.3 12.6,37.05 11.45,37.35 tun=10.3,37.6 8.9,37.75 5,37.65 .6,36.95 -2,36.4 -4.4,36.05 gib=-5.55,35.95#cebelitarik -6.2,35.95 vin=-9.35,36.65 -9.85,38.6 -10,43.2 -6.1,48.75 -4.4,49.3 man=-2.4,49.9#mans .4,50.4 dov=1.46,51.03 2.3,51.5 hol=3.2,51.85 rotterdam=4.02,51.99
hol 4.1,52.9 5.2,53.65 7.4,54.05 8.5,53.98 9.05,53.88 hamburg=9.9,53.54
2.3,51.5 3.25,51.45 3.7,51.4 4.05,51.38 anvers=4.3,51.3
dov 1.75,51.5 1.75,51.85 felixstowe=1.36,51.93
man -.9,49.95 lehavre=.05,49.48
tun 9.9,38.1 sar=8.6,38.55 men=4.7,40.3 barselona=2.22,41.32
men 1.5,40.1 valensiya=-.25,39.44
sar 7.6,39.6 6.6,41.6 marsilya=5.3,43.25
mat 18.2,36.95 16,37.65 15.6,37.95 15.62,38.2 15.72,38.32 15.5,38.7 13,40.5 10.7,42.05 9.75,42.8 cenova=8.92,44.36
vin newyork=-73.95,40.45
gib -7.5,35.2 -12.2,29.6 -12.7,28.5 -17.6,24.5 -18.2,20.8 dak=-18.1,14.7 -33.9,-6.2 -34.2,-8.4 -37.6,-16.8 -40.9,-23.2 santos=-46.2,-24.1
dak -17.8,12 -13.9,7.7 -8.4,3.9 -4,4.2 -1.9,4.45 1.3,5.6 lagos=3.37,6.25
ae1 25.5,39.2 25.3,38.7 25.65,37.95 25.72,37.6 26.25,37.35 26.66,36.9 26.9,36.35 27.48,36.02 28.4,34.9 sai=32.35,31.45 32.31,31.1 32.32,30.6#suveys 32.42,30.3 32.56,29.95 32.62,29.6 33.05,28.8 33.65,27.95 34.5,27.15 36,25.1 cid=38.2,21.1 40.3,17 42.2,14.35 43.22,12.7#babulmendep 43.55,12.35 45.6,12.15 ade=51.5,13.1 54.4,13.3 72.6,7.75 77.6,7 80.6,5.6 85,5.75 94.6,6.15 97.3,5.6 99.8,3.9 101.1,2.7#malakka 102.7,1.7 103.45,1.17 sin=103.85,1.17 104.4,1.3 105.3,3 109.7,8 111.9,13.6 114.1,19.6 tay=117.3,22.4 119.6,24.7 121.3,26.9 dcd=122.75,30.3 122.4,31.1 sanghay=121.9,31.28
sin singapur=103.84,1.24
114.1,19.6 hongkong=114.22,22.12
28.4,34.9 iskenderiye=29.85,31.28
cid cidde=39.1,21.45
ade 54.4,14.2 58.6,18.9 60.2,22.4 59,24.6 57.7,25.25 57,25.85 56.8,26.35 56.5,26.58#hurmuz 56.05,26.45 55.6,26 dubai=55.1,25.3
ade 54.4,14.2 62,15.6 mumbai=72.75,18.85
dcd 125.4,32.7 126.6,32.9 127.8,33.8 128.9,34.75 busan=129.05,35.02
114.1,19.6 119.8,21.2 122.5,22.2 131,30 138.9,34.3 139.76,34.95 139.78,35.24 yokohama=139.74,35.42
`;
/* Karayolu ağı */
const KARA = `
istanbul=28.98,41.01 26.56,41.68 24.75,42.14 sofya=23.32,42.7 21.9,43.32 belgrad=20.46,44.8 budapeste=19.05,47.5 viyana=16.37,48.2 14.29,48.31 munih=11.58,48.14 stu=9.2,48.7 frankfurt=8.68,50.11 koln=6.96,50.94 rotterdam=4.3,51.95
belgrad 15.98,45.81 lju=14.5,46.05 trieste=13.8,45.63 12.3,45.5 milano=9.19,45.46 5.72,45.2 4.83,45.75 paris=2.35,48.86
lju 13.85,46.6 13.05,47.8 munih
stu 7.75,48.58 6.2,49.1 paris 1.95,50.9 1.3,51.12 londra=-.12,51.5
milano 8.9,44.45 7.3,43.75 marsilya=5.37,43.3 3.9,43.6 2.85,42.6 barselona=2.17,41.38 valensiya=-.37,39.47
viyana 16.6,49.2 prag=14.43,50.08
16.6,49.2 18.6,50.2 varsova=21.01,52.23
frankfurt 9.75,52.37 hamburg=9.99,53.55
26.56,41.68 25.95,43.85 bukres=26.1,44.43
istanbul 30.4,40.75 ankara=32.85,39.93 37.02,39.75 39.5,39.75 erz=41.27,39.9 42.7,41.1 43,41.65 tiflis=44.8,41.7 46.4,40.7 48.9,40.1 baku=49.87,40.4
ankara 34.1,38.4 35.33,37 37.38,37.06 40.2,37.2 42.57,37.15#habur 43.1,36.6 erbil=44.01,36.19 44.4,35.4 bagdat=44.37,33.31
erz 44.35,39.45 46.29,38.08 48.5,36.7 tahran=51.39,35.69 55,36.4 59.6,36.3 61.2,36.5 61.85,37.6 63.6,39.1 64.4,39.77 66.95,39.65 taskent=69.24,41.3 71.4,42.9 74.6,42.9 almati=76.9,43.24
`;
/* Demiryolu ağı: Orta Koridor ve Avrupa hattı */
const DEMIR = `
istanbul=28.98,41.01 30.5,39.78 ankara=32.85,39.93 35.5,38.75 37.02,39.75 39.5,39.75 41.27,39.9 43.1,40.6 tiflis=44.8,41.7 46.4,40.7 baku=49.55,39.98 50.4,41.6#hazar 51.2,43.6 55.15,45.3 61.1,46.75 67.7,47.8 73.1,46.9 74.9,44.5 almati=76.9,43.3 80.25,44.2 82.6,44.9 87.6,43.8 93.5,42.8 98.5,39.75 103.8,36.06 xian=108.94,34.27
istanbul 26.56,41.68 24.75,42.14 sofya=23.32,42.7 21.9,43.32 belgrad=20.46,44.8 budapeste=19.05,47.5 viyana=16.37,48.2 14.29,48.31 munih=11.58,48.14 9.2,48.7 frankfurt=8.68,50.11 koln=6.96,50.94
`;

function ag(metin) {
  const nokta = new Map(), kom = new Map();
  const anahtar = (s) => {
    const [govde, gecit] = s.split('#');
    let [ad, koor] = govde.includes('=') ? govde.split('=') : /^[a-z]/.test(govde) ? [govde, null] : [govde, govde];
    if (koor && !nokta.has(ad)) { nokta.set(ad, { k: koor.split(',').map(Number), gecit }); kom.set(ad, new Map()); }
    if (!nokta.has(ad)) throw new Error(`düğüm yok: ${ad}`);
    return ad;
  };
  for (const satir of metin.trim().split('\n')) {
    let once = null;
    for (const s of satir.trim().split(/\s+/)) {
      const ad = anahtar(s);
      if (once) { const u = km(nokta.get(once).k, nokta.get(ad).k); kom.get(once).set(ad, u); kom.get(ad).set(once, u); }
      once = ad;
    }
  }
  return { nokta, kom };
}
const AG = { deniz: ag(DENIZ), kara: ag(KARA), demir: ag(DEMIR) };

function enKisa({ nokta, kom }, a, b) {
  if (!nokta.has(a) || !nokta.has(b)) return null;
  const uz = new Map([[a, 0]]), once = new Map(), kapali = new Set();
  for (;;) {
    let n = null, m = Infinity;
    for (const [k, v] of uz) if (!kapali.has(k) && v < m) { m = v; n = k; }
    if (n === null) return null;
    if (n === b) break;
    kapali.add(n);
    for (const [k, u] of kom.get(n)) if (m + u < (uz.get(k) ?? Infinity)) { uz.set(k, m + u); once.set(k, n); }
  }
  const yol = [b];
  while (yol[0] !== a) yol.unshift(once.get(yol[0]));
  return { yol, km: uz.get(b) };
}

/* Köşeleri yuvarla: her köşede en çok R kadar geriden başlayan bir eğri */
function yuvarla(p, R) {
  const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], v = p[i], b = p[i + 1];
    const la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]);
    const ta = Math.min(.5, R / la), tb = Math.min(.5, R / lb);
    const s = [v[0] + (a[0] - v[0]) * ta, v[1] + (a[1] - v[1]) * ta], e = [v[0] + (b[0] - v[0]) * tb, v[1] + (b[1] - v[1]) * tb];
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * v[0] + t * t * e[0], u * u * s[1] + 2 * u * t * v[1] + t * t * e[1]]); }
  }
  o.push(p[p.length - 1]);
  return o;
}

/* Yol ağlarında düz parçaların toplamı gerçek yoldan kısadır; kat sayılar bilinen mesafelerle ayarlandı */
const KAT = { deniz: 1, kara: 1.13, demir: 1.19 };
const BELGELI = { 'demir:istanbul:xian': 8693 }; // T.C. Dışişleri Bakanlığı duyurusu, 2020
const OLCULEN = { 'kara:istanbul:munih': 1887, 'kara:istanbul:erbil': 1863, 'kara:istanbul:baku': 2206, 'kara:istanbul:taskent': 4709 }; // OSRM ile ölçüldü
const bellek = new Map();

export const modlar = (id) => ['deniz', 'kara', 'demir'].filter((m) => AG[m].nokta.has(id)).concat('hava');

export function rota(a, b, mod) {
  const kim = `${mod}:${a}:${b}`;
  if (bellek.has(kim)) return bellek.get(kim);
  const A = YER[a].slice(2, 4), B = YER[b].slice(2, 4);
  let n, uz, gecit = [];
  if (mod === 'hava') { n = buyukDaire(A, B, 60); uz = km(A, B); } else {
    const s = enKisa(AG[mod], a, b);
    if (!s) return null;
    const ham = s.yol.map((k) => AG[mod].nokta.get(k));
    gecit = ham.map((h, i) => h.gecit || (mod !== 'deniz' && i && i < ham.length - 1 && YER[s.yol[i]] ? s.yol[i] : null)).filter(Boolean);
    n = [];
    ham.forEach((h, i) => { if (!i) n.push(h.k); else n.push(...(km(ham[i - 1].k, h.k) > 700 ? buyukDaire(ham[i - 1].k, h.k, 120).slice(1) : [h.k])); });
    uz = BELGELI[kim] || OLCULEN[kim] || s.km * KAT[mod];
  }
  let p = n.map(([lo, la]) => [mx(lo), my(la)]);
  if (mod !== 'hava') p = yuvarla(p, { deniz: 1.1, kara: .5, demir: .55 }[mod] / 360);
  const u = [0];
  for (let i = 1; i < p.length; i++) u.push(u[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const r = { a, b, mod, p, u, boy: u[u.length - 1], km: uz, gecit, belgeli: kim in BELGELI, aci: kerteriz(A, B), kutu: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  bellek.set(kim, r);
  return r;
}

/* Rota üzerinde t (0..1) noktasının yeri ve yönü */
export function ustunde(r, t) {
  const h = Math.max(0, Math.min(1, t)) * r.boy;
  let a = 0, b = r.u.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; r.u[m] <= h ? (a = m) : (b = m); }
  const g = (h - r.u[a]) / (r.u[b] - r.u[a] || 1), p = r.p[a], q = r.p[b];
  return { x: p[0] + (q[0] - p[0]) * g, y: p[1] + (q[1] - p[1]) * g, yon: Math.atan2(q[1] - p[1], q[0] - p[0]), i: a };
}

const bicim = (n, dil) => n.toLocaleString(dil === 'en' ? 'en-GB' : 'tr-TR');
export function mesafe(r, dil) {
  const y = r.mod === 'deniz' ? Math.round(r.km / 1.852 / 50) * 50 : r.belgeli ? r.km : r.mod === 'hava' ? Math.round(r.km / 10) * 10 : Math.round(r.km / 50) * 50;
  return `${bicim(y, dil)} ${r.mod === 'deniz' ? (dil === 'en' ? 'nautical miles' : 'deniz mili') : 'km'}`;
}
export function uzerinden(r, dil) {
  const i = dil === 'en' ? 1 : 0;
  let g = r.gecit;
  if (r.mod === 'deniz' && g.length > 2) g = g.filter((k) => k !== 'canakkale' && k !== 'babulmendep');
  if (r.mod !== 'deniz' && g.length > 3) { const k = ['habur', 'hazar', 'viyana', 'baku', 'tiflis', 'belgrad', 'sofya', 'ankara'].filter((x) => g.includes(x)).slice(0, 3); g = g.filter((x) => k.includes(x)); }
  const ad = g.map((k) => (GECIT[k] || YER[k])[i]);
  if (!ad.length) return '';
  const son = ad.pop();
  const l = ad.length ? `${ad.join(', ')} ${i ? 'and' : 've'} ${son}` : son;
  return i ? `via ${l}` : `${l} üzerinden`;
}
