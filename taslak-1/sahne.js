// Giriş sahnesi. Logonun halkası denize açılan bir pencere, iğnesi yukarıdan görünen gemidir.
// Sayfa kaydırılınca halka pusula gibi 90 derece döner, büyür ve deniz bütün ekranı kaplar.
// Fotoğraf tek karedir; suyun akışı gölgelendiricide, yalnızca ince dalga dokusu kaydırılarak üretilir.

const FOTO = 'https://images.unsplash.com/photo-1613690399151-65ea69478674?auto=format&q=74&w=';
const EN = 1.50094; // fotoğrafın en/boy oranı
const HALKA = 'M419 634.6A266 266 0 0 0 374 1148.7C352 1133 325 1106.5 303 1078.9A240.6 240.6 0 0 1 413 661.5ZM502.6 634.6A266 266 0 0 1 547.6 1148.7C569.6 1133 596.6 1106.5 618.6 1078.9A240.6 240.6 0 0 0 508.6 661.5Z';
const HILAL = 'M297.5 1037.2C328 1086 372 1129 418.5 1156.6C425 1160.4 432 1161.5 440 1161.5H481.6C489.6 1161.5 496.6 1160.4 503.1 1156.6C549.6 1129 593.6 1086 624.1 1037.2A259.5 259.5 0 0 1 297.5 1037.2Z';
const MX = 460.8, MY = 897.3; // halkanın merkezi (logo birimi)
const DENIZ = 226; // halkanın içindeki deniz dairesinin yarıçapı

const KOSE = `#version 300 es
in vec2 k; void main(){ gl_Position = vec4(k, 0., 1.); }`;
const PARCA = `#version 300 es
precision highp float;
uniform vec2 uRes, uC, uKay;
uniform float uR, uAci, uBoy, uZaman, uAkis, uPruva, uKoyu, uDik, uLod;
uniform sampler2D uFoto;
out vec4 renk;
const float EN = 1.50094;

// geminin sınırına uzaklık (içeride artı), birim: fotoğrafın yüksekliği
float gemi(vec2 u) {
  float y = abs(u.y - mix(.4930, .4955, smoothstep(.13, .17, u.x)));
  float b = (.139 - u.x) / .0565;
  float yari = u.x < .139 ? .0665 * sqrt(max(0., 1. - b * b)) : mix(.0665, .0738, smoothstep(.139, .185, u.x));
  return min(yari - y, min((u.x - .0825) * EN, (.9325 - u.x) * EN));
}
vec3 ince(vec2 u) { return texture(uFoto, u).rgb - textureLod(uFoto, u, uLod).rgb; }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = px - uC;
  float s = sin(uAci), c = cos(uAci);
  vec2 u = vec2(c * p.x + s * p.y, -s * p.x + c * p.y) / (uBoy * vec2(EN, 1.)) + .5 + uKay;
  float ap = .7 / uBoy;
  float d = gemi(u);
  float g = smoothstep(-ap, ap, d);
  float daire = smoothstep(uR + .7, uR - .7, length(p));
  float a = max(daire, g * step(u.x, .5) * uPruva);
  vec3 taban = texture(uFoto, u).rgb;
  vec3 col = taban;

  if (uAkis > 0. && a > 0.) {
    float L = .05;
    float kic = u.x - .9325; // geminin arkasında, örnek nokta güverteye düşmesin
    if (kic > 0. && abs(u.y - .4955) < .09) L = min(L, kic * .9);
    float f0 = fract(uZaman * .19), f1 = fract(uZaman * .19 + .5);
    float w = 1. - abs(2. * f0 - 1.);
    vec3 i = ince(u - vec2(f0 * L, 0.)) * w + ince(u - vec2(f1 * L, 0.)) * (1. - w);
    i /= sqrt(w * w + (1. - w) * (1. - w));
    vec3 su = textureLod(uFoto, u, uLod).rgb + i;
    float yakin = smoothstep(-.036, -.006, d);
    float romorkor = 1. - smoothstep(.72, 1.08, length((u - vec2(.374, .594)) / vec2(.064, .036)));
    col = mix(su, taban, max(yakin, romorkor));
  }
  float yy = px.y / uRes.y;
  // dik ekranda yazı konteynerlerin üstüne gelir, zemin daha çok koyulaşır
  float altK = mix(.46 * smoothstep(.5, 1., yy), .8 * smoothstep(.44, .72, yy), uDik);
  col *= 1. - uKoyu * max(altK, .3 * smoothstep(.2, 0., yy));
  renk = vec4(clamp(col, 0., 1.) * a, a);
}`;

const sik = (x) => Math.min(1, Math.max(0, x));
const ara = (x, a, b) => sik((x - a) / (b - a));
const kar = (a, b, t) => a + (b - a) * t;
const disUs = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const dis5 = (x) => 1 - (1 - x) ** 5;
const icDis = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const yay = (t) => (t <= 0 ? 0 : 1 - Math.exp(-4.2 * t) * Math.cos(7.2 * t));

// img.decode() arka plandaki sekmede hiç sonuçlanmayabiliyor; bu yüzden fetch + createImageBitmap, olmazsa onload
async function resim(w) {
  try {
    const c = await fetch(FOTO + w, { headers: { Accept: 'image/avif,image/webp,image/*' } });
    if (!c.ok) throw new Error(c.status);
    return await createImageBitmap(await c.blob());
  } catch {
    return new Promise((tamam, olmadi) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => tamam(i);
      i.onerror = olmadi;
      i.src = FOTO + w;
    });
  }
}

function glKur(tuval) {
  const gl = tuval.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const derle = (tur, kaynak) => { const g = gl.createShader(tur); gl.shaderSource(g, kaynak); gl.compileShader(g); return g; };
  const pr = gl.createProgram();
  gl.attachShader(pr, derle(gl.VERTEX_SHADER, KOSE));
  gl.attachShader(pr, derle(gl.FRAGMENT_SHADER, PARCA));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const k = gl.getAttribLocation(pr, 'k');
  gl.enableVertexAttribArray(k);
  gl.vertexAttribPointer(k, 2, gl.FLOAT, false, 0, 0);
  const y = {};
  for (const ad of ['uRes', 'uC', 'uKay', 'uR', 'uAci', 'uBoy', 'uZaman', 'uAkis', 'uPruva', 'uKoyu', 'uDik', 'uLod']) y[ad] = gl.getUniformLocation(pr, ad);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  let lod = 5;
  return {
    yukle(im) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); lod = Math.log2((im.naturalWidth || im.width) * .0135); },
    ciz(d, dpr, zaman, akis) {
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(y.uRes, W, H);
      gl.uniform2f(y.uC, d.cx * dpr, d.cy * dpr);
      gl.uniform2f(y.uKay, d.kay, 0);
      gl.uniform1f(y.uR, d.r * dpr);
      gl.uniform1f(y.uAci, d.aci);
      gl.uniform1f(y.uBoy, d.boy * dpr);
      gl.uniform1f(y.uZaman, zaman);
      gl.uniform1f(y.uAkis, akis ? 1 : 0);
      gl.uniform1f(y.uPruva, d.pruva);
      gl.uniform1f(y.uKoyu, d.koyu);
      gl.uniform1f(y.uDik, W > H * 1.05 ? 0 : 1);
      gl.uniform1f(y.uLod, lod);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// WebGL2 olmayan tarayıcılar için aynı sahnenin akışsız hâli
function duzKur(tuval) {
  const x = tuval.getContext('2d');
  let im = null;
  const kenar = [[.083, .493], [.091, .459], [.114, .435], [.14, .427], [.18, .422], [.5, .422], [.5, .568], [.18, .568], [.14, .56], [.114, .552], [.091, .528]];
  return {
    yukle(i) { im = i; },
    ciz(d, dpr) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, tuval.width, tuval.height);
      const w = d.boy * EN, h = d.boy;
      const kat = (kirp) => { x.save(); kirp(); x.setTransform(dpr, 0, 0, dpr, d.cx * dpr, d.cy * dpr); x.rotate(d.aci); x.drawImage(im, -w * (.5 + d.kay), -h / 2, w, h); x.restore(); };
      kat(() => { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.beginPath(); x.arc(d.cx, d.cy, Math.max(0, d.r), 0, 7); x.clip(); });
      if (d.pruva > 0) kat(() => { x.setTransform(dpr, 0, 0, dpr, d.cx * dpr, d.cy * dpr); x.rotate(d.aci); x.beginPath(); for (const [a, b] of kenar) x.lineTo((a - .5 - d.kay) * w, (b - .5) * h); x.closePath(); x.clip(); x.globalAlpha = d.pruva; });
    },
  };
}

export function sahneKur({ giris, azalt, degisti }) {
  const sahne = giris.querySelector('.sahne');
  const tuval = giris.querySelector('.deniz'), ustTuval = giris.querySelector('.isaret');
  const yer = giris.querySelector('.halka-yeri');
  const metin = giris.querySelector('.giris-metin');
  const acik = giris.querySelector('.acik-metin'), satirlar = [...acik.children];
  const x = ustTuval.getContext('2d');
  const halka = new Path2D(HALKA), hilal = new Path2D(HILAL);
  const cizer = glKur(tuval) || duzKur(tuval);

  let w = 0, h = 0, dpr = 1, k = 1, c0 = { x: 0, y: 0 }, bas = 0, yol = 1;
  let p = 0, hedef = 0, t = -1, son = 0, kare = 0, gorunur = true, hazir = false, imza = '';

  function olc() {
    const s = sahne.getBoundingClientRect(), y = yer.getBoundingClientRect(), g = giris.getBoundingClientRect();
    w = s.width; h = s.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * dpr * dpr > 5.2e6) dpr = Math.sqrt(5.2e6 / (w * h));
    for (const c of [tuval, ustTuval]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    k = y.width / 540;
    c0 = { x: y.left - s.left + y.width / 2, y: y.top - s.top + (MY - 598) * k };
    bas = g.top + scrollY; yol = Math.max(1, g.height - h);
    imza = '';
    kaydir();
    if (!azalt) p = hedef;
    iste();
  }
  function kaydir() {
    hedef = sik((scrollY - bas) / yol);
    if (azalt) hedef = hedef > .3 ? 1 : 0;
    iste();
  }

  function durum() {
    const T = azalt ? 99 : Math.max(0, t);
    const a = icDis(ara(p, .04, .52)), b = icDis(ara(p, .44, .76));
    const yatay = w / h > 1.05;
    const tam = (yatay ? Math.max(h, w / EN) : Math.max(w, h / EN)) * 1.03;
    const r0 = DENIZ * k;
    const cx = kar(c0.x, w / 2, a), cy = kar(c0.y, h / 2, a);
    const rTam = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.02;
    const r = kar(kar(r0, tam * .49, a), rTam, b);
    const yelken = 1 - dis5(ara(T, .1, 1.9));
    return {
      a, b, cx, cy, r: r * disUs(ara(T, .1, 1.25)), rHalka: r, rTam,
      aci: yatay ? (1 - a) * Math.PI / 2 : Math.PI / 2,
      don: yatay ? -a * Math.PI / 2 : 0,
      boy: kar(2.036 * r0, tam, a) * (1 + .05 * ara(p, .55, 1)),
      kay: .0128 * (1 - a) - .19 * yelken,
      pruva: ara(T, .62, .95), koyu: ara(p, .5, .8),
      halka: dis5(ara(T, 0, 1.2)),
      hilal: yay(T - .45), hilalCik: ara(p, .01, .15), sallan: azalt ? 0 : Math.sin(T * .85) * ara(T, 1.4, 3),
    };
  }

  function isaretCiz(d) {
    const s = d.rHalka / DENIZ;
    const anahtar = [d.cx, d.cy, s, d.don, d.halka, d.hilal, d.hilalCik, d.sallan].map((v) => v.toFixed(3)).join();
    if (anahtar === imza) return;
    imza = anahtar;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, ustTuval.width, ustTuval.height);
    if (d.b >= 1) return;
    const kur = () => { x.setTransform(dpr, 0, 0, dpr, d.cx * dpr, d.cy * dpr); x.rotate(d.don); x.scale(s, s); };
    x.save();
    kur();
    if (d.halka < 1) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 340, Math.PI * (.5 - d.halka), Math.PI * (.5 + d.halka)); x.closePath(); x.clip(); }
    x.translate(-MX, -MY);
    x.fillStyle = '#06223f';
    x.fill(halka);
    x.restore();
    if (d.hilalCik < 1 && d.hilal > 0) {
      x.save();
      kur();
      x.globalAlpha = sik(d.hilal * 2.4) * (1 - d.hilalCik);
      x.translate(0, (1 - d.hilal) * 74 + d.hilalCik * 90);
      x.rotate(((1 - d.hilal) * -7 + d.sallan * .9) * Math.PI / 180);
      x.translate(-MX, -MY);
      x.lineWidth = 24; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.stroke(hilal);
      x.fillStyle = '#2362a5'; x.fill(hilal);
      x.restore();
    }
  }

  function yaziCiz(d) {
    const git = ara(p, .02, .17);
    metin.style.opacity = 1 - git;
    metin.style.transform = git ? `translate3d(${-48 * git}px,0,0)` : '';
    metin.style.visibility = git >= 1 ? 'hidden' : '';
    const gel = [ara(p, .68, .8), ara(p, .77, .89)];
    acik.style.visibility = gel[0] > 0 ? 'visible' : 'hidden';
    acik.style.opacity = 1;
    satirlar.forEach((e, i) => { const g = dis5(gel[i]); e.style.opacity = gel[i]; e.style.transform = `translate3d(0,${(1 - g) * 30}px,0)`; });
    const kapali = d.rHalka >= Math.hypot(Math.max(d.cx, w - d.cx), d.cy);
    degisti({ p, kapli: kapali, gecis: !kapali && d.cy - d.rHalka * 1.32 < 84 && p > .04 });
  }

  function dongu(simdi) {
    kare = 0;
    // kare zamanı başlangıç anından önce gelebilir; eksi fark sayacı durdurur
    const dt = son ? Math.min(.05, Math.max(0, (simdi - son) / 1000)) : 0;
    son = simdi;
    if (t >= 0) t += dt;
    p += (hedef - p) * (1 - Math.exp(-dt * 8.5));
    if (azalt || Math.abs(hedef - p) < .0005) p = hedef;
    const d = durum();
    if (hazir) { cizer.ciz(d, dpr, Math.max(0, t), !azalt); isaretCiz(d); }
    yaziCiz(d);
    if (gorunur && (p !== hedef || !azalt)) iste();
  }
  function iste() { if (!kare) kare = requestAnimationFrame(dongu); }

  new ResizeObserver(olc).observe(sahne);
  new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; if (gorunur) iste(); }).observe(sahne);
  addEventListener('scroll', kaydir, { passive: true });
  olc();

  const basla = () => { t = 0; son = 0; document.documentElement.classList.add('basla'); iste(); };
  const yedek = () => { yer.style.background = 'url(../ortak/logo-isaret.svg) center / contain no-repeat'; };
  const sure = new Promise((c) => setTimeout(c, 2600));
  const kucuk = resim(960).then((i) => { cizer.yukle(i); hazir = true; });
  Promise.race([Promise.all([kucuk, document.fonts.ready]), sure]).catch(yedek).finally(basla);
  kucuk.then(() => {
    const gerek = (w / h > 1.05 ? Math.max(w, h * EN) : Math.max(w * EN, h)) * dpr;
    return resim(Math.min(2880, Math.max(1440, Math.ceil(gerek / 480) * 480)));
  }).then((i) => { cizer.yukle(i); imza = ''; iste(); }).catch(() => {});

  return { olc };
}
