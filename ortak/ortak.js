// Taslakların ortak küçük işleri: iletişim bağlantıları ve mesai durumu.
export const TEL = '905368779970', POSTA = 'pricing@afsarglobal.com';
export const waLink = (m = '') => `https://wa.me/${TEL}${m ? `?text=${encodeURIComponent(m)}` : ''}`;
export const postaLink = (konu, m) => `mailto:${POSTA}?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(m)}`;

/* İstanbul saatine göre: pazartesi–cuma, 09.00–18.00. Tarihi sabit resmî tatiller kapalı sayılır (dinî bayramlar dahil değil). */
const TATIL = new Set(['1-1', '23-4', '1-5', '19-5', '15-7', '30-8', '29-10']);
export const isGunuMu = (d) => d.getDay() > 0 && d.getDay() < 6 && !TATIL.has(`${d.getDate()}-${d.getMonth() + 1}`);
export function istanbul(t = new Date()) { // tarayıcının saat dilimi ne olursa olsun İstanbul'daki gün ve dakika
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t).map((x) => [x.type, x.value]));
  return { gun: new Date(+p.year, +p.month - 1, +p.day, 12), dk: +p.hour * 60 + +p.minute };
}
export function mesai(t = new Date()) { const { gun, dk } = istanbul(t), is = isGunuMu(gun); return { gun, dk, is, acik: is && dk >= 540 && dk < 1080 }; }
const GUN = { tr: ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
export function mesaiMetni(dil, t = new Date()) {
  const { gun, dk, is, acik } = mesai(t), en = dil === 'en';
  if (acik) return en ? 'Open now, until 18:00' : 'Şu an açığız, 18.00’e kadar';
  if (is && dk < 540) return en ? 'We open today at 09:00' : 'Bugün 09.00’da açılıyoruz';
  const s = new Date(gun); do s.setDate(s.getDate() + 1); while (!isGunuMu(s));
  return en ? `Closed now, back on ${GUN.en[s.getDay()]} at 09:00` : `Şu an kapalıyız, ${GUN.tr[s.getDay()]} 09.00’da buradayız`;
}
export const mesaiKur = (dil) => { const yaz = () => document.querySelectorAll('[data-mesai]').forEach((e) => { e.textContent = mesaiMetni(dil()); e.dataset.mesai = mesai().acik ? 'acik' : 'kapali'; }); yaz(); document.addEventListener('dil', yaz); setInterval(yaz, 60000); };

/* Türkçe yer adına ek: Bursa’dan, Münih’e */
const OZEL = { 'Los Angeles': ['’tan', '’a'], Manchester: ['’dan', '’a'], Seul: ['’den', '’e'], Leipzig: ['’den', '’e'], ABD: ['’den', '’ye'], BAE: ['’den', '’ye'] };
export function ekli(ad, hal) {
  const i = hal === 'den' ? 0 : 1; if (OZEL[ad]) return ad + OZEL[ad][i];
  const k = ad.toLocaleLowerCase('tr'), u = [...k].filter((c) => 'aeıioöuüâî'.includes(c)).at(-1) || 'e', kalin = 'aıouâ'.includes(u), son = k.at(-1), unlu = 'aeıioöuüâî'.includes(son);
  return `${ad}’${i ? (unlu ? 'y' : '') + (kalin ? 'a' : 'e') : ('fstkçşhpx'.includes(son) ? 't' : 'd') + (kalin ? 'an' : 'en')}`;
}
