function createKoperasiSpreadsheet() {
  const ss = SpreadsheetApp.create('Koperasi RW Database');
  
  const sheets = ['anggota', 'simpanan', 'pinjaman', 'transaksi', 'settings'];
  const headers = {
    anggota: ['id', 'nama', 'email', 'no_kk', 'no_hp', 'alamat', 'rw', 'rt', 'tgl_daftar', 'saldo', 'status'],
    simpanan: ['id', 'anggota_id', 'jumlah', 'jenis', 'tgl_transaksi', 'keterangan'],
    pinjaman: ['id', 'anggota_id', 'jumlah', 'jumlah_bayar', 'sisa', 'angsuran_bulan', 'lama_angsuran', 'tgl_pinjam', 'tgl_lunas', 'status'],
    transaksi: ['id', 'anggota_id', 'jumlah', 'jenis', 'kategori', 'tgl_transaksi', 'keterangan'],
    settings: ['key', 'value']
  };
  
  sheets.forEach(name => {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    sheet.clear();
    sheet.getRange(1, 1, 1, headers[name].length).setValues([headers[name]]);
  });
  
  ss.deleteSheet(ss.getSheets()[0]);
  
  Logger.log('Spreadsheet created: ' + ss.getUrl());
  Logger.log('Spreadsheet ID: ' + ss.getId());
  return ss.getId();
}