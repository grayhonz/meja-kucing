// Membuat ui/ikon.png (512x512) dari gambar kucing: npx electron buat-ikon.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs');

app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 512, height: 512, frame: false, transparent: true, show: false, useContentSize: true, webPreferences: { offscreen: true } });
  const js = fs.readFileSync('ui/kucing-gambar.js', 'utf8');
  const gaya = 'body{margin:0}div{position:relative;width:512px;height:512px;border-radius:112px;background:#FBE0A0;overflow:hidden}'
    + 'svg{position:absolute;left:-168px;top:36px;width:850px;overflow:visible}.jalan,.tidur,.mangkuk,.mata-senang{display:none}';
  const k = JSON.stringify({ pola: 'loreng', bulu: '#F2A65A', corak: '#C9702B', putih: '#FFF6E8', mata: '#6B8E3D' });
  fs.writeFileSync('ikon-sementara.html', `<meta charset="utf-8"><style>${gaya}</style><div></div><script>${js};document.querySelector('div').innerHTML=gambarKucing(${k},'i')</script>`);
  await w.loadFile('ikon-sementara.html');
  await new Promise((r) => setTimeout(r, 500));
  fs.writeFileSync('ui/ikon.png', (await w.webContents.capturePage()).resize({ width: 512, height: 512 }).toPNG());
  fs.rmSync('ikon-sementara.html');
  app.quit();
});
