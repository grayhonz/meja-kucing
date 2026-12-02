// Pembaruan otomatis dari GitHub Releases. Berkas diperiksa sidik jarinya (sha512) oleh electron-updater sebelum dipasang.
// Baru menyala / baru dibuka -> dipasang langsung (belum ada yang dikerjakan). Sudah dipakai -> kucing memberi tahu,
// lalu dipasang saat aplikasi ditutup atau lewat menu "Pasang versi baru".
const fs = require('fs');
const path = require('path');

module.exports = function siapkanPembaruan({ app, kabar, menuBerubah }) {
  const { autoUpdater } = require('electron-updater');
  const CATATAN = path.join(app.getPath('userData'), 'pembaruan.json');
  const mulai = Date.now();
  let siap = null;

  const pernahDicoba = () => { try { return JSON.parse(fs.readFileSync(CATATAN, 'utf8')).dicoba; } catch { return null; } };
  const pasang = () => {
    if (!siap) return;
    fs.writeFileSync(CATATAN, JSON.stringify({ dicoba: siap }));
    autoUpdater.quitAndInstall(true, true);            // diam-diam, lalu aplikasinya dibuka lagi
  };

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', () => {});                   // sedang tidak ada internet: dicoba lagi nanti
  autoUpdater.on('update-downloaded', ({ version }) => {
    siap = version; menuBerubah();
    // Versi yang pernah gagal dipasang tidak dicoba lagi sendiri, supaya aplikasi tidak buka-tutup terus.
    if (Date.now() - mulai < 3 * 60000 && pernahDicoba() !== version) pasang();
    else kabar();
  });

  const cek = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(cek, 8000);
  setInterval(cek, 4 * 3600000);
  return { siap: () => siap, pasang };
};
