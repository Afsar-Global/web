import { dilKur, dil } from '../ortak/dil.js';
import { haritaKur } from './harita.js';
import { YER, rota, mesafe, uzerinden, modlar, mx, my } from './rotalar.js';

const kok = document.documentElement;
const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dar = matchMedia('(max-width: 899.98px)');
const sec = (s, k = document) => k.querySelector(s), hepsi = (s, k = document) => [...k.querySelectorAll(s)];
const kutu = sec('.harita'), cerceve = sec('.cerceve'), kol = sec('.kol');
const ad = (id) => YER[id][dil() === 'en' ? 1 : 0];

dilKur();

/* harita yazı sütununun sağında açılır; sütunun altında kâğıt boş kalır */
function bosluk(W, H, bant) {
  if (dar.matches) return { sol: bant + 6, sag: bant + 6, ust: bant + 6, alt: bant + 6 };
  const s = kol.getBoundingClientRect().right - kutu.getBoundingClientRect().left;
  kok.style.setProperty('--m0', `${Math.round(s + 6)}px`);
  kok.style.setProperty('--m1', `${Math.round(s + 6 + W * .1)}px`);
  return { sol: s + 6 + W * .075, sag: bant + 34, ust: bant + 8, alt: bant + 8 };
}
const harita = await haritaKur({ kutu, cerceve, bosluk, azalt, dil }).catch((h) => { console.error(h); return null; });

/* --- sahneler --- */
const kutuYap = (b, g, d, k) => [mx(b), my(k), mx(d), my(g)]; // batı, güney, doğu, kuzey
const birlesik = (l) => l.reduce((a, r) => [Math.min(a[0], r.kutu[0]), Math.min(a[1], r.kutu[1]), Math.max(a[2], r.kutu[2]), Math.max(a[3], r.kutu[3])], [9, 9, -9, -9]);
const coz = (s) => { const [m, b] = s.split(':'); return rota('istanbul', b, m); };
const pusula = (aci) => { const g = sec('.gul'), s = parseFloat(g.style.getPropertyValue('--aci')) || 0, f = ((aci - s) % 360 + 540) % 360 - 180; g.style.setProperty('--aci', `${(s + f).toFixed(1)}deg`); };
const MARMARA = [
  { ad: ['Pendik', 'Pendik'], k: [29.235, 40.877], yon: 'sag', ana: true },
  { ad: ['Sabiha Gökçen Havalimanı', 'Sabiha Gökçen Airport'], k: [29.31, 40.9], yon: 'sag', kisa: 'SAW' },
  { ad: ['İstanbul Havalimanı', 'Istanbul Airport'], k: [28.74, 41.27], yon: 'sol', kisa: 'IST' },
  { ad: ['Halkalı Garı', 'Halkalı rail terminal'], k: [28.766, 41.02], yon: 'sol' },
  { ad: ['Ambarlı Limanı', 'Port of Ambarlı'], k: [28.68, 40.962], yon: 'alt' },
  { ad: ['Derince Limanı', 'Port of Derince'], k: [29.83, 40.752], yon: 'ust' },
  { ad: ['Gemlik Limanı', 'Port of Gemlik'], k: [29.12, 40.425], yon: 'sag' },
];
MARMARA[0].yon = 'sol';
const AG = ['londra', 'paris', 'frankfurt', 'varsova', 'dubai', 'mumbai', 'singapur', 'hongkong', 'sanghay', 'newyork', 'lagos', 'taskent'];

let secili = 'deniz:rotterdam', formRota = null, sahne = '';
const tekRota = (r, hemen) => {
  if (!harita) return;
  const k = { kutu: r.kutu, enCok: 9000 }, sure = hemen ? harita.acil(k) : harita.git(k);
  harita.goster([{ r, bekle: hemen ? sure : sure * .42, sure: azalt ? 1 : 1500 + Math.min(1300, r.km / 9) }]);
  pusula(r.aci);
};
const cokRota = (liste, k = {}) => { const l = liste.map(coz), s = harita.git({ kutu: birlesik(l), ...k }); harita.goster(l.map((r, i) => ({ r, bekle: s * .4, sure: 1500, tur: 19000 + i * 3300, faz: (i * .29 + .12) % 1 }))); pusula(0); };
const SAHNE = {
  rota: (hemen) => tekRota(coz(secili), hemen),
  deniz: () => cokRota(['deniz:trieste', 'deniz:rotterdam', 'deniz:newyork', 'deniz:sanghay'], { pay: 40 }),
  kara: () => cokRota(['kara:munih', 'kara:baku', 'kara:erbil', 'kara:taskent']),
  hava: () => cokRota(['hava:londra', 'hava:dubai', 'hava:hongkong', 'hava:newyork'], { pay: 40 }),
  demir: () => tekRota(coz('demir:xian')),
  ag: () => cokRota(AG.map((a) => `hava:${a}`), { pay: 40 }),
  marmara: () => { harita.goster([], { ek: MARMARA }); harita.git({ kutu: kutuYap(28.05, 40.28, 30.05, 41.42), pay: 20, enCok: 3e5 }); pusula(0); },
  form: () => (formRota ? tekRota(formRota) : SAHNE.rota()),
  pendik: () => { harita.goster([], { ek: MARMARA.slice(0, 2) }); harita.git({ kutu: kutuYap(28.98, 40.72, 29.5, 41.02), pay: 10, enCok: 9e5 }); pusula(0); },
};
const bolumler = hepsi('[data-sahne]');
function sahneSec(ilk) {
  const y = dar.matches ? innerHeight * .62 : innerHeight * .56;
  const b = bolumler.findLast((e) => e.getBoundingClientRect().top <= y) ?? bolumler[0];
  kok.classList.toggle('cekil', dar.matches && bolumler.indexOf(b) >= bolumler.findIndex((e) => e.id === 'teklif'));
  if (b.dataset.sahne === sahne) return;
  sahne = b.dataset.sahne;
  hepsi('.uzak tr.on').forEach((t) => t.classList.remove('on'));
  if (harita) SAHNE[sahne](ilk === true);
}

/* --- metinler --- */
const kucult = (s) => s.charAt(0).toLocaleLowerCase(dil()) + s.slice(1);
const cumle = (r) => {
  const en = dil() === 'en', v = uzerinden(r, dil());
  const m = r.mod === 'hava' ? (en ? `${mesafe(r, 'en')} by great circle` : `kuş uçuşu ${mesafe(r, 'tr')}`) : r.belgeli ? mesafe(r, dil()) : `${en ? 'about' : 'yaklaşık'} ${mesafe(r, dil())}`;
  return [m, v].filter(Boolean).join(', ');
};
const TUR = { deniz: ['denizyolu', 'sea'], kara: ['karayolu', 'road'], hava: ['havayolu', 'air'], demir: ['demiryolu', 'rail'] };
function yaz() {
  const r = coz(secili);
  sec('#sonuc strong').textContent = `${ad(r.a)} – ${ad(r.b)}`;
  sec('#sonuc span').textContent = cumle(r);
  hepsi('[data-tablo]').forEach((t) => {
    const g = t.tBodies[0];
    g.innerHTML = t.dataset.tablo.split(' ').map((s) => { const q = coz(s); return `<tr data-r="${s}"><th scope="row"><button type="button">${ad(q.b)}</button></th><td>${mesafe(q, dil())}</td></tr>`; }).join('');
  });
  sec('#yerler').innerHTML = Object.keys(YER).filter((k) => k !== 'pendik').map((k) => `<option value="${ad(k)}">`).join('');
  formYaz(false);
}

/* --- açılış: varış seçimi --- */
hepsi('[name="varis"]').forEach((e) => e.addEventListener('change', () => { secili = e.value; yaz(); if (sahne === 'rota') SAHNE.rota(); }));
sec('#rota-teklif').addEventListener('click', () => {
  const r = coz(secili);
  form.nereden.value = ad('istanbul'); form.nereye.value = ad(r.b); sec(`[name="yol"][value="${r.mod}"]`).checked = true;
  formYaz(true);
});

/* --- uzaklık çizelgeleri: üzerine gelince rota öne çıkar, basınca harita ona gider --- */
hepsi('[data-tablo]').forEach((t) => {
  const bul = (o) => o.target.closest('tr')?.dataset.r;
  t.addEventListener('pointerover', (o) => { const s = bul(o); if (s && o.pointerType === 'mouse' && !t.querySelector('.on')) harita?.vurgula(coz(s)); });
  t.addEventListener('pointerleave', () => { if (!t.querySelector('.on')) harita?.vurgula(null); });
  t.addEventListener('focusin', (o) => { if (o.target.matches(':focus-visible') && bul(o)) harita?.vurgula(coz(bul(o))); });
  t.addEventListener('click', (o) => {
    const s = bul(o); if (!s) return;
    const tr = o.target.closest('tr'), acik = tr.classList.contains('on');
    hepsi('tr', t).forEach((q) => q.classList.remove('on'));
    if (acik) { SAHNE[sahne]?.(); return; }
    tr.classList.add('on'); const r = coz(s);
    harita?.vurgula(r); harita?.git({ kutu: r.kutu, enCok: 9000 }); harita?.gulYeri([r]); pusula(r.aci);
  });
});

/* --- form: yazılan şehir tanınırsa rota haritada çizilir --- */
const form = sec('#form'), tamam = sec('.form-tamam');
const sade = (s) => s.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f’'\s-]/g, '').replace(/ı/g, 'i');
const SOZLUK = new Map(Object.entries(YER).flatMap(([k, v]) => [[sade(v[0]), k], [sade(v[1]), k]]));
const tani = (s) => SOZLUK.get(sade(s));
function oner(a, b) { // "Siz önerin": yakınsa kara, liman varsa deniz, yoksa hava
  const uy = modlar(b).filter((m) => m === 'hava' || modlar(a).includes(m)).map((m) => rota(a, b, m)).filter(Boolean);
  const k = uy.find((r) => r.mod === 'kara' && r.km < 3000);
  return k ?? uy.find((r) => r.mod === 'deniz') ?? uy.find((r) => r.mod === 'kara') ?? uy.find((r) => r.mod === 'hava');
}
function formYaz(ciz = true) {
  const not = sec('#form-rota'), a = tani(form.nereden.value), b = tani(form.nereye.value), en = dil() === 'en';
  if (!form.nereye.value.trim()) { not.hidden = true; formRota = null; return; }
  not.hidden = false;
  if (!a || !b || a === b) { formRota = null; not.textContent = en ? 'This place is not on our chart, but we can still quote for it.' : 'Bu yer haritada kayıtlı değil, yine de teklif verebiliriz.'; return; }
  const m = form.yol.value; let r = m === 'siz' ? oner(a, b) : rota(a, b, m) ?? null, ek = '';
  if (!r) { r = oner(a, b); ek = en ? ' (no direct line for the mode you picked)' : ' (seçtiğiniz yolun doğrudan hattı yok)'; }
  not.textContent = `${ad(a)} – ${ad(b)}: ${en ? 'by ' : ''}${TUR[r.mod][en ? 1 : 0]}, ${cumle(r)}${ek}`;
  if (ciz && r !== formRota && sahne === 'form') { formRota = r; SAHNE.form(); }
  formRota = r;
}
let bekle = 0;
['nereden', 'nereye'].forEach((k) => form[k].addEventListener('input', () => { clearTimeout(bekle); bekle = setTimeout(formYaz, 260); }));
hepsi('[name="yol"]').forEach((e) => e.addEventListener('change', () => formYaz()));

const zorunlu = hepsi('[required]', form);
const denetle = (e) => {
  const kotu = !e.value.trim();
  e.closest('.alan').classList.toggle('yanlis', kotu); e.setAttribute('aria-invalid', String(kotu));
  kotu ? e.setAttribute('aria-describedby', `${e.id}-h`) : e.removeAttribute('aria-describedby');
  return !kotu;
};
zorunlu.forEach((e) => e.addEventListener('input', () => { if (e.closest('.alan').classList.contains('yanlis')) denetle(e); }));
form.addEventListener('submit', (o) => {
  o.preventDefault();
  const kotu = zorunlu.filter((e) => !denetle(e));
  if (kotu.length) { kotu[0].focus(); return; }
  const v = Object.fromEntries(new FormData(form)), en = dil() === 'en';
  const y = v.yol === 'siz' ? (en ? 'we suggest the route' : 'yolu biz önereceğiz') : `${en ? 'by ' : ''}${TUR[v.yol][en ? 1 : 0]}`;
  sec('.ozet').textContent = `${v.nereden} – ${v.nereye}, ${y}. ${v.yuk}`;
  tamam.hidden = false; tamam.focus();
});
sec('.metin-dugme').addEventListener('click', () => { form.reset(); form.nereden.value = ad('istanbul'); tamam.hidden = true; formYaz(); form.nereye.focus(); });

/* --- menü --- */
const menuDugme = sec('.menu-dugme');
const menu = (ac) => { kok.classList.toggle('menu-acik', ac); menuDugme.setAttribute('aria-expanded', String(ac)); };
menuDugme.addEventListener('click', () => menu(!kok.classList.contains('menu-acik')));
sec('#menu').addEventListener('click', (o) => { if (o.target.closest('a')) menu(false); });
addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menu(false); menuDugme.focus(); } });
dar.addEventListener('change', () => menu(false));

/* --- başlat --- */
yaz();
document.addEventListener('dil', () => { const a = tani(form.nereden.value), b = tani(form.nereye.value); if (a) form.nereden.value = ad(a); if (b) form.nereye.value = ad(b); yaz(); harita?.yenile(); });
sahneSec(true);
kok.classList.add('hazir');
let bekleyen = 0;
addEventListener('scroll', () => { if (!bekleyen) bekleyen = requestAnimationFrame(() => { bekleyen = 0; sahneSec(); }); }, { passive: true });
addEventListener('resize', () => sahneSec());
/* harita görünmüyorken çizmez */
new IntersectionObserver(([g]) => harita?.durdur(g.boundingClientRect.top <= 80 && g.isIntersecting && !dar.matches)).observe(sec('.son'));
new MutationObserver(() => harita?.durdur(kok.classList.contains('cekil'))).observe(kok, { attributes: true, attributeFilter: ['class'] });
