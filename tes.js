// Uji nyata: menjalankan aplikasi dengan data sementara, memakai layarnya, lalu memotret hasilnya.
// MEJA_TES=<folder> npx electron .
const fs = require('fs');
const path = require('path');

const ISI_TUGAS = `(() => {
  const t = (f, v) => { document.getElementById('isi-' + f).value = v; document.getElementById('form-' + f).requestSubmit(); };
  ['Balas pesan pelanggan', 'Edit video resep', 'Belanja bahan kue', 'Upload reels jam 7 malam'].forEach((v) => t('tugas', v));
  document.getElementById('jam-agenda').value = '16:00'; t('agenda', 'Foto produk');
  document.getElementById('jam-agenda').value = '19:00'; t('agenda', 'Upload reels');
  document.querySelector('#daftar-tugas input').click();
})()`;
const ISI_TEMPEL = `(() => {
  for (const x of ['Ide konten:\\n- resep 5 menit\\n- isi kulkas\\n- kucing lucu', 'Jangan lupa beli pasir kucing']) {
    document.getElementById('tambah-catatan').click();
    const a = document.querySelector('.lembar textarea'); a.value = x; a.dispatchEvent(new Event('input')); a.blur();
  }
  for (const [n, a] of [['Instagram', 'instagram.com'], ['Canva', 'canva.com'], ['YouTube', 'youtube.com']]) {
    document.querySelector('.pintasan-baru').click();
    document.getElementById('s-nama').value = n; document.getElementById('s-alamat').value = a;
    document.getElementById('form-situs').requestSubmit();
  }
  document.querySelector('.pintasan-baru').click();
  document.getElementById('s-alamat').value = 'bukan alamat'; document.getElementById('form-situs').requestSubmit();
})()`;

module.exports = async ({ app, meja, kucing, aksi, tambahFoto, menit, data }) => {
  const out = process.env.MEJA_TES, hasil = [];
  const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
  const cek = (nama, ok) => hasil.push(`${ok ? 'OK   ' : 'GAGAL'} ${nama}`);
  const js = (w, k) => w.webContents.executeJavaScript(k, true);
  const potret = async (w, n) => fs.writeFileSync(path.join(out, n + '.png'), (await w.webContents.capturePage()).toPNG());
  for (const w of [meja, kucing]) w.webContents.on('console-message', (e) => hasil.push('KONSOL ' + e.message));
  try {
    const menyapa = () => js(kucing, `document.getElementById('balon').classList.contains('tampak')`);
    for (let i = 0; i < 30 && !(await menyapa()); i++) await tunggu(300);
    await tunggu(300); cek('kucing menyapa', await menyapa());
    await potret(kucing, 'kucing-sapa');
    await js(meja, ISI_TUGAS); await tunggu(500);
    cek('tugas tersimpan', data().tugas.length === 4 && !!data().tugas[0].selesai);
    cek('agenda tersimpan', data().agenda.length === 2);
    cek('kucing ikut senang', await js(kucing, `document.getElementById('kucing').dataset.pose`) === 'senang');
    await potret(kucing, 'kucing-senang');
    await js(meja, ISI_TEMPEL);
    cek('alamat salah ditolak', await js(meja, `document.getElementById('dlg-pintasan').open && document.getElementById('s-galat').textContent.length > 0`));
    await js(meja, `document.getElementById('p-tutup').click()`);
    tambahFoto(path.join(__dirname, 'ui', 'ikon.png')); await tunggu(900);
    cek('catatan, pintasan, foto tersimpan', data().catatan.length === 2 && data().pintasan.length === 3 && data().foto.length === 1);
    cek('foto tampil', await js(meja, `document.querySelector('.polaroid img').naturalWidth > 0`));
    await potret(meja, 'meja');
    cek('tidak ada yang meluber', await js(meja, `[...document.querySelectorAll('.kolom')].every((k) => k.scrollHeight <= k.clientHeight + 1 && k.scrollWidth <= k.clientWidth + 1)`));
    await js(meja, `document.querySelector('.lembar .hapus').click()`); await tunggu(200);
    const sisa = data().catatan.length;
    await js(meja, `document.querySelector('#pesan button').click()`); await tunggu(200);
    cek('hapus lalu urungkan', sisa === 1 && data().catatan.length === 2);
    await js(meja, `document.getElementById('t-mulai').click()`); await tunggu(2300);
    cek('timer berjalan', /^24:5\d$/.test(await js(meja, `document.getElementById('angka-timer').textContent`)));
    const d = new Date(Date.now() + 5 * 60000), dua = (v) => String(v).padStart(2, '0');
    data().agenda.push({ id: 'z', tgl: `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`, jam: `${dua(d.getHours())}:${dua(d.getMinutes())}`, teks: 'Jemput adik' });
    menit(); await tunggu(400);
    cek('agenda diingatkan', (await js(kucing, `document.getElementById('balon').textContent`)).includes('Jemput adik'));
    aksi.makan(); await tunggu(500); await potret(kucing, 'kucing-makan');
    aksi.tidur(); await tunggu(1800); await potret(kucing, 'kucing-tidur');
    const x0 = await js(kucing, 'x');
    await js(kucing, 'jalan(batas(x - 400))'); await tunggu(1500);
    cek('kucing berjalan', (await js(kucing, 'x')) < x0 - 30); await potret(kucing, 'kucing-jalan');
    await js(meja, `document.getElementById('buka-atur').click()`); await tunggu(400); await potret(meja, 'atur');
    await js(meja, `[...document.querySelectorAll('#contoh-warna button')].find((b) => b.textContent === 'Telon').click(); document.querySelector('[data-tema=stroberi]').click(); document.getElementById('dlg-atur').close()`);
    await tunggu(500);
    cek('warna kucing & meja berganti', data().kucing.pola === 'telon' && data().tema === 'stroberi');
    await potret(meja, 'meja-stroberi');
    await js(kucing, `ganti('duduk')`); await tunggu(200); await potret(kucing, 'kucing-telon');
    cek('tersimpan ke berkas', JSON.parse(fs.readFileSync(path.join(out, 'data.json'), 'utf8')).kucing.pola === 'telon');
    // elus lewat masukan tetikus sungguhan ke jendela kucing
    const sayang = data().kucing.sayang, kx = Math.round(await js(kucing, 'x')) + 66, ky = kucing.getContentSize()[1] - 45;
    kucing.webContents.sendInputEvent({ type: 'mouseMove', x: kx, y: ky }); await tunggu(150);
    for (const type of ['mouseDown', 'mouseUp']) kucing.webContents.sendInputEvent({ type, x: kx, y: ky, button: 'left', clickCount: 1 });
    await tunggu(400); cek('dielus lewat klik', data().kucing.sayang === sayang + 1); await potret(kucing, 'kucing-elus');
    meja.setBounds({ x: 0, y: 0, width: 1366, height: 728 }); await tunggu(600); await potret(meja, 'meja-1366');
    cek('1366x768 tidak meluber', await js(meja, `[...document.querySelectorAll('.kolom')].every((k) => k.scrollHeight <= k.clientHeight + 1 && k.scrollWidth <= k.clientWidth + 1)`));
    hasil.push('ukuran meja ' + meja.getContentSize().join('x'));
  } catch (e) { hasil.push('GALAT ' + e.stack); }
  fs.writeFileSync(path.join(out, 'hasil.txt'), hasil.join('\n'));
  app.exit(0);
};
