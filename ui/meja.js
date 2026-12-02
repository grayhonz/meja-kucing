// Papan meja: semua isi dibaca dari dan disimpan ke proses utama (data.json di laptop ini).
const $ = (id) => document.getElementById(id);
const IKON = {
  hapus: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  kiri: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', kanan: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  atur: '<svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>', kecil: '<svg viewBox="0 0 24 24"><path d="M5 18h14"/></svg>',
};
const WARNA = ['#FFE08A', '#F9BFC4', '#BFE0D2', '#C9D8F5', '#E3CDF0'];
const TEMA = { madu: ['Madu', '#FBE0A0'], stroberi: ['Stroberi', '#FBD5D8'], matcha: ['Matcha', '#D6E5BE'], langit: ['Langit', '#CBE3F2'] };
const CONTOH = {
  Oren: { pola: 'loreng', bulu: '#F2A65A', corak: '#C9702B', putih: '#FFF6E8', mata: '#6B8E3D' },
  'Abu loreng': { pola: 'loreng', bulu: '#B8B2A7', corak: '#5E5850', putih: '#F4F1EA', mata: '#9AA83A' },
  Telon: { pola: 'telon', bulu: '#FFF8EC', corak: '#E79A4B', putih: '#FFFFFF', mata: '#7D9A3C' },
  'Hitam putih': { pola: 'tuksedo', bulu: '#3B3735', corak: '#3B3735', putih: '#FFFFFF', mata: '#D6B93A' },
  'Putih oren': { pola: 'belang', bulu: '#FFF9F0', corak: '#EDA052', putih: '#FFFFFF', mata: '#5E9BC0' },
  Siam: { pola: 'siam', bulu: '#F1E2CB', corak: '#6B4A38', putih: '#F1E2CB', mata: '#5AA2D8' },
  Putih: { pola: 'polos', bulu: '#FFFCF5', corak: '#E8DFD2', putih: '#FFFFFF', mata: '#5E9BC0' },
  Hitam: { pola: 'polos', bulu: '#45403D', corak: '#2E2A28', putih: '#45403D', mata: '#E0C341' },
};
let D, T, folderFoto, urung = null, tPesan = 0;
let bulanLihat, hariPilih;
const ikon = {};

const el = (tag, sifat = {}, ...isi) => { const e = Object.assign(document.createElement(tag), sifat); e.append(...isi); return e; };
const tblHapus = (nama, fn) => { const b = el('button', { className: 'hapus', type: 'button', title: 'Hapus', innerHTML: IKON.hapus, onclick: fn }); b.setAttribute('aria-label', 'Hapus ' + nama); return b; };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tglKunci = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const simpan = (bagian) => meja.simpan(bagian, D[bagian]);

function pesan(teks, aksiUrung, saatHilang) {
  if (urung?.hilang) urung.hilang();                 // pesan sebelumnya belum habis: selesaikan dulu
  urung = { aksi: aksiUrung, hilang: saatHilang };
  $('pesan').firstElementChild.textContent = teks; $('pesan').lastElementChild.hidden = !aksiUrung;
  $('pesan').classList.add('tampak'); clearTimeout(tPesan);
  tPesan = setTimeout(() => { $('pesan').classList.remove('tampak'); urung?.hilang?.(); urung = null; }, 6000);
}
$('pesan').lastElementChild.onclick = () => { clearTimeout(tPesan); $('pesan').classList.remove('tampak'); const u = urung; urung = null; u?.aksi(); };
function hapus(bagian, item, teks, saatHilang) {
  const i = D[bagian].indexOf(item); if (i < 0) return;
  D[bagian].splice(i, 1); simpan(bagian); GAMBAR[bagian]();
  pesan(teks, () => { D[bagian].splice(Math.min(i, D[bagian].length), 0, item); simpan(bagian); GAMBAR[bagian](); }, saatHilang);
}

// ---- tugas ----
function gambarTugas() {
  const sisa = D.tugas.filter((t) => !t.selesai).length;
  $('hitung-tugas').textContent = !D.tugas.length ? '' : sisa ? `${sisa} lagi, ${D.tugas.length - sisa} selesai` : 'Semua selesai. Hebat!';
  $('daftar-tugas').replaceChildren(...(D.tugas.length ? D.tugas.map((t) => {
    const c = el('input', { type: 'checkbox', checked: !!t.selesai, onchange: () => {
      t.selesai = c.checked ? tglKunci(new Date()) : null; simpan('tugas'); gambarTugas();
    } });
    return el('li', { className: t.selesai ? 'selesai' : '' }, el('label', {}, c, el('span', { textContent: t.teks })), tblHapus('tugas ' + t.teks, () => hapus('tugas', t, 'Tugas dihapus.')));
  }) : [el('li', { className: 'kosong', textContent: 'Belum ada tugas. Tulis yang pertama di bawah.' })]));
}
$('form-tugas').onsubmit = (e) => {
  e.preventDefault(); const teks = $('isi-tugas').value.trim(); if (!teks) return $('isi-tugas').focus();
  D.tugas.push({ id: id(), teks, selesai: null }); $('isi-tugas').value = ''; simpan('tugas'); gambarTugas(); $('daftar-tugas').lastElementChild.scrollIntoView();
};

// ---- pintasan ----
function gambarPintasan() {
  const baru = el('button', { className: 'pintasan-baru', type: 'button', onclick: () => { $('s-galat').textContent = ''; $('form-situs').reset(); $('dlg-pintasan').showModal(); } }, el('b', { textContent: '+' }), 'Tambah');
  $('daftar-pintasan').replaceChildren(...D.pintasan.map((p, i) => {
    const b = el('b', { textContent: p.nama[0].toUpperCase() }); b.style.setProperty('--w', WARNA[i % WARNA.length]);
    if (p.jenis !== 'situs') ambilIkon(p).then((u) => { if (u) b.replaceChildren(el('img', { src: u, alt: '' })); });
    const t = el('button', { type: 'button', title: p.tujuan, onclick: async () => { const r = await meja.aksi('bukaPintasan', p.id); if (r?.galat) pesan(r.galat); } }, b, el('span', { textContent: p.nama }));
    return el('div', { className: 'pintasan' }, t, tblHapus('pintasan ' + p.nama, () => hapus('pintasan', p, 'Pintasan dihapus.')));
  }), baru);
}
const ambilIkon = async (p) => (ikon[p.id] ??= await meja.aksi('ikon', p.id)) || null;
$('form-situs').onsubmit = (e) => {
  e.preventDefault(); let a = $('s-alamat').value.trim();
  if (a && !/^https?:\/\//i.test(a)) a = 'https://' + a;
  let u; try { u = new URL(a); } catch {}
  if (!u || !u.hostname.includes('.')) { $('s-galat').textContent = 'Alamat belum benar. Contoh: instagram.com'; return $('s-alamat').focus(); }
  D.pintasan.push({ id: id(), nama: $('s-nama').value.trim() || u.hostname.replace(/^www\./, '').split('.')[0], tujuan: u.href, jenis: 'situs' });
  simpan('pintasan'); gambarPintasan(); $('dlg-pintasan').close();
};
$('p-aplikasi').onclick = () => { $('dlg-pintasan').close(); meja.aksi('pilihPintasan', 'aplikasi'); };
$('p-folder').onclick = () => { $('dlg-pintasan').close(); meja.aksi('pilihPintasan', 'folder'); };
$('p-tutup').onclick = () => $('dlg-pintasan').close();

// ---- catatan & foto ----
let tKetik = 0;
const simpanKetik = (bagian) => { clearTimeout(tKetik); tKetik = setTimeout(() => simpan(bagian), 400); };
function gambarTempel() {
  const lembar = D.catatan.map((c) => {
    const isi = el('textarea', { value: c.teks, maxLength: 600, placeholder: 'Tulis di sini', oninput: () => { c.teks = isi.value; simpanKetik('catatan'); }, onblur: () => simpan('catatan') }); isi.setAttribute('aria-label', 'Isi catatan');
    const w = el('button', { className: 'warna-catatan', type: 'button', title: 'Ganti warna', innerHTML: '<i></i>', onclick: () => { c.warna = (c.warna + 1) % WARNA.length; l.style.setProperty('--w', WARNA[c.warna]); simpan('catatan'); } }); w.setAttribute('aria-label', 'Ganti warna catatan');
    const l = el('article', { className: 'lembar' }, isi, el('div', {}, w, tblHapus('catatan', () => hapus('catatan', c, 'Catatan dihapus.')))); l.dataset.id = c.id; l.style.setProperty('--w', WARNA[c.warna]); return l;
  });
  const foto = D.foto.map((f) => {
    const ket = el('input', { value: f.ket, maxLength: 24, placeholder: 'Keterangan', oninput: () => { f.ket = ket.value; simpanKetik('foto'); }, onblur: () => simpan('foto') }); ket.setAttribute('aria-label', 'Keterangan foto');
    return el('figure', { className: 'polaroid', style: 'margin:0' }, el('img', { src: `${folderFoto}/${f.id}.jpg`, alt: f.ket || 'Foto' }), ket, tblHapus('foto', () => hapus('foto', f, 'Foto dilepas.', () => meja.aksi('buangBerkasFoto', f.id))));
  });
  $('daftar-tempel').replaceChildren(...(lembar.length + foto.length ? [...lembar, ...foto] : [el('p', { className: 'kosong', textContent: 'Tempel catatan atau foto kesayangan di sini.' })]));
}
$('tambah-catatan').onclick = () => {
  const c = { id: id(), teks: '', warna: D.catatan.length % WARNA.length }; D.catatan.unshift(c); simpan('catatan'); gambarTempel();
  $('daftar-tempel').querySelector(`[data-id="${c.id}"] textarea`).focus();
};
$('tambah-foto').onclick = async () => { const r = await meja.aksi('pilihFoto'); if (r?.galat) pesan(r.galat); };

// ---- kalender & agenda ----
function gambarKalender() {
  const kini = tglKunci(new Date()), y = bulanLihat.getFullYear(), m = bulanLihat.getMonth();
  $('bulan').textContent = bulanLihat.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const geser = (new Date(y, m, 1).getDay() + 6) % 7, jml = new Date(y, m + 1, 0).getDate(), ada = new Set(D.agenda.map((a) => a.tgl));
  $('hari').replaceChildren(...Array.from({ length: geser }, () => el('span')), ...Array.from({ length: jml }, (_, i) => {
    const k = tglKunci(new Date(y, m, i + 1));
    const b = el('button', { type: 'button', textContent: i + 1, className: `${k === kini ? 'ini' : ''} ${ada.has(k) ? 'ada' : ''}`, onclick: () => { hariPilih = k; gambarKalender(); } });
    b.setAttribute('aria-pressed', k === hariPilih); if (ada.has(k)) b.title = 'Ada agenda'; return b;
  }));
  const isi = D.agenda.filter((a) => a.tgl === hariPilih).sort((a, b) => (a.jam || '99').localeCompare(b.jam || '99'));
  $('j-agenda').textContent = hariPilih === kini ? 'Agenda hari ini' : 'Agenda ' + new Date(hariPilih + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
  $('daftar-agenda').replaceChildren(...(isi.length ? isi.map((a) => el('li', {}, el('time', { textContent: a.jam ? a.jam.replace(':', '.') : 'Bebas' }), el('span', { textContent: a.teks }), tblHapus('agenda ' + a.teks, () => hapus('agenda', a, 'Agenda dihapus.')))) : [el('li', { textContent: 'Tidak ada acara.' })]));
}
const pindahBulan = (n) => { bulanLihat = new Date(bulanLihat.getFullYear(), bulanLihat.getMonth() + n, 1); gambarKalender(); };
$('kal-mundur').onclick = () => pindahBulan(-1); $('kal-maju').onclick = () => pindahBulan(1);
$('form-agenda').onsubmit = (e) => {
  e.preventDefault(); const teks = $('isi-agenda').value.trim(); if (!teks) return $('isi-agenda').focus();
  D.agenda.push({ id: id(), tgl: hariPilih, jam: $('jam-agenda').value, teks }); e.target.reset(); simpan('agenda'); gambarKalender();
};

// ---- timer ----
function gambarTimer() {
  $('j-timer').textContent = T.jenis === 'fokus' ? 'Waktu fokus' : 'Waktu istirahat';
  $('angka-timer').textContent = `${String(Math.floor(T.sisa / 60)).padStart(2, '0')}:${String(T.sisa % 60).padStart(2, '0')}`;
  $('t-mulai').textContent = T.jalan ? 'Jeda' : 'Mulai'; $('lama-fokus').disabled = T.jalan;
}
$('t-mulai').onclick = () => meja.aksi('timer', T.jalan ? 'jeda' : 'mulai'); $('t-ulang').onclick = () => meja.aksi('timer', 'ulang');
$('lama-fokus').onchange = (e) => { D.timer.fokus = +e.target.value; simpan('timer'); };

// ---- kucing & pengaturan ----
function gambarKartuKucing() {
  const k = D.kucing, jam = (Date.now() - k.makanTerakhir) / 3600000, kenyang = Math.max(0, Math.round(100 - jam * 12));
  $('pratinjau').innerHTML = gambarKucing(k, 'm'); $('nama-kucing').textContent = k.nama; $('m-kenyang').value = kenyang;
  $('m-kenyang').title = kenyang + '%'; $('sayang').textContent = k.sayang ? `Disayang ${k.sayang.toLocaleString('id-ID')} kali` : 'Belum pernah dielus';
}
function isiPengaturan() {
  const k = D.kucing; $('contoh-kucing').innerHTML = gambarKucing(k, 'c');
  if (document.activeElement !== $('k-nama')) $('k-nama').value = k.nama;
  $('k-pola').value = k.pola; for (const w of ['bulu', 'corak', 'putih', 'mata']) $('k-' + w).value = k[w];
  $('i-minum').value = D.ingat.minum; $('i-diam').checked = D.ingat.diam; $('i-tampil').checked = k.tampil;
  for (const b of $('pilih-tema').children) b.setAttribute('aria-pressed', b.dataset.tema === D.tema);
}
const ubahKucing = (isi) => { Object.assign(D.kucing, isi); simpan('kucing'); gambarKartuKucing(); isiPengaturan(); };
$('k-pola').append(...Object.entries(POLA).map(([v, t]) => new Option(t, v))); $('k-pola').onchange = (e) => ubahKucing({ pola: e.target.value });
$('k-nama').oninput = (e) => { const n = e.target.value.trim(); if (n) ubahKucing({ nama: n }); };
for (const w of ['bulu', 'corak', 'putih', 'mata']) $('k-' + w).oninput = (e) => ubahKucing({ [w]: e.target.value });
$('contoh-warna').append(...Object.entries(CONTOH).map(([n, v]) => el('button', { className: 'tbl', type: 'button', textContent: n, onclick: () => ubahKucing(v) })));
$('pilih-tema').append(...Object.entries(TEMA).map(([k, [n, w]]) => {
  const b = el('button', { type: 'button', title: n, onclick: () => { D.tema = k; simpan('tema'); pasangTema(); isiPengaturan(); } }); b.dataset.tema = k; b.style.background = w; b.setAttribute('aria-label', 'Warna ' + n); return b;
}));
$('i-minum').onchange = (e) => { D.ingat.minum = +e.target.value; simpan('ingat'); }; $('i-diam').onchange = (e) => { D.ingat.diam = e.target.checked; simpan('ingat'); };
$('i-tampil').onchange = (e) => meja.aksi('tampilKucing', e.target.checked);
$('beri-makan').onclick = () => meja.aksi('makan');
const bukaAtur = () => { isiPengaturan(); $('dlg-atur').showModal(); };
$('atur-kucing').onclick = bukaAtur; $('buka-atur').onclick = bukaAtur; $('sembunyi').onclick = () => meja.aksi('sembunyikanMeja');
const pasangTema = () => { document.body.dataset.tema = D.tema; };

// ---- jam ----
function detak() {
  const k = new Date(); $('jam').textContent = `${String(k.getHours()).padStart(2, '0')}.${String(k.getMinutes()).padStart(2, '0')}`;
  const t = k.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  if ($('tanggal').textContent !== t) { $('tanggal').textContent = t; if (D) { hariPilih = tglKunci(k); bulanLihat = new Date(k.getFullYear(), k.getMonth(), 1); gambarKalender(); } }
}

const GAMBAR = { tema: pasangTema, kucing: gambarKartuKucing, tugas: gambarTugas, agenda: gambarKalender, catatan: gambarTempel, foto: gambarTempel, pintasan: gambarPintasan, timer: () => { $('lama-fokus').value = D.timer.fokus; }, ingat() {} };
// Data berubah dari tempat lain (kucing, menu, pengingat): gambar ulang hanya bagian yang benar-benar berbeda,
// supaya catatan yang sedang diketik tidak kehilangan kursor.
function terima(baru) {
  for (const b of Object.keys(GAMBAR)) if (JSON.stringify(baru[b]) !== JSON.stringify(D[b])) { D[b] = baru[b]; GAMBAR[b](); if ($('dlg-atur').open) isiPengaturan(); }
}
meja.pada('data', (d) => D && terima(d)); meja.pada('timer', (t) => { T = t; gambarTimer(); });

$('kal-mundur').innerHTML = IKON.kiri; $('kal-maju').innerHTML = IKON.kanan; $('buka-atur').innerHTML = IKON.atur; $('sembunyi').innerHTML = IKON.kecil;
$('hiasan').innerHTML = `<svg viewBox="0 0 106 84" width="106" height="84" stroke="#4A3228" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="3" y="26" width="13" height="56" rx="2" fill="#E9647A"/><rect x="17" y="18" width="11" height="64" rx="2" fill="#8DB8C9"/><rect x="29" y="31" width="14" height="51" rx="2" fill="#F6D06B"/><path d="M6 36h7M6 72h7M32 41h8" fill="none"/>
  <path d="M74 56C58 50 52 34 56 22c12 4 19 16 18 34zM74 56c-2-20 6-36 18-42 6 14 0 32-18 42zM75 56c8-12 18-15 28-12-3 11-14 16-28 12z" fill="#83AE6A"/><path d="M60 56h30l-4 26H64z" fill="#D98A5B"/><path d="M58 54h34v7H58z" fill="#E7A074"/></svg>`;

meja.ambil().then((r) => {
  ({ data: D, timer: T, folderFoto } = r); $('versi').textContent = 'Versi ' + r.versi;
  const k = new Date(); hariPilih = tglKunci(k); bulanLihat = new Date(k.getFullYear(), k.getMonth(), 1);
  for (const f of new Set(Object.values(GAMBAR))) f();
  gambarTimer(); detak(); setInterval(detak, 1000); setInterval(gambarKartuKucing, 5 * 60000);
});
