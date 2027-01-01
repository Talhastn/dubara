// Dubara site turu. Sayfa kaydırılmaz: her kaydırma hamlesi kamerayı sonraki durağa uçurur. Görüntüler önceden çekilmiş kare
// kümeleridir (kare/<yatay|dik>/<küme>/000.webp; üretimi README.md). Duraklar ve kümeler aşağıdaki DURAK listesindedir.
{
const $ = id => document.getElementById(id), AZ = matchMedia('(prefers-reduced-motion:reduce)').matches, KARE_SN = 24, SURUM = 1;      // kareler tarayıcıda 30 gün saklanır (_headers): kare değişince SURUM artar
const YETENEK = [
  ['tahmin', 'guess', 'Tahmin', 1, 'Gelecek zarı bil, 3 Öfke kazan.'], ['ayna', 'mirror', 'Ayna', 4, 'Rakibin son zarını beğendin mi? Aynısını sen oyna.'],
  ['giris', 'entry', 'Giriş', 4, 'Kırık taşını zar beklemeden oyuna sok.'], ['ucuncu', 'thirdDie', 'Üçüncü Zar', 5, 'İki zar yetmedi mi? Üç at, üçünü de oyna.'],
  ['yeniden', 'reroll', 'Yeniden At', 3, 'Zarlardan biri işine yaramadı mı? Bir daha at.'], ['kalkan', 'shield', 'Kalkan', 3, 'Açıkta kalan taşın bir tur boyunca kırılmaz.'],
  ['dondur', 'freeze', 'Dondur', 3, 'Rakibin açıktaki taşı bir tur yerinden kıpırdamaz.'], ['supurme', 'sweep', 'Süpürme', 4, 'Rakibin açık taşının üstünden geçerken onu da kır.']];
const ATIS = ['31', '54', '62', '22'];
// kümelerdeki kare sayıları; donus 24'ten başlar (ilk 24 karesi her zar sonucunun kendi kümesindedir)
const KUME = {donus: 130, ofke: 282, 'y-gelis': 36, 'y-dongu': 72, 'y-cikis': 36, 'b-giris': 72, 'b-dongu': 72, 'b-cikis': 36, 'k-giris': 72, 'k-dongu': 72, 'k-mirla': 72, 'k-cikis': 36, 'p-giris': 72, 'p-dongu': 72, 'p-cikis': 36, 'o-giris': 72, 'o-lig': 100, 'o-son': 110};
for (const a of ATIS) KUME['atis-' + a] = 60; for (const [k] of YETENEK) KUME['y-' + k] = 60;
// yol: önceki duraktan buraya uçuş [küme, ilk, son]; sonra: varınca bir kez oynar; dongu: durakta dönüp durur (yoksa son kare kalır); hiz: kare/sn
const DURAK = [
  {ad: 'acilis', etiket: 'Zar at', yol: [], kor: 'toz'},
  {ad: 'ofke', etiket: 'Öfke', yol: [['atis', 36, 59], ['donus', 24, 129], ['ofke', 0, 0]], hiz: 27, ofke: 3, kor: 'ates'},
  {ad: 'kirik', etiket: 'Taşın kırıldı', yol: [['ofke', 0, 48]], ofke: 6, kor: 'ates'},
  {ad: 'kapi', etiket: 'Kapı kapalı', yol: [['ofke', 48, 80]], ofke: 8, kor: 'ates'},
  {ad: 'zar', etiket: 'Rakip 6-6 attı', yol: [['ofke', 80, 124]], ofke: 10, kor: 'ates'},
  {ad: 'patlama', etiket: 'Patlama', yol: [['ofke', 124, 149]], sonra: ['ofke', 150, 209], dongu: ['ofke', 210, 281], ofke: 10, kor: 'ates'},
  {ad: 'yetenek', etiket: 'Yetenekler', yol: [['y-gelis', 0, 35]], dongu: ['y-dongu', 0, 71], klip: YETENEK.map(y => 'y-' + y[0]), ofke: 10, kor: 'ates'},
  {ad: 'bogaz', etiket: 'Boğaz', yol: [['y-cikis', 0, 35], ['b-giris', 0, 71]], dongu: ['b-dongu', 0, 71], hiz: 32, kor: 'aksam'},
  {ad: 'kedi', etiket: 'Kedi', yol: [['b-cikis', 0, 35], ['k-giris', 0, 71]], dongu: ['k-dongu', 0, 71], klip: ['k-mirla'], hiz: 32, kor: 'toz'},
  {ad: 'piyano', etiket: 'Piyano', yol: [['k-cikis', 0, 35], ['p-giris', 0, 71]], dongu: ['p-dongu', 0, 71], hiz: 32, kor: 'aksam'},
  {ad: 'oyna', etiket: 'Nasıl oynarsın', yol: [['p-cikis', 0, 35], ['o-giris', 0, 71]], hiz: 32, kor: 'toz'},
  {ad: 'lig', etiket: 'Ligler', yol: [['o-lig', 0, 99]], hiz: 30, kor: 'toz'},
  {ad: 'son', etiket: 'İndir', yol: [['o-son', 0, 109]], hiz: 32, kor: 'toz'}];
const SIRA = Object.fromEntries(DURAK.map((d, i) => [d.ad, i])), SUREKLI = new Set(['donus>ofke', 'y-gelis>y-dongu', 'b-giris>b-dongu', 'k-giris>k-dongu', 'p-giris>p-dongu', 'o-giris>o-lig', 'o-lig>o-son']);
// görüntüye oranla yerler. Hane ve lig yerlerini betik hesaplar (client/Tools/site-tour/noktalar.py)
const TAKIM = {
  yatay: {oran: 1440 / 810, dag: [.645, .40, 13], sarman: [.36, .46, 24],
    lig: [[0.132, 0.624], [0.256, 0.578], [0.381, 0.533], [0.508, 0.487], [0.635, 0.441], [0.764, 0.394], [0.901, 0.251]],
    hane: [[[1.198, 2.351], [1.952, 2.89], [0.925, 0.763]], [[0.665, 1.97], [1.161, 2.325], [0.77, 0.729]], [[0.289, 1.701], [0.64, 1.952], [0.63, 0.698]], [[0.01, 1.501], [0.271, 1.688], [0.504, 0.671]], [[-0.206, 1.347], [-0.004, 1.491], [0.391, 0.646]], [[-0.378, 1.224], [-0.217, 1.339], [0.287, 0.623]], [[-0.62, 1.051], [-0.508, 1.131], [0.118, 0.585]], [[-0.72, 0.979], [-0.626, 1.047], [0.037, 0.568]], null, null, null, null, [[0.1, 0.371], [0.141, 0.376], [-0.11, 0.462]], [[0.144, 0.376], [0.187, 0.381], [-0.054, 0.472]], [[0.19, 0.381], [0.235, 0.387], [0.005, 0.483]], [[0.238, 0.387], [0.285, 0.392], [0.068, 0.494]], [[0.288, 0.393], [0.338, 0.398], [0.136, 0.506]], [[0.341, 0.399], [0.393, 0.405], [0.208, 0.519]], [[0.447, 0.411], [0.504, 0.418], [0.357, 0.546]], [[0.507, 0.418], [0.567, 0.425], [0.445, 0.562]], [[0.571, 0.425], [0.635, 0.433], [0.542, 0.579]], [[0.639, 0.433], [0.706, 0.441], [0.646, 0.598]], [[0.71, 0.441], [0.781, 0.449], [0.76, 0.618]], [[0.785, 0.45], [0.86, 0.458], [0.884, 0.641]]]},
  dik: {oran: 723 / 1286, dag: [.55, .475, 26], sarman: [.47, .49, 42],
    lig: [[0.172, 0.549], [0.266, 0.537], [0.359, 0.526], [0.452, 0.514], [0.545, 0.502], [0.638, 0.49], [0.732, 0.458]],
    hane: [[[1.117, 0.924], [1.441, 0.937], [0.945, 0.558]], [[0.785, 0.91], [1.097, 0.923], [0.774, 0.554]], [[0.464, 0.897], [0.766, 0.909], [0.607, 0.551]], [[0.155, 0.884], [0.446, 0.896], [0.442, 0.547]], [[-0.143, 0.872], [0.138, 0.883], [0.281, 0.544]], [[-0.431, 0.86], [-0.16, 0.871], [0.122, 0.54]], null, null, null, null, null, null, null, null, null, null, [[-0.015, 0.394], [0.074, 0.395], [-0.196, 0.484]], [[0.08, 0.395], [0.17, 0.397], [-0.064, 0.486]], [[0.259, 0.398], [0.352, 0.399], [0.186, 0.491]], [[0.357, 0.399], [0.45, 0.4], [0.324, 0.493]], [[0.456, 0.4], [0.55, 0.402], [0.464, 0.496]], [[0.556, 0.402], [0.652, 0.403], [0.606, 0.498]], [[0.657, 0.403], [0.754, 0.404], [0.75, 0.501]], [[0.76, 0.404], [0.858, 0.406], [0.897, 0.504]]]}};
const LIG = ['Bronz', 'Gümüş', 'Altın', 'Platin', 'Elmas', 'Usta', 'Düşeş'];

const sahne = $('sahne'), kadraj = $('kadraj'), film = $('film'), fc = film.getContext('2d', {alpha: false}), kor = $('kor'), kc = kor.getContext('2d');

/* ================= kareler: küme küme iner, çözülmüş resimlerin yalnız yakındakileri bellekte kalır */
let yon_ = '', takim = TAKIM.yatay, veri = {}, acik = new Map(), cozulen = new Set(), nesil = 0, oncelik = [], calisan = 0;
const ilkKare = k => k === 'donus' ? 24 : 0;
function kume(k) {
  if (veri[k]) return veri[k]; const n = KUME[k], a = ilkKare(k), s = [], g = new Set(); for (const ad of [8, 4, 2, 1]) for (let i = a; i < n; i += ad) if (!g.has(i)) { g.add(i); s.push(i); } return veri[k] = {b: new Array(n), s, biten: 0, toplam: n - a, tekrar: {}};
}
const hazir = (k, pay = 1) => !!veri[k] && veri[k].biten >= veri[k].toplam * pay;
async function indir(n) {
  calisan++;
  try {
    for (;;) {
      const k = oncelik.find(q => kume(q).s.length); if (!k || n !== nesil) return; const v = veri[k], i = v.s.shift();
      try { const r = await fetch(`kare/${yon_}/${k}/${String(i).padStart(3, '0')}.webp?v=${SURUM}`); if (!r.ok) throw r.status; const b = await r.blob(); if (n !== nesil) return; v.b[i] = b; v.biten++; }
      catch { if (n !== nesil) return; if ((v.tekrar[i] = (v.tekrar[i] || 0) + 1) > 4) v.biten++; else { v.s.push(i); await new Promise(r => setTimeout(r, 400)); } }
    }
  } finally { if (n === nesil) calisan--; }
}
/** sıradaki duraklar önce iner; yetenek sahneleri ancak o durağa varınca */
function sirala() {
  const s = [], ek = (i, klip) => { const d = DURAK[i]; if (!d) return; for (const [k] of d.yol) s.push(k === 'atis' ? 'atis-' + atis : k); for (const q of [d.sonra, d.dongu]) if (q) s.push(q[0]); if (klip && d.klip) s.push(...d.klip); };
  const y = bacak ? hedef : yer; if (klip) s.push(klip.k); if (y === 0) s.push('atis-' + atis); ek(y, !bacak); ek(y + 1); if (y === 0) s.push(...ATIS.map(a => 'atis-' + a)); ek(y + 2); ek(y - 1); oncelik = [...new Set(s)]; for (let n = calisan; n < 6; n++) indir(nesil);
}
function yakinVeri(k, i) { const b = veri[k]?.b; if (!b) return -1; for (let d = 0; d < 12; d++) { if (b[i - d]) return i - d; if (b[i + d]) return i + d; } return -1; }
async function coz(k, i) {
  const a = k + '/' + i; if (acik.has(a) || cozulen.has(a) || !veri[k]?.b[i]) return; const n = nesil; cozulen.add(a);
  try { const r = await createImageBitmap(veri[k].b[i]); if (n !== nesil) return r.close(); acik.set(a, {r, k, i, t: performance.now()}); } catch {} finally { if (n === nesil) cozulen.delete(a); }
}
function hazirla(gelen) {
  for (const [k, i] of gelen) if (cozulen.size < 5) { const j = yakinVeri(k, i); if (j >= 0) coz(k, j); }
  const gerek = new Set(gelen.map(([k, i]) => k + '/' + i)); for (const a of gerek) { const q = acik.get(a); if (q) q.t = performance.now(); }
  if (acik.size > 30) for (const [a, q] of [...acik].filter(([a]) => !gerek.has(a) && a !== cizili).sort((a, b) => a[1].t - b[1].t).slice(0, acik.size - 30)) { q.r.close(); acik.delete(a); }
}

/* ================= çizim: kopuk iki görüntü arasında kısa geçiş */
let cizili = '', cizimYeri = null, gecis = null;
function ciz([k, i], ust, pay, donen) {
  let q = acik.get(k + '/' + i); if (!q) for (const o of acik.values()) if (o.k === k && Math.abs(o.i - i) < 10 && (!q || Math.abs(o.i - i) < Math.abs(q.i - i))) q = o; if (!q) return false;
  const a = q.k + '/' + q.i, simdi = performance.now();
  if (cizimYeri && !(cizimYeri.k === k ? donen || Math.abs(cizimYeri.i - q.i) < 9 : SUREKLI.has(cizimYeri.k + '>' + k) || SUREKLI.has(k + '>' + cizimYeri.k) || (cizimYeri.k.startsWith('atis') && k === 'donus') || (k.startsWith('atis') && cizimYeri.k === 'donus')) && !AZ) { const r = document.createElement('canvas'); r.width = film.width; r.height = film.height; r.getContext('2d').drawImage(film, 0, 0); gecis = {r, t: simdi}; }
  cizimYeri = {k: q.k, i: q.i}; const u = pay > .04 && q.i === i && ust && ust[0] === k ? acik.get(ust[0] + '/' + ust[1]) : null; if (a === cizili && !u && !gecis && !karisik) return true;
  if (film.width !== q.r.width || film.height !== q.r.height) { film.width = q.r.width; film.height = q.r.height; }
  fc.globalAlpha = 1; fc.drawImage(q.r, 0, 0); if (u) { fc.globalAlpha = pay; fc.drawImage(u.r, 0, 0); } cizili = a; karisik = !!u;
  if (gecis) { const t = 1 - (simdi - gecis.t) / 320; if (t <= 0) gecis = null; else { fc.globalAlpha = t; fc.drawImage(gecis.r, 0, 0, film.width, film.height); } } return true;
}
let karisik = false;

/* ================= yolculuk */
let yer = 0, hedef = 0, bacak = null, v = 0, varis = performance.now(), klip = null, atis = ATIS[0], bekle = 0;      // bacak: {i: i−1 ile i arasındaki uçuş, l: kareler, p: yer}
const liste = i => DURAK[i].yol.flatMap(([k, a, b]) => Array.from({length: b - a + 1}, (_, n) => [k === 'atis' ? 'atis-' + atis : k, a + n]));
const arasi = q => q[2] - q[1] + 1;
function git(k) {
  k = Math.max(0, Math.min(DURAK.length - 1, k)); if (k === hedef && (bacak || k === yer)) return;
  if (AZ || (!bacak && Math.abs(k - yer) > 2)) { bacak = null; yer = hedef = k; var_(true); return; }
  hedef = k; if (!bacak) { klip = null; bacakKur(); } sirala(); goster();
}
function bacakKur() { const ileri = hedef > yer, i = ileri ? yer + 1 : yer, l = liste(i); bacak = {i, l, p: ileri ? 0 : l.length - 1}; v = Math.abs(v); }
function var_(ileri) { varis = performance.now() - (ileri ? 0 : DURAK[yer].sonra ? arasi(DURAK[yer].sonra) / KARE_SN * 1000 : 0); klip = null; v = 0; sirala(); goster(); if (DURAK[yer].ad === 'yetenek' && ileri) otoYetenek = performance.now() + 700; }
function oynat(k, a, b, bitince) { klip = {k, a, b, t: performance.now(), bitince}; sirala(); }
/** bu andaki kare: [[küme, no], sonraki, pay, gelecek kareler, dönüyor mu] */
function simdiki(t) {
  const d = DURAK[yer];
  if (klip && !klip.basladi) { klip.t = t; klip.basladi = hazir(klip.k, .6); }      // sahne inmeden süre işlemez
  if (klip) { const x = AZ ? Math.min(40, klip.b - klip.a) : Math.max(0, (t - klip.t) / 1000 * KARE_SN), i = klip.a + Math.floor(x); if (AZ ? t - klip.t > 2500 : i > klip.b) { const f = klip.bitince, son = klip; klip = null; varis = t - (d.sonra ? arasi(d.sonra) / KARE_SN * 1000 : 0); f?.(); if (!son.kal) return simdiki(t); } else return [[klip.k, i], null, 0, sonrakiler(klip.k, i, klip.b), false]; }
  let n = Math.floor((t - varis) / 1000 * KARE_SN); if (AZ) n = d.sonra ? 46 : 0;
  if (d.sonra) { const u = arasi(d.sonra); if (n < u) return [[d.sonra[0], d.sonra[1] + n], null, 0, sonrakiler(d.sonra[0], d.sonra[1] + n, d.sonra[2]), false]; n -= u; }
  if (d.dongu) { const [k, a, b] = d.dongu, u = b - a + 1, i = a + n % u; return [[k, i], null, 0, Array.from({length: 12}, (_, q) => [k, a + (n + q) % u]), true]; }
  const q = yer ? liste(yer).at(-1) : ['atis-' + atis, 35]; return [q, null, 0, [q], false];
}
const sonrakiler = (k, i, b) => Array.from({length: 12}, (_, q) => [k, Math.min(b, i + q)]);
function ilerle(dt, t) {
  const ileri = hedef >= bacak.i, yn = ileri ? 1 : -1, N = bacak.l.length - 1, kalan = ileri ? N - bacak.p : bacak.p, son = ileri ? hedef === bacak.i : hedef === bacak.i - 1, hz = (DURAK[bacak.i].hiz || 26) * (ileri ? 1 : 1.7) * (son ? 1 : 1.9);
  const on = bacak.l[Math.max(0, Math.min(N, Math.round(bacak.p) + yn * 3))]; if (yakinVeri(...on) < 0) { v = 0; bekle ||= t; return; } bekle = 0;
  const ist = son ? Math.min(hz, Math.sqrt(2 * 70 * kalan) + 1.5) : hz; v += Math.max(-400 * dt, Math.min(75 * dt, ist - v)); bacak.p += yn * v * dt;
  if (ileri ? bacak.p >= N : bacak.p <= 0) { yer = ileri ? bacak.i : bacak.i - 1; bacak = null; if (yer === hedef) var_(ileri); else { bacakKur(); sirala(); } }
}

/* ================= yazılar, düğmeler, Öfke */
const baglilar = [...document.querySelectorAll('[data-d]')], bar = $('bar'); bar.innerHTML = '<li></li>'.repeat(10); let ofke = -1, gorunen = '';
function ofkeYaz(n) { if (n === ofke) return; [...bar.children].forEach((l, i) => { l.classList.toggle('yeni', ofke >= 0 && i >= ofke && i < n); l.classList.toggle('dolu', i < n); l.style.animationDelay = (i - ofke) * 80 + 'ms'; }); ofke = n; $('sayi').textContent = n; }
/** hangi durağın yazısı açık: durakta kendisi, uçuşta varmaya yakın varılacak durak */
function goster() {
  const i = bacak ? (hedef === bacak.i && bacak.l.length - 1 - bacak.p < 13 ? bacak.i : -1) : yer, ad = i < 0 ? '' : DURAK[i].ad; if (ad === gorunen) return; gorunen = ad;
  for (const e of baglilar) e.classList.toggle('acik', e.dataset.d === ad); $('tuslar').classList.toggle('acik', ad === 'piyano'); $('ligAdlari').classList.toggle('acik', ad === 'lig');
  const d = DURAK[i < 0 ? hedef : i], o = d.ofke !== undefined && (i >= 0 || $('ofke').classList.contains('var')); $('ofke').classList.toggle('var', o); if (i >= 0 && d.ofke !== undefined) ofkeYaz(d.ofke); $('ofke').classList.toggle('ust', ad === 'yetenek');
  $('kaydir').classList.toggle('yok', i < 0 || i === DURAK.length - 1 || ad === 'yetenek' || ad === 'oyna'); [...$('duraklar').children].forEach((b, k) => b.setAttribute('aria-current', k === (i < 0 ? hedef : i))); if (ad === 'piyano') sesHazirla(); if (ad !== 'yetenek') yetenekSec(null);
}
$('duraklar').innerHTML = DURAK.map(d => `<button type="button" aria-label="${d.etiket}"><span>${d.etiket}</span></button>`).join(''); [...$('duraklar').children].forEach((b, k) => { b.onclick = () => { if (k !== yer || bacak) { if (Math.abs(k - (bacak ? hedef : yer)) > 1) { bacak = null; yer = hedef = k; var_(true); } else git(k); } }; });
$('kaydir').onclick = () => git(hedef + 1);

/* ---- açılış: zar atma */
const baslik = $('acilisBaslik'), ILK = baslik.textContent;
$('zarAt').onclick = () => {
  const s = ATIS.filter(a => a !== atis && hazir('atis-' + a)); if (!s.length || klip) return; atis = s[Math.random() * s.length | 0]; $('zarAt').disabled = true; baslik.textContent = '…'; sirala();
  oynat('atis-' + atis, 0, 35, () => { $('zarAt').disabled = false; baslik.textContent = atis === '22' ? 'İki iki: dubara!' : atis === '54' ? 'Beş dört. İdare eder.' : atis === '62' ? 'Altı iki. Zar küstü!' : ILK; if (atis === '22') for (let i = 0; i < 70; i++) yeniKor(kor.width * .55, kor.height * .6, true); });
};
/* ---- yanardağ, sarman */
$('dag').onclick = () => { varis = performance.now(); };
const ses = new Audio('ses/mirla.mp3');
$('sarman').onclick = () => { if (klip || !hazir('k-mirla', .5)) return; $('sarman').classList.add('mesgul'); oynat('k-mirla', 0, 71, () => $('sarman').classList.remove('mesgul')); ses.currentTime = 0; ses.play().catch(() => {}); };
/* ---- yetenekler */
let otoYetenek = 0, secili = null;
$('yetenekler').innerHTML = `<p class="acikla" id="acikla" role="status"></p>` + [['Zardan önce', 0], ['Zardan sonra', 4]].map(([b, n]) => `<div><h3>${b}</h3><div class="sira">${YETENEK.slice(n, n + 4).map(([k, r, a]) => `<button type="button" data-y="${k}" aria-pressed="false"><img src="yetenek/${r}.webp" alt="" width="144" height="144">${a}</button>`).join('')}</div></div>`).join('');
function yetenekSec(k) {
  otoYetenek = 0; secili = k; for (const b of $('yetenekler').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.y === k); const y = YETENEK.find(q => q[0] === k); $('acikla').innerHTML = y ? `<b>${y[3]} Öfke</b><span>${y[4]}</span>` : '<span>Her turda zardan önce bir, zardan sonra bir yetenek kullanabilirsin.</span>'; if (!y) return;
  ofkeYaz(10 - y[3]); oynat('y-' + k, 0, 59, () => { if (gorunen === 'yetenek') ofkeYaz(10); });
}
for (const b of $('yetenekler').querySelectorAll('button')) b.onclick = () => yetenekSec(b.dataset.y);
/* ---- piyano: her hane re beşlisinden bir nota (hangi sırayla basılırsa basılsın uyumlu) */
let ctx = null, notalar = null; const ORNEK = [50, 57, 62, 69, 74, 81, 86, 93], BESLI = [0, 2, 4, 7, 9];
async function iste(yol, n = 5) { for (;;) try { const r = await fetch(yol); if (!r.ok) throw r.status; return await r.arrayBuffer(); } catch (e) { if (!--n) throw e; await new Promise(r => setTimeout(r, 500)); } }
function sesHazirla() { notalar ||= Promise.all(ORNEK.map(n => iste(`ses/nota-${n}.mp3`))).catch(() => notalar = null); }
async function cal(i) {
  sesHazirla(); ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); if (!cal.b) { const h = await notalar; if (!h) return; cal.b = await Promise.all(h.map(q => ctx.decodeAudioData(q.slice(0)))); }
  const s = i < 12 ? 11 - i : i - 12 + 5, m = (i < 12 ? 50 : 62 - 12) + Math.floor(s / 5) * 12 + BESLI[s % 5], n = ORNEK.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), k = ctx.createBufferSource(); k.buffer = cal.b[ORNEK.indexOf(n)]; k.playbackRate.value = 2 ** ((m - n) / 12); k.connect(ctx.destination); k.start();
}
function bas(p) { p.classList.add('cal'); void p.getBoundingClientRect(); setTimeout(() => p.classList.remove('cal'), 130); cal(+p.dataset.i); }
$('tuslar').addEventListener('pointerdown', e => { const p = e.target.closest('polygon'); if (p) bas(p); });
$('tuslar').addEventListener('keydown', e => { const p = e.target.closest('polygon'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); bas(p); } });

// gelmeyen resim yeniden istenir
for (const r of document.images) { let n = 0; const yine = () => { if (n++ < 6) setTimeout(() => { const a = r.getAttribute('src').split('?')[0]; r.src = a + '?' + n; }, 400 * n); }; r.addEventListener('error', yine); if (r.complete && !r.naturalWidth) yine(); }

/* ================= hamleler: tekerlek, klavye, parmak */
let sonTeker = 0, sonBuyuk = 0;
addEventListener('wheel', e => {
  if (e.ctrlKey) return; e.preventDefault(); const b = Math.abs(e.deltaY); if (b < 2) return;
  // dokunmatik yüzey tek harekette onlarca olay yollar: araya boşluk girmeden ya da hareket yeniden hızlanmadan ikinci hamle sayılmaz
  const yeni = e.timeStamp - sonTeker > 160 || (b > sonBuyuk * 1.8 && b > 30); sonTeker = e.timeStamp; sonBuyuk = yeni ? b : Math.max(b, sonBuyuk * .9); if (yeni) hamle(Math.sign(e.deltaY));
}, {passive: false});
function hamle(yn) { const k = hedef + yn; if (bacak && Math.abs(k - (yn > 0 ? bacak.i - 1 : bacak.i)) > 3) return; git(k); }
addEventListener('keydown', e => {
  const yn = {ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1, ' ': e.shiftKey ? -1 : 1}[e.key]; if (!yn || e.ctrlKey || e.altKey || e.metaKey || e.repeat || (e.key === ' ' && e.target.closest('button,a,polygon'))) return; e.preventDefault(); hamle(yn);
});
let parmak = null;
sahne.addEventListener('pointerdown', e => { sac(e); if (e.pointerType !== 'mouse') parmak = {y: e.clientY, x: e.clientX, id: e.pointerId}; });
addEventListener('pointermove', e => { if (!parmak || e.pointerId !== parmak.id) return; const dy = parmak.y - e.clientY; if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(parmak.x - e.clientX)) { parmak = null; hamle(Math.sign(dy)); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { parmak = null; });

/* ================= canlı tanecikler: görüntü dursa da sahne yaşar */
const TANE = {ates: ['255,214,110', '255,150,40', '255,84,22'], toz: ['255,244,214', '255,226,170'], aksam: ['255,214,160', '255,170,140']}, tane = [];
function yeniKor(x, y, pat) { const w = kor.width, b = kor.height, c = TANE[DURAK[yer].kor], r = c[Math.random() * c.length | 0]; tane.push(pat ? {x, y, vx: (Math.random() - .5) * w * .5, vy: -Math.random() * b * .55, r: b * (.0015 + Math.random() * .004), t: 0, o: .5 + Math.random() * .8, c: r, g: b * .7} : {x: Math.random() * w, y: b * (.3 + Math.random() * .7), vx: (Math.random() - .4) * w * .025, vy: -b * (.012 + Math.random() * (DURAK[yer].kor === 'ates' ? .09 : .025)), r: b * (.0008 + Math.random() * .0022), t: 0, o: 3 + Math.random() * 4, c: r, g: 0}); }
function taneler(dt) {
  kc.clearRect(0, 0, kor.width, kor.height); kc.globalCompositeOperation = 'lighter'; if (tane.length < (DURAK[yer].kor === 'ates' ? 12 + Math.max(0, ofke) * 2 : 16) && Math.random() < .4) yeniKor();
  for (let i = tane.length; i--;) { const k = tane[i]; k.t += dt; if (k.t > k.o) { tane.splice(i, 1); continue; } k.vy += k.g * dt; k.x += (k.vx + Math.sin(k.t * 2 + i) * kor.width * .006) * dt; k.y += k.vy * dt; const u = k.t / k.o, a = Math.min(1, u * 8) * (1 - u); for (const [r, s] of [[3.2, .2], [1, 1]]) { kc.fillStyle = `rgba(${k.c},${a * s})`; kc.beginPath(); kc.arc(k.x, k.y, k.r * r, 0, 7); kc.fill(); } }
}
function sac(e) { if (AZ || e.target.closest('button,a,.alt')) return; const r = kor.getBoundingClientRect(); for (let i = 0; i < 18; i++) yeniKor((e.clientX - r.left) / r.width * kor.width, (e.clientY - r.top) / r.height * kor.height, true); }

/* ================= yerleşim */
function boy() {
  const y = innerWidth / innerHeight < .85 ? 'dik' : 'yatay';
  if (y !== yon_) {
    yon_ = y; takim = TAKIM[y]; nesil++; calisan = 0; veri = {}; for (const q of acik.values()) q.r.close(); acik = new Map(); cozulen = new Set(); cizili = ''; cizimYeri = null; sahne.style.setProperty('--oran', takim.oran);
    for (const a of ['dag', 'sarman']) { const [x, yy, en] = takim[a]; $(a).style.cssText = `left:${x * 100}%;top:${yy * 100}%;--en:${en}%`; }
    $('tuslar').innerHTML = takim.hane.map((h, i) => h ? `<polygon data-i="${i}" tabindex="0" role="button" aria-label="Hane" points="${h.map(q => q.map(z => (z * 100).toFixed(1)).join()).join(' ')}"/>` : '').join('');
    $('ligAdlari').innerHTML = takim.lig.map(([x, yy], i) => `<span style="left:${x * 100}%;top:${yy * 100 - 1.5}%;--i:${i}">${LIG[i]}</span>`).join(''); sirala();
  }
  const r = kadraj.getBoundingClientRect(), o = Math.min(devicePixelRatio || 1, 1.5); kor.width = r.width * o; kor.height = r.height * o; gorunen = '-'; goster();
}
let fx = 0, fy = 0, gx = 0, gy = 0; if (!AZ && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { fx = (e.clientX / innerWidth - .5) * -innerWidth * .014; fy = (e.clientY / innerHeight - .5) * -innerHeight * .014; });

/* ================= ana döngü */
let once = performance.now(), basladi = false;
function adim(t) {
  const dt = Math.min(.05, Math.max(0, t - once) / 1000); once = t;
  if (!basladi) { if (hazir('atis-' + atis, .6)) { basladi = true; if (yer === 0 && !bacak && !AZ) oynat('atis-' + atis, 0, 35); } else bekle ||= t; if (basladi) bekle = 0; }
  if (bacak) ilerle(dt, t);
  if (bacak) { const N = bacak.l.length - 1, i = Math.max(0, Math.min(N, Math.floor(bacak.p))), yn = hedef >= bacak.i ? 1 : -1, g = []; for (let q = 0; q < 14; q++) { const j = i + q * yn; if (j >= 0 && j <= N) g.push(bacak.l[j]); } if (i < N) g.splice(1, 0, bacak.l[i + 1]); hazirla(g); ciz(bacak.l[i], bacak.l[Math.min(N, i + 1)], v > 3 && v < 13 ? bacak.p - i : 0, false); }      // ağır hareket iki kare arasında akar; hızlıda uçan taşlar çift görünürdü
  else if (basladi) { if (otoYetenek && t > otoYetenek && hazir('y-dondur')) yetenekSec('dondur'); const [q, , , g, donen] = simdiki(t); hazirla(g); if (!ciz(q, null, 0, donen)) { if (yakinVeri(...q) < 0) bekle ||= t; } else bekle = 0; }
  sahne.classList.toggle('oynuyor', !!klip?.basladi && gorunen === 'yetenek'); goster(); $('yukle').hidden = !(bekle && t - bekle > 500);
  if (!AZ) { taneler(dt); gx += (fx - gx) * dt * 5; gy += (fy - gy) * dt * 5; kadraj.style.setProperty('--kx', gx.toFixed(2) + 'px'); kadraj.style.setProperty('--ky', gy.toFixed(2) + 'px'); }
  requestAnimationFrame(adim);
}
boy(); yetenekSec(null); addEventListener('resize', boy); requestAnimationFrame(adim);
}
