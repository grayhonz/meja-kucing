// Meja Kucing: jendela meja (papan kerja) + jendela kucing (berjalan di atas semua aplikasi).
// Semua data disimpan di laptop ini saja: %APPDATA%\Meja Kucing\data.json
const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell, screen, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const TES = !app.isPackaged && process.env.MEJA_TES;                     // folder sementara untuk uji (tak menyentuh data asli)
if (TES) app.setPath('userData', TES);
if (!app.requestSingleInstanceLock()) app.quit();

const BERKAS = () => path.join(app.getPath('userData'), 'data.json');
const FOTO = () => path.join(app.getPath('userData'), 'foto');
const AWAL = {
  tema: 'madu',
  kucing: { nama: 'Mochi', pola: 'loreng', bulu: '#F2A65A', corak: '#C9702B', putih: '#FFF6E8', mata: '#6B8E3D', makanTerakhir: Date.now(), sayang: 0, tampil: true },
  tugas: [], agenda: [], catatan: [], foto: [], pintasan: [],
  timer: { fokus: 25, istirahat: 5 },
  ingat: { minum: 60, diam: false },
};
const BAGIAN = Object.keys(AWAL);
let data, meja, kucing, tray, pembaruan, keluar = false;
let timer = { jalan: false, jenis: 'fokus', sisa: 0, selesai: 0 };

const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hariIni = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function muat() {
  let isi = {};
  try { isi = JSON.parse(fs.readFileSync(BERKAS(), 'utf8')); } catch (e) {
    // Berkas rusak: simpan salinannya, jangan ditimpa diam-diam.
    if (e.code !== 'ENOENT') { try { fs.copyFileSync(BERKAS(), BERKAS() + '.rusak-' + Date.now()); } catch {} }
  }
  data = {};
  for (const k of BAGIAN) {
    const awal = AWAL[k];
    data[k] = Array.isArray(awal) ? (Array.isArray(isi[k]) ? isi[k] : [])
      : typeof awal === 'object' ? { ...awal, ...(isi[k] || {}) } : (isi[k] ?? awal);
  }
  bersihkanTugasLama();
}
function tulis() {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(BERKAS() + '.baru', JSON.stringify(data, null, 1));
  fs.renameSync(BERKAS() + '.baru', BERKAS());        // ganti sekaligus: listrik mati di tengah tidak merusak data
}
const kirim = (kanal, isi) => { for (const w of [meja, kucing]) if (w && !w.isDestroyed()) w.webContents.send(kanal, isi); };
const sebar = () => kirim('data', data);
const bicara = (teks, gaya = 'duduk', penting = false) => { if (!data.ingat.diam || penting) kirim('bicara', { teks, gaya }); };

// Tugas yang sudah dicentang kemarin dibersihkan; yang belum selesai ikut pindah ke hari ini.
function bersihkanTugasLama() {
  const h = hariIni();
  data.tugas = data.tugas.filter((t) => !t.selesai || t.selesai === h);
}

const jendela = (opsi) => new BrowserWindow({
  frame: false, show: false, title: 'Meja Kucing', icon: path.join(__dirname, 'ui', 'ikon.png'), ...opsi,
  webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
});

function bukaMeja() {
  if (meja && !meja.isDestroyed()) { meja.show(); meja.focus(); return; }
  meja = jendela({ ...screen.getPrimaryDisplay().workArea, resizable: false, backgroundColor: '#FBE7B8' });
  meja.loadFile('ui/meja.html');
  meja.once('ready-to-show', () => meja.show());
  meja.on('close', (e) => { if (!keluar) { e.preventDefault(); meja.hide(); } });
}

const TINGGI_KUCING = 250;
const areaKucing = () => {
  const a = screen.getPrimaryDisplay().workArea;
  return { x: a.x, y: a.y + a.height - TINGGI_KUCING, width: a.width, height: TINGGI_KUCING };
};
function bukaKucing() {
  if (kucing && !kucing.isDestroyed()) { kucing.showInactive(); return; }
  kucing = jendela({ ...areaKucing(), transparent: true, resizable: false, movable: false, focusable: false, skipTaskbar: true, hasShadow: false, alwaysOnTop: true });
  kucing.setAlwaysOnTop(true, 'floating');
  kucing.setIgnoreMouseEvents(true, { forward: true }); // klik menembus ke aplikasi di bawahnya, kecuali saat di atas kucing
  kucing.loadFile('ui/kucing.html');
  kucing.once('ready-to-show', () => kucing.showInactive());
}
function aturKucingTampil(tampil) {
  data.kucing.tampil = tampil; tulis(); sebar();
  if (tampil) bukaKucing(); else if (kucing && !kucing.isDestroyed()) kucing.hide();
  susunTray();
}
function aturDiam(diam) { data.ingat.diam = diam; tulis(); sebar(); susunTray(); }

// ---- pengingat & timer ----
const siapTimer = (jenis) => ({ jalan: false, jenis, sisa: data.timer[jenis] * 60, selesai: 0 });
function detik() {
  if (!timer.jalan) return;
  timer.sisa = Math.max(0, Math.round((timer.selesai - Date.now()) / 1000));
  if (!timer.sisa) {
    if (timer.jenis === 'fokus') { bicara(`Waktu fokus selesai! Istirahat ${data.timer.istirahat} menit, yuk.`, 'senang', true); timer = siapTimer('istirahat'); }
    else { bicara('Istirahat selesai. Siap mulai lagi?', 'duduk', true); timer = siapTimer('fokus'); }
  }
  kirim('timer', timer);
}

const jamLapar = () => (Date.now() - data.kucing.makanTerakhir) / 3600000;
let minumTerakhir = Date.now(), sapaTerakhir = Date.now(), hariTerakhir = hariIni();
function menit() {
  const kini = Date.now(), h = hariIni();
  if (h !== hariTerakhir) { hariTerakhir = h; bersihkanTugasLama(); tulis(); sebar(); }
  let ubah = false;
  for (const a of data.agenda) {
    if (a.tgl !== h || !a.jam) continue;
    const jarak = (new Date(`${a.tgl}T${a.jam}:00`) - kini) / 60000;
    if (jarak <= 10 && jarak > 0.5 && !a.ingat10) { a.ingat10 = ubah = true; bicara(`${Math.ceil(jarak)} menit lagi: ${a.teks}`, 'duduk', true); }
    if (jarak <= 0.5 && jarak > -15 && !a.ingat0) { a.ingat10 = a.ingat0 = ubah = true; bicara(`Sekarang waktunya: ${a.teks}`, 'duduk', true); }
  }
  if (ubah) { tulis(); sebar(); return; }
  if (data.ingat.minum && kini - minumTerakhir >= data.ingat.minum * 60000) { minumTerakhir = kini; bicara('Minum air dulu, ya.'); return; }
  if (kini - sapaTerakhir >= 45 * 60000) {
    sapaTerakhir = kini;
    const sisa = data.tugas.filter((t) => !t.selesai);
    if (jamLapar() >= 5) bicara('Aku lapar… boleh minta makan?');
    else if (sisa.length) bicara(sisa.length === 1 ? `Tinggal satu tugas: ${sisa[0].teks}` : `Masih ada ${sisa.length} tugas. Mulai dari "${sisa[0].teks}"?`);
  }
}

// ---- aksi yang boleh diminta tampilan ----
const aksi = {
  makan() {
    const lapar = jamLapar() >= 1;
    data.kucing.makanTerakhir = Date.now(); data.kucing.sayang += 1; tulis(); sebar();
    bicara(lapar ? 'Nyam nyam… enak!' : 'Nyam! Aku masih kenyang, tapi terima kasih.', 'makan', true);
  },
  elus() { data.kucing.sayang += 1; tulis(); sebar(); },
  tidur() { kirim('perintah', 'tidur'); },
  bukaMeja() { bukaMeja(); },
  sembunyikanMeja() { if (meja) meja.hide(); },
  tampilKucing(v) { aturKucingTampil(!!v); },
  sentuh(v) { if (kucing && !kucing.isDestroyed()) kucing.setIgnoreMouseEvents(!v, { forward: true }); },
  menuKucing() { menuKucing().popup({ window: kucing }); },
  timer(apa) {
    if (apa === 'mulai' && !timer.jalan) {
      if (!timer.sisa) timer = siapTimer(timer.jenis);
      timer.jalan = true; timer.selesai = Date.now() + timer.sisa * 1000;
      if (timer.jenis === 'fokus') bicara('Semangat! Aku temani sampai selesai.');
    }
    if (apa === 'jeda') timer.jalan = false;
    if (apa === 'ulang') timer = siapTimer('fokus');
    if (apa === 'istirahat') timer = siapTimer('istirahat');
    kirim('timer', timer);
  },
  async pilihFoto() {
    const r = await dialog.showOpenDialog(meja, { title: 'Pilih foto', properties: ['openFile'], filters: [{ name: 'Gambar', extensions: ['jpg', 'jpeg', 'png', 'webp', 'bmp'] }] });
    return r.canceled ? null : tambahFoto(r.filePaths[0]);
  },
  // Dipanggil sesudah tombol "Urungkan" hilang: berkas dibuang hanya kalau fotonya memang sudah tidak dipakai.
  buangBerkasFoto(id) {
    if (data.foto.some((f) => f.id === id)) return;
    fs.rmSync(path.join(FOTO(), path.basename(String(id)) + '.jpg'), { force: true });
  },
  async ikon(id) {
    const p = data.pintasan.find((x) => x.id === id && x.jenis !== 'situs');
    if (!p) return null;
    try { return (await app.getFileIcon(p.tujuan, { size: 'large' })).toDataURL(); } catch { return null; }
  },
  async pilihPintasan(jenis) {
    const menuMulai = path.join(process.env.ProgramData || 'C:/ProgramData', 'Microsoft', 'Windows', 'Start Menu', 'Programs');
    const r = await dialog.showOpenDialog(meja, jenis === 'folder' ? { title: 'Pilih folder', properties: ['openDirectory'] }
      : { title: 'Pilih aplikasi atau berkas', defaultPath: menuMulai, properties: ['openFile', 'noResolveAliases', 'dontAddToRecent'] });
    if (r.canceled) return;
    const p = r.filePaths[0];
    data.pintasan.push({ id: idBaru(), nama: path.parse(p).name.slice(0, 18), tujuan: p, jenis: jenis === 'folder' ? 'folder' : 'aplikasi' });
    tulis(); sebar();
  },
  // Hanya pintasan yang tersimpan; tampilan tidak bisa meminta membuka alamat sembarangan.
  async bukaPintasan(id) {
    const p = data.pintasan.find((x) => x.id === id);
    if (!p) return;
    if (p.jenis === 'situs') { if (/^https?:\/\//i.test(p.tujuan)) await shell.openExternal(p.tujuan); return; }
    const galat = await shell.openPath(p.tujuan);
    if (galat) return { galat: `"${p.nama}" tidak bisa dibuka. Mungkin sudah dipindah atau dihapus.` };
  },
};
function tambahFoto(berkas) {
  const g = nativeImage.createFromPath(berkas);
  if (g.isEmpty()) return { galat: 'Foto ini tidak bisa dibuka. Coba simpan sebagai JPG atau PNG dulu.' };
  fs.mkdirSync(FOTO(), { recursive: true });
  const id = idBaru(), { width, height } = g.getSize();
  const kecil = width > height ? g.resize({ height: Math.min(height, 480), quality: 'best' }) : g.resize({ width: Math.min(width, 480), quality: 'best' });
  fs.writeFileSync(path.join(FOTO(), id + '.jpg'), kecil.toJPEG(88));
  data.foto.push({ id, ket: '' }); tulis(); sebar();
  return null;
}

ipcMain.handle('ambil', () => ({ data, timer, versi: app.getVersion(), folderFoto: 'file:///' + FOTO().replace(/\\/g, '/') }));
ipcMain.handle('simpan', (_e, bagian, nilai) => {
  if (!BAGIAN.includes(bagian) || typeof nilai !== typeof AWAL[bagian] || Array.isArray(nilai) !== Array.isArray(AWAL[bagian])) return;
  const selesaiBaru = bagian === 'tugas' && nilai.some((t) => t.selesai && data.tugas.some((l) => l.id === t.id && !l.selesai));
  data[bagian] = nilai;
  if (bagian === 'timer' && !timer.jalan) { timer = siapTimer(timer.jenis); kirim('timer', timer); }
  tulis(); sebar();
  if (bagian === 'ingat') susunTray();
  if (selesaiBaru) bicara(nilai.every((t) => t.selesai) ? 'Semua tugas selesai! Aku bangga sekali.' : 'Yeay, satu tugas beres!', 'senang');
});
ipcMain.handle('aksi', (_e, nama, arg) => (Object.hasOwn(aksi, nama) ? aksi[nama](arg) : undefined));

// ---- menu ----
const menuKucing = () => Menu.buildFromTemplate([
  { label: 'Beri makan', click: () => aksi.makan() },
  { label: 'Suruh tidur', click: () => aksi.tidur() },
  { label: 'Buka meja', click: bukaMeja },
  { type: 'separator' },
  { label: 'Jangan ganggu', type: 'checkbox', checked: data.ingat.diam, click: (m) => aturDiam(m.checked) },
  { label: 'Sembunyikan kucing', click: () => aturKucingTampil(false) },
]);
function susunTray() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Buka meja', click: bukaMeja },
    { label: 'Tampilkan kucing', type: 'checkbox', checked: data.kucing.tampil, click: (m) => aturKucingTampil(m.checked) },
    { label: 'Jangan ganggu', type: 'checkbox', checked: data.ingat.diam, click: (m) => aturDiam(m.checked) },
    { label: 'Jalankan saat laptop menyala', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin, click: (m) => app.setLoginItemSettings({ openAtLogin: m.checked }) },
    { type: 'separator' },
    ...(pembaruan?.siap() ? [{ label: `Pasang versi baru (${pembaruan.siap()})`, click: () => pembaruan.pasang() }] : []),
    { label: `Versi ${app.getVersion()}`, enabled: false },
    { label: 'Keluar', click: () => { keluar = true; app.quit(); } },
  ]));
}

app.on('second-instance', bukaMeja);
app.on('before-quit', () => { keluar = true; });
app.on('window-all-closed', () => { if (keluar) app.quit(); });
app.on('web-contents-created', (_e, wc) => {
  wc.on('will-navigate', (e) => e.preventDefault());
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
});
app.whenReady().then(() => {
  const pertama = !fs.existsSync(BERKAS());
  muat(); timer = siapTimer('fokus'); tulis();
  if (app.isPackaged && pertama) app.setLoginItemSettings({ openAtLogin: true }); // bisa dimatikan dari ikon di pojok taskbar
  bukaMeja();
  if (data.kucing.tampil) bukaKucing();
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'ui', 'ikon.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('Meja Kucing'); tray.on('click', bukaMeja); susunTray();
  screen.on('display-metrics-changed', () => {
    if (meja && !meja.isDestroyed()) meja.setBounds(screen.getPrimaryDisplay().workArea);
    if (kucing && !kucing.isDestroyed()) kucing.setBounds(areaKucing());
  });
  setInterval(detik, 1000); setInterval(menit, 20000);
  if (app.isPackaged) pembaruan = require('./pembaruan.js')({ app, menuBerubah: () => susunTray(), kabar: () => bicara('Ada versi baru untukku. Nanti kupasang saat aplikasinya ditutup, ya.') });
  if (TES) require('./tes.js')({ app, meja, kucing, bicara, aksi, tambahFoto, menit, data: () => data });
});
