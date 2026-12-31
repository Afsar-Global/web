import { dilKur, dil } from '../ortak/dil.js';
import { waLink, postaLink, mesaiKur, isGunuMu, istanbul } from '../ortak/ortak.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], kok = document.documentElement, azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bekle = (ms) => new Promise((z) => setTimeout(z, azalt ? 0 : ms)), en = () => dil() === 'en', sinirla = (x, a, b) => Math.min(b, Math.max(a, x)), dar = () => innerWidth < 820;
const ekle = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; }, bicim = (d, o) => new Intl.DateTimeFormat(en() ? 'en-GB' : 'tr-TR', o).format(d);
const tamGun = (d) => { const g = bicim(d, { day: 'numeric', month: 'long' }), h = bicim(d, { weekday: 'long' }); return en() ? `${h} ${g}` : `${g} ${h}`; };

/* örnek kayıtlardaki tarihler bugüne göre hesaplanır, varış iş gününe denk gelir */
function tarihleriYaz() {
  const { gun: bugun, dk } = istanbul(), taban = dk < 170 ? 1 : 0;
  $$('[data-varis]').forEach((e) => { let d = ekle(bugun, +e.dataset.varis); while (!isGunuMu(d)) d = ekle(d, 1); e.textContent = tamGun(d); });
  $$('[data-gun]').forEach((e) => { e.dataset.saat ??= e.textContent; const n = +e.dataset.gun + taban, s = en() ? e.dataset.saat.replace('.', ':') : e.dataset.saat; e.textContent = `${n === 0 ? (en() ? 'Today' : 'Bugün') : n === 1 ? (en() ? 'Yesterday' : 'Dün') : bicim(ekle(bugun, -n), { weekday: 'long' })} ${s}`; });
}

/* ---------- güzergâh çizimi: durakların gerçek enlem ve boylamlarından ---------- */
const DURAK = [['Bursa', 'Bursa', 356, 172, 'middle', -4, 25], ['Kapıkule', 'Kapıkule', 310, 155, 'start', 7, -11], ['Sofya', 'Sofia', 259, 144, 'middle', -2, 26], ['Belgrad', 'Belgrade', 211, 122, 'end', -12, 14], ['Budapeşte', 'Budapest', 187, 92, 'start', 12, -5], ['Viyana', 'Vienna', 142, 85, 'end', -5, 22], ['Prag', 'Prague', 109, 65, 'start', 9, -8], ['Hamburg', 'Hamburg', 44, 34, 'start', 14, 2]];
const egri = DURAK.reduce((y, [, , x, k], i) => { if (!i) return `M${x} ${k}`; const n = (j) => DURAK[sinirla(j, 0, DURAK.length - 1)], [a, b, c, d] = [n(i - 2), n(i - 1), n(i), n(i + 1)]; return `${y}C${(b[2] + (c[2] - a[2]) / 6).toFixed(1)} ${(b[3] + (c[3] - a[3]) / 6).toFixed(1)} ${(c[2] - (d[2] - b[2]) / 6).toFixed(1)} ${(c[3] - (d[3] - b[3]) / 6).toFixed(1)} ${x} ${k}`; }, '');
function haritalariCiz() {
  $$('.harita').forEach((h) => {
    h.innerHTML = `<svg viewBox="0 0 400 208" role="img" aria-label="${en() ? 'Route from Bursa to Hamburg, the cargo is just past Belgrade' : 'Bursa’dan Hamburg’a güzergâh, yük Belgrad’ı yeni geçti'}"><path class="yol" d="${egri}"/><path class="giden" d="${egri}" pathLength="1" stroke-dasharray="0 2"/>${DURAK.map(([tr, i, x, y, c, dx, dy], n) => `<circle class="durak${n > 3 ? ' uzak' : ''}" cx="${x}" cy="${y}" r="5"/><text x="${x + dx}" y="${y + dy}" text-anchor="${c}">${en() ? i : tr}</text>`).join('')}<g class="nokta"><circle class="halka" r="10"/><circle class="can" r="9"/></g></svg>`; haritaKoy(h, +h.dataset.harita);
  });
}
function haritaKoy(h, p) { const y = $('.giden', h), u = y.getTotalLength(), n = y.getPointAtLength(u * p); y.setAttribute('stroke-dasharray', `${p} 2`); $('.nokta', h).setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`); }
function haritaOyna(h) { const son = +h.dataset.harita; if (azalt) return haritaKoy(h, son); const t0 = performance.now(), no = h.no = (h.no || 0) + 1; haritaKoy(h, 0); requestAnimationFrame(function k(t) { if (h.no !== no) return; const x = sinirla((t - t0 - 250) / 1500, 0, 1); haritaKoy(h, son * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(k); }); }

/* ---------- açılış: bildirimler sırayla iner, yenisi eskileri aşağı iter ---------- */
const yigin = $('#yigin'), kartlar = $$('.bildirim', yigin), ibre = $('#ibre'); let aci = 0;
const ibreCevir = (a) => { aci = a; ibre.style.setProperty('--ibre', `${a}deg`); };
async function yiginBaslat() {
  const K = kartlar.filter((k) => k.offsetParent), ust = K.map((k) => k.offsetTop);
  if (azalt || document.hidden) { K.forEach((k) => k.classList.add('indi')); return; }
  const YON = [-52, 38, -24, 47, 0]; kartlar.filter((k) => !K.includes(k)).forEach((k) => k.classList.add('indi')); await bekle(260);
  for (let f = K.length - 1; f >= 0; f--) { K[f].style.setProperty('--y', `${-ust[f]}px`); void K[f].offsetWidth; for (let i = f; i < K.length; i++) { K[i].style.setProperty('--y', `${-ust[f]}px`); K[i].classList.add('indi'); } ibreCevir(YON[(K.length - 1 - f) % 5]); if (f) await bekle(760); }
}
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !azalt) { // sonra ibre fareyi izler, en kısa yoldan döner
  let hazir = false; setTimeout(() => { hazir = true; }, 5200);
  $('#ana').addEventListener('pointermove', (o) => { if (!hazir) return; const r = $('#anaSag').getBoundingClientRect(), a = Math.atan2(o.clientX - r.left - r.width / 2, r.top + r.height / 2 - o.clientY) * 180 / Math.PI; ibreCevir(aci + ((a - aci) % 360 + 540) % 360 - 180); });
}

/* ---------- takip ---------- */
const no = $('#no'), noHata = $('#no-hata'), sonuc = $('#sonuc');
const HATA = { bos: ['Takip numaranızı yazın. Elinizde yoksa aşağıdan örnek bir yükü izleyin.', 'Please type your tracking number. If you do not have one, follow the sample below.'], kisa: ['Bu numara eksik görünüyor. Numaralar AFG-2417 gibi olur.', 'This number looks incomplete. Numbers look like AFG-2417.'] }; let hata = null;
function hataYaz(h) { hata = h; noHata.hidden = !h; noHata.textContent = h ? HATA[h][+en()] : ''; h ? no.setAttribute('aria-invalid', 'true') : no.removeAttribute('aria-invalid'); }
function sonucGoster(n) {
  hataYaz(null); $('#sonucNo').textContent = n; sonuc.hidden = true; void sonuc.offsetWidth; sonuc.hidden = false; $('#anaSag').classList.add('sonucta'); haritaOyna($('.harita', sonuc)); ibreCevir(Math.round(aci / 360) * 360 - 45); sonuc.focus({ preventScroll: true });
  const r = $('#anaSag').getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 70) scrollTo({ top: scrollY + r.top - (innerWidth < 1040 ? 82 : Math.max(86, (innerHeight - r.height) / 2)), behavior: azalt ? 'auto' : 'smooth' });
}
$('#takip').addEventListener('submit', (o) => { o.preventDefault(); const n = no.value.trim().toLocaleUpperCase('en'); if (!n) { hataYaz('bos'); no.focus(); } else if (!/^(?=.*\d)[A-Z0-9][A-Z0-9 -]{4,}$/.test(n)) { hataYaz('kisa'); no.focus(); } else sonucGoster(n); });
no.addEventListener('input', () => hata && hataYaz(null)); $('#ornekNo').addEventListener('click', () => { no.value = 'AFG-2417'; sonucGoster('AFG-2417'); });
const sonucKapa = () => { sonuc.hidden = true; $('#anaSag').classList.remove('sonucta'); no.focus({ preventScroll: true }); }; $('#sonucKapat').addEventListener('click', sonucKapa); sonuc.addEventListener('keydown', (o) => { if (o.key === 'Escape') sonucKapa(); });

/* ---------- beş bildirimde bir gün ---------- */
const gun = $('#adimlar'), gunes = $('#gunes'), adimlar = $$('.adim'), yuzler = $$('.yuz'), dugmeler = $$('#ray button'), ray = $('#ray'), yuzKap = $('.yuzler'); let adim = -1, kare = 0;
const ay = Object.assign(document.createElement('i'), { className: 'ay', ariaHidden: 'true' }); gunes.after(ay);
{ let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647; $('.yildiz').innerHTML = `<svg>${Array.from({ length: 54 }, () => `<circle cx="${(r() * 100).toFixed(1)}%" cy="${(r() * 82).toFixed(1)}%" r="${(.7 + r() ** 3 * 1.7).toFixed(1)}" opacity="${(.45 + r() * .55).toFixed(2)}"/>`).join('')}</svg>`; }
const YOL = { gunes: [[0, 36, 104], [.5, 45, 76], [1.5, 55, 15], [2.5, 86, 56], [3.1, 95, 125], [3.11, 34, 125], [4, 36, 104], [5, 49, 62]], ay: [[0, 20, 130], [2.8, 20, 130], [3.5, 52, 17], [4.1, 64, 10], [5, 70, -40]] }, YOL_DAR = { gunes: [[0, 30, 104], [.5, 46, 80], [1.5, 80, 72], [2.5, 91, 68], [3.1, 98, 125], [3.11, 34, 125], [4, 34, 104], [5, 52, 76]], ay: [[0, 10, 130], [2.8, 10, 130], [3.5, 27, 75], [4.1, 42, 71], [5, 60, 130]] }; // [an, sağa %, aşağı %]
const nerede = (yol, u) => { let i = yol.findIndex((n) => n[0] > u); if (i < 0) return yol.at(-1).slice(1); i = Math.max(1, i); const [a, ax, ay_] = yol[i - 1], [b, bx, by] = yol[i], x = (u - a) / (b - a), s = x * x * (3 - 2 * x); return [ax + (bx - ax) * x, ay_ + (by - ay_) * s]; };
const yuzBoy = () => yuzKap.style.setProperty('--h', `${yuzler[Math.max(0, adim)].offsetHeight}px`), saatYaz = () => { const y = yuzler[Math.max(0, adim)]; $('#kartSaat').textContent = en() ? y.dataset.enSaat : y.dataset.saat; };
function adimaGec(i) {
  if (i === adim) return; adim = i; gun.dataset.adim = i; adimlar.forEach((a, n) => { a.classList.toggle('acik', n === i); a.classList.toggle('gectim', n < i); }); yuzler.forEach((y, n) => y.classList.toggle('acik', n === i)); dugmeler.forEach((d, n) => { d.classList.toggle('oldu', n < i); n === i ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); });
  yuzBoy(); saatYaz(); if (i === 3) haritaOyna($('.harita', yuzler[3])); if (!azalt && gun.classList.contains('yapisik')) $('#kart').animate([{ transform: 'scale(.965)' }, { transform: 'none' }], { duration: 700, easing: getComputedStyle(kok).getPropertyValue('--yay') });
}
function sahne() {
  kare = 0; const r = gun.getBoundingClientRect(); kok.classList.toggle('gun-gecti', r.bottom < innerHeight * .6); if (!gun.classList.contains('yapisik') || r.top > innerHeight || r.bottom < 0) return;
  const u = sinirla(-r.top / (r.height - innerHeight), 0, .9999) * 5; const yol = dar() ? YOL_DAR : YOL; for (const [e, y] of [[gunes, yol.gunes], [ay, yol.ay]]) { const [x, d] = nerede(y, u); e.style.transform = `translate3d(${(x / 100 * innerWidth).toFixed(1)}px, ${(d / 100 * innerHeight).toFixed(1)}px, 0)`; }
  ray.style.setProperty('--p', (sinirla(u - .5, 0, 4) / 4).toFixed(4)); adimaGec(Math.floor(u));
}
const sahneIste = () => { if (!kare) kare = requestAnimationFrame(sahne); };
function sahneKur() { const y = innerHeight >= 500 && !(dar() && innerWidth > innerHeight); gun.classList.toggle('yapisik', y); if (!y) { adimlar.forEach((a) => a.classList.add('acik')); yuzKap.style.removeProperty('--h'); } else { adim = -1; sahne(); if (adim < 0) adimaGec(0); } }
const adimaKay = (i) => { const u = gun.offsetHeight - innerHeight; scrollTo({ top: gun.getBoundingClientRect().top + scrollY + u * (i + .5) / 5, behavior: azalt ? 'auto' : 'smooth' }); };
dugmeler.forEach((d, i) => d.addEventListener('click', () => adimaKay(i))); new ResizeObserver(yuzBoy).observe(yuzler[0]); $('.k-foto').addEventListener('load', yuzBoy);
let genislik = innerWidth; addEventListener('resize', () => { if (innerWidth !== genislik) { genislik = innerWidth; sahneKur(); } else sahneIste(); yuzBoy(); });

/* kaydırarak onay: gerçek bir range girişi, klavyeyle de çalışır */
const onay = $('#onay'), kaydir = $('#kaydir'); let onayli = false;
const onayMetni = () => { $('#onayYazi').textContent = onayli ? (en() ? 'Approved, thank you' : 'Onaylandı, teşekkürler') : (en() ? 'Slide to approve' : 'Onaylamak için kaydırın'); onay.setAttribute('aria-valuetext', onayli ? (en() ? 'Approved' : 'Onaylandı') : (en() ? `${onay.value} percent` : `yüzde ${onay.value}`)); };
const onayKoy = (v) => { onay.value = v; kaydir.style.setProperty('--v', v / 100); };
onay.addEventListener('input', () => { kaydir.style.setProperty('--v', onay.value / 100); if (onayli && onay.value < 90) { onayli = false; kaydir.classList.remove('tamam'); } onayMetni(); });
onay.addEventListener('change', async () => {
  if (onay.value >= 88) { onayKoy(100); if (!onayli) { onayli = true; kaydir.classList.add('tamam'); onayMetni(); await bekle(1100); if (adim === 0 && onayli && gun.classList.contains('yapisik')) adimaKay(1); } return; }
  if (azalt) onayKoy(0); else { const b = +onay.value, t0 = performance.now(); requestAnimationFrame(function k(t) { const x = sinirla((t - t0) / 260, 0, 1); onayKoy(b * (1 - x) ** 2); if (x < 1) requestAnimationFrame(k); }); } onayMetni();
});
onay.addEventListener('keydown', (o) => { const a = { ArrowRight: 25, ArrowUp: 25, ArrowLeft: -25, ArrowDown: -25 }[o.key]; if (!a) return; o.preventDefault(); onayKoy(sinirla(+onay.value + a, 0, 100)); onay.dispatchEvent(new Event('input')); if (onay.value >= 88) onay.dispatchEvent(new Event('change')); });

/* ---------- kanal ---------- */
$$('[name="kanal"]').forEach((k) => k.addEventListener('change', () => { $('#kanalSag').dataset.kanal = k.value; if (azalt) return; const e = { wa: '.k-wa .balon', posta: '.k-posta', tel: '.k-tel > *' }[k.value]; $$(e).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(26px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 80 + i * 130, easing: getComputedStyle(kok).getPropertyValue('--yay'), fill: 'backwards' })); }));

/* ---------- ne gönderiyorsunuz ---------- */
const YUK = [
  ['tekstil', ['Tekstil', 'Birkaç paletse parsiyel tırla, konteyneri dolduruyorsa gemiyle gider.', 'palet sayısı, toplam kilo, teslim tarihi.'], ['Textiles', 'A few pallets go by road in a shared truck, a full container goes by sea.', 'number of pallets, total weight, delivery date.']],
  ['gida', ['Gıda', 'Soğuk kalması gerekiyorsa frigorifik araçla, baştan sona aynı sıcaklıkta gider.', 'sıcaklık, raf ömrü, toplam kilo.'], ['Food', 'If it has to stay cold it travels in a chilled truck, at one temperature all the way.', 'temperature, shelf life, total weight.']],
  ['makine', ['Makine', 'Sandığı tıra ya da konteynere giriyorsa öyle, girmiyorsa açık araçla gider.', 'en, boy, yükseklik, ağırlık ve bir fotoğraf.'], ['Machinery', 'If the crate fits a truck or a container it goes that way. If not, on an open trailer.', 'length, width, height, weight and a photo.']],
  ['parca', ['Otomotiv parçası', 'Hat bekliyorsa uçakla, düzenli sevkiyatsa karayoluyla gider.', 'kilo, koli sayısı, hattın ne zaman ihtiyacı olduğu.'], ['Auto parts', 'By air if the line is waiting, by road if it is a regular shipment.', 'weight, number of boxes, when the line needs it.']],
  ['mobilya', ['Mobilya', 'Çok yer tutar, az çeker. Mega tır ya da yüksek konteyner yer kazandırır.', 'toplam metreküp, paketli olup olmadığı, adres.'], ['Furniture', 'It takes up room but weighs little. A mega trailer or a high container saves space.', 'total cubic metres, whether it is packed, the address.']],
  ['ilac', ['İlaç', 'Sıcaklığı kontrol edilen araçla, acelesi varsa uçakla gider.', 'sıcaklık aralığı, toplam kilo, teslim tarihi.'], ['Medicine', 'In a temperature-controlled truck, or by air if it is urgent.', 'temperature range, total weight, delivery date.']],
  ['mermer', ['Mermer', 'Ağırdır ama beklemekten korkmaz. En hesaplısı konteynerle deniz.', 'blok mu plaka mı, toplam ton, yükleme yeri.'], ['Marble', 'It is heavy but does not mind waiting. A container by sea costs the least.', 'blocks or slabs, total tons, loading address.']],
  ['numune', ['Numune', 'Birkaç kiloysa ekspres kargoyla uçakla gider.', 'kilo, gideceği adres, son teslim günü.'], ['Samples', 'If it is a few kilos, it goes by air express.', 'weight, the address, the last day it can arrive.']],
]; let yuk = 0;
function yukYaz(hareket) {
  const [k, tr, i] = YUK[yuk], v = en() ? i : tr; $('#neSoz').textContent = v[1]; $('#neIste').textContent = v[2]; $('#neCizim use').setAttribute('href', `#g-${k}`); $$('#neSec button').forEach((b, n) => b.setAttribute('aria-pressed', String(n === yuk)));
  if (hareket && !azalt) { const y = getComputedStyle(kok).getPropertyValue('--yay'); $('#neCizim').animate([{ transform: 'translateY(60%) rotate(18deg) scale(.7)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 800, easing: y }); $('#neSoz').parentElement.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
}
const yukleriCiz = () => { $('#neSec').innerHTML = YUK.map(([k, tr, i]) => `<button type="button" aria-pressed="false"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#g-${k}"/></svg>${(en() ? i : tr)[0]}</button>`).join(''); yukYaz(false); };
$('#neSec').addEventListener('click', (o) => { const b = o.target.closest('button'), i = $$('#neSec button').indexOf(b); if (b && i !== yuk) { yuk = i; yukYaz(true); } });

/* ---------- 1967'den bugüne ---------- */
const haberG = new IntersectionObserver((l) => l.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('gorundu'); haberG.unobserve(q.target); } }), { rootMargin: '0px 0px -18% 0px' }); $$('#haberler > li').forEach((h) => haberG.observe(h));

/* ---------- fiyat sohbeti: üç soru, sonunda hazır mesaj ---------- */
const SORU = {
  tr: [['Merhaba! Ne gönderiyorsunuz?', null, 'Örneğin 12 palet tekstil'], ['Nereden nereye gidecek?', ['İstanbul’dan Hamburg’a', 'Bursa’dan Milano’ya', 'İzmir’den Londra’ya'], 'Örneğin Denizli’den Lyon’a'], ['Ne kadar yük var, ne zaman hazır olur?', ['Birkaç palet, bu hafta', 'Bir tır dolusu, gelecek hafta', 'Bir konteyner, bu ay'], 'Örneğin 8 palet, 20 Ocak']],
  en: [['Hello! What are you sending?', null, 'For example, 12 pallets of textiles'], ['Where from, and where to?', ['Istanbul to Hamburg', 'Bursa to Milan', 'Izmir to London'], 'For example, Denizli to Lyon'], ['How much is there, and when is it ready?', ['A few pallets, this week', 'A full truck, next week', 'A container, this month'], 'For example, 8 pallets, 20 January']],
};
const SON = { tr: 'Tamam. Aşağıdan gönderin, fiyatı aynı gün yazalım.', en: 'All set. Send it below and we will reply with a price the same day.' }, ETIKET = { tr: ['Yük', 'Güzergâh', 'Miktar ve tarih'], en: ['Cargo', 'Route', 'Amount and date'] };
const akis = $('#akis'), hizli = $('#hizli'), yanit = $('#yanit'), sohbetForm = $('#sohbetForm'), sohbetSon = $('#sohbetSon'); let cevap = [], tur = 0;
const enAlt = () => akis.scrollTo({ top: akis.scrollHeight, behavior: azalt ? 'auto' : 'smooth' }), balon = (m, benim) => { const p = document.createElement('p'); p.className = `balon${benim ? ' benim' : ''}`; p.textContent = m; akis.append(p); enAlt(); return p; };
const ozet = () => cevap.map((c, i) => `${ETIKET[dil()][i]}: ${c}`).join('\n');
async function soyle(m) { const t = tur, p = document.createElement('p'); if (!azalt) { p.className = 'balon yaziyor'; p.ariaHidden = 'true'; p.innerHTML = '<i></i><i></i><i></i>'; akis.append(p); enAlt(); await bekle(700); p.remove(); } if (t !== tur) return false; balon(m); return true; }
function hizliCiz() { const s = SORU[dil()][cevap.length]; hizli.innerHTML = ''; if (s) for (const [m, c] of s[1]?.map((x) => [x]) ?? YUK.map((y) => [y[1 + en()][0], y[0]])) { const b = document.createElement('button'); b.type = 'button'; if (c) b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#g-${c}"/></svg>`; b.append(m); b.addEventListener('click', () => cevapla(m, false)); hizli.append(b); } yanit.placeholder = s ? s[2] : ''; }
async function sor() {
  const s = SORU[dil()][cevap.length], t = tur; hizli.innerHTML = '';
  if (s) { if (await soyle(s[0])) hizliCiz(); requestAnimationFrame(enAlt); return; }
  if (!await soyle(SON[dil()]) || t !== tur) return; const m = `${en() ? 'Hello, I would like a price.' : 'Merhaba, fiyat almak istiyorum.'}\n${ozet()}`; $('#sonWa').href = waLink(m); $('#sonPosta').href = postaLink(en() ? 'Price request' : 'Fiyat talebi', m); sohbetForm.hidden = true; sohbetSon.hidden = false; requestAnimationFrame(enAlt); if (sohbetOdak) $('#sonWa').focus({ preventScroll: true });
}
let sohbetOdak = false, mesgul = false;
async function cevapla(m, yazarak) { if (mesgul || !m.trim() || cevap.length > 2) return; mesgul = true; sohbetOdak = true; cevap.push(m.trim()); balon(m.trim(), true); yanit.value = ''; if (!yazarak) yanit.blur(); await sor(); mesgul = false; if (cevap.length < 3 && (yazarak || !matchMedia('(pointer: coarse)').matches)) yanit.focus({ preventScroll: true }); }
sohbetForm.addEventListener('submit', (o) => { o.preventDefault(); if (!yanit.value.trim()) { yanit.focus(); return; } cevapla(yanit.value, true); });
function bastan(odak) { tur++; mesgul = false; cevap = []; akis.innerHTML = ''; sohbetForm.hidden = false; sohbetSon.hidden = true; yanit.value = ''; const s = SORU[dil()][0]; balon(s[0]); hizliCiz(); if (odak) yanit.focus({ preventScroll: true }); }
$('#bastan').addEventListener('click', () => bastan(true)); $('#neFiyat').addEventListener('click', (o) => { if (dar()) { o.preventDefault(); scrollTo({ top: scrollY + $('#sohbet').getBoundingClientRect().top - 84, behavior: azalt ? 'auto' : 'smooth' }); } const y = (en() ? YUK[yuk][2] : YUK[yuk][1])[0]; if (cevap.length) bastan(false); setTimeout(() => cevapla(y, false), azalt ? 0 : 650); });

/* ---------- üst çubuk ve menü ---------- */
const ust = $('#ust'), md = $('.menu-dugme'), menu = $('#menu'), menuYap = (a) => { kok.classList.toggle('menu-acik', a); md.setAttribute('aria-expanded', String(a)); }; let sy = scrollY;
addEventListener('scroll', () => { sahneIste(); const f = scrollY - sy; if (Math.abs(f) > 8) { ust.classList.toggle('sakli', f > 0 && scrollY > innerHeight * .5 && !ust.contains(document.activeElement)); sy = scrollY; } }, { passive: true });
md.addEventListener('click', () => { const a = !kok.classList.contains('menu-acik'); menuYap(a); if (a) $('a', menu).focus(); }); menu.addEventListener('click', (o) => { if (o.target.closest('a')) menuYap(false); }); addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menuYap(false); md.focus(); } });
new IntersectionObserver((l) => kok.classList.toggle('ana-gecti', !l.at(-1).isIntersecting), { rootMargin: '-76px 0px 0px' }).observe($('#ana')); const altta = new Set(), altG = new IntersectionObserver((l) => { l.forEach((q) => q.isIntersecting ? altta.add(q.target) : altta.delete(q.target)); kok.classList.toggle('sonda', altta.size > 0); }, { rootMargin: '-10% 0px 0px' }); altG.observe($('#fiyat')); altG.observe($('#iletisim'));

/* ---------- başlat ---------- */
document.addEventListener('dil', () => { tarihleriYaz(); haritalariCiz(); hataYaz(hata); onayMetni(); saatYaz(); yukleriCiz(); bastan(false); requestAnimationFrame(yuzBoy); });
dilKur(); mesaiKur(dil); sahneKur();
(document.fonts?.ready ? Promise.race([document.fonts.ready, bekle(1200)]) : bekle(0)).then(() => { yuzBoy(); yiginBaslat(); });
