// Sunum sırasında taslaklar arasında gezmeyi sağlayan küçük şerit. Tasarımın parçası değildir.
const TASLAKLAR = [
  { yol: 'taslak-1/', ad: 'Pusula' },
  { yol: 'taslak-2/', ad: 'Deniz haritası' },
  { yol: 'taslak-3/', ad: 'Maket' },
  { yol: 'taslak-4/', ad: 'Ufuk' },
];
const kok = new URL('..', import.meta.url);
const simdi = TASLAKLAR.findIndex((t) => location.pathname.includes(`/${t.yol}`));

if (simdi >= 0) {
  const s = document.createElement('nav');
  s.className = 'sunum-serit';
  s.setAttribute('aria-label', 'Taslaklar');
  const git = (i) => new URL(TASLAKLAR[(i + TASLAKLAR.length) % TASLAKLAR.length].yol, kok).href;
  s.innerHTML = `
    <a href="${git(simdi - 1)}" aria-label="Önceki taslak"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></a>
    <a class="ad" href="${kok.href}" aria-label="Bütün taslaklara dön">Taslak ${simdi + 1}</a>
    <a href="${git(simdi + 1)}" aria-label="Sonraki taslak"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></a>`;
  const b = document.createElement('style');
  b.textContent = `
    .sunum-serit{position:fixed;z-index:90;left:20px;bottom:20px;display:flex;align-items:center;height:40px;border-radius:8px;background:#fff;color:#1b2430;border:1px solid #1b243033;font:500 13px/1 system-ui,sans-serif;transition:transform .28s cubic-bezier(.23,1,.32,1),opacity .28s}
    .sunum-serit a{display:grid;place-items:center;height:100%;min-width:38px;color:inherit;text-decoration:none}
    .sunum-serit .ad{padding:0 8px;border-inline:1px solid #1b24301f}
    .sunum-serit svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
    .sunum-serit a:focus-visible{outline:3px solid #2362a5;outline-offset:2px;border-radius:6px}
    @media (hover:hover){.sunum-serit a:hover{background:#eef3f7}}
    .sunum-serit.gizli{transform:translateY(calc(100% + 28px));opacity:0}
    @media (max-width:999.98px){.sunum-serit{left:auto;right:12px;top:80px;bottom:auto}.sunum-serit.gizli{transform:translateY(-8px);visibility:hidden}}
    @media (prefers-reduced-motion:reduce){.sunum-serit{transition:none}}
    @media print{.sunum-serit{display:none}}`;
  document.head.append(b);
  document.body.append(s);
  let son = scrollY;
  addEventListener('scroll', () => {
    const f = scrollY - son;
    if (Math.abs(f) < 12) return;
    s.classList.toggle('gizli', f > 0 && scrollY > 160 && !s.contains(document.activeElement));
    son = scrollY;
  }, { passive: true });
}
