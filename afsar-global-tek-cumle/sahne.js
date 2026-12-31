/* Kuş bakışı dört araç: tır, gemi, tren, uçak. Birim santimetre (tır) ya da kendi ölçeği; sağ taraf gidiş yönüdür. */
const NS = 'http://www.w3.org/2000/svg';
const r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const c = (x, y, R, f, o = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${o}/>`;
const cizgi = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${o}/>`;
const rast = (t) => { let s = t * 2654435761 >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 1013904223 >>> 0) / 4294967296); };
const isaret = (x, b, a = '#06223f', m = '#2362a5') => `<use href="../ortak/logo.svg#isaret" x="${-b / 2}" y="${-b * .526}" width="${b}" height="${b * 1.052}" transform="translate(${x} 0) rotate(90)" style="--logo-1:${a};--logo-2:${m}"/>`;

export const TANIM = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="yumusak" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
<linearGradient id="kasaGolge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d08" stop-opacity=".42"/><stop offset=".13" stop-color="#2b1d08" stop-opacity="0"/><stop offset=".94" stop-color="#2b1d08" stop-opacity="0"/><stop offset="1" stop-color="#2b1d08" stop-opacity=".16"/></linearGradient>
<linearGradient id="huzme" x1="0" x2="1"><stop offset="0" stop-color="#fff5d6" stop-opacity=".34"/><stop offset="1" stop-color="#fff5d6" stop-opacity="0"/></linearGradient>
<linearGradient id="kabin" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f3f6f9"/><stop offset="1" stop-color="#d3dce4"/></linearGradient>
<linearGradient id="govde" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#bccad6"/><stop offset=".26" stop-color="#ffffff"/><stop offset=".62" stop-color="#ffffff"/><stop offset="1" stop-color="#a9b9c7"/></linearGradient>
<linearGradient id="kanat" x1="0" x2="1"><stop offset="0" stop-color="#c3d0db"/><stop offset="1" stop-color="#eef3f7"/></linearGradient>
<linearGradient id="iz" x1="1" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="loko" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f7bd8"/><stop offset=".55" stop-color="#1a63c6"/><stop offset="1" stop-color="#12478f"/></linearGradient>
<pattern id="ag" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H16M0 0V16" stroke="#fff" stroke-opacity=".75" stroke-width="2.2"/></pattern>
<pattern id="oluk" width="9" height="10" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#000" fill-opacity=".09"/></pattern>
</defs></svg>`;

/* ---------- yükler: 120 × 80 cm palet, üstten ---------- */
const KRAFT = ['#d9a865', '#d19c58', '#e0b374', '#cd9550'];
function palet(cins, i) {
  const z = rast(i + 7); let s = r(0, 0, 120, 80, '#8a6537', 'rx="1.5"');
  if (cins === 'varil') { for (const x of [0, 24, 48, 72, 96]) s += r(x + 1, 0, 20, 80, '#a9814c'); for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const X = 20 + a * 40, Y = 20 + b * 40; s += c(X, Y, 19, '#1f5f9e') + c(X, Y, 16.4, '#3480c4') + c(X, Y, 12.5, '#2b73b6') + c(X + 7, Y - 6, 3, '#dbe7f2') + c(X - 7, Y + 5, 1.8, '#dbe7f2'); } return s; }
  if (cins === 'rulo') { s += c(60, 40, 38, '#6f7d8a'); for (let R = 36; R > 13; R -= 4) s += c(60, 40, R, R % 8 ? '#a9b5c0' : '#97a4b0'); return s + c(60, 40, 12, '#39434d') + r(56, 1, 8, 28, '#5b6874') + r(56, 51, 8, 28, '#5b6874'); }
  if (cins === 'sandik') { s = r(0, 0, 120, 80, '#b98549', 'rx="1.5"'); for (let y = 0; y < 5; y++) s += r(2, 2 + y * 15.3, 116, 14, y % 2 ? '#cf9e61' : '#c89558'); return s + cizgi('M8 8 112 72M112 8 8 72', '#a5733a', 7) + cizgi('M4.5 4.5H115.5V75.5H4.5Z', '#a5733a', 7) + [[7, 7], [113, 7], [7, 73], [113, 73], [60, 7], [60, 73]].map(([x, y]) => c(x, y, 1.6, '#5f401b')).join(''); }
  if (cins === 'soguk') { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const X = 1.5 + a * 59, Y = 1.5 + b * 39; s += r(X, Y, 58, 38, (a + b) % 2 ? '#eef6fb' : '#f9fcfe', 'stroke="#b7cfdf" stroke-width=".9"') + r(X + 26, Y, 6, 38, '#8ecbec') + r(X, Y + 16, 58, 6, '#8ecbec'); } return s + r(115, 0, 5, 80, '#000', 'opacity=".1"') + r(0, 75, 120, 5, '#000', 'opacity=".12"'); }
  const duz = z() > .4, kutu = duz ? [0, 1, 2].flatMap((a) => [0, 1].map((b) => [1.5 + a * 39.2, 1.5 + b * 38.8, 38, 37.6])) : [[1.5, 1.5, 57.6, 37.6], [60.3, 1.5, 28.4, 37.6], [89.9, 1.5, 28.4, 37.6], [1.5, 40.3, 28.4, 37.6], [31.1, 40.3, 28.4, 37.6], [60.7, 40.3, 57.6, 37.6]];
  kutu.forEach(([x, y, w, h], n) => { s += r(x, y, w, h, KRAFT[Math.floor(z() * 4)], 'stroke="#94692f" stroke-width="1"') + r(x, y, w, 2, '#fff', 'opacity=".22"') + r(x + w / 2 - 2.6, y, 5.2, h, '#efd7ab', 'opacity=".85"'); if (z() > .62) s += r(x + 3.5, y + h - 14, 13, 10, '#fff') + r(x + 5.5, y + h - 11.5, 9, 1.6, '#33424f') + r(x + 5.5, y + h - 8, 6, 1.6, '#33424f'); });
  return s + p('M10 80 58 0H70L22 80ZM74 80 120 6V20L84 80Z', '#fff', 'opacity=".13"') + r(116, 0, 4, 80, '#000', 'opacity=".16"') + r(0, 76, 120, 4, '#000', 'opacity=".2"');
}
const buyukSandik = (yazi) => { let s = r(0, 0, 640, 224, '#a87339', 'rx="2"'); for (let y = 0; y < 9; y++) s += r(4, 4 + y * 24, 632, 22.4, y % 2 ? '#d0a062' : '#c89657'); for (const x of [0, 206, 416, 622]) s += r(x, 0, 18, 224, '#a87339'); return s + r(0, 0, 640, 14, '#a87339') + r(0, 210, 640, 14, '#a87339') + `<text x="318" y="140" text-anchor="middle" font-size="76" font-weight="700" fill="#5b3a12" opacity=".78" style="font-family:inherit;letter-spacing:.02em">${yazi}</text>` + r(0, 216, 640, 8, '#000', 'opacity=".16"'); };

/* 33 palet yeri: önden arkaya, sırada üç palet */
export const YERI = Array.from({ length: 33 }, (_, i) => { const s = Math.floor(i / 3), j = i % 3; return [1343 - (s + 1) * 121.4, -121 + j * 81]; });

/* ---------- tır ---------- */
export function tirCiz() {
  let s = `<g filter="url(#yumusak)" opacity=".5"><path d="M4 -112H1650Q1676 -60 1676 20V150H18Z" fill="#0b1016" transform="translate(6 16)"/></g>`;
  s += p('M1650 -100 1990 -186V-24L1652 -62ZM1650 100 1990 186V24L1652 62Z', 'url(#huzme)', 'class="far"');
  s += r(-15, -120, 17, 240, '#1e252c', 'rx="3"') + r(-17, -117, 7, 30, '#d8322b', 'rx="2" class="stop"') + r(-17, 87, 7, 30, '#d8322b', 'rx="2" class="stop"') + r(-17, -84, 7, 12, '#ffb43a', 'rx="2"') + r(-17, 72, 7, 12, '#ffb43a', 'rx="2"');
  s += r(1350, -48, 96, 96, '#1e252c') + r(1370, -42, 44, 84, '#57626d', 'rx="3"') + [0, 1, 2, 3, 4].map((i) => r(1374, -36 + i * 16, 36, 3, '#434d57')).join('') + r(1378, -126, 30, 32, '#161b20', 'rx="7"') + r(1378, 94, 30, 32, '#161b20', 'rx="7"');
  s += cizgi('M1362 -16q8 -11 16 0t16 0 16 0 16 0', '#e04a3f', 3.4) + cizgi('M1362 -2q8 -11 16 0t16 0 16 0 16 0', '#f0b429', 3.4) + cizgi('M1362 12q8 -11 16 0t16 0 16 0 16 0', '#4d9be6', 3.4);
  s += r(0, -131, 1360, 262, '#e9eef3', 'rx="5"') + r(0, -131, 1346, 8, '#1a63c6') + r(0, 123, 1346, 8, '#164f9f') + Array.from({ length: 78 }, (_, i) => `M${10 + i * 17.2} -131v8m0 246v8`).join('').replace(/^/, '<path d="').concat('" stroke="#000" stroke-opacity=".2" stroke-width="2.4"/>');
  s += r(4, -124, 1340, 248, '#dcd8cf') + Array.from({ length: 9 }, (_, i) => r(4, -124 + (i + 1) * 24.8, 1340, 1.4, '#7a5a2c', 'opacity=".26"')).join('') + Array.from({ length: 5 }, (_, i) => r(230 + i * 224, -124, 1.6, 248, '#7a5a2c', 'opacity=".22"')).join('');
  s += YERI.map(([x, y]) => r(x + 3, y + 3, 114, 74, 'none', 'stroke="#6d4f22" stroke-opacity=".34" stroke-width="1.6" stroke-dasharray="9 7" rx="3"')).join('');
  s += '<g class="yukler"></g>' + r(4, -124, 1340, 248, 'url(#kasaGolge)', 'pointer-events="none"');
  s += [226, 450, 674, 898, 1122].map((x) => r(x + 4, -124, 7, 248, '#000', 'opacity=".12"') + r(x, -131, 7, 262, '#f7f9fb', 'opacity=".92"')).join('') + r(1344, -131, 16, 262, '#d3dbe3', 'rx="2"') + r(1344, -131, 4, 262, '#fff', 'opacity=".5"');
  s += `<g class="kapi kapi-1">${r(-6, -131, 7, 131, '#dfe6ec', 'rx="2" stroke="#9fadba" stroke-width="1"')}${r(-9, -96, 4, 62, '#8493a1')}</g><g class="kapi kapi-2">${r(-6, 0, 7, 131, '#dfe6ec', 'rx="2" stroke="#9fadba" stroke-width="1"')}${r(-9, 34, 4, 62, '#8493a1')}</g>`;
  /* çekici */
  s += r(1396, -126, 40, 9, '#e3e9ef', 'rx="3"') + r(1396, 117, 40, 9, '#c9d3dc', 'rx="3"') + r(1588, -159, 19, 33, '#1e252c', 'rx="7"') + r(1588, 126, 19, 33, '#1e252c', 'rx="7"') + r(1594, -130, 7, 10, '#1e252c') + r(1594, 120, 7, 10, '#1e252c');
  s += p('M1650 -96q13 4 13 24V72q0 20 -13 24Z', '#aeb9c4') + p('M1424 -125H1588C1628 -125 1649 -108 1654 -70V70C1649 108 1628 125 1588 125H1424Q1418 125 1418 119V-119Q1418 -125 1424 -125Z', 'url(#kabin)', 'stroke="#b8c4cf" stroke-width="1.4"');
  s += p('M1644 -97q9 12 10 27l-7 2q-2 -14 -9 -24ZM1644 97q9 -12 10 -27l-7 -2q-2 14 -9 24Z', '#fff3c9', 'stroke="#d8c98d" stroke-width="1"');
  s += p('M1600 -110C1626 -102 1636 -84 1638 -58V58C1636 84 1626 102 1600 110C1611 62 1611 -62 1600 -110Z', '#143049') + p('M1609 -92C1622 -84 1630 -72 1632 -52V-8L1610 -40Z', '#fff', 'opacity=".2"') + cizgi('M1597 -112C1608 -62 1608 62 1597 112', '#0d2033', 6) + cizgi('M1634 -46 1618 -8M1634 6 1618 44', '#5c6f80', 2);
  s += p('M1432 -106H1524C1560 -106 1577 -90 1580 -64V64C1577 90 1560 106 1524 106H1432Q1427 106 1427 100V-100Q1427 -106 1432 -106Z', '#eef2f6', 'stroke="#c6d0da" stroke-width="1.4"') + p('M1524 -106C1560 -106 1577 -90 1580 -64V64C1577 90 1560 106 1524 106C1545 70 1545 -70 1524 -106Z', '#d7dfe7') + [-54, -18, 18, 54].map((y) => r(1584, y - 5, 6, 10, '#ffb43a', 'rx="2"')).join('') + isaret(1482, 124);
  return s;
}

/* ---------- gemi ---------- */
const KONT = ['#8495a6', '#6f8194', '#9aa9b8', '#5d6f82', '#a9b6c2', '#778a9d'];
const KOY = [[-142, 10], [206, 11], [322, 11], [438, 11], [554, 11], [670, 11], [786, 11], [902, 11], [1018, 11], [1134, 11], [1250, 11], [1366, 8], [1480, 4]];
const SENIN = []; for (const b of [7, 8, 6, 9, 5]) for (const q of [5, 4, 6, 3, 7, 2, 8]) SENIN.push([b, q]);
export function gemiCiz() {
  const z = rast(41); let s = p('M-170 0C-240 -34 -420 -44 -620 -58V58C-420 44 -240 34 -170 0Z', 'url(#iz)') + cizgi('M1700 0C1620 100 1420 160 1060 184M1700 0C1620 -100 1420 -160 1060 -184', '#fff', 7, 'opacity=".34" stroke-linecap="round"') + cizgi('M1690 0C1600 82 1380 142 900 162M1690 0C1600 -82 1380 -142 900 -162', '#fff', 3, 'opacity=".3"');
  const g = 'M-150 -106C-168 -98 -174 -58 -174 0C-174 58 -168 98 -150 106C-120 122 -60 130 0 130L1300 130C1456 128 1596 74 1684 0C1596 -74 1456 -128 1300 -130L0 -130C-60 -130 -120 -122 -150 -106Z';
  s += `<g filter="url(#yumusak)" opacity=".42">${p(g, '#03182b', 'transform="translate(8 20)"')}</g>` + p(g, '#0f3556') + p('M-144 -98C-160 -90 -165 -54 -165 0C-165 54 -160 90 -144 98C-116 113 -58 121 0 121L1298 121C1446 119 1578 68 1662 0C1578 -68 1446 -119 1298 -121L0 -121C-58 -121 -116 -113 -144 -98Z', '#8a5a4b') + p('M1520 -92C1576 -68 1624 -34 1662 0C1624 34 1576 68 1520 92Q1536 0 1520 -92Z', '#7b4d40') + c(1592, -18, 8, '#c9d2da') + c(1592, 18, 8, '#c9d2da') + r(1612, -3, 30, 6, '#e8edf1') + c(1556, 0, 6, '#e8edf1');
  KOY.forEach(([x, n], b) => { s += r(x - 3, -n * 10.5 - 2, 112, n * 21 + 4, '#3d2f2b', 'opacity=".5"'); for (let q = 0; q < n; q++) s += r(x, (q - n / 2) * 21 + .8, 106, 19.4, KONT[Math.floor(z() * 6)]); s += r(x, -n * 10.5, 106, n * 21, 'url(#oluk)') + r(x + 52, -n * 10.5, 1.6, n * 21, '#000', 'opacity=".22"'); });
  s += r(-24, -34, 74, 68, '#e9eef2', 'rx="6"') + r(-12, -26, 50, 52, '#1a63c6', 'rx="8"') + [[2, -10], [2, 10], [22, -10], [22, 10]].map(([x, y]) => c(x, y, 6, '#0c1d2d')).join('') + r(70, -128, 34, 18, '#ef7a2b', 'rx="9"') + r(70, 110, 34, 18, '#ef7a2b', 'rx="9"');
  s += r(118, -118, 74, 236, '#f6f9fb', 'rx="3"') + r(142, -146, 34, 292, '#ffffff', 'rx="3" stroke="#c5d0da" stroke-width="1.4"') + r(178, -112, 7, 224, '#143049') + r(126, -14, 40, 28, '#dfe6ec', 'rx="3"') + c(146, 0, 7, '#8b9aa8') + r(143, -26, 5, 52, '#5c6b79') + c(134, -66, 10, '#fff', 'stroke="#c5d0da" stroke-width="1.6"') + c(134, 66, 8, '#fff', 'stroke="#c5d0da" stroke-width="1.6"');
  return s + '<g class="yukler"></g>';
}
const senin = (yarim) => r(-1.5, -1.5, 109, 22.4, '#fff') + r(0, 0, 106, 19.4, yarim ? '#ded3b8' : '#ffc02e') + (yarim ? r(0, 0, 44, 19.4, '#ffc02e') : '') + r(0, 0, 106, 19.4, 'url(#oluk)') + r(52, 0, 1.4, 19.4, '#7a5600', 'opacity=".5"');

/* ---------- tren ---------- */
export function trenCiz() {
  const vagon = (x) => `<g filter="url(#yumusak)" opacity=".5">${r(x + 6, -46, 590, 118, '#14181c')}</g>` + r(x - 6, -8, 606, 16, '#2b333b') + r(x, -56, 592, 112, '#3a444e', 'rx="4"') + r(x + 10, -48, 572, 96, '#2b333b') + [0, 1, 2, 3, 4, 5].map((i) => r(x + 24 + i * 98, -48, 8, 96, '#4a5560')).join('') + r(x - 22, -40, 24, 12, '#1a1f24', 'rx="6"') + r(x - 22, 28, 24, 12, '#1a1f24', 'rx="6"') + r(x + 590, -40, 24, 12, '#1a1f24', 'rx="6"') + r(x + 590, 28, 24, 12, '#1a1f24', 'rx="6"');
  let s = vagon(-610) + vagon(12) + vagon(634) + '<g class="yukler"></g>';
  s += `<g filter="url(#yumusak)" opacity=".5">${r(1262, -56, 820, 134, '#14181c')}</g>` + r(1240, -8, 30, 16, '#2b333b') + p('M1274 -68H1960C2040 -68 2084 -44 2092 0C2084 44 2040 68 1960 68H1274Q1262 68 1262 56V-56Q1262 -68 1274 -68Z', 'url(#loko)') + r(1290, -50, 640, 100, '#dfe6ec', 'rx="5"') + r(1290, -50, 640, 8, '#fff');
  s += [1330, 1410].map((x) => r(x, -34, 66, 68, '#aebac5', 'rx="4"') + c(x + 33, 0, 25, '#5f6e7c') + [0, 45, 90, 135].map((a) => `<rect x="${x + 9}" y="-2.4" width="48" height="4.8" fill="#8a99a7" transform="rotate(${a} ${x + 33} 0)"/>`).join('') + c(x + 33, 0, 6, '#dfe6ec')).join('');
  s += cizgi('M1500 -36 1590 0 1500 36M1500 -36H1486M1500 36H1486', '#59656f', 6) + r(1586, -46, 9, 92, '#2b333b', 'rx="4"') + r(1488, -40, 14, 80, '#7a8894', 'rx="3"') + r(1630, -30, 120, 60, '#c3cdd6', 'rx="4"') + [0, 1, 2, 3, 4, 5, 6].map((i) => r(1640 + i * 15, -24, 7, 48, '#93a1ae')).join('');
  return s;
}
const uzunKont = (n) => r(0, 0, 556, 110, '#ffc02e', 'rx="3" stroke="#a87700" stroke-width="2"') + Array.from({ length: 38 }, (_, i) => r(10 + i * 14.4, 4, 6, 102, '#7a5600', 'opacity=".11"')).join('') + [[3, 3], [541, 3], [3, 95], [541, 95]].map(([x, y]) => r(x, y, 12, 12, '#a87700')).join('') + `<use href="../ortak/logo.svg#yatay" x="150" y="12" width="256" height="86" style="--logo-1:#06223f;--logo-2:#06223f"/>`;
const griKont = (i) => r(0, 0, 556, 110, KONT[(i * 2 + 1) % 6], 'rx="3" stroke="#46535f" stroke-width="2"') + Array.from({ length: 38 }, (_, k) => r(10 + k * 14.4, 4, 6, 102, '#000', 'opacity=".09"')).join('') + [[3, 3], [541, 3], [3, 95], [541, 95]].map(([x, y]) => r(x, y, 12, 12, '#46535f')).join('');

/* ---------- uçak ---------- */
export function ucakCiz() {
  const g = 'M-420 -26C-300 -66 -140 -96 40 -98H1360C1530 -98 1662 -58 1704 0C1662 58 1530 98 1360 98H40C-140 96 -300 66 -420 26Z';
  let s = `<g filter="url(#yumusak)" opacity=".2">${p(g, '#0b3353', 'transform="translate(10 40)"')}${p('M1030 -80 860 -320H380L560 -80ZM1030 80 860 320H380L560 80Z', '#0b3353', 'transform="translate(10 40)"')}</g>`;
  s += p('M1044 -88 880 -320H396L566 -88Z', 'url(#kanat)') + p('M1044 88 880 320H396L566 88Z', 'url(#kanat)') + cizgi('M640 -92 474 -320M700 -92 560 -300M640 92 474 320M700 92 560 300', '#9fb0bf', 3) + cizgi('M1030 -92 868 -320M1030 92 868 320', '#fff', 9, 'opacity=".8"') + p('M-190 -84 -330 -260H-470L-360 -60ZM-190 84 -330 260H-470L-360 60Z', 'url(#kanat)');
  s += p(g, 'url(#govde)') + p('M-420 -5C-240 -12 -120 -9 -60 0C-120 9 -240 12 -420 5Z', '#1a63c6');
  s += r(34, -80, 1206, 160, '#8fa0af', 'rx="12"') + r(40, -74, 1194, 148, '#46525d', 'rx="8"') + Array.from({ length: 12 }, (_, i) => [0, 1].map((j) => r(48 + i * 98.6, -70 + j * 71.5, 93, 68, '#64717d', 'rx="3"') + r(48 + i * 98.6 + 44, -70 + j * 71.5, 3, 68, '#46525d')).join('')).join('') + '<g class="yukler"></g>' + [0, 1, 2, 3, 4].map((i) => r(232 + i * 200, -80, 8, 160, '#f4f8fb', 'opacity=".85"')).join('');
  s += p('M1592 -50C1632 -38 1654 -18 1657 0C1654 18 1632 38 1592 50L1574 40C1600 22 1600 -22 1574 -40Z', '#143049') + cizgi('M1592 -50 1574 -40M1626 -34 1602 -24M1648 -14 1610 -9M1648 14 1610 9M1626 34 1602 24', '#fff', 2.4) + p('M1660 -26C1684 -14 1700 -4 1704 0C1700 4 1684 14 1660 26Q1672 0 1660 -26Z', '#c9d5df') + isaret(1392, 128) + r(1270, -97, 60, 3, '#7f91a1') + r(1270, 94, 60, 3, '#7f91a1');
  return s;
}
const uld = (dolu) => dolu ? r(0, 0, 93, 68, '#e2a11c', 'rx="3"') + r(3, 3, 87, 62, '#ffc02e', 'rx="2"') + r(3, 3, 87, 62, 'url(#ag)') : r(0, 0, 93, 68, '#b9c5cf', 'rx="3"') + r(3, 3, 87, 62, '#d6dfe6', 'rx="2"') + r(3, 3, 87, 62, 'url(#ag)', 'opacity=".55"');
const ULD = Array.from({ length: 24 }, (_, i) => [48 + (11 - Math.floor(i / 2)) * 98.6, -70 + (i % 2) * 71.5]);

/* ---------- sahne yöneticisi ---------- */
export function sahneKur(kok, azalt) {
  const D = {}; for (const [ad, ciz] of [['kara', tirCiz], ['deniz', gemiCiz], ['demir', trenCiz], ['hava', ucakCiz]]) {
    const e = kok.querySelector(`[data-sahne="${ad}"]`), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-230 -190 1960 380'); svg.setAttribute('preserveAspectRatio', 'xMaxYMid slice'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = `<g class="arac">${ciz()}</g>`; e.append(svg);
    const akan = e.querySelector('.akan'); D[ad] = { e, arac: svg.querySelector('.arac'), yuk: svg.querySelector('.yukler'), l: [], imza: '', akis: !azalt && akan ? akan.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-25%,0,0)' }], { duration: { kara: 1500, deniz: 26000, demir: 1500, hava: 34000 }[ad], iterations: Infinity }) : null };
  }
  for (const k of ['kara', 'demir']) if (D[k].akis) D[k].akis.playbackRate = 0;
  let simdi = null, hiz = 0, hedefHiz = 0, kare = 0, gitT = 0, gorunur = true;
  const surat = () => { hiz += (hedefHiz - hiz) * .045; if (Math.abs(hedefHiz - hiz) < .004) hiz = hedefHiz; const a = D[simdi]?.akis; if (a && (simdi === 'kara' || simdi === 'demir')) a.playbackRate = hiz; kare = hiz !== hedefHiz ? requestAnimationFrame(surat) : 0; };
  const hizla = (h) => { hedefHiz = azalt ? 0 : h; if (!kare) kare = requestAnimationFrame(surat); };
  const parca = (g, ic, x, y, i, kaynak) => { const e = document.createElementNS(NS, 'g'); e.innerHTML = ic; e.style.transform = `translate(${x}px, ${y}px)`; g.append(e); if (!azalt) { const son = `translate(${x}px, ${y}px)`; e.animate(kaynak === 'yan' ? [{ transform: `translate(-420px, ${y}px)` }, { transform: son }] : [{ transform: `${son} scale(1.9)`, opacity: 0 }, { transform: son, opacity: 1 }], { duration: kaynak === 'yan' ? 720 : 460, delay: 90 + i * (kaynak === 'yan' ? 46 : 60), easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); } return e; };
  const cikar = (e, kaynak, i) => { if (azalt) { e.remove(); return; } const s = getComputedStyle(e).transform; e.animate(kaynak === 'yan' ? [{ transform: s }, { transform: `translate(-420px, ${new DOMMatrix(s).f}px)` }] : [{ transform: s, opacity: 1 }, { transform: s, opacity: 0 }], { duration: 380, delay: i * 18, easing: 'cubic-bezier(.6,0,.8,.3)', fill: 'forwards' }).onfinish = () => e.remove(); };
  const kapi = (ac) => D.kara.e.classList.toggle('kapali', !ac);
  function yukle(ad, q) {
    const d = D[ad], kaynak = ad === 'kara' ? 'yan' : 'ust'; let ist = [], imza;
    if (ad === 'kara') { imza = q.agir ? 'agir' + q.etiket : q.cins; ist = q.agir ? [[buyukSandik(q.etiket), 690, -112]] : YERI.slice(0, Math.min(33, q.palet || 0)).map(([x, y], i) => [palet(q.cins, i), x, y]); }
    else if (ad === 'deniz') { imza = q.tip; ist = SENIN.slice(0, Math.min(35, q.kont || 0)).map(([b, k]) => [senin(q.tip === 'lcl'), KOY[b][0], (k - 5.5) * 21 + .8]); }
    else if (ad === 'demir') { const n = q.kont || 0; imza = 'v' + Math.min(3, n); ist = [652, 30, -592].map((x, i) => [i < n ? uzunKont() : griKont(i), x, -55]); }
    else { const n = Math.max(1, Math.ceil((q.palet || 1) / 4)); imza = 'u' + n; ist = ULD.slice(0, 20).map(([x, y], i) => [uld(i >= 4 && i < 4 + n), x, y]); }
    if (d.imza !== imza) { d.l.forEach((e, i) => cikar(e, kaynak, Math.min(i, 8))); d.l = []; d.imza = imza; }
    while (d.l.length > ist.length) cikar(d.l.pop(), kaynak, 0);
    const b = d.l.length; for (let i = b; i < ist.length; i++) d.l.push(parca(d.yuk, ...ist[i], i - b, kaynak));
    return ist.length !== b;
  }
  const giris = (d) => { if (!azalt) d.arac.animate([{ transform: 'translateX(-2200px)' }, { transform: 'none' }], { duration: 1250, easing: 'cubic-bezier(.16,.84,.3,1)' }); };
  return {
    goster(q) {
      clearTimeout(gitT); const ad = q.yol; if (!ad) return;
      if (ad !== simdi) { const o = D[simdi]; if (o) { const e = o.e; if (!azalt) o.arac.animate([{ transform: 'none' }, { transform: 'translateX(2300px)' }], { duration: 620, easing: 'cubic-bezier(.6,0,.85,.4)' }); setTimeout(() => { if (D[simdi].e !== e) e.classList.remove('acik'); }, azalt ? 0 : 560); e.classList.remove('ustte'); } simdi = ad; hiz = hedefHiz = 0; const d = D[ad]; d.e.classList.add('acik', 'ustte'); if (ad === 'kara') kapi(true); giris(d); }
      const degisti = yukle(ad, q); if (degisti || hedefHiz) { hizla(0); if (ad === 'kara') kapi(true); }
      if (ad === 'kara' || ad === 'demir') gitT = setTimeout(() => { if ((q.palet || q.kont) && gorunur) { if (ad === 'kara') kapi(false); hizla(1); } }, 2300);
    },
    gonder() { const d = D[simdi]; if (!d || azalt) return; kapi(false); d.arac.animate([{ transform: 'none' }, { transform: 'translateX(2300px)', offset: .42 }, { transform: 'translateX(-2200px)', offset: .43 }, { transform: 'none' }], { duration: 3000, delay: 250, easing: 'cubic-bezier(.5,0,.3,1)' }); },
    gorunum(v) { gorunur = v; for (const d of Object.values(D)) if (d.akis) v ? d.akis.play() : d.akis.pause(); if (v) for (const k of ['kara', 'demir']) if (D[k].akis) D[k].akis.playbackRate = k === simdi ? hiz : 0; },
    palet,
  };
}
export { palet };
