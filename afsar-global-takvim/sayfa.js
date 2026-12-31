import { dilKur, dil } from '../ortak/dil.js';
import { waLink, postaLink, mesaiKur, ekli, isGunuMu, istanbul } from '../ortak/ortak.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], kok = document.documentElement, azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bekle = (ms) => new Promise((z) => setTimeout(z, ms)), en = () => dil() === 'en', ekle = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const bicim = (d, o) => new Intl.DateTimeFormat(en() ? 'en-GB' : 'tr-TR', o).format(d), gunAy = (d) => bicim(d, { day: 'numeric', month: 'long' }), haftaGunu = (d) => bicim(d, { weekday: 'long' });
const tamGun = (d) => en() ? `${haftaGunu(d)} ${gunAy(d)}` : `${gunAy(d)} ${haftaGunu(d)}`;

/* İstanbul çıkışlı yaklaşık kapıdan kapıya süreler (gün): [en erken, en geç]. Firma kendi sürelerini verince burası değişir. */
const SURE = {
  hamburg: { tr: 'Hamburg', en: 'Hamburg', hava: [2, 3], kara: [5, 7], demir: [8, 10], deniz: [13, 17] },
  munih: { tr: 'Münih', en: 'Munich', hava: [2, 3], kara: [4, 6], demir: [7, 10], deniz: [5, 8], roro: true },
  milano: { tr: 'Milano', en: 'Milan', hava: [2, 3], kara: [4, 6], deniz: [5, 8], roro: true },
  londra: { tr: 'Londra', en: 'London', hava: [2, 3], kara: [6, 9], deniz: [12, 16] },
  baku: { tr: 'Bakü', en: 'Baku', hava: [2, 3], kara: [5, 7], demir: [7, 10] },
  taskent: { tr: 'Taşkent', en: 'Tashkent', hava: [2, 4], kara: [10, 14], demir: [14, 20] },
  erbil: { tr: 'Erbil', en: 'Erbil', hava: [2, 3], kara: [4, 6] },
  dubai: { tr: 'Dubai', en: 'Dubai', hava: [2, 3], kara: [8, 12], deniz: [12, 18] },
  newyork: { tr: 'New York', en: 'New York', hava: [2, 4], deniz: [15, 24] },
  sanghay: { tr: 'Şanghay', en: 'Shanghai', hava: [4, 7], demir: [20, 30], deniz: [35, 50] },
};
const MOD = ['hava', 'kara', 'demir', 'deniz'], AD = { tr: { hava: 'Havayolu', kara: 'Karayolu', demir: 'Demiryolu', deniz: 'Denizyolu', roro: 'Ro-Ro' }, en: { hava: 'Air', kara: 'Road', demir: 'Rail', deniz: 'Sea', roro: 'Ro-Ro' } }, ILE = { tr: { hava: 'uçakla', kara: 'tırla', demir: 'trenle', deniz: 'gemiyle', roro: 'Ro-Ro ile' }, en: { hava: 'by air', kara: 'by road', demir: 'by rail', deniz: 'by sea', roro: 'by Ro-Ro' } };
const durum = { cikis: 0, yer: 'hamburg', mod: null, oncelik: null };
const takvim = $('#takvim'), gunler = $('#gunler'), satir = Object.fromEntries(MOD.map((m) => [m, $(`[data-mod="${m}"]`)])), KOLON = 66;
const isGunune = (d) => { let x = d; while (!isGunuMu(x)) x = ekle(x, 1); return x; }, fark = (a, b) => Math.round((b - a) / 864e5), adi = (m) => m === 'deniz' && SURE[durum.yer].roro ? 'roro' : m;
let t0 = istanbul().gun, varis = {};

/* ---------- takvim ---------- */
function gunleriCiz() {
  const bugun = istanbul().gun; let h = '';
  for (let i = 0; i < KOLON; i++) {
    const d = ekle(t0, i), g = d.getDay(), ab = d.getDate() === 1, s = ['gun', g === 0 || g === 6 ? 'hs' : '', g === 1 ? 'pzt' : '', ab ? 'aybasi' : '', i === 0 ? 'bugun' : ''].filter(Boolean).join(' ');
    h += `<div class="${s}" style="--n:${i}"><b>${d.getDate()}</b><i class="ay" style="font-style:normal"> ${bicim(d, { month: 'short' })}</i><span>${i === 0 && !fark(bugun, d) ? (en() ? 'Today' : 'Bugün') : ab ? `<i class="uz" style="font-style:normal">${bicim(d, { month: 'long' })}</i><i class="kis" style="font-style:normal">${bicim(d, { month: 'short' })}</i>` : bicim(d, { weekday: 'short' })}</span></div>`;
  }
  gunler.innerHTML = h;
}
function hesapla() {
  t0 = ekle(istanbul().gun, durum.cikis); varis = {}; const y = SURE[durum.yer];
  for (const m of MOD) if (y[m]) { const a = isGunune(ekle(t0, y[m][0])), b0 = isGunune(ekle(t0, y[m][1])), b = b0 < a ? a : b0; varis[m] = { a, b, ga: fark(t0, a), gb: fark(t0, b), sure: y[m] }; }
}
function yerlestir() { // genişlik gün demek: en uzun yol ekrana sığacak kadar gün gösterilir
  const G = takvim.clientWidth, dar = innerWidth < 760, enUzun = Math.max(...Object.values(varis).map((v) => v.gb)) + 1, g = G / (enUzun + (dar ? .6 : G / 1500 * 2.2 + .4));
  takvim.style.setProperty('--g', `${g.toFixed(2)}px`); takvim.classList.toggle('sik', g < 46); takvim.classList.toggle('orta', g < 74);
  $$('.gun.pzt', gunler).forEach((e) => { const n = +e.style.getPropertyValue('--n'); e.classList.toggle('dar', n > 0 && n * g < 44 || (g * 7 < 56 && n % 14 > 6)); });
  for (const m of MOD) { const v = varis[m], s = satir[m]; if (!v) continue; s.style.setProperty('--a', v.ga + 1); s.style.setProperty('--b', v.gb + 1); s.parentElement.classList.toggle('icte', !dar && G - (v.gb + 1) * g < $('.yazi', s).offsetWidth + 34); }
}
const YOK = { tr: (y, m) => `${AD.tr[m]}: ${y.tr} için uygun değil`, en: (y, m) => `${AD.en[m]}: not suitable for ${y.en}` };
function yazilar() {
  const y = SURE[durum.yer], d = dil();
  for (const m of MOD) {
    const s = satir[m], v = varis[m], li = s.parentElement; li.classList.toggle('yok', !v); s.disabled = !v; s.setAttribute('aria-pressed', String(durum.mod === m && !!v));
    if (!v) { li.classList.remove('icte'); $('.ad', s).textContent = ''; $('.tarih', s).textContent = YOK[d](y, m); continue; }
    $('.ad', s).textContent = `${AD[d][adi(m)]}, ${v.sure[0]}–${v.sure[1]} ${en() ? 'days' : 'gün'}`; $('.tarih', s).textContent = tamGun(v.a);
  }
  takvim.classList.toggle('secili-var', !!durum.mod && !!varis[durum.mod]);
}

/* ---------- öncelik ve öneri ---------- */
const SEC = { hiz: () => 'hava', fiyat: (v) => (SURE[durum.yer].roro && v.kara ? 'deniz' : v.deniz ? 'deniz' : v.demir ? 'demir' : 'kara'), denge: (v) => (v.kara && v.kara.ga <= 9 ? 'kara' : v.demir ? 'demir' : v.kara ? 'kara' : 'deniz'), cevre: (v) => (v.deniz ? 'deniz' : v.demir ? 'demir' : 'kara') };
function oneriYaz() {
  const o = $('#oneri'), e = en(), m = durum.mod, v = varis[m], y = SURE[durum.yer]; $$('[data-oncelik]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.oncelik === durum.oncelik)));
  if (!m || !v) { o.textContent = e ? 'Approximate times from Istanbul. Arrivals that fall on a weekend or holiday are moved to the next working day.' : 'İstanbul çıkışlı, yaklaşık süreler. Hafta sonuna ya da tatile denk gelen varışı sonraki iş gününe yazdık.'; $('#planYazi').textContent = e ? 'Get a price' : 'Fiyat alın'; return; }
  const t = tamGun(v.a), i = ILE[dil()][adi(m)], I = i[0].toLocaleUpperCase(e ? 'en' : 'tr') + i.slice(1);
  const M = {
    hiz: e ? `The plane is there first, on ${t}. It also costs the most per kilo.` : `En önce uçak varır: ${t}. Kilo başına en pahalısı da odur.`,
    fiyat: e ? `${I} it is there on ${t}. If you are not in a hurry, this is the cheapest way.` : `${I} ${t} günü varır. Aceleniz yoksa en hesaplı yol bu.`,
    denge: !SURE[durum.yer].kara && m === 'deniz' ? (e ? `Nothing in between for ${y.en}. Send the urgent part by air and the rest by sea.` : `${y.tr} için ikisinin arası yok. Acil olanı uçakla, kalanını gemiyle bölebiliriz.`) : m === 'demir' ? (e ? `The train is faster than the ship and cheaper than the plane: ${t}.` : `Tren gemiden hızlı, uçaktan hesaplı: ${t}.`) : (e ? `${I}, door to door without changing vehicles: ${t}.` : `${I} kapıdan kapıya, araç değiştirmeden: ${t}.`),
    cevre: m === 'kara' ? (e ? `There is no ship or train on this route. The truck still emits far less than the plane: ${t}.` : `Bu yönde gemi ya da tren yok. Tır yine de uçaktan çok daha az salım yapar: ${t}.`) : (e ? `${I} the same cargo travels with the lowest emissions: ${t}.` : `Aynı yük ${i} en az salımla gider: ${t}.`),
  };
  o.textContent = durum.oncelik ? M[durum.oncelik] : e ? `${I} it reaches ${y.en} on ${t}. The exact date is in your offer.` : `${I} ${ekli(y.tr, 'e')} ${t} günü varır. Kesin tarih teklifinizde yazar.`;
  $('#planYazi').textContent = e ? 'Get a price for this date' : 'Bu tarihe fiyat alın';
}
const planMetni = () => { const v = varis[durum.mod], y = SURE[durum.yer], i = ILE[dil()][adi(durum.mod || 'kara')]; return v ? (en() ? `To ${y.en} ${i}, around ${tamGun(v.a)}` : `${ekli(y.tr, 'e')} ${i}, ${tamGun(v.a)} dolayında`) : ''; };
function planYaz() { const m = planMetni(), o = $('#planOzet'); o.hidden = !m; $('span', o).textContent = m; const t = en() ? `Hello, could you send me a price?${m ? `\n${m}` : ''}` : `Merhaba, fiyat alabilir miyim?${m ? `\n${m}` : ''}`; $('#wa').href = waLink(t); $('#posta').href = postaLink(en() ? 'Price request' : 'Fiyat talebi', t); }

let tazeT = 0;
function tazele(yumusak = true) {
  if (durum.oncelik) { hesapla(); durum.mod = SEC[durum.oncelik](varis); } else { hesapla(); if (!varis[durum.mod]) durum.mod = null; }
  const y = SURE[durum.yer]; $('#yerYazi').textContent = en() ? y.en : ekli(y.tr, 'e'); $('#cikisYazi').textContent = $('#cikis').selectedOptions[0].textContent;
  const uygula = () => { gunleriCiz(); yazilar(); yerlestir(); oneriYaz(); planYaz(); };
  clearTimeout(tazeT); if (azalt || !yumusak) { uygula(); return; }
  takvim.classList.add('yaziliyor'); tazeT = setTimeout(() => { uygula(); setTimeout(() => takvim.classList.remove('yaziliyor'), 520); }, 170);
}
$('#yer').addEventListener('change', (o) => { durum.yer = o.target.value; tazele(); }); $('#cikis').addEventListener('change', (o) => { durum.cikis = +o.target.value; tazele(); });
const sec = (m, o = null) => { durum.mod = m; durum.oncelik = o; yazilar(); oneriYaz(); planYaz(); };
for (const m of MOD) satir[m].addEventListener('click', () => sec(durum.mod === m && !durum.oncelik ? null : m));
$$('[data-oncelik]').forEach((b) => b.addEventListener('click', () => { const o = b.dataset.oncelik; durum.oncelik === o ? sec(null) : sec(SEC[o](varis), o); }));
$('#cumle').addEventListener('submit', (o) => o.preventDefault());
let en0 = 0; new ResizeObserver(() => { if (takvim.clientWidth !== en0) { en0 = takvim.clientWidth; const h = kok.classList.contains('hazir'); kok.classList.remove('hazir'); yerlestir(); void takvim.offsetWidth; if (h) requestAnimationFrame(() => kok.classList.add('hazir')); } }).observe(takvim);

/* açılış: dördü aynı anda yola çıkar, herkes kendi süresinde varır */
async function yaris() {
  if (azalt || document.hidden) return; for (const m of MOD) { const v = varis[m], s = satir[m]; if (!v) continue; const sure = 420 + v.gb * 118; s.animate([{ '--p': 0 }, { '--p': 1 }], { duration: sure, delay: 260, easing: 'cubic-bezier(.3,.1,.35,1)', fill: 'backwards' }); $('.yazi', s).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 260 + sure * .82, fill: 'backwards' }); }
}

/* ---------- örnek taşıma ---------- */
const olaylar = $$('.olay:not(.bos)'), hafta = $('#hafta'), simdi = $('#simdi');
function haftaCiz() {
  $$('.baslik, .hucre', hafta).forEach((e) => e.remove()); let p = istanbul().gun; do p = ekle(p, 1); while (p.getDay() !== 1); const ol = $('.olaylar'), par = document.createDocumentFragment();
  for (let i = 0; i < 7; i++) { const b = document.createElement('li'); b.className = 'baslik'; b.ariaHidden = 'true'; b.style.cssText = `grid-row:1;grid-column:${i + 1}`; b.textContent = haftaGunu(ekle(p, i)); par.append(b); }
  for (let i = 0; i < 14; i++) { const d = ekle(p, i), c = document.createElement('li'); c.className = `hucre${i % 7 > 4 ? ' hs' : ''}${i % 7 ? '' : ' ilk'}`; c.ariaHidden = 'true'; c.style.cssText = `--h:${Math.floor(i / 7) + 1};--g2:${i % 7 + 1}`; c.textContent = d.getDate() === 1 || !i ? gunAy(d) : d.getDate(); par.append(c); }
  ol.prepend(par); for (const o of olaylar) { const n = (+o.style.getPropertyValue('--h') - 1) * 7 + +o.style.getPropertyValue('--c') - 1; const d = ekle(p, n); $('time', o).textContent = bicim(d, { weekday: 'short', day: 'numeric' }); $('time', o).dateTime = d.toISOString().slice(0, 10); }
}
let haftaKare = 0;
function haftaIlerle() {
  haftaKare = 0; const r = hafta.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < -200) return;
  if (innerWidth < 900) { for (const o of olaylar) o.classList.toggle('gecti', o.getBoundingClientRect().top < innerHeight * .74); return; }
  const b = innerHeight * .74, p = azalt ? 1 : Math.min(1, Math.max(0, (b - r.top) / (r.height * .55 + innerHeight * .2))), tum = p * 10.9, h = tum < 7 ? 0 : 1, yer = h ? tum - 7 : tum; // 10,9 gün: teslimin ertesi günü
  const s = $$('.hucre.ilk', hafta)[h]; simdi.style.height = `${s.offsetHeight}px`; simdi.style.transform = `translate3d(${yer / 7 * hafta.clientWidth}px, ${s.offsetTop}px, 0)`; for (const o of olaylar) o.classList.toggle('gecti', tum >= ((+o.style.getPropertyValue('--h') - 1) * 7 + +o.style.getPropertyValue('--c') - 1) + (+o.style.getPropertyValue('--k') === 2 ? .55 : .2));
}
const haftaIste = () => { if (!haftaKare) haftaKare = requestAnimationFrame(haftaIlerle); };

/* ---------- yapraklı takvim ---------- */
const YAPRAK = {
  tr: {
    hava: ['Havayolu', '2–7', 'gün, varış yerine göre', 'Takvim sıkışıksa', 'Numune, yedek parça, ilaç ya da duran bir üretim hattı için. En hızlısı, kilo başına en pahalısı.', 'Ekspres kargo, charter uçuş, özel kargo'],
    kara: ['Karayolu', '4–14', 'gün, varış yerine göre', 'Kapıdan kapıya gidecekse', 'Avrupa, Orta Asya ve Orta Doğu’ya. Yarım tır da olur, soğuk zincir de.', 'Tam araç, parsiyel, frigorifik, mega ve jumbo tır'],
    demir: ['Demiryolu', '7–30', 'gün, varış yerine göre', 'Gemi yavaş, uçak pahalıysa', 'Çin–Avrupa hattında ve Orta Asya’da ikisinin arasını bulur.', 'Blok tren, intermodal, Çin–Avrupa koridoru'],
    deniz: ['Denizyolu', '5–50', 'gün, varış yerine göre', 'Yük büyük, tarih esnekse', 'Tonlarca yükü en hesaplı taşıyan yol. Konteyneri doldurmasanız da olur.', 'Tam konteyner, parsiyel konteyner, Ro-Ro'],
    proje: ['Açık yük ve proje', 'Ölç', 'önce ölçü, sonra tarih', 'Konteynere sığmıyorsa', 'Enini, boyunu, yüksekliğini ve ağırlığını yazın. Aracı, izinleri ve takvimi ona göre kuralım.', 'Gabari dışı yük, ağır yük, proje yönetimi'],
    depo: ['Depolama', 'Dur', 'İstanbul’da', 'Yük hazır, alıcı değilse', 'Yola çıkacağı güne kadar İstanbul’da bekler.', 'Genel depo, soğuk zincir, gümrüklü antrepo'],
  },
  en: {
    hava: ['Air freight', '2–7', 'days, depending on where', 'When the calendar is tight', 'For samples, spare parts, medicine or a production line that has stopped. The fastest, and the most expensive per kilo.', 'Express, charter flight, special cargo'],
    kara: ['Road freight', '4–14', 'days, depending on where', 'When it goes door to door', 'To Europe, Central Asia and the Middle East. Half a truck is fine, so is a cold chain.', 'Full load, part load, chilled, mega and jumbo trailers'],
    demir: ['Rail freight', '7–30', 'days, depending on where', 'When sea is slow and air is dear', 'It sits between the two on the China–Europe line and in Central Asia.', 'Block train, intermodal, China–Europe corridor'],
    deniz: ['Sea freight', '5–50', 'days, depending on where', 'When it is big and can wait', 'The cheapest way to move tons. You do not have to fill the container.', 'Full container, shared container, Ro-Ro'],
    proje: ['Oversize and project', 'XXL', 'measure first, then the date', 'When it does not fit a container', 'Write its length, width, height and weight. We plan the vehicle, permits and calendar around it.', 'Out of gauge, heavy lift, project management'],
    depo: ['Storage', 'Wait', 'in Istanbul', 'When the buyer is not ready yet', 'It waits in Istanbul until the day it leaves.', 'General, cold chain and bonded storage'],
  },
};
const yaprak = $('#yaprak'), SIRA = Object.keys(YAPRAK.tr); let acikH = 'hava', kopuyor = false;
function yaprakYaz(h) { const v = YAPRAK[dil()][h]; ['.y-ad', '.y-sayi', '.y-birim', 'h3', '.y-metin', '.y-secenek'].forEach((q, i) => { $(q, yaprak).textContent = i === 1 ? v[i].replace('–', '\u200a–\u200a') : v[i]; }); yaprak.dataset.h = h; $('.y-sayi', yaprak).style.fontSize = v[1].length > 4 ? '34cqw' : ''; yaprak.setAttribute('aria-labelledby', `s-${h}`); $('#hizmetler').style.setProperty('--t', getComputedStyle(yaprak).getPropertyValue('--t')); $$('#hizListe button').forEach((b) => { const s = b.dataset.h === h; b.setAttribute('aria-selected', String(s)); b.tabIndex = s ? 0 : -1; }); }
function yapragaGec(h, odak) {
  if (h === acikH) return; if (!azalt) { // kopan yaprak: önce sağ üstten çözülür, sonra düşer
    const k = yaprak.cloneNode(true); k.removeAttribute('id'); k.removeAttribute('role'); k.removeAttribute('tabindex'); k.setAttribute('aria-hidden', 'true'); k.classList.add('kopan'); $('#blok').append(k);
    k.animate([{ transform: 'none' }, { transform: 'rotate(5deg) translateY(4px)', offset: .28, easing: 'cubic-bezier(.55,0,.9,.5)' }, { transform: `translate(${-60}px, ${innerHeight}px) rotate(34deg)`, opacity: 1 }], { duration: 780, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => k.remove(); setTimeout(() => k.remove(), 1000);
  }
  acikH = h; yaprakYaz(h); const b = $(`#s-${h}`); if (odak) b.focus(); const l = $('#hizListe'); if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - 20, behavior: azalt ? 'auto' : 'smooth' });
}
$('#hizListe').addEventListener('click', (o) => { const b = o.target.closest('button'); if (b) yapragaGec(b.dataset.h); });
$('#hizListe').addEventListener('keydown', (o) => { const i = SIRA.indexOf(acikH), n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: 5 }[o.key]; if (n === undefined) return; o.preventDefault(); yapragaGec(SIRA[(n + 6) % 6], true); });
$('#cevir').addEventListener('click', () => yapragaGec(SIRA[(SIRA.indexOf(acikH) + 1) % 6]));

/* ---------- yıllar ---------- */
function yillariCiz() {
  const e = en(), son = istanbul().gun.getFullYear(), dolu = $('#yillar .doldu') !== null; let h = '';
  for (let y = 1967; y <= son; y++) h += y === 1967 ? `<li class="ozel"><b>1967</b>${e ? 'Founded in Istanbul' : 'İstanbul’da kurulduk'}</li>` : y === 2024 ? `<li class="ozel"><b>2024</b>${e ? '<a href="https://www.gtran.net/com/afsarglobal2024/" target="_blank" rel="noopener">GTRAN</a> and <a href="https://www.glafamily.com/en/member-directory" target="_blank" rel="noopener">GLA</a> member' : '<a href="https://www.gtran.net/com/afsarglobal2024/" target="_blank" rel="noopener">GTRAN</a> ve <a href="https://www.glafamily.com/en/member-directory" target="_blank" rel="noopener">GLA</a> üyesi'}</li>` : `<li>${y}</li>`;
  for (const k of [16, 8, 6]) $('#yillar').style.setProperty(`--son-${k}`, k - (son - 2026) % k); $('#yillar').innerHTML = h + `<li class="son-kutu">${e ? 'Today we carry for more than 500 companies, to over 150 countries.' : 'Bugün 500’ü aşkın firmanın yükünü 150’den fazla ülkeye taşıyoruz.'}</li>`; if (dolu || azalt) $$('#yillar li').forEach((l) => l.classList.add('doldu'));
}
new IntersectionObserver((l, g) => { if (!l.at(-1).isIntersecting) return; g.disconnect(); $$('#yillar li').forEach((x, i) => setTimeout(() => x.classList.add('doldu'), azalt ? 0 : i * 22)); }, { rootMargin: '0px 0px -30% 0px' }).observe($('#yillar'));

/* ---------- randevu ---------- */
let gunSirasi = 0; const SAAT = Array.from({ length: 9 }, (_, i) => 9 + i);
function saatleriCiz() {
  const { gun, dk } = istanbul(), eski = $('#randevu input[name="saat"]:checked')?.value, G = []; let d = gun; if (!isGunuMu(d) || dk >= 17 * 60 - 20) d = isGunune(ekle(d, 1)); while (G.length < 5) { G.push(d); d = isGunune(ekle(d, 1)); }
  const baslik = (x) => { const f = fark(gun, x); return f === 0 ? (en() ? 'Today' : 'Bugün') : f === 1 ? (en() ? 'Tomorrow' : 'Yarın') : haftaGunu(x); };
  $('#gunSec').innerHTML = G.map((x, i) => `<button type="button" role="tab" aria-selected="${i === gunSirasi}" data-i="${i}">${bicim(x, { weekday: 'short' })}<b>${x.getDate()}</b></button>`).join('');
  $('#saatIzgara').innerHTML = G.map((x, i) => `<div class="sutun${i === gunSirasi ? ' acik' : ''}"><p class="sutun-bas"><b>${baslik(x)}</b>${gunAy(x)}</p>${SAAT.map((s) => { const v = `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}-${s}`, gecti = !fark(gun, x) && s * 60 <= dk + 15; return `<label class="saat"><input type="radio" name="saat" value="${v}" aria-label="${tamGun(x)} ${s}${en() ? ':' : '.'}00"${gecti ? ' disabled' : ''}><span>${String(s).padStart(2, '0')}${en() ? ':' : '.'}00</span></label>`; }).join('')}</div>`).join('');
  const s = (eski && $(`#randevu input[value="${eski}"]:not(:disabled)`)) || $('#randevu input[name="saat"]:not(:disabled)'); if (s) s.checked = true; secilenYaz();
}
const secilenMetni = () => { const v = $('#randevu input[name="saat"]:checked')?.value; if (!v) return ''; const [y, a, g, s] = v.split('-').map(Number), d = new Date(y, a - 1, g, 12); return en() ? `${tamGun(d)}, ${String(s).padStart(2, '0')}:00` : `${tamGun(d)}, ${String(s).padStart(2, '0')}.00`; };
function secilenYaz() { $('#secilen').textContent = secilenMetni(); }
$('#saatIzgara').addEventListener('change', secilenYaz);
$('#gunSec').addEventListener('click', (o) => { const b = o.target.closest('button'); if (!b) return; gunSirasi = +b.dataset.i; $$('#gunSec button').forEach((x, i) => x.setAttribute('aria-selected', String(i === gunSirasi))); $$('.sutun').forEach((x, i) => x.classList.toggle('acik', i === gunSirasi)); const s = $('.sutun.acik input:not(:disabled)'); if (s) { s.checked = true; secilenYaz(); } });
$('#planSil').addEventListener('click', () => { sec(null); $('#ad').focus(); });
const HATA = { ad: ['Adınızı yazın, size nasıl sesleneceğimizi bilelim.', 'Please write your name so we know who to ask for.'], tel: ['Telefon numaranızı alan koduyla yazın. Örneğin 0532 123 45 67.', 'Please write your phone number with the area code.'] }, gecerli = { ad: (v) => v.trim().length > 1, tel: (v) => { const n = v.replace(/\D/g, '').length; return n >= 10 && n <= 15; } };
const denetle = (k) => { const i = $(`#${k}`), h = $(`#${k}-hata`), iyi = gecerli[k](i.value); i.setAttribute('aria-invalid', String(!iyi)); h.hidden = iyi; h.textContent = iyi ? '' : HATA[k][+en()]; return iyi; };
for (const k of ['ad', 'tel']) $(`#${k}`).addEventListener('input', () => { if ($(`#${k}`).getAttribute('aria-invalid') === 'true') denetle(k); });
$('#randevu').addEventListener('submit', (o) => { o.preventDefault(); const y = ['ad', 'tel'].filter((k) => !denetle(k)); if (y.length) { $(`#${y[0]}`).focus(); return; } const m = secilenMetni(); $('#tamamSaat').textContent = en() ? `${m}. We will call you.` : `${m}. Sizi arayacağız.`; $('.saatler').hidden = $('.kunye').hidden = true; $('#tamam').hidden = false; $('#tamam').focus({ preventScroll: true }); });
$('#yeniden').addEventListener('click', () => { $('.saatler').hidden = $('.kunye').hidden = false; $('#tamam').hidden = true; $('#randevu input:checked')?.focus(); });

/* ---------- üst çubuk ve menü ---------- */
const ust = $('#ust'), md = $('.menu-dugme'), menu = $('#menu'), menuYap = (a) => { kok.classList.toggle('menu-acik', a); md.setAttribute('aria-expanded', String(a)); }; let sy = scrollY;
addEventListener('scroll', () => { haftaIste(); const f = scrollY - sy; if (Math.abs(f) > 8) { ust.classList.toggle('sakli', f > 0 && scrollY > innerHeight * .8 && !ust.contains(document.activeElement)); sy = scrollY; } }, { passive: true }); addEventListener('resize', haftaIste);
md.addEventListener('click', () => { const a = !kok.classList.contains('menu-acik'); menuYap(a); if (a) $('a', menu).focus(); }); menu.addEventListener('click', (o) => { if (o.target.closest('a')) menuYap(false); }); addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menuYap(false); md.focus(); } });
new IntersectionObserver((l) => kok.classList.toggle('ana-gecti', !l.at(-1).isIntersecting), { rootMargin: '-72px 0px 0px' }).observe($('.oncelik')); const altta = new Set(), altG = new IntersectionObserver((l) => { l.forEach((q) => q.isIntersecting ? altta.add(q.target) : altta.delete(q.target)); kok.classList.toggle('sonda', altta.size > 0); }, { rootMargin: '-20% 0px 0px' }); altG.observe($('#arama')); altG.observe($('#iletisim'));

/* ---------- başlat ---------- */
document.addEventListener('dil', () => { $('#yer').innerHTML = Object.entries(SURE).map(([k, v]) => `<option value="${k}"${k === durum.yer ? ' selected' : ''}>${en() ? v.en : ekli(v.tr, 'e')}</option>`).join(''); tazele(false); haftaCiz(); haftaIlerle(); yaprakYaz(acikH); yillariCiz(); saatleriCiz(); });
dilKur(); mesaiKur(dil);
const ilk = document.fonts?.ready ? Promise.race([document.fonts.ready, bekle(1200)]) : bekle(0);
ilk.then(() => { yerlestir(); yaris(); requestAnimationFrame(() => requestAnimationFrame(() => kok.classList.add('hazir'))); });
