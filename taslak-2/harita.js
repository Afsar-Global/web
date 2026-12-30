// Haritanın sahnesi: kamera, rotalar, etiketler ve dereceli çerçeve.
import { kiyiOku, denizKur } from './deniz.js';
import { YER, GECIT, mx, my, boylam, enlem, ustunde } from './rotalar.js';

const MACENTA = '#a61e69', LACIVERT = '#06223f', MAVI = '#2b628a', MUREKKEP = '#1b2430';
const IGNE = new Path2D('M43.4 0 86.8 386 43.4 476.5 0 386Z'); // logodaki iğne
const sik = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const kar = (a, b, t) => a + (b - a) * t;
const icDis = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const icDis2 = (x) => (x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/* Deniz adları: [Türkçe, İngilizce, boylam, enlem, punto, en küçük S, en büyük S, eğim] */
const DENIZLER = [
  ['Atlas\nOkyanusu', 'Atlantic\nOcean', -40, 28, 20, 900, 5200, 0],
  ['Hint Okyanusu', 'Indian Ocean', 76, -9, 20, 1000, 7000, 0],
  ['Büyük\nOkyanus', 'Pacific\nOcean', 146, 23, 20, 1000, 5000, 0],
  ['Akdeniz', 'Mediterranean Sea', 17.9, 34.6, 21, 3600, 30000, 0],
  ['Karadeniz', 'Black Sea', 34.4, 43.35, 18, 3600, 40000, 0],
  ['Karadeniz', 'Black Sea', 28.95, 41.42, 20, 60000, 400000, 0],
  ['Adriyatik', 'Adriatic', 15.7, 42.95, 14, 8200, 60000, 40],
  ['Kuzey Denizi', 'North Sea', 3.3, 56.2, 17, 4400, 40000, 0],
  ['Biskay Körfezi', 'Bay of Biscay', -4.7, 45.35, 15, 7600, 40000, 0],
  ['Umman Denizi', 'Arabian Sea', 64.5, 18.2, 17, 1650, 14000, 0],
  ['Bengal\nKörfezi', 'Bay of\nBengal', 88.6, 15.4, 16, 1650, 12000, 0],
  ['Güney Çin\nDenizi', 'South China\nSea', 115.6, 13.2, 14, 2300, 12000, 0],
  ['Marmara Denizi', 'Sea of Marmara', 28.3, 40.74, 20, 40000, 200000, 0],
  ['İstanbul\nBoğazı', 'Bosphorus', 29.24, 41.17, 15, 60000, 400000, 0],
  ['Hazar\nDenizi', 'Caspian\nSea', 51.2, 38.9, 14, 3300, 40000, 0],
];
const ADIM = [30, 20, 10, 5, 2, 1, 1 / 2, 1 / 3, 1 / 6, 1 / 12, 1 / 30, 1 / 60];

/* van Wijk: önce uzaklaşan, sonra yaklaşan kamera yolu. a ve b = [x, y, genişlik] */
function ucus(a, b) {
  const r = 1.25, r2 = r * r, r4 = r2 * r2, dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy, w0 = a[2], w1 = b[2];
  if (d2 < 1e-13) { const s = Math.log(w1 / w0) / r; return { s: Math.abs(s), f: (t) => [a[0] + t * dx, a[1] + t * dy, w0 * Math.exp(r * t * s)] }; }
  const d = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d), b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d);
  const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), s = (q1 - q0) / r;
  return { s, f(t) { const c = Math.cosh(q0), u = w0 / (r2 * d) * (c * Math.tanh(r * t * s + q0) - Math.sinh(q0)); return [a[0] + u * dx, a[1] + u * dy, w0 * c / Math.cosh(r * t * s + q0)]; } };
}

export async function haritaKur({ kutu, cerceve, bosluk, azalt, dil, kamDegisti = () => {} }) {
  const suT = kutu.querySelector('.su'), czT = kutu.querySelector('.cizim'), ceT = cerceve.querySelector('canvas');
  const cz = czT.getContext('2d'), ce = ceT.getContext('2d');
  const veri = await kiyiOku(new URL('kiyi.bin', import.meta.url));
  const deniz = denizKur(suT, veri);
  await Promise.all(['italic 500 18px Besley', '600 15px "Sofia Sans"', '500 12px "Sofia Sans"'].map((f) => document.fonts.load(f, 'İğşçöüı'))).catch(() => {});

  let W = 0, H = 0, dpr = 1, bant = 22, oy = 1; // oy: yazı ve çizgi ölçeği
  let bos = { sol: 0, sag: 0, ust: 0, alt: 0 };
  const kam = { x: mx(20), y: my(44), S: 5200, ox: 0, oy: 0 };
  let u = null, hedef = null; // kamera uçuşu
  let etkin = [], giden = [], vurgu = null, ekler = [], kare = 0, son = 0, cizim = 0, dur = false, kirli = true, zaman = 0;

  /* --- kamera --- */
  const odak = () => ({ ox: (bos.sol + W - bos.sag) / 2, oy: (bos.ust + H - bos.alt) / 2 });
  function hedefle(k) {
    const gw = Math.max(120, W - bos.sol - bos.sag), gh = Math.max(120, H - bos.ust - bos.alt);
    const pay = k.pay ?? (W < 700 ? 34 : 64);
    const S = Math.min((gw - 2 * pay) / Math.max(1e-6, k.kutu[2] - k.kutu[0]), (gh - 2 * pay) / Math.max(1e-6, k.kutu[3] - k.kutu[1]), k.enCok ?? 26000);
    return { x: (k.kutu[0] + k.kutu[2]) / 2, y: (k.kutu[1] + k.kutu[3]) / 2, S: Math.max(S, W / 1.05 * .82), ...odak() };
  }
  function git(k, hemen) {
    hedef = k;
    const v = hedefle(k);
    if (hemen || azalt) { Object.assign(kam, v); u = null; kirli = true; iste(); return 0; }
    const y = ucus([kam.x, kam.y, 1000 / kam.S], [v.x, v.y, 1000 / v.S]);
    const sure = sik(y.s * 1050, 700, 2600);
    u = { t0: performance.now(), sure, f: y.f, a: { ox: kam.ox, oy: kam.oy }, v };
    iste();
    return sure;
  }

  /* Açılış: harita biraz uzaktan başlar, yerine süzülür */
  function acil(k) {
    git(k, true);
    if (azalt) return 0;
    const v = { ...kam }; kam.S *= .8;
    const y = ucus([kam.x, kam.y, 1000 / kam.S], [v.x, v.y, 1000 / v.S]);
    u = { t0: performance.now(), sure: 2400, f: y.f, a: { ox: kam.ox, oy: kam.oy }, v };
    return 700;
  }

  /* --- rotalar --- */
  function goster(liste, { hemen = false, ek = [] } = {}) {
    const simdi = performance.now();
    const ayni = (r) => liste.find((l) => l.r === r.r);
    for (const e of etkin) if (!ayni(e)) giden.push({ ...e, son: simdi });
    etkin = liste.map((l, i) => {
      const var_ = etkin.find((e) => e.r === l.r);
      if (var_) return Object.assign(var_, l);
      return { ...l, t0: simdi + (l.bekle ?? 0) + i * 130, sure: hemen || azalt ? 1 : l.sure ?? 1700, alfa: 1 };
    });
    ekler = ek;
    vurgu = null;
    gulYeri(liste.map((l) => l.r));
    iste();
  }
  /* --- pusula: rotanın ucunu örtmeyen köşeye geçer (geniş ekranda sağ üst, dar ekranda sol alt) --- */
  const gul = cerceve.querySelector('.gul');
  let gulKutu = [0, 0, 0, 0];
  function gulYeri(rotalar = []) {
    if (!hedef || !gul) return;
    const v = hedefle(hedef), b = gul.clientWidth, p = parseFloat(getComputedStyle(gul).right), dar = W < 880;
    const kose = [[W - p - b, H - p - b], dar ? [p, H - p - b] : [W - p - b, p]];
    const uc = rotalar.flatMap((r) => [[r.p[0], 9], [r.p[r.p.length - 1], 9], ...Array.from({ length: 81 }, (_, i) => { const q = ustunde(r, i / 80); return [[q.x, q.y], 1]; })]);
    const bedel = kose.map(([x, y]) => uc.reduce((s, [q, a]) => { const X = (q[0] - v.x) * v.S + v.ox, Y = (q[1] - v.y) * v.S + v.oy; const [mx_, my_] = dar ? [8, 8] : [34, 26]; return s + (X > x - mx_ && X < x + b + mx_ && Y > y - my_ && Y < y + b + my_ ? a : 0); }, 0));
    const n = bedel[1] < bedel[0] ? 1 : 0, [x, y] = kose[n];
    gul.style.translate = `${Math.round(x - kose[0][0])}px ${Math.round(y - kose[0][1])}px`;
    gulKutu = [x - 6, y - 6, x + b + 6, y + b + 6];
  }

  const px = (x) => (x - kam.x) * kam.S + kam.ox, py = (y) => (y - kam.y) * kam.S + kam.oy;

  function yol(e, t) {
    const { p, u: uz, boy } = e.r, h = boy * t;
    cz.beginPath(); cz.moveTo(px(p[0][0]), py(p[0][1]));
    let i = 1;
    for (; i < p.length && uz[i] <= h; i++) cz.lineTo(px(p[i][0]), py(p[i][1]));
    if (i < p.length) { const g = (h - uz[i - 1]) / (uz[i] - uz[i - 1] || 1); cz.lineTo(px(kar(p[i - 1][0], p[i][0], g)), py(kar(p[i - 1][1], p[i][1], g))); }
  }
  /* Her taşıma türünün haritadaki işareti farklı: deniz düz, kara çift, hava noktalı, demiryolu traversli */
  function hatCiz(e, t, alfa) {
    if (t <= 0) return;
    cz.save(); cz.globalAlpha = alfa; cz.lineJoin = 'round'; cz.lineCap = 'butt';
    yol(e, t);
    const k = Math.max(1, oy);
    cz.strokeStyle = 'rgba(255,255,255,.82)'; cz.lineWidth = (e.r.mod === 'hava' ? 5 : 7) * k; cz.stroke();
    cz.strokeStyle = MACENTA;
    if (e.r.mod === 'deniz') { cz.lineWidth = 2.6 * k; cz.stroke(); }
    if (e.r.mod === 'kara') { cz.lineWidth = 5 * k; cz.stroke(); cz.strokeStyle = '#fff'; cz.lineWidth = 1.7 * k; cz.stroke(); }
    if (e.r.mod === 'hava') { cz.lineCap = 'round'; cz.lineWidth = 3 * k; cz.setLineDash([.1, 7 * k]); cz.stroke(); }
    if (e.r.mod === 'demir') { cz.lineWidth = 1.8 * k; cz.stroke(); cz.lineWidth = 8 * k; cz.setLineDash([1.7 * k, 8 * k]); cz.stroke(); }
    cz.restore();
  }
  function igneCiz(x, y, aci, boy, alfa = 1) {
    const k = boy / 476.5;
    cz.save(); cz.globalAlpha = alfa; cz.translate(x, y); cz.rotate(aci + Math.PI / 2); cz.scale(k, k); cz.translate(-43.4, -255);
    cz.lineJoin = 'round'; cz.lineWidth = 5.5 / k; cz.strokeStyle = '#fff'; cz.stroke(IGNE); cz.fillStyle = LACIVERT; cz.fill(IGNE); cz.restore();
  }

  /* --- etiketler --- */
  let dolu = [], iz = []; // iz: rotaların ekrandaki örnek noktaları
  const izSay = (r) => { let n = 0; for (const [x, y] of iz) if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) n++; return n; };
  const cakis = (r) => dolu.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
  function etiket(ad, x, y, yon, { boy: boy0 = 15, kalin = 600, renk = MUREKKEP, ara = 9, zorla = false, aile = '"Sofia Sans"', egik = false, alfa = 1 } = {}) {
    const boy = boy0 * oy;
    cz.font = `${egik ? 'italic ' : ''}${kalin} ${boy}px ${aile}, sans-serif`;
    const w = cz.measureText(ad).width, h = boy;
    let en = null, enaz = zorla ? 1e9 : 900;
    [yon, ...['sag', 'sol', 'ust', 'alt'].filter((k) => k !== yon)].forEach((k, sira) => {
      const X = k === 'sag' ? x + ara : k === 'sol' ? x - ara - w : x - w / 2, Y = k === 'ust' ? y - ara - h * .28 : k === 'alt' ? y + ara + h * .8 : y + h * .34;
      const r = [X - 3, Y - h * .86, X + w + 3, Y + h * .3];
      const bedel = (cakis(r) ? 1000 : 0) + (r[2] > W - bant - 4 || r[0] < Math.max(bant + 3, bos.sol - 60) || r[1] < bant + 2 || r[3] > H - bant - 2 ? 1000 : 0) + izSay(r) * 12 + (sira ? 14 + sira : 0);
      if (bedel < enaz) { enaz = bedel; en = { X, Y, r }; }
    });
    if (!en) return false;
    const { X, Y } = en;
    dolu.push(en.r);
    cz.globalAlpha = alfa; cz.lineJoin = 'round'; cz.lineWidth = 4; cz.strokeStyle = 'rgba(255,255,255,.86)'; cz.strokeText(ad, X, Y); cz.fillStyle = renk; cz.fillText(ad, X, Y); cz.globalAlpha = 1;
    return true;
  }
  const nokta = (x, y, r, dis = LACIVERT) => { cz.beginPath(); cz.arc(x, y, r, 0, 7); cz.fillStyle = '#fff'; cz.fill(); cz.lineWidth = 2; cz.strokeStyle = dis; cz.stroke(); };
  const ic = (x, y, p = 40) => x > -p && x < W + p && y > -p && y < H + p;

  const adimSec = (enAz) => ADIM.findLast((a) => a / 360 * kam.S >= enAz) ?? 30;

  function cizimCiz(simdi) {
    const i = dil() === 'en' ? 1 : 0, kucuk = W < 700;
    cz.setTransform(dpr, 0, 0, dpr, 0, 0); cz.clearRect(0, 0, W, H);
    // enlem ve boylam çizgileri
    const adim = adimSec(kucuk ? 70 : 118), sol = boylam(kam.x - kam.ox / kam.S), sag = boylam(kam.x + (W - kam.ox) / kam.S), ust = enlem(kam.y - kam.oy / kam.S), alt = enlem(kam.y + (H - kam.oy) / kam.S);
    cz.beginPath();
    for (let l = Math.ceil(sol / adim); l * adim <= sag; l++) { const x = Math.round(px(mx(l * adim))) + .5; cz.moveTo(x, 0); cz.lineTo(x, H); }
    for (let l = Math.ceil(Math.max(-80, alt) / adim); l * adim <= Math.min(84, ust); l++) { const y = Math.round(py(my(l * adim))) + .5; cz.moveTo(0, y); cz.lineTo(W, y); }
    cz.strokeStyle = 'rgba(6,34,63,.15)'; cz.lineWidth = 1; cz.stroke();

    dolu = [gulKutu]; iz = [];
    // rotalar
    giden = giden.filter((e) => simdi - e.son < 260);
    for (const e of giden) hatCiz(e, sik((e.son - e.t0) / e.sure), 1 - (simdi - e.son) / 260);
    const sirali = [...etkin].sort((a, b) => (a.r === vurgu) - (b.r === vurgu));
    for (const e of sirali) { const t = icDis2(sik((simdi - e.t0) / e.sure)); hatCiz(e, t, vurgu && e.r !== vurgu ? .16 : 1); }

    for (const e of etkin) if (!vurgu || e.r === vurgu) { const n = Math.min(260, Math.ceil(e.r.boy * kam.S / 6)); for (let j = 0; j <= n; j++) { const q = ustunde(e.r, j / n); iz.push([px(q.x), py(q.y)]); } }

    // yerler
    const yerler = new Map();
    for (const e of etkin) {
      const t = sik((simdi - e.t0) / e.sure), sonuk = vurgu && e.r !== vurgu;
      yerler.set(e.r.a, { o: 3, t: 1 });
      if (!yerler.has(e.r.b) || !sonuk) yerler.set(e.r.b, { o: 2, t: sik((t - .86) / .14), sonuk });
      if (e.r.mod !== 'deniz' && e.r.mod !== 'hava' && !sonuk) for (const g of e.r.gecit) if (!yerler.has(g) && !GECIT[g]) yerler.set(g, { o: 1, t: sik((t - .5) / .3) });
    }
    const L = [...yerler].map(([id, v]) => ({ id, v, y: YER[id], x: px(mx(YER[id][2])), k: py(my(YER[id][3])) })).filter((q) => ic(q.x, q.k)).sort((a, b) => b.v.o - a.v.o);
    for (const q of L) { cz.globalAlpha = q.v.sonuk ? .25 : q.v.t; q.v.o === 3 ? (nokta(q.x, q.k, 6.5), cz.beginPath(), cz.arc(q.x, q.k, 2.4, 0, 7), cz.fillStyle = LACIVERT, cz.fill()) : nokta(q.x, q.k, q.v.o === 2 ? 4.2 : 2.8, q.v.o === 2 ? MACENTA : LACIVERT); cz.globalAlpha = 1; dolu.push([q.x - 7, q.k - 7, q.x + 7, q.k + 7]); }
    for (const q of L) if (q.v.t > 0 && !q.v.sonuk) etiket(q.y[i], q.x, q.k, q.y[4], { boy: q.v.o === 3 ? 17 : q.v.o === 2 ? 16 : 13, kalin: q.v.o === 1 ? 500 : 700, renk: q.v.o === 1 ? '#3c4d5e' : LACIVERT, ara: q.v.o === 1 ? 8 : 12, alfa: q.v.t, zorla: q.v.o === 3 && etkin.length > 0 });
    // sahneye özgü yerler (Marmara)
    for (const q of ekler) { const x = px(mx(q.k[0])), y = py(my(q.k[1])); if (!ic(x, y)) continue; nokta(x, y, q.ana ? 6 : 4, q.ana ? MACENTA : LACIVERT); dolu.push([x - 7, y - 7, x + 7, y + 7]); }
    for (const q of ekler) { const x = px(mx(q.k[0])), y = py(my(q.k[1])); if (ic(x, y)) etiket((kucuk && q.kisa) || q.ad[i], x, y, q.yon, { boy: q.ana ? 18 : 15, kalin: q.ana ? 700 : 600, renk: q.ana ? MACENTA : LACIVERT, ara: 12, zorla: true }); }
    // geçitler: yalnızca tek rota açıkken
    if (etkin.length === 1 && etkin[0].r.mod === 'deniz' && kam.S > 1900) for (const g of etkin[0].r.gecit) { const [t, en, lo, la, yon] = GECIT[g]; const x = px(mx(lo)), y = py(my(la)); if (ic(x, y, -20) && Math.hypot(x - px(mx(28.98)), y - py(my(41.01))) > 46) etiket(i ? en.replace(/^the (Strait of )?/, '') : t, x, y, yon, { boy: 14, kalin: 500, renk: MACENTA, ara: 10, aile: 'Besley', egik: true, alfa: sik((simdi - etkin[0].t0) / etkin[0].sure * 1.4 - .3) }); }
    // deniz adları
    for (const [tr, en, lo, la, boy, s0, s1, egim] of DENIZLER) {
      if (kam.S < s0 || kam.S > s1) continue;
      const a = sik(Math.min(Math.log2(kam.S / s0), Math.log2(s1 / kam.S)) * 5), x = px(mx(lo)), y = py(my(la));
      if (!ic(x, y, -30)) continue;
      const sat = (i ? en : tr).split('\n'), b = boy * (kucuk ? .8 : oy);
      cz.font = `italic 500 ${b}px Besley, serif`; if ('letterSpacing' in cz) cz.letterSpacing = `${b * .05}px`;
      const w = Math.max(...sat.map((q) => cz.measureText(q).width)), h = b * 1.16 * sat.length;
      const r = egim ? [x - w * .36, y - w * .36, x + w * .36, y + w * .36] : [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      if (!cakis(r) && r[2] < W - bant - 6 && r[0] > Math.max(bant + 4, bos.sol - 70) && r[1] > bant + 4 && r[3] < H - bant - 4 && izSay(r) < 5) {
        dolu.push(r); cz.save(); cz.translate(x, y); cz.rotate(egim * Math.PI / 180); cz.textAlign = 'center'; cz.globalAlpha = a; cz.fillStyle = MAVI; cz.strokeStyle = 'rgba(247,251,252,.9)'; cz.lineWidth = 4; cz.lineJoin = 'round';
        sat.forEach((q, n) => { const Y = (n - (sat.length - 1) / 2) * b * 1.16 + b * .33; cz.strokeText(q, 0, Y); cz.fillText(q, 0, Y); }); cz.restore();
      }
      if ('letterSpacing' in cz) cz.letterSpacing = '0px';
    }
    // yük: iğne, rotanın ucunda; vardıktan sonra yolu yeniden, ağır ağır geçer
    for (const e of sirali) {
      const g = simdi - e.t0; if (g < 0) continue;
      const sonuk = vurgu && e.r !== vurgu; if (sonuk) continue;
      const t = icDis2(sik(g / e.sure)), bek = 1400, tur = e.tur ?? 17000;
      let k = t, al = 1;
      if (azalt) k = .62;
      else if (g > e.sure + bek) { const s = g - e.sure - bek, f = ((s + (e.faz ?? 0) * tur) % (tur + bek)) / tur; if (f > 1) k = 1; else { k = f; al = sik(Math.min(f * 14, s / 600)); } }
      if (e.r.boy * kam.S < 40) continue;
      const q = ustunde(e.r, sik(k, .0005, .9995)); igneCiz(px(q.x), py(q.y), q.yon, kucuk ? 25 : (etkin.length > 1 ? 27 : 33) * oy, al);
    }
  }

  /* --- dereceli çerçeve --- */
  function cerceveCiz() {
    const i = dil() === 'en' ? 1 : 0, kucuk = bant < 16, B = bant;
    ce.setTransform(dpr, 0, 0, dpr, 0, 0); ce.clearRect(0, 0, W, H);
    ce.fillStyle = '#fff'; ce.beginPath(); ce.rect(0, 0, W, H); ce.rect(B, B, W - 2 * B, H - 2 * B); ce.fill('evenodd');
    ce.strokeStyle = LACIVERT; ce.fillStyle = LACIVERT;
    ce.lineWidth = kucuk ? 1.2 : 2; ce.strokeRect(ce.lineWidth / 2, ce.lineWidth / 2, W - ce.lineWidth, H - ce.lineWidth);
    ce.lineWidth = 1; ce.strokeRect(B - .5, B - .5, W - 2 * B + 1, H - 2 * B + 1);
    const z = kucuk ? 4 : 5, zi = B - 1 - z; // zebra şeridi
    ce.strokeRect(zi - .5, zi - .5, W - 2 * zi + 1, H - 2 * zi + 1);
    const ad = adimSec(kucuk ? 22 : 30), et = adimSec(92);
    const sol = boylam(kam.x - kam.ox / kam.S), sag = boylam(kam.x + (W - kam.ox) / kam.S), ust = enlem(kam.y - kam.oy / kam.S), alt = enlem(kam.y + (H - kam.oy) / kam.S);
    const kX = (x) => sik(x, B, W - B), kY = (y) => sik(y, B, H - B);
    for (let l = Math.floor(sol / ad); l * ad <= sag; l++) if (((l % 2) + 2) % 2) { const a = kX(px(mx(l * ad))), b = kX(px(mx((l + 1) * ad))); ce.fillRect(a, zi, b - a, z); ce.fillRect(a, H - zi - z, b - a, z); }
    for (let l = Math.floor(Math.max(-80, alt) / ad); l * ad <= Math.min(84, ust); l++) if (((l % 2) + 2) % 2) { const a = kY(py(my((l + 1) * ad))), b = kY(py(my(l * ad))); ce.fillRect(zi, a, z, b - a); ce.fillRect(W - zi - z, a, z, b - a); }
    if (kucuk) return;
    const derece = (v, yon) => { if (yon !== 'KG' && yon !== 'NS') v = ((v + 180) % 360 + 360) % 360 - 180; const m = Math.abs(v), d = Math.floor(m + 1e-6), dk = Math.round((m - d) * 60); return `${d}°${dk ? `${String(dk).padStart(2, '0')}′` : ''}${m < 1e-6 ? '' : yon[v < 0 ? 1 : 0]}`; };
    ce.font = '500 11px "Sofia Sans", sans-serif'; ce.textAlign = 'center'; ce.textBaseline = 'middle'; ce.fillStyle = '#33475b';
    const yy = (zi + 2) / 2 + .5;
    for (let l = Math.ceil(sol / et); l * et <= sag; l++) { const x = px(mx(l * et)); if (x < B + 24 || x > W - B - 24) continue; const s = derece(l * et, i ? 'EW' : 'DB'); ce.fillText(s, x, yy); ce.fillText(s, x, H - yy); }
    for (let l = Math.ceil(Math.max(-80, alt) / et); l * et <= Math.min(84, ust); l++) { const y = py(my(l * et)); if (y < B + 24 || y > H - B - 24) continue; const s = derece(l * et, i ? 'NS' : 'KG'); for (const [x, a] of [[yy, -1], [W - yy, 1]]) { ce.save(); ce.translate(x, y); ce.rotate(a * Math.PI / 2); ce.fillText(s, 0, 0); ce.restore(); } }
  }

  /* --- döngü --- */
  function dongu(simdi) {
    kare = 0;
    const dt = son ? sik((simdi - son) / 1000, 0, .1) : 0; son = simdi; zaman += dt;
    let hareket = kirli;
    if (u) {
      const t = sik((simdi - u.t0) / u.sure), e = icDis(t), [x, y, w] = u.f(e);
      Object.assign(kam, { x, y, S: 1000 / w, ox: kar(u.a.ox, u.v.ox, e), oy: kar(u.a.oy, u.v.oy, e) });
      if (t >= 1) { Object.assign(kam, u.v); u = null; }
      hareket = true;
    }
    if (hareket) { cerceveCiz(); kamDegisti(kam); }
    // deniz çok yavaş kımıldar; kamera dururken saniyede 30 kare yeter
    if (hareket || simdi - cizim > 30) { deniz.ciz(kam, azalt ? 0 : zaman); cizimCiz(simdi); cizim = simdi; }
    kirli = false;
    const suren = u || giden.length || etkin.some((e) => simdi - e.t0 < e.sure + 80);
    if (!dur && (!azalt || suren)) iste();
  }
  function iste() { if (!kare) kare = requestAnimationFrame(dongu); }

  function olc() {
    const r = kutu.getBoundingClientRect(); if (!r.width || !r.height) return;
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); if (W * H * dpr * dpr > 5e6) dpr = Math.sqrt(5e6 / (W * H));
    for (const t of [suT, czT, ceT]) { t.width = Math.round(W * dpr); t.height = Math.round(H * dpr); }
    bant = W < 880 ? 11 : 24; oy = W < 880 ? .94 : sik(W / 1420, 1, 1.28);
    bos = bosluk(W, H, bant);
    deniz.boyutla(W, H, dpr);
    if (hedef) { const v = hedefle(hedef); if (u) { u.v = v; } else Object.assign(kam, v); } else Object.assign(kam, odak());
    gulYeri(etkin.map((e) => e.r));
    kirli = true; iste();
  }
  new ResizeObserver(olc).observe(kutu);
  olc();

  return {
    git, acil, goster, olc, gulYeri,
    vurgula(r) { vurgu = r; kirli = true; iste(); },
    bosDegis() { bos = bosluk(W, H, bant); },
    durdur(v) { if (dur === v) return; dur = v; if (!v) { son = 0; iste(); } },
    yenile() { kirli = true; iste(); },
    get kam() { return kam; },
  };
}
