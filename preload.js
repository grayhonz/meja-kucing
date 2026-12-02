// Pintu sempit antara tampilan dan sistem: hanya fungsi di bawah ini yang bisa dipanggil halaman.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('meja', {
  ambil: () => ipcRenderer.invoke('ambil'),
  simpan: (bagian, nilai) => ipcRenderer.invoke('simpan', bagian, nilai),
  aksi: (nama, arg) => ipcRenderer.invoke('aksi', nama, arg),
  pada: (kanal, fn) => {
    if (!['data', 'bicara', 'timer', 'perintah'].includes(kanal)) return;
    ipcRenderer.on(kanal, (_e, isi) => fn(isi));
  },
});
