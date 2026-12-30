import { dilKur, dil } from '../ortak/dil.js';

const sec = (s, k = document) => k.querySelector(s), hep = (s, k = document) => [...k.querySelectorAll(s)], kok = document.documentElement;
const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches, darMi = () => innerWidth < 760, dik = matchMedia('(max-aspect-ratio: 1/1)');
const sinir = (a, b, v) => Math.min(b, Math.max(a, v)), adim = (a, b, v) => { v = sinir(0, 1, (v - a) / (b - a)); return v * v * (3 - 2 * v); }, ara = (a, b, t) => a + (b - a) * t;
const cik = (t) => 1 - (1 - sinir(0, 1, t)) ** 4, CAP = .734;
dilKur();

/* ---------- harf ölçüsü: genişlik ekseni 75–125 arasında, harf kendi dilimini doldurur ---------- */
/* cetvel sıfır boyutlu bir kutuda durur; yoksa telefonda sayfayı bir an genişletip kaydırmayı bozar */
const EM = new Map(), kutu = document.createElement('div'), cetvel = document.createElement('span'); kutu.setAttribute('aria-hidden', 'true'); kutu.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;contain:strict'; cetvel.style.cssText = 'position:absolute;white-space:pre;font:800 200px "Mona Sans","Arial Narrow",Arial'; kutu.append(cetvel); document.body.append(kutu);
function em(m) {
  if (EM.has(m)) return EM.get(m); cetvel.textContent = m;
  const o = [75, 100, 125].map((w) => { cetvel.style.fontStretch = w + '%'; return cetvel.getBoundingClientRect().width / 200; }); EM.set(m, o); return o;
}
const genislik = (o, h) => h <= o[0] ? 75 : h <= o[1] ? 75 + 25 * (h - o[0]) / Math.max(.001, o[1] - o[0]) : 100 + 25 * sinir(0, 1, (h - o[1]) / Math.max(.001, o[2] - o[1]));

/* ---------- üst ---------- */
const ust = sec('#ust'), menuDugme = sec('.menu-dugme'), menu = (a) => { kok.classList.toggle('menu-acik', a); menuDugme.setAttribute('aria-expanded', String(a)); if (a) ust.classList.remove('sakli'); };
menuDugme.addEventListener('click', () => menu(!kok.classList.contains('menu-acik')));
addEventListener('keydown', (o) => { if (o.key === 'Escape' && kok.classList.contains('menu-acik')) { menu(false); menuDugme.focus(); } });
matchMedia('(min-width: 1100px)').addEventListener('change', () => menu(false));
let sonY = scrollY; const ustYaz = () => { const f = scrollY - sonY; ust.classList.toggle('dolu', scrollY > innerHeight * .5); if (Math.abs(f) > 6) { ust.classList.toggle('sakli', f > 0 && scrollY > innerHeight * .5 && !kok.classList.contains('menu-acik')); sonY = scrollY; } };
document.addEventListener('click', (o) => {
  const a = o.target.closest('a[href^="#"]'); if (!a || o.ctrlKey || o.metaKey || o.shiftKey) return; const id = a.hash.slice(1), e = document.getElementById(id); if (!e) return;
  o.preventDefault(); menu(false); if (a.dataset.yol) form.yol.value = a.dataset.yol, form.yol.dispatchEvent(new Event('change'));
  e.scrollIntoView({ behavior: azalt ? 'instant' : 'smooth', block: 'start' }); history.replaceState(null, '', id === 'ana' ? location.pathname + location.search : a.hash);
  if (id === 'teklif') setTimeout(() => form.ad.focus({ preventScroll: true }), azalt ? 0 : 900); else { e.tabIndex = -1; e.focus({ preventScroll: true }); }
});

/* ---------- giriş: beş dilim ---------- */
const ufuk = sec('.ufuk'), D = hep('.dilim').map((e) => ({ e, harf: hep('.harf', e), m: sec('.harf text', e).textContent })), N = 5;
let hedef = Array(N).fill(1 / N), g = [...hedef], acikNo = -1, UW = 0, UH = 0, fs = 0, kayH = 0, kay = 0, dongu = 0, son = 0, girisT = null, elle = false;
function ac(i) { if (i === acikNo) return; acikNo = i; const b = dik.matches ? .52 : .37; hedef = D.map((_, k) => i < 0 ? 1 / N : k === i ? b : (1 - b) / (N - 1)); D.forEach((d, k) => d.e.classList.toggle('acik', k === i)); uyan(); }
function ufukOlc() { UW = ufuk.getBoundingClientRect().width; UH = ufuk.clientHeight; fs = Math.min(.188 * UW / em('A')[0], .46 * UH / CAP); for (const d of D) d.e.style.setProperty('--fs', fs.toFixed(2) + 'px'); ufukYaz(); }
function ufukYaz() {
  // sınırlar tam cihaz pikseline oturur, yoksa dilimlerin arasında ince bir çizgi kalır
  const cp = UW * devicePixelRatio, tam = (v) => Math.round(v * cp) / cp; let x = 0; D.forEach((d, i) => {
    const w = g[i], s = d.e.style, o = em(d.m), h = w * UW * .94 / fs; s.setProperty('--x', tam(x).toFixed(7)); s.setProperty('--w', (tam(x + w) - tam(x)).toFixed(7)); s.setProperty('--kay', kay.toFixed(2) + 'px'); const bu = dik.matches ? 1 + 1.5 * sinir(0, .4, w - 1 / N) : 1, hb = h / bu; s.setProperty('--b', bu.toFixed(4)); s.setProperty('--sx', Math.min(1, hb / o[0]).toFixed(4));
    const wd = genislik(o, hb).toFixed(1) + '%'; if (d.wd !== wd) { d.wd = wd; for (const q of d.harf) q.style.fontStretch = wd; } if (i === 3) s.setProperty('--kalk', sinir(0, 1, (w - .2) / .17).toFixed(3)); x += w;
  });
}
function uyan() { if (!dongu) { son = performance.now(); dongu = requestAnimationFrame(don); } }
function don(t) {
  const dt = Math.min(.05, (t - son) / 1000); son = t; let is = false; const k = 1 - Math.exp(-dt * 7.5);
  for (let i = 0; i < N; i++) { const f = hedef[i] - g[i]; if (Math.abs(f) > .0003) { g[i] += f * k; is = true; } else g[i] = hedef[i]; }
  const f = kayH - kay; if (Math.abs(f) > .05) { kay += f * (1 - Math.exp(-dt * 5)); is = true; }
  if (girisT !== null) { is = true; const z = (t - girisT) / 1000; D.forEach((d, i) => { const s = d.e.style; s.setProperty('--o', cik((z - .55 - i * .07) / 1.05).toFixed(4)); s.setProperty('--cik-h', cik((z - 1.05 - i * .09) / 1.1).toFixed(4)); s.setProperty('--ceng', adim(1.75, 2.1, z).toFixed(3)); s.setProperty('--et', adim(1.5, 2, z).toFixed(3)); }); if (z > 2.7) { girisT = null; dalga(); } }
  ufukYaz(); dongu = is ? requestAnimationFrame(don) : 0;
}
/* açılıştan sonra beş dilim sırayla bir kez açılıp kapanır: üstüne gelince ne olacağını gösterir */
async function dalga() { for (let i = 0; i < N && !elle; i++) { ac(i); await new Promise((r) => setTimeout(r, 430)); } if (!elle) ac(-1); }
D.forEach((d, i) => { d.e.addEventListener('focus', () => { if (d.e.matches(':focus-visible')) { elle = true; ac(i); } }); d.e.addEventListener('blur', () => ac(-1)); });
ufuk.addEventListener('pointermove', (o) => { elle = true; const e = o.pointerType === 'mouse' ? o.target.closest('.dilim') : null; let i = e ? D.findIndex((d) => d.e === e) : -1; if (o.pointerType !== 'mouse') { let x = 0; i = g.findIndex((w) => { x += w; return o.clientX / UW < x; }); } if (i >= 0) ac(i); if (o.pointerType === 'mouse' && !azalt) { kayH = (.5 - o.clientX / UW) * 18; uyan(); } }, { passive: true });
ufuk.addEventListener('pointerleave', (o) => { if (o.pointerType === 'mouse') { kayH = 0; ac(-1); uyan(); } });

/* ---------- bantlar: söz ufkun arkasından yükselir ---------- */
const B = hep('.manzara').map((m) => { const k = m.closest('.bant, .gece-manzara'), s = sec('.soz', m); return { k, m, id: k.id || 'gece', s, svg: sec('svg', s), t: sec('text', s), foto: hep('.foto', m), p: 0, h: 0, tuval: sec('.yansi', m) }; });
function sozOlc() {
  const dar = darMi(); for (const b of B) {
    const W = b.k.clientWidth, hz = b.s.offsetTop, m = b.t.textContent, o = em(m), no = b.id === 'gece', yil = b.id === 'biz'; b.W = W; b.hz = hz; b.kaydir = dar && !no && !yil; let f, h;
    if (b.kaydir) { f = hz * .5 / CAP; h = o[1]; } else { f = hz * (no ? .5 : yil ? .56 : .6) / CAP; h = W * (no ? .915 : .9) / f; if (h < o[0]) { h = o[0]; f = W * (no ? .915 : .9) / h; } h = Math.min(h, o[2]); }
    b.f = f; b.gen = h * f; b.wd = genislik(o, h); b.s.style.setProperty('--fs', f.toFixed(1) + 'px'); b.svg.style.fontStretch = b.wd.toFixed(1) + '%'; b.ph = b.foto[0].getBoundingClientRect().height / (b.olcek || 1); if (b.tuval) yansiKur(b);
  }
}
const kaydirici = () => { for (const b of B) { const r = b.k.getBoundingClientRect(); b.gorunur = r.top < innerHeight + 80 && r.top + b.hz + 420 > -80; b.h = sinir(0, 1, (innerHeight - r.top) / (innerHeight + b.hz)); } gunYaz(); ustYaz(); uyanB(); };
function bantYaz(b) {
  const p = b.p, r = azalt ? 1 : adim(.16, b.id === 'gece' ? .52 : .56, p); let x = 0;
  if (b.kaydir) x = ara(b.gen / 2 - b.W * .42, -b.gen / 2 + b.W * .42, azalt ? 0 : adim(.3, .92, p)); else if (b.id === 'demir' && !azalt) x = (p - .55) * b.W * .05;
  b.svg.style.transform = `translate(${x.toFixed(1)}px,${((1 - r) * b.f * .98).toFixed(1)}px)`; b.r = r; b.x = x; if (azalt) return;
  if (b.id === 'demir') { const s = `translateX(${((.5 - p) * b.W * .028).toFixed(1)}px)`; b.foto.forEach((q) => { q.style.transform = s; }); }
  else if (b.id === 'hava') { const k = adim(.34, 1, p); b.foto[2].style.transform = `translateY(${(-k * b.ph * .15).toFixed(1)}px) scale(${(1 + k * .1).toFixed(4)})`; }
  else { const s = `scale(${(1 + p * .035).toFixed(4)})`; b.foto.forEach((q) => { q.style.transform = s; }); }
}
let dB = 0, sB = 0; function uyanB() { if (!dB) { sB = performance.now(); dB = requestAnimationFrame(donB); } }
function donB(t) {
  const dt = Math.min(.05, (t - sB) / 1000), k = azalt ? 1 : 1 - Math.exp(-dt * 9); sB = t; let is = false;
  for (const b of B) { const f = b.h - b.p; if (Math.abs(f) > .0004) { b.p = b.gorunur ? b.p + f * k : b.h; is = true; bantYaz(b); } if (b.gorunur && b.tuval && !azalt) { is = true; yansiCiz(b, t / 1000); } }
  dB = is ? requestAnimationFrame(donB) : 0;
}

/* ---------- sudaki yansıma: sözün ters görüntüsü satır satır dalgalanır ---------- */
function yansiKur(b) {
  const t = b.tuval, su = +t.dataset.su, bos = +t.dataset.bos * b.ph, W = b.W, o = W > 1700 ? .75 : 1, ustY = b.hz + (su - parseFloat(getComputedStyle(b.k).getPropertyValue('--f'))) * b.ph, ara_ = Math.max(0, -bos), H = Math.min(b.f * CAP * .95 + ara_, b.ph * (1 - su) * .94); t.style.top = ustY + 'px'; t.style.height = H + 'px'; t.width = Math.round(W * o); t.height = Math.round(H * o);
  /* ters çevrilmiş söz bir kez çizilir; önündeki kıyının gölgesi kadar (bos) aşağıdan başlar ve derinlikle silinir */
  const k = b.ters ??= document.createElement('canvas'), c = k.getContext('2d'), gn = Math.ceil(b.gen * 1.06 * o); k.width = gn; k.height = t.height; c.font = `800 ${b.f * o}px "Mona Sans"`; try { c.fontStretch = b.wd < 81 ? 'extra-condensed' : b.wd < 94 ? 'semi-condensed' : 'normal'; } catch {}
  c.textAlign = 'center'; c.fillStyle = '#fff'; const m = c.measureText(b.t.textContent).width; c.filter = `blur(${2 * o}px)`; c.setTransform(b.gen * o / m, 0, 0, -1, gn / 2, -bos * o); c.fillText(b.t.textContent, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalCompositeOperation = 'destination-in'; const s = c.createLinearGradient(0, ara_ * o, 0, k.height); s.addColorStop(0, '#000'); s.addColorStop(.55, '#0009'); s.addColorStop(1, '#0000'); c.fillStyle = s; c.fillRect(0, 0, gn, k.height); c.globalCompositeOperation = 'source-over'; b.o = o; b.gn = gn; b.c = t.getContext('2d');
}
function yansiCiz(b, z) {
  const c = b.c, H = b.tuval.height, x0 = b.tuval.width / 2 + b.x * b.o - b.gn / 2, in_ = Math.round((1 - b.r) * H); c.clearRect(0, 0, b.tuval.width, H);
  for (let y = 0; y + in_ < H; y += 2) {
    const d = y / H, s = 1 / (.3 + d * 1.5), dx = Math.sin(y * .9 * s + z * 2.1) * (.8 + d * 5) + Math.sin(y * 2.3 * s - z * 3.1 + 1.3) * (.5 + d * 3.4) + Math.sin(y * .13 + z * .8) * (.6 + d * 5);
    c.globalAlpha = .5 + .5 * Math.sin(y * 1.55 * s + z * 2.6 + Math.sin(y * .31 - z) * 2.4) ** 2; c.drawImage(b.ters, 0, y + in_, b.gn, 2, x0 + dx, y, b.gn, 2);
  }
}

/* ---------- iş günü: saat ilerler, güneş rakamların arkasından geçer ---------- */
const gun = sec('.gun'), gunTut = sec('.gun-tut'), saat = sec('.saat text'), saatSvg = sec('.saat svg'), adimlar = hep('.gun-adim li'), GOK = [[0, '6a9bc4', 'f8dcb4', 'fff6df', 'bcd3da'], [.3, '3a88c4', 'd8ebf0', 'ffffff', '8fc1de'], [.62, '4a86b2', 'f2dfae', 'fffbe8', 'a9cbd4'], [.86, '565d92', 'f6a95a', 'ffe2a6', 'c98b87'], [1, '2b2a52', 'ea6a2c', 'ffc77d', 'a24a5e']].map(([q, ...r]) => [q, r.map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)))]);
let gunSon = -1; function gunYaz(zorla) {
  const r = gun.getBoundingClientRect(); if (!zorla && (r.top > innerHeight || r.bottom < 0)) return; const q = azalt ? .3 : sinir(0, 1, -r.top / Math.max(1, r.height - gunTut.offsetHeight)); if (!zorla && Math.abs(q - gunSon) < .0005) return; gunSon = q;
  const dk = Math.round(q * 54) * 10, sa = 9 + Math.floor(dk / 60); saat.textContent = `${String(sa).padStart(2, '0')}.${String(dk % 60).padStart(2, '0')}`;
  let i = GOK.findIndex(([k]) => k >= q); i = Math.max(1, i); const [a, A] = GOK[i - 1], [b, C] = GOK[i], t = (q - a) / (b - a), renk = A.map((v, n) => v.map((w, m) => Math.round(ara(w, C[n][m], t)))), W = gun.clientWidth, hz = sec('.gun-gok').offsetHeight, s = gunTut.style;
  s.setProperty('--g1', `rgb(${renk[0]})`); s.setProperty('--g2', `rgb(${renk[1]})`); s.setProperty('--g3', `rgb(${renk[3]})`); s.setProperty('--gr', `rgb(${renk[2]})`); s.setProperty('--gh', `rgb(${renk[2]} / .42)`.replace(/,/g, ' ')); s.setProperty('--gx', (ara(.13, .87, q) * W).toFixed(1) + 'px'); s.setProperty('--gy', (hz - Math.sin(Math.PI * (.13 + .87 * q)) * hz * .7).toFixed(1) + 'px');
  let n = 0; adimlar.forEach((l, k) => { if (dk >= +l.dataset.dk) n = k; }); adimlar.forEach((l, k) => l.classList.toggle('simdi', k === n));
}
/* rakamlar eşit gözlerde durur: saat ilerlerken yerleri oynamaz */
function gunOlc() { const W = gun.clientWidth, hz = sec('.gun-gok').offsetHeight, n = em('0'), k = em('.'), o = n.map((v, i) => v * 4 + k[i]); let f = hz * .66 / CAP, h = W * .92 / f; if (h < o[0]) { h = o[0]; f = W * .92 / h; } h = Math.min(h, o[2]); const wd = genislik(o, h), ar_ = (l) => wd <= 100 ? ara(l[0], l[1], (wd - 75) / 25) : ara(l[1], l[2], (wd - 100) / 25), c = ar_(n) * f, d = ar_(k) * f; sec('.saat').style.setProperty('--fs', f.toFixed(1) + 'px'); saatSvg.style.fontStretch = wd.toFixed(1) + '%'; saat.setAttribute('x', [-d / 2 - 1.5 * c, -d / 2 - .5 * c, 0, d / 2 + .5 * c, d / 2 + 1.5 * c].map((v) => v.toFixed(1)).join(' ')); }

/* ---------- çizgiler, vagonlar ---------- */
const cizilen = hep('.turler, .katar, .zor dl, .aglar'); hep('.katar li').forEach((l, i) => l.style.setProperty('--n', i)); cizilen.forEach((e) => e.classList.add('ciz')); const go = new IntersectionObserver((l) => l.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('cizildi'); go.unobserve(q.target); } }), { rootMargin: '0px 0px -12% 0px' }); cizilen.forEach((e) => go.observe(e));

/* ---------- cümle formu ---------- */
const form = sec('#form'), tamam = sec('.tamam'), hata = sec('#hata'), HATA = { ad: ['Adınızı ya da firmanızı yazın.', 'Enter your name or company.'], nereden: ['Yükün çıkacağı şehri yazın.', 'Enter the city of origin.'], nereye: ['Yükün gideceği şehri yazın.', 'Enter the destination city.'], yuk: ['Yükü birkaç kelimeyle anlatın.', 'Describe the cargo in a few words.'], ulasim: ['Fiyatı iletebilmemiz için telefon ya da e-posta yazın.', 'Leave a phone number or email so we can send the price.'] };
const alanlar = Object.keys(HATA).map((n) => form.elements[n]), dene = (e) => { const t = !!e.value.trim(); e.setAttribute('aria-invalid', String(!t)); return t; };
const boyla = 'fieldSizing' in kok.style ? () => {} : (e) => { cetvel.textContent = e.value || e.placeholder; const s = getComputedStyle(e); cetvel.style.font = `${e.value ? 700 : 340} ${s.fontSize} "Mona Sans",Arial`; cetvel.style.fontStretch = '100%'; e.style.width = cetvel.getBoundingClientRect().width + 8 + 'px'; cetvel.style.font = '800 200px "Mona Sans","Arial Narrow",Arial'; };
const hataYaz = () => { const k = alanlar.find((e) => e.getAttribute('aria-invalid') === 'true'); hata.textContent = k ? HATA[k.name][+(dil() === 'en')] : ''; return k; };
form.addEventListener('input', (o) => { if (o.target.tagName === 'INPUT') boyla(o.target); if (o.target.getAttribute('aria-invalid') === 'true') { dene(o.target); hataYaz(); } });
form.addEventListener('submit', (o) => {
  o.preventDefault(); alanlar.forEach(dene); const k = hataYaz(); if (k) { k.focus(); return; } const v = (n) => form.elements[n].value.trim();
  sec('.ozet').textContent = `${v('nereden')} – ${v('nereye')}, ${v('yuk')}`; form.hidden = true; tamam.hidden = false; form.parentElement.classList.add('bitti'); tamam.focus({ preventScroll: true });
});
sec('.git', tamam).addEventListener('click', () => { form.reset(); alanlar.forEach((e) => { e.removeAttribute('aria-invalid'); boyla(e); }); hata.textContent = ''; form.hidden = false; tamam.hidden = true; form.parentElement.classList.remove('bitti'); form.ad.focus(); });

/* ---------- başlat ---------- */
const hepsi = () => { ufukOlc(); sozOlc(); gunOlc(); gunYaz(true); B.forEach((b) => { bantYaz(b); }); kaydirici(); };
document.addEventListener('dil', () => { alanlar.forEach(boyla); hataYaz(); sozOlc(); B.forEach(bantYaz); kaydirici(); });
addEventListener('scroll', kaydirici, { passive: true });
const girisVar = !azalt && scrollY < innerHeight * .5 && !location.hash; if (girisVar) { D.forEach((d) => { d.e.style.setProperty('--o', 0); d.e.style.setProperty('--cik-h', 0); d.e.style.setProperty('--ceng', 0); d.e.style.setProperty('--et', 0); }); sec('.cizgi').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)', offset: .55 }, { transform: 'scaleX(1)', opacity: 1, offset: .7 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }); }
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await Promise.race([document.fonts.load('800 100px "Mona Sans"', 'AFŞRDENİZ0167'), bekle(1500)]); EM.clear(); hepsi(); kok.classList.add('hazir'); if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  if (girisVar) { await Promise.race([Promise.all(hep('.dilim img').map((i) => i.decode().catch(() => {}))), bekle(1400)]); girisT = performance.now() - 250; uyan(); }
  new ResizeObserver(hepsi).observe(ufuk); let gW = innerWidth; addEventListener('resize', () => { if (innerWidth !== gW) { gW = innerWidth; hepsi(); } }); document.fonts.addEventListener('loadingdone', () => { EM.clear(); hepsi(); });
  window.__ufuk = { ac, B, D, hazir: true };
})();
