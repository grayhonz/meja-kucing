// Perilaku kucing yang berjalan di tepi bawah layar, di atas semua aplikasi.
const elKucing = document.getElementById('kucing');
const elBadan = document.getElementById('badan');
const elBalon = document.getElementById('balon');
const LEBAR = 132, LAJU = 46;                       // px per detik
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

let x = Math.max(0, innerWidth - 420), tujuan = x, pose = 'duduk', jadwal = 0, tBalon = 0, terakhir = 0, tanda = '';

const acak = (a, b) => a + Math.random() * (b - a);
const batas = (v) => Math.min(Math.max(0, v), innerWidth - LEBAR);

function letak() {
  elKucing.style.transform = `translateX(${x}px)`;
  const w = elBalon.offsetWidth;
  elBalon.style.left = Math.min(Math.max(6, x + LEBAR / 2 - w / 2), innerWidth - w - 6) + 'px';
}
function ganti(p) { pose = p; elKucing.dataset.pose = p; }
function nanti(dtk, fn) { clearTimeout(jadwal); jadwal = setTimeout(fn, dtk * 1000); }

// Pilih kegiatan berikutnya: kebanyakan duduk dan jalan pendek, sesekali tidur agak lama.
function pilih() {
  const n = Math.random();
  if (n < 0.45 && !tenang) return jalan(batas(x + acak(-460, 460)));
  if (n < 0.62) { ganti('tidur'); return nanti(acak(60, 150), pilih); }
  ganti('duduk'); nanti(acak(9, 24), pilih);
}
function jalan(ke) {
  if (Math.abs(ke - x) < 40) { ganti('duduk'); return nanti(6, pilih); }
  clearTimeout(jadwal); tujuan = ke; elKucing.classList.toggle('kiri', ke < x); ganti('jalan');
  terakhir = performance.now(); requestAnimationFrame(langkah);
}
function langkah(t) {
  if (pose !== 'jalan') return;
  const d = Math.min(0.05, (t - terakhir) / 1000) * LAJU; terakhir = t;
  if (Math.abs(tujuan - x) <= d) { x = tujuan; letak(); ganti('duduk'); return nanti(acak(6, 16), pilih); }
  x += Math.sign(tujuan - x) * d; letak(); requestAnimationFrame(langkah);
}

function bicara({ teks, gaya }) {
  ganti(gaya || 'duduk');
  elBalon.textContent = teks; letak(); elBalon.classList.add('tampak');
  const lama = Math.min(12, 4.5 + teks.length * 0.06);
  clearTimeout(tBalon); tBalon = setTimeout(() => elBalon.classList.remove('tampak'), lama * 1000);
  nanti(lama + 1, pilih);
}

function hati() {
  for (let i = 0; i < 3; i++) setTimeout(() => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.classList.add('hati');
    s.innerHTML = '<path d="M12 21C5 15 2 11.5 2 7.6 2 4.5 4.4 2.5 7 2.5c2 0 3.8 1.1 5 3 1.2-1.9 3-3 5-3 2.6 0 5 2 5 5.1C22 11.5 19 15 12 21z"/>';
    s.style.left = x + acak(30, 90) + 'px';
    document.body.append(s); setTimeout(() => s.remove(), 1200);
  }, i * 160);
}

// Jendela ini menembus klik; hanya saat penunjuk di atas kucing klik ditangkap.
let diAtas = false, seret = null;
addEventListener('mousemove', (e) => {
  if (seret) {
    if (Math.abs(e.clientX - seret.awal) > 6) seret.geser = true;
    if (seret.geser) { x = batas(e.clientX - seret.beda); letak(); }
    return;
  }
  const kena = !!e.target.closest?.('#badan');
  if (kena !== diAtas) { diAtas = kena; meja.aksi('sentuh', kena); }
});
elBadan.addEventListener('mousedown', (e) => {
  if (e.button) return;
  clearTimeout(jadwal); if (pose === 'jalan') ganti('duduk');
  seret = { awal: e.clientX, beda: e.clientX - x, geser: false }; elKucing.classList.add('diseret');
});
addEventListener('mouseup', () => {
  if (!seret) return;
  const geser = seret.geser; seret = null; elKucing.classList.remove('diseret');
  if (geser) { ganti('duduk'); return nanti(8, pilih); }
  ganti('senang'); hati(); meja.aksi('elus'); nanti(3.2, pilih);
});
elBadan.addEventListener('contextmenu', (e) => { e.preventDefault(); meja.aksi('menuKucing'); });

function gambar(k) {
  const t = [k.pola, k.bulu, k.corak, k.putih, k.mata].join();
  if (t !== tanda) { tanda = t; elBadan.innerHTML = gambarKucing(k, 'p'); }
}
meja.pada('data', (d) => gambar(d.kucing));
meja.pada('bicara', bicara);
meja.pada('perintah', (p) => { if (p === 'tidur') { clearTimeout(tBalon); elBalon.classList.remove('tampak'); ganti('tidur'); nanti(180, pilih); } });
addEventListener('resize', () => { x = batas(x); letak(); });

meja.ambil().then(({ data }) => {
  gambar(data.kucing); letak();
  const j = new Date().getHours();
  const salam = j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
  setTimeout(() => { if (!data.ingat.diam) bicara({ teks: `${salam}! Aku ${data.kucing.nama}. Klik aku kalau mau mengelus.` }); else pilih(); }, 1200);
});
