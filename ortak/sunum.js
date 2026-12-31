// Sunum sırasında taslaklar arasında gezmeyi sağlayan küçük şerit. Tasarımın parçası değildir.
const TASLAKLAR = [
  { yol: 'afsar-global-pusula/', ad: 'Pusula' },
  { yol: 'afsar-global-deniz-haritasi/', ad: 'Deniz haritası' },
  { yol: 'afsar-global-maket/', ad: 'Maket' },
  { yol: 'afsar-global-ufuk/', ad: 'Ufuk' },
  { yol: 'afsar-global-tek-cumle/', ad: 'Tek cümle' },
  { yol: 'afsar-global-takvim/', ad: 'Takvim' },
  { yol: 'afsar-global-bildirim/', ad: 'Bildirim' },
  { yol: 'afsar-global-bilet/', ad: 'Bilet' },
];
const kok = new URL('..', import.meta.url);
const simdi = TASLAKLAR.findIndex((t) => location.pathname.includes(`/${t.yol}`));

if (simdi >= 0) {
  const s = document.createElement('nav');
  s.className = 'sunum-serit';
  s.setAttribute('aria-label', 'Taslaklar');
  const git = (i) => new URL(TASLAKLAR[(i + TASLAKLAR.length) % TASLAKLAR.length].yol, kok).href;
  // Dar ekranda yalnızca kenardaki numaralı tırnak görünür, dokununca açılır.
  s.innerHTML = `
    <button type="button" class="tirnak" aria-expanded="false" aria-label="Taslaklar arasında gezin">${simdi + 1}</button>
    <a href="${git(simdi - 1)}" aria-label="Önceki taslak"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></a>
    <a class="ad" href="${kok.href}" aria-label="Bütün taslaklara dön">Taslak ${simdi + 1}</a>
    <a href="${git(simdi + 1)}" aria-label="Sonraki taslak"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></a>`;
  const b = document.createElement('style');
  b.textContent = `
    .sunum-serit{position:fixed;z-index:90;left:20px;bottom:20px;display:flex;align-items:center;height:40px;border-radius:8px;background:#fff;color:#1b2430;border:1px solid #1b243033;font:500 13px/1 system-ui,sans-serif;letter-spacing:0;transition:transform .28s cubic-bezier(.23,1,.32,1),opacity .28s}
    .sunum-serit a,.sunum-serit .tirnak{display:grid;place-items:center;height:100%;min-width:38px;color:inherit;text-decoration:none}
    .sunum-serit .tirnak{display:none;padding:0;border:0;background:none;font:600 14px/1 system-ui,sans-serif;cursor:pointer}
    .sunum-serit .ad{padding:0 8px;border-inline:1px solid #1b24301f}
    .sunum-serit svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
    .sunum-serit :focus-visible{outline:3px solid #2362a5;outline-offset:2px;border-radius:6px}
    @media (hover:hover){.sunum-serit a:hover{background:#eef3f7}}
    .sunum-serit.sunum-gizli{transform:translateY(calc(100% + 28px));opacity:0}
    @media (max-width:999.98px){
      .sunum-serit,.sunum-serit.sunum-gizli{left:auto;right:0;top:50%;bottom:auto;height:50px;border-right:0;border-radius:10px 0 0 10px;opacity:1;transform:translateY(-50%)}
      .sunum-serit .tirnak{display:grid;min-width:21px;font-size:13px}.sunum-serit a{display:none;min-width:46px}
      .sunum-serit.acik a{display:grid}.sunum-serit.acik .tirnak{display:none}
    }
    @media (prefers-reduced-motion:reduce){.sunum-serit{transition:none}}
    @media print{.sunum-serit{display:none}}`;
  document.head.append(b);
  document.body.append(s);
  const tirnak = s.querySelector('.tirnak');
  const ac = (a) => { s.classList.toggle('acik', a); tirnak.setAttribute('aria-expanded', String(a)); };
  tirnak.addEventListener('click', () => { ac(true); s.querySelector('a').focus({ preventScroll: true }); });
  document.addEventListener('pointerdown', (o) => { if (!s.contains(o.target)) ac(false); });
  let son = scrollY;
  addEventListener('scroll', () => {
    const f = scrollY - son;
    if (Math.abs(f) < 12) return;
    ac(false);
    s.classList.toggle('sunum-gizli', f > 0 && scrollY > 160 && !s.contains(document.activeElement));
    son = scrollY;
  }, { passive: true });
}
