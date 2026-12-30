import { dilKur, dil } from '../ortak/dil.js';
import { sahneKur } from './sahne.js';

const kok = document.documentElement;
const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
const genis = matchMedia('(min-width: 1000px)');
const ust = document.getElementById('ust');
const giris = document.querySelector('.giris');
const cubuk = document.querySelector('.mobil-cubuk');

dilKur();

/* üst bölüm: denizin üstünde beyaz, geçiş sırasında gizli, içerikte dolu */
let girisDurum = { p: 0, kapli: false, gecis: false }, sonY = scrollY, saklan = false;
function ustGuncelle() {
  const icerikte = scrollY > giris.offsetTop + giris.offsetHeight - 90;
  const fark = scrollY - sonY;
  if (Math.abs(fark) > 8) { saklan = icerikte && fark > 0; sonY = scrollY; }
  if (ust.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) saklan = false;
  ust.classList.toggle('dolu', icerikte);
  ust.classList.toggle('acik', !icerikte && girisDurum.kapli);
  ust.classList.toggle('saklan', saklan || (!icerikte && girisDurum.gecis));
  cubuk.classList.toggle('gorunur', scrollY > innerHeight * .9);
}
addEventListener('scroll', ustGuncelle, { passive: true });
ust.addEventListener('focusin', ustGuncelle);
const sahne = sahneKur({ giris, azalt, degisti: (d) => { if (d.kapli !== girisDurum.kapli || d.gecis !== girisDurum.gecis) { girisDurum = d; ustGuncelle(); } } });
ustGuncelle();

/* mobil menü */
const menuDugme = document.querySelector('.menu-dugme');
const menu = (ac) => { kok.classList.toggle('menu-acik', ac); menuDugme.setAttribute('aria-expanded', String(ac)); };
menuDugme.addEventListener('click', () => menu(!kok.classList.contains('menu-acik')));
document.getElementById('menu').addEventListener('click', (o) => { if (o.target.closest('a')) menu(false); });
addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menu(false); menuDugme.focus(); } });
genis.addEventListener('change', () => menu(false));

/* hizmetler: seçilen hizmetin fotoğrafı, geminin teknesi gibi çukur bir kenarla alttan yükselir */
const dugmeler = [...document.querySelectorAll('.hizmet h3 button')];
const panel = (d) => document.getElementById(d.getAttribute('aria-controls'));
let aktif = dugmeler[0];
const dalga = (y, cukur) => {
  const n = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20; n.push(`${u * 100}% ${y + cukur * (1 - (2 * u - 1) ** 2)}%`); }
  return `polygon(${n.join(',')},100% 101%,0% 101%)`;
};
function sec(d, { odak = false } = {}) {
  if (d === aktif) {
    if (!genis.matches) { const ac = d.getAttribute('aria-expanded') !== 'true'; d.setAttribute('aria-expanded', String(ac)); panel(d).classList.toggle('on', ac); }
    return;
  }
  const eski = panel(aktif), yeni = panel(d);
  aktif.setAttribute('aria-expanded', 'false');
  d.setAttribute('aria-expanded', 'true');
  aktif = d;
  document.querySelectorAll('.hizmet-panel.arka').forEach((p) => p.classList.remove('arka'));
  eski.classList.remove('on');
  yeni.classList.add('on');
  if (genis.matches && !azalt) {
    eski.classList.add('arka');
    const img = yeni.querySelector('img');
    img.getAnimations().forEach((a) => a.cancel());
    const a = img.animate([{ clipPath: dalga(100, 0) }, { clipPath: dalga(44, 24), offset: .5 }, { clipPath: dalga(-1, 0) }], { duration: 760, easing: 'cubic-bezier(.45, .05, .15, 1)' });
    a.finished.then(() => { if (aktif === d) eski.classList.remove('arka'); }).catch(() => {});
    yeni.querySelector('.hizmet-yazi').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' });
  }
  if (odak) d.focus({ preventScroll: true });
}
let niyet = 0;
dugmeler.forEach((d, i) => {
  d.addEventListener('click', () => sec(d));
  d.addEventListener('pointerenter', (o) => { if (o.pointerType !== 'mouse' || !genis.matches) return; clearTimeout(niyet); niyet = setTimeout(() => sec(d), 110); });
  d.addEventListener('pointerleave', () => clearTimeout(niyet));
  d.addEventListener('keydown', (o) => {
    const y = { ArrowDown: 1, ArrowUp: -1 }[o.key];
    if (!y) return;
    o.preventDefault();
    const s = dugmeler[(i + y + dugmeler.length) % dugmeler.length];
    genis.matches ? sec(s, { odak: true }) : s.focus();
  });
});
document.querySelectorAll('[data-ac]').forEach((a) => a.addEventListener('click', () => sec(document.querySelector(`[aria-controls="${a.dataset.ac}"]`))));
/* ilk açılışta görünmeyen fotoğrafları, bölüme yaklaşınca hazırla */
new IntersectionObserver(([g], o) => { if (g.isIntersecting) { document.querySelectorAll('.hizmet-ic img[loading]').forEach((i) => { if (genis.matches) i.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '600px' }).observe(document.querySelector('.hizmetler'));

/* süreç çizgisindeki gemi ve saha fotoğrafı kaydırmaya bağlı ilerler */
const surec = document.querySelector('.surec'), hat = document.querySelector('.hat'), adimlar = document.querySelector('.adimlar');
const foto = document.querySelector('.hak-foto');
let y1 = 0, y2 = .5, h1 = 0, h2 = .5, kare = 0, son = 0;
const sik = (v) => Math.min(1, Math.max(0, v));
function hedefle() {
  const a = surec.getBoundingClientRect(), b = foto.getBoundingClientRect();
  h1 = sik((innerHeight * .82 - a.top) / (a.height * .92));
  h2 = sik((innerHeight - b.top) / (innerHeight + b.height));
  if (!kare && a.top < innerHeight * 1.3 && b.bottom > -200) { son = performance.now(); kare = requestAnimationFrame(ilerle); }
}
function ilerle(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000)); son = t; kare = 0;
  const e = azalt ? 1 : 1 - Math.exp(-dt * 6);
  y1 += (h1 - y1) * e; y2 += (h2 - y2) * e;
  hat.style.setProperty('--y', y1.toFixed(4));
  if (!azalt) foto.style.setProperty('--k', y2.toFixed(4));
  if (Math.abs(h1 - y1) + Math.abs(h2 - y2) > .0006) kare = requestAnimationFrame(ilerle);
}
new ResizeObserver(() => { hat.style.setProperty('--hat-boy', `${adimlar.offsetHeight}px`); hedefle(); }).observe(adimlar);
addEventListener('scroll', hedefle, { passive: true });
hedefle();

/* teklif formu: taslakta gönderilmez, yalnızca davranışı gösterir */
const form = document.getElementById('form'), tamam = form.querySelector('.form-tamam');
const zorunlu = [...form.querySelectorAll('[required]')];
const denetle = (e) => {
  const kotu = !e.value.trim();
  e.closest('.alan').classList.toggle('yanlis', kotu);
  e.setAttribute('aria-invalid', String(kotu));
  kotu ? e.setAttribute('aria-describedby', `${e.id}-h`) : e.removeAttribute('aria-describedby');
  return !kotu;
};
zorunlu.forEach((e) => e.addEventListener('input', () => { if (e.closest('.alan').classList.contains('yanlis')) denetle(e); }));
form.addEventListener('submit', (o) => {
  o.preventDefault();
  const kotu = zorunlu.filter((e) => !denetle(e));
  if (kotu.length) { kotu[0].focus(); return; }
  const v = Object.fromEntries(new FormData(form));
  const biz = dil() === 'en' ? 'we suggest the route' : 'yolu biz önereceğiz';
  const yol = v.yol === 'siz' ? biz : form.querySelector('[name="yol"]:checked + span').textContent.toLocaleLowerCase(dil());
  tamam.querySelector('.ozet').textContent = `${v.nereden} – ${v.nereye}, ${yol}. ${v.yuk}`;
  tamam.hidden = false;
  tamam.focus();
});
tamam.querySelector('button').addEventListener('click', () => { form.reset(); tamam.hidden = true; zorunlu[0].focus(); });

document.addEventListener('dil', () => sahne.olc());
