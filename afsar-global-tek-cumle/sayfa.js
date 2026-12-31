import { dilKur, dil } from '../ortak/dil.js';
import { waLink, postaLink, mesaiKur, ekli } from '../ortak/ortak.js';
import { coz, YERLER } from './coz.js';
import { sahneKur, TANIM, tirCiz, YERI, palet } from './sahne.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], kok = document.documentElement, azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bekle = (ms) => new Promise((z) => setTimeout(z, ms)), en = () => dil() === 'en', kacis = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
document.body.insertAdjacentHTML('afterbegin', TANIM);

/* asfalt ve balast dokusu: küçük bir gürültü karesi */
{ const t = document.createElement('canvas'); t.width = t.height = 160; const g = t.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = Math.random() * 22; } g.putImageData(d, 0, 0); kok.style.setProperty('--doku', `url(${t.toDataURL()})`); }

const form = $('#form'), alan = $('#cumle'), boya = $('#boya'), G = { den: $('#den'), e: $('#e'), yuk: $('#yuk'), yol: $('#yol') }, gonder = $('#gonder'), posta = $('#posta'), aciklama = $('#aciklama'), dur = $('#dur');
const ORNEK = { tr: ['Bursa’dan Hamburg’a 12 palet tekstil', 'Şanghay’dan İzmir’e 3 konteyner ayakkabı', 'Eskişehir’den Londra’ya acil 400 kg yedek parça', 'Mersin’den Taşkent’e 2 konteyner makine'], en: ['12 pallets of textiles from Bursa to Hamburg', '3 containers of shoes from Shanghai to Izmir', 'Urgent, 400 kg of spare parts from Eskişehir to London', '2 containers of machinery from Mersin to Tashkent'] };
const sahne = sahneKur($('#yolSahne'), azalt);
let son = null, elleYol = null, gosterT = 0;

const boyaHtml = (m, isaret) => { let h = '', i = 0; for (const q of isaret) { if (q.bas < i) continue; h += kacis(m.slice(i, q.bas)) + `<b class="${q.tur}">${kacis(m.slice(q.bas, q.son))}</b>`; i = q.son; } return h + kacis(m.slice(i)); };
let eskiBoya = '';
function boyaYaz(m, isaret, imlec) { // değişmeyen sözcüğün altı yeniden çizilmesin
  const h = boyaHtml(m, isaret) + (imlec ? '<i class="imlec"></i>' : '\u200b'); if (h === eskiBoya) return; const once = new Set($$('b', boya).map((b) => b.textContent)); boya.innerHTML = h; eskiBoya = h; for (const b of $$('b', boya)) if ([...once].some((o) => b.textContent.startsWith(o))) b.style.animation = 'none';
}

const KESIR = [[.1, 'küçük bir köşesini', 'a small corner'], [.19, 'altıda birini', 'a sixth'], [.29, 'dörtte birini', 'a quarter'], [.42, 'üçte birini', 'a third'], [.58, 'yarısını', 'half'], [.72, 'üçte ikisini', 'two thirds'], [.88, 'dörtte üçünü', 'three quarters'], [1, 'neredeyse tamamını', 'nearly all']];
function anlat(r) {
  const e = en(), n = r.palet, k = r.kont;
  if (!r.den && !r.e && !r.yuk) return e ? 'From where, to where, how much: any order works.' : 'Nereden, nereye, ne kadar: aklınıza geldiği sırayla yazın.';
  if (!r.e) return e ? 'Add where it is going, too.' : 'Nereye gideceğini de yazın.';
  if (!r.yuk) return e ? 'How many pallets, containers or kilos?' : 'Kaç palet, konteyner ya da kilo olduğunu da yazın.';
  if (r.tip === 'agir') return e ? 'It will not fit a standard truck. We ask for the dimensions and choose the vehicle to match.' : 'Standart araca sığmaz. Ölçülerini sorar, aracı ona göre seçeriz.';
  if (r.tip === 'frigo') return e ? 'It travels in a refrigerated truck so the cold chain is not broken.' : 'Soğuk zincir bozulmasın diye frigorifik araçla gider.';
  if (r.tip === 'hava') return e ? 'For urgent cargo the shortest way is by air.' : 'Acele yük için en kısa yol uçak.';
  if (r.tip === 'ray') return e ? `Your ${k === 1 ? 'container goes' : `${k} containers go`} by train: faster than the ship, cheaper than the plane.` : `${k} konteyneriniz trenle gider: gemiden hızlı, uçaktan hesaplı.`;
  if (r.tip === 'fcl') return e ? `${k === 1 ? 'The container carries' : `${k} containers carry`} only your cargo, door to door.` : `${k} konteyner, kapıdan kapıya yalnızca sizin yükünüzü taşır.`;
  if (r.tip === 'lcl') return e ? 'Cargo that does not fill a container shares one with others going to the same port.' : 'Konteyneri doldurmayan yük, aynı limana giden yüklerle bir konteyneri paylaşır.';
  if (!n) return e ? 'We work out how much space it needs and choose the vehicle.' : 'Ne kadar yer kaplayacağını hesaplar, aracı biz seçeriz.';
  if (n > 33) return e ? `${n} pallets need ${r.tir} trucks.` : `${n} palet için ${r.tir} tır gerekir.`;
  if (n === 33) return e ? '33 pallets fill the truck. It carries only your cargo.' : '33 palet tırı doldurur. Araç yalnızca sizin yükünüzle gider.';
  const f = KESIR.find((q) => n / 33 <= q[0]); return e ? `${n} ${n === 1 ? 'pallet takes' : 'pallets take'} up ${f[2]} of the truck. You pay only for the space you use.` : `${n} palet, tırın ${f[1]} doldurur. Yalnızca kapladığınız yer kadar ödersiniz.`;
}
const yer = (y) => y ? (en() ? y.en : y.tr) : '';
function baglantilar(m, r) {
  const e = en(), yolAd = G.yol.selectedOptions[0].textContent, satir = [[e ? 'From' : 'Nereden', G.den.value], [e ? 'To' : 'Nereye', G.e.value], [e ? 'Cargo' : 'Yük', G.yuk.value], [e ? 'By' : 'Yol', r.yol ? yolAd : '']].filter((q) => q[1]).map((q) => `${q[0]}: ${q[1]}`).join('\n');
  const t = `${e ? 'Hello,' : 'Merhaba,'}\n${m}\n\n${satir}\n\n${e ? 'Could you send me a price?' : 'Fiyat gönderebilir misiniz?'}`;
  gonder.href = waLink(t); posta.href = postaLink(e ? 'Price request' : 'Fiyat talebi', t);
}
function isle(m, o = {}) {
  const r = coz(m); if (o.elle && elleYol) { r.yol = elleYol; r.tip = elleYol === 'hava' ? 'hava' : elleYol === 'demir' ? 'ray' : elleYol === 'deniz' ? (r.birim === 'konteyner' || r.palet > 20 ? 'fcl' : 'lcl') : r.soguk ? 'frigo' : r.agir ? 'agir' : r.palet >= 30 ? 'ftl' : 'ltl'; if (elleYol !== 'kara' && elleYol !== 'hava' && !r.kont) r.kont = Math.max(1, Math.ceil(r.palet / 24)); if (elleYol === 'kara' && r.kont && !r.palet) r.palet = Math.min(33, r.kont * 24); }
  if (elleYol === 'kara' && r.birim === 'konteyner') r.palet = Math.min(33, r.kont * 24);
  boyaYaz(m, r.isaret, o.demo); const odak = document.activeElement;
  if (odak !== G.den) G.den.value = yer(r.den); if (odak !== G.e) G.e.value = yer(r.e); if (odak !== G.yuk) G.yuk.value = r.yuk; if (r.yol) G.yol.value = r.yol;
  for (const [k, v] of [['den', r.den], ['e', r.e], ['yuk', r.yuk]]) G[k].closest('.goz').classList.toggle('eksik', !!o.elle && m.trim().length > 8 && !v);
  clearTimeout(gosterT); gosterT = setTimeout(() => { aciklama.textContent = anlat(r); if (r.yol && (r.palet || r.kont || r.e)) sahne.goster({ ...r, etiket: `${r.adet ?? ''} ${r.birim === 'ton' ? 't' : r.birim ?? ''}`.trim().toLocaleUpperCase('tr') || 'AFŞAR' }); }, o.demo ? 30 : 160);
  baglantilar(m, r); son = r; return r;
}

/* ---------- kendiliğinden yazılan örnekler ---------- */
let demo = !azalt, sira = 0, tur = 0;
const ornekSec = (i) => $$('.ornek').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
async function oynat() {
  const benim = ++tur, bitti = () => benim !== tur || !demo; ornekSec(0); isle(ORNEK[dil()][0], { demo: true }); await bekle(5200);
  for (let i = 1; i <= 4; i++) {
    if (bitti()) return; const m = ORNEK[dil()][i % 4]; let o = eskiMetin(); while (o.length) { o = o.slice(0, Math.max(0, o.length - 2)); if (bitti()) return; boyaYaz(o, coz(o).isaret, true); await bekle(15); }
    ornekSec(i % 4); sira = i % 4; for (let n = 1; n <= m.length; n++) { if (bitti()) return; const parca = m.slice(0, n); if (/[\s]$/.test(parca) || n === m.length) isle(parca, { demo: true }); else boyaYaz(parca, coz(parca).isaret, true); await bekle(26 + Math.random() * 40); }
    await bekle(i === 4 ? 0 : 5600);
  }
  demoBitir(false);
}
const eskiMetin = () => boya.textContent.replace('\u200b', '');
function demoBitir(kullanici) { demo = false; tur++; dur.classList.add('durdu'); const a = en() ? 'Play the examples' : 'Örnekleri oynat'; dur.setAttribute('aria-label', a); if (kullanici) return; boyaYaz(eskiMetin(), coz(eskiMetin()).isaret, true); }
dur.addEventListener('click', () => { if (demo) { const m = ORNEK[dil()][sira]; demoBitir(false); isle(m, { demo: true }); } else { alan.value = ''; form.classList.remove('yazildi'); elleYol = null; demo = true; dur.classList.remove('durdu'); dur.setAttribute('aria-label', en() ? 'Stop the examples' : 'Örnekleri durdur'); oynat(); } });

/* ---------- ziyaretçi yazıyor ---------- */
function yazildi(m, o = {}) { if (demo || tur) demoBitir(true); form.classList.toggle('yazildi', !!m.trim()); isle(m, { elle: true, ...o }); }
alan.addEventListener('focus', () => { if (alan.value) return; demoBitir(true); ornekSec(-1); boyaYaz('', [], false); for (const k of ['den', 'e', 'yuk']) G[k].value = ''; aciklama.textContent = anlat({}); });
alan.addEventListener('input', () => { elleYol = null; ornekSec(-1); if (alan.value.includes('\n')) alan.value = alan.value.replace(/\s*\n+\s*/g, ' '); yazildi(alan.value.normalize('NFC')); });
alan.addEventListener('keydown', (o) => { if (o.key === 'Enter') { o.preventDefault(); if (alan.value.trim()) gonder.focus(); } });
alan.addEventListener('blur', () => { if (!alan.value.trim()) { form.classList.remove('yazildi'); sira = 0; ornekSec(0); isle(ORNEK[dil()][0], { demo: true }); } });
$$('.ornek').forEach((b, i) => b.addEventListener('click', () => { elleYol = null; alan.value = ORNEK[dil()][i]; ornekSec(i); yazildi(alan.value); }));
/* alanlardan biri elle değişirse cümle de ona göre yeniden kurulur */
function alanlardan() {
  const d = G.den.value.trim(), e = G.e.value.trim(), y = G.yuk.value.trim(); const m = en() ? [y, d && `from ${d}`, e && `to ${e}`].filter(Boolean).join(' ') : [d && ekli(d, 'den'), e && ekli(e, 'e'), y].filter(Boolean).join(' '); alan.value = m; ornekSec(-1); yazildi(m);
}
for (const k of ['den', 'e', 'yuk']) { G[k].addEventListener('focus', () => { if (!form.classList.contains('yazildi')) demoBitir(true); }); G[k].addEventListener('change', alanlardan); }
G.yol.addEventListener('change', () => { elleYol = G.yol.value; const m = alan.value || eskiMetin(); alan.value = m; yazildi(m); });
gonder.addEventListener('click', (o) => { if (!form.classList.contains('yazildi')) { o.preventDefault(); alan.focus(); return; } sahne.gonder(); });
form.addEventListener('submit', (o) => o.preventDefault());

/* ---------- hizmet cümleleri ---------- */
const cumleler = () => $$('.soyle button').forEach((b) => { const m = en() ? b.dataset.cumleEn : b.dataset.cumle; b.dataset.metin = m; b.innerHTML = boyaHtml(m, coz(m).isaret).replace(/(\d+) /g, '$1\u00a0'); }); // sayı biriminden ayrılıp alt satıra düşmesin
$('.soyle').addEventListener('click', (o) => { const b = o.target.closest('button'); if (!b) return; elleYol = null; alan.value = b.dataset.metin; ornekSec(-1); yazildi(alan.value); scrollTo({ top: 0, behavior: azalt ? 'auto' : 'smooth' }); setTimeout(() => gonder.focus({ preventScroll: true }), azalt ? 0 : 700); });

/* ---------- dikey yoldaki tır ---------- */
$('.dik').innerHTML = `<g transform="translate(0 110) rotate(90)" class="kapali">${tirCiz().replace('<g class="yukler"></g>', `<g>${YERI.slice(0, 12).map(([x, y], i) => `<g transform="translate(${x} ${y})">${palet('koli', i)}</g>`).join('')}</g>`)}</g>`;
const adim = new IntersectionObserver((l) => l.forEach((q) => q.target.classList.toggle('gecti', q.isIntersecting || q.boundingClientRect.top < 0)), { rootMargin: '0px 0px -38% 0px' }); $$('.adimlar li').forEach((l) => adim.observe(l));
new IntersectionObserver((l) => { const v = l.at(-1).isIntersecting; sahne.gorunum(v); }, { rootMargin: '60px' }).observe($('#yolSahne'));
new IntersectionObserver((l) => kok.classList.toggle('ana-gecti', !l.at(-1).isIntersecting), { rootMargin: '-76px 0px 0px' }).observe(form);

new IntersectionObserver((l) => kok.classList.toggle('sonda', l.at(-1).isIntersecting)).observe($('#iletisim'));

/* ---------- üst çubuk ve menü ---------- */
const ust = $('#ust'), md = $('.menu-dugme'), menu = $('#menu'), menuYap = (a) => { kok.classList.toggle('menu-acik', a); md.setAttribute('aria-expanded', String(a)); }; let sy = scrollY;
addEventListener('scroll', () => { const f = scrollY - sy; ust.classList.toggle('kaydi', scrollY > 8); if (Math.abs(f) > 8) { ust.classList.toggle('sakli', f > 0 && scrollY > innerHeight * .8 && !ust.contains(document.activeElement)); sy = scrollY; } }, { passive: true });
md.addEventListener('click', () => { const a = !kok.classList.contains('menu-acik'); menuYap(a); if (a) $('a', menu).focus(); }); menu.addEventListener('click', (o) => { if (o.target.closest('a')) menuYap(false); }); addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menuYap(false); md.focus(); } });
for (const d of [$('#ustYaz'), $('#altYaz')]) d.addEventListener('click', (o) => { o.preventDefault(); scrollTo({ top: 0, behavior: azalt ? 'auto' : 'smooth' }); setTimeout(() => alan.focus({ preventScroll: true }), azalt ? 0 : 700); });

/* ---------- başlat ---------- */
document.addEventListener('dil', () => { $('#yerler').innerHTML = YERLER.map((y) => `<option value="${en() ? y.en : y.tr}">`).join(''); cumleler(); if (form.classList.contains('yazildi')) isle(alan.value, { elle: true }); else if (!demo) isle(ORNEK[dil()][sira], { demo: true }); else oynat(); });
dilKur(); mesaiKur(dil); if (azalt) { demoBitir(false); isle(ORNEK[dil()][0], { demo: true }); }
kok.classList.add('hazir'); window.__cumle = { coz, sahne, isle, dur: () => { if (demo) dur.click(); } };
