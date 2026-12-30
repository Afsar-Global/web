import { dilKur, dil } from '../ortak/dil.js';

const kok = document.documentElement, sec = (s, k = document) => k.querySelector(s), hep = (s, k = document) => [...k.querySelectorAll(s)];
const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches, dar = matchMedia('(max-width: 899.98px)'), darMi = () => dar.matches;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
dilKur();

/* ---------- kaydırma → zaman çizgisi ---------- */
const sahneler = hep('[data-z]').map((e) => ({ e, z: +e.dataset.z })), pafta = sec('#pafta'), form = sec('#form');
let O = [], pUst = 0, pAlt = 0, S = null, yan = 0, Zy = 0;
function olc() {
  const h = innerHeight; O = sahneler.map((s) => { const r = s.e.getBoundingClientRect(); return { ...s, ust: r.top + scrollY, sure: Math.max(1, r.height - h) }; });
  /* telefonda kamera, metnin üstünde kalan boşluğa ortalanır */
  for (const o of O) { const y = sec('.yazi', o.e), t = o.z === 7 ? h * .4 : y.offsetTop - 18; o.orta = 1 - (64 + t + 14) / (sec('.maket').offsetHeight || h); if (o.z < 7) o.e.style.setProperty('--yh', `${h - t}px`); }
  const p = pafta.getBoundingClientRect(); pUst = p.top + scrollY; pAlt = pUst + p.height;
}
function zBul(y) {
  const h = innerHeight;
  if (y > (pUst + pAlt - h) / 2) { const f = O[7]; return 7 + (darMi() ? .25 : .5 * kis((y - f.ust) / f.sure)); }
  for (let i = 6; i >= 0; i--) { const o = O[i]; if (y >= o.ust) { const b = o.ust + o.sure; return y < b ? i + .5 * (y - o.ust) / o.sure : i === 6 ? 6.499 : i + .5 + .5 * (y - b) / Math.max(1, O[i + 1].ust - b); } }
  return 0;
}
/* sahnenin metni ancak kamera yerleşince görünür */
const nav = hep('.ust-nav a'), ust = sec('#ust'), anahtar = sec('.anahtar'), yukNokta = sec('.ap-yuk'), isaret = sec('.isaret'), hat = sec('path', isaret), uc = sec('circle', isaret);
const PLAN = [[-20, 17], [-20, 17], [400, -283], [-35, -250], [-52, -321], [-303, -152], [-303, -152]];
/* işaret çizgisinin konteynerde değdiği yer */
const UC = [[-6.1, 2.4, 1.22], [-6.1, 2.2, 1.22], [6.1, 2.4, -1.22], [-4.6, 2.5, 1.22], [-91.81, 6.4, -350.21, 1], [-6.1, 2.5, 0]];
let acik = -1, ortulu = false;
function guncelle() {
  const z = S && !azalt ? S.Z : Zy, i = Math.min(7, Math.floor(z + .1)), f = z - i, g = ortulu || (S && S.ucuyor) ? -1 : f >= -.1 && f < (i === 7 ? 9 : .57) ? i : -1;
  if (g !== acik) { if (acik >= 0) O[acik].e.classList.remove('acik'); if (g >= 0) O[g].e.classList.add('acik'); acik = g; anahtar.classList.toggle('acik', g > 0 && g < 6); }
  if (S) { const [x, zz] = S.yer; yukNokta.setAttribute('transform', `translate(${x.toFixed(1)} ${zz.toFixed(1)})`); } else { const [x, zz] = PLAN[Math.min(6, Math.round(z))]; yukNokta.setAttribute('transform', `translate(${x} ${zz})`); }
  /* metnin rafından yüke uzanan işaret çizgisi */
  const raf = g >= 0 && g < 6 && S?.geldi ? sec('.raf', O[g].e) : null, p = raf && (UC[g].length > 3 ? S.ekran(UC[g]) : S.nokta(UC[g])); let iyi = false;
  if (p) {
    const r = raf.getBoundingClientRect(), t = sec('h1,h2', O[g].e), y = Math.round(darMi() ? t.getBoundingClientRect().top - 15 : r.top) + .5, w = innerWidth, h = innerHeight, en = darMi() ? r.width : Math.min(r.width, Math.max(metinEni(t), metinEni(sec('p', O[g].e))) + 10);
    let a = r.left, b = r.left + en; if (p[0] < (a + b) / 2) [a, b] = [b, a];
    if (darMi()) { a = r.left; b = kis(p[0], r.left + 24, r.right) ; }
    iyi = p[0] > 8 && p[0] < w - 8 && p[1] > 70 && p[1] < h - 8 && r.top > 60;
    if (iyi) { hat.setAttribute('d', `M${a.toFixed(1)} ${y}H${b.toFixed(1)}L${p[0].toFixed(1)} ${p[1].toFixed(1)}`); uc.setAttribute('cx', p[0].toFixed(1)); uc.setAttribute('cy', p[1].toFixed(1)); }
  }
  isaret.classList.toggle('acik', iyi);
}
const enler = new WeakMap(); function metinEni(e) { let v = enler.get(e); if (!v || v.w !== e.clientWidth || v.t !== e.textContent) { const r = document.createRange(); r.selectNodeContents(e); v = { w: e.clientWidth, t: e.textContent, en: r.getBoundingClientRect().width }; enler.set(e, v); } return v.en; }

let ustRenk = null, simdi = '';
function kaydir(ani) {
  const y = scrollY, h = innerHeight, z = zBul(y), t = z >= 7 ? 1 : 0; Zy = z;
  if (S) { if (t !== yan || ani === 'atla') { S.atla(z); if (t !== yan && !boyandi) S.boya(t ? formDeger() : null); } else S.hedef(z, ani === true); }
  ortulu = y >= pUst && y <= pAlt - h; S?.durdur(ortulu);
  yan = t;
  const k = y + 38 >= pUst && y + 38 < pAlt; if (k !== ustRenk) { ust.classList.toggle('kagitta', k); ustRenk = k; }
  const s = y > O[7].ust + O[7].sure + h * .3 ? 'iletisim' : k && y + h * .5 > biz.offsetTop + pUst ? 'biz' : !k && z > .7 && z < 6.7 ? O[Math.min(6, Math.round(z - .12))].e.id : ''; if (s !== simdi) { simdi = s; for (const a of nav) a.hash === '#' + s && s ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }
  if (!S || azalt || ortulu) guncelle();
  resimSec(z);
}
const biz = sec('#biz');

/* menü ve sayfa içi bağlantılar: ara sahneleri gezdirmeden doğrudan geçer */
const menuDugme = sec('.menu-dugme'), menu = (a) => { kok.classList.toggle('menu-acik', a); menuDugme.setAttribute('aria-expanded', String(a)); };
menuDugme.addEventListener('click', () => menu(!kok.classList.contains('menu-acik')));
addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menu(false); menuDugme.focus(); } });
matchMedia('(min-width: 1100.02px)').addEventListener('change', () => menu(false));
function git(id, ani = true) {
  const e = document.getElementById(id); if (!e) return; olc(); const o = O.find((q) => q.e === e), h = e.getBoundingClientRect().top + scrollY;
  scrollTo({ top: Math.round(o && o.z < 7 ? o.ust + (o.z ? o.sure * (o.z === 5 ? .88 : .3) : 0) : id === 'iletisim' ? kok.scrollHeight : id === 'biz' ? sec('h2', e).getBoundingClientRect().top + scrollY - ust.offsetHeight - 40 : h), behavior: 'instant' }); kaydir(ani);
}
document.addEventListener('click', (o) => {
  const a = o.target.closest('a[href^="#"]'); if (!a || o.ctrlKey || o.metaKey) return; const id = a.hash.slice(1), e = document.getElementById(id); if (!e) return;
  o.preventDefault(); menu(false); git(id); history.replaceState(null, '', id === 'ana' ? location.pathname + location.search : a.hash);
  if (id === 'teklif') setTimeout(() => form.nereye.focus({ preventScroll: true }), azalt ? 0 : 350); else { e.tabIndex = -1; e.focus({ preventScroll: true }); }
});

/* ---------- hacim ölçer ---------- */
const NS = 'http://www.w3.org/2000/svg', hacim = sec('#hacim-sec'), araclar = hep('.araclar figure').map((f) => {
  const g = sec('.kutular', f), { x, y, w, h } = Object.fromEntries(['x', 'y', 'w', 'h'].map((k) => [k, +g.dataset[k]])), n = +f.dataset.sut, bw = w / n, bh = h / 2, L = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const r = document.createElementNS(NS, 'rect'); for (const [k, v] of [['x', x + i * bw + 2], ['y', y - (j + 1) * bh + (j ? 8 : 2)], ['width', bw - 4], ['height', bh - (j ? 10 : 4)]]) r.setAttribute(k, v.toFixed(1)); g.append(r); L.push(r); }
  return { f, L, kap: +f.dataset.kap };
});
const SONUC = [[14, 'Parsiyel uygun: konteyneri başka yüklerle paylaşır, yalnızca kapladığınız yeri ödersiniz.', 'Go for a shared container: you split it with other cargo and pay only for the space you use.'], [28, '20’lik bir konteynere sığar.', 'Fits in a 20 ft container.'], [58, '40’lık bir konteynere sığar.', 'Fits in a 40 ft container.'], [68, 'Yüksek tavanlı 40’lık konteynere ya da tıra sığar.', 'Fits in a 40 ft high-cube container or a truck.'], [90, '13,6 metrelik tıra sığar.', 'Fits in a 13.6 m trailer.']];
function hacimYaz() {
  const v = +hacim.value, en = dil() === 'en', s = SONUC.find((q) => v <= q[0]); sec('#hacim-yaz').textContent = `${v} m³`; hacim.setAttribute('aria-valuetext', `${v} m³`); sec('#hacim-sonuc').textContent = s[en ? 2 : 1];
  for (const a of araclar) { const n = v > a.kap ? a.L.length : Math.max(1, Math.round(v / a.kap * a.L.length)); a.L.forEach((r, i) => r.classList.toggle('var', i < n)); a.f.classList.toggle('sigmaz', v > a.kap); }
}
hacim.addEventListener('input', hacimYaz);
sec('#hacim-teklif').addEventListener('click', () => { form.yuk.value = `${hacim.value} m³`; boyandi = true; boyaYaz(); });

/* ---------- yıl cetveli ---------- */
const yil = new Date().getFullYear(), yas = sec('#yas'); sec('#bugun').textContent = yil; const yasYaz = () => { yas.textContent = `${yil - 1967} ${dil() === 'en' ? 'years' : 'yıl'}`; };
const cetvel = sec('.cetvel'); new IntersectionObserver((l, g) => { if (l.some((q) => q.isIntersecting)) { cetvel.classList.add('acik'); g.disconnect(); } }, { rootMargin: '0px 0px -18% 0px' }).observe(cetvel);

/* ---------- form: yazılan, konteynerin üstünde ---------- */
let boyandi = false, bz = 0; const formDeger = () => ({ nereden: form.nereden.value.trim(), nereye: form.nereye.value.trim(), yuk: form.yuk.value.trim(), kim: form.ad.value.trim() });
const boyaYaz = () => { cancelAnimationFrame(bz); bz = requestAnimationFrame(() => S?.boya(formDeger())); };
const zorunlu = ['nereden', 'nereye', 'yuk', 'ad', 'ulasim'].map((n) => form.elements[n]), denetle = (e) => { const i = !!e.value.trim(); e.closest('.alan').classList.toggle('yanlis', !i); e.setAttribute('aria-invalid', String(!i)); i ? e.removeAttribute('aria-describedby') : e.setAttribute('aria-describedby', `${e.id}-h`); return i; };
form.addEventListener('input', (o) => { boyandi = true; boyaYaz(); if (o.target.closest('.yanlis')) denetle(o.target); });
const tamam = sec('.form-tamam');
form.addEventListener('submit', (o) => {
  o.preventDefault(); const k = zorunlu.filter((e) => !denetle(e)); if (k.length) { k[0].focus(); return; }
  const v = formDeger(); sec('.ozet').textContent = `${v.nereden} – ${v.nereye}, ${v.yuk}`; form.hidden = true; tamam.hidden = false; tamam.focus({ preventScroll: true }); if (darMi()) sec('#teklif').scrollIntoView({ block: 'start', behavior: azalt ? 'instant' : 'smooth' }); S?.kaldir(true); olc();
});
sec('.metin-dugme').addEventListener('click', () => { form.reset(); boyandi = false; form.hidden = false; tamam.hidden = true; S?.kaldir(false); boyaYaz(); form.nereye.focus(); olc(); });

/* ---------- WebGL yoksa hazır kareler ---------- */
let resimler = null;
function yedek() {
  if (resimler) return; const k = sec('.maket'); resimler = sahneler.map((s) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.dataset.k = s.z; k.append(i); return i; }); sec('canvas', k).remove(); S = null; kok.classList.add('hazir', 'yedek'); resimSec(Zy); guncelle();
}
function resimSec(z) { if (!resimler) return; const n = Math.min(7, Math.round(z - .001)); resimler.forEach((r, i) => { if (Math.abs(i - n) <= 1 && !r.src) r.src = `kare/${i}${darMi() ? '-tel' : ''}.webp`; r.classList.toggle('goster', i === n); }); }

/* ---------- başlat ---------- */
document.addEventListener('dil', () => { hacimYaz(); yasYaz(); S?.yazilar(); requestAnimationFrame(() => { olc(); kaydir(); }); });
hacimYaz(); yasYaz(); olc(); O[0].e.classList.add('acik'); acik = 0;
addEventListener('scroll', () => kaydir(), { passive: true });
new ResizeObserver(() => { olc(); S?.boyut(); kaydir(); }).observe(document.body);
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (o) => S?.fare(o.clientX / innerWidth * 2 - 1, o.clientY / innerHeight * 2 - 1), { passive: true });
if (location.hash) git(location.hash.slice(1), false);
(async () => {
  try {
    if (new URLSearchParams(location.search).has('kare')) throw new Error('hazır kareler istendi');
    const { sahneKur } = await import('./sahne.js'), s = await sahneKur({ tuval: sec('.maket canvas'), azalt, darMi, dil });
    s.kareSonu = guncelle; s.koptu = yedek; s.orta = (i) => O[i].orta; S = s; window.__maket = s; olc(); yan = zBul(scrollY) >= 7 ? 1 : 0; const z = zBul(scrollY); if (z > .2 || azalt) s.atla(z); if (yan) boyaYaz(); s.ac(); if (azalt) { s.hedef(z); s.boyut(); } kok.classList.add('hazir'); kaydir();
  } catch (h) { console.info(h.message); yedek(); }
})();
