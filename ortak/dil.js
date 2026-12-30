// TR/EN geçişi. Türkçe metin HTML'in kendisinde, İngilizcesi data-en özniteliklerinde durur.
const kok = document.documentElement;
const asil = new WeakMap();
const OZN = ['placeholder', 'aria-label', 'alt', 'content'];

function uygula(dil) {
  document.querySelectorAll('[data-en]').forEach((e) => {
    if (!asil.has(e)) asil.set(e, e.textContent);
    e.textContent = dil === 'en' ? e.dataset.en : asil.get(e);
  });
  for (const o of OZN) {
    document.querySelectorAll(`[data-en-${o}]`).forEach((e) => {
      const k = `tr-${o}`;
      if (!e.hasAttribute(`data-${k}`)) e.setAttribute(`data-${k}`, e.getAttribute(o) || '');
      e.setAttribute(o, e.getAttribute(dil === 'en' ? `data-en-${o}` : `data-${k}`));
    });
  }
  kok.lang = dil;
  document.querySelectorAll('[data-dil]').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.dil === dil)));
  document.dispatchEvent(new CustomEvent('dil', { detail: dil }));
}

export const dil = () => kok.lang;

export function dilKur() {
  document.addEventListener('click', (o) => {
    const d = o.target.closest('[data-dil]');
    if (!d || d.dataset.dil === kok.lang) return;
    uygula(d.dataset.dil);
    try { sessionStorage.setItem('dil', d.dataset.dil); } catch {}
  });
  let ilk = 'tr';
  try { ilk = new URLSearchParams(location.search).get('dil') || sessionStorage.getItem('dil') || 'tr'; } catch {}
  uygula(ilk === 'en' ? 'en' : 'tr');
}
