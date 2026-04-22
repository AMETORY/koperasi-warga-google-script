const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
const SHEETS = {
  ANGGOTA: 'anggota',
  SIMPANAN: 'simpanan',
  PINJAMAN: 'pinjaman',
  TRANSAKSI: 'transaksi',
  ADMIN: 'admin',
  SETTINGS: 'settings',
};

function getAdminConfig(ss, hp, pin) {
  const sheet = getSheet(ss, SHEETS.ADMIN);
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][2]) === hp && String(data[i][3]) === pin && String(data[i][5]) === 'aktif') {
      return {
        ADMIN_ID: data[i][0],
        ADMIN_NAMA: data[i][1],
        ADMIN_HP: data[i][2],
        ADMIN_PIN: data[i][3],
        ADMIN_ROLE: data[i][4],
      };
    }
  }
  return null;
}

function getAdminById(ss, id) {
  const sheet = getSheet(ss, SHEETS.ADMIN);
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === id) {
      return {
        id: data[i][0],
        nama: data[i][1],
        no_hp: data[i][2],
        pin: data[i][3],
        role: data[i][4],
        status: data[i][5],
      };
    }
  }
  return null;
}

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  try {
    const action = e.parameter.action;
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    let result;
    switch (action) {
      case 'login':
        result = doLogin(e, ss);
        break;
      case 'getAnggota':
        result = getAnggota(ss);
        break;
      case 'getAnggotaById':
        result = getAnggotaById(ss, e.parameter.id);
        break;
      case 'createAnggota':
        result = createAnggota(ss, e);
        break;
      case 'updateAnggota':
        result = updateAnggota(ss, e);
        break;
      case 'deleteAnggota':
        result = deleteAnggota(ss, e.parameter.id);
        break;
      case 'getSimpanan':
        result = getSimpanan(ss, e.parameter.anggota_id);
        break;
      case 'createSimpanan':
        result = createSimpanan(ss, e);
        break;
      case 'getPinjaman':
        result = getPinjaman(ss, e.parameter.anggota_id, e.parameter.status);
        break;
      case 'createPinjaman':
        result = createPinjaman(ss, e);
        break;
      case 'updatePinjaman':
        result = updatePinjaman(ss, e);
        break;
      case 'getTransaksi':
        result = getTransaksi(ss, e.parameter.startDate, e.parameter.endDate, e.parameter.kategori);
        break;
      case 'createTransaksi':
        result = createTransaksi(ss, e);
        break;
      case 'getDashboard':
        result = getDashboard(ss);
        break;
      case 'logout':
        result = { success: true };
        break;
      case 'getAdmin':
        result = getAdminById(ss, e.parameter.id);
        break;
      case 'getAllAdmin':
        result = getAllAdmin(ss);
        break;
      case 'createAdmin':
        result = createAdmin(ss, e);
        break;
      case 'updateAdmin':
        result = updateAdmin(ss, e);
        break;
      case 'deleteAdmin':
        result = deleteAdmin(ss, e.parameter.id);
        break;
      default:
        result = { success: false, error: 'Unknown action' };
    }

    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doLogin(e, ss) {
  const hp = e.parameter.hp;
  const pin = e.parameter.pin;
  const config = getAdminConfig(ss, hp, pin);
  
  if (config) {
    return {
      success: true,
      data: {
        token: Utilities.base64EncodeWebSafe(hp + ':' + Date.now()),
        user: { id: config.ADMIN_ID, nama: config.ADMIN_NAMA, role: config.ADMIN_ROLE, hp: hp }
      }
    };
  }
  return { success: false, error: 'HP atau PIN salah' };
}

function getSheet(ss, sheetName) {
  return ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
}

function getAllData(ss, sheetName) {
  const sheet = getSheet(ss, sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  }).filter(r => r.id);
}

function appendRow(ss, sheetName, row) {
  const sheet = getSheet(ss, sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length === 0 || data[0].length === 0) {
    sheet.appendRow(Object.keys(row));
  }
  sheet.appendRow(Object.values(row));
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getAnggota(ss) {
  const data = getAllData(ss, SHEETS.ANGGOTA);
  return { success: true, data };
}

function getAnggotaById(ss, id) {
  const data = getAllData(ss, SHEETS.ANGGOTA);
  const anggota = data.find(a => a.id === id);
  return anggota ? { success: true, data: anggota } : { success: false, error: 'Not found' };
}

function createAnggota(ss, e) {
  const anggota = {
    id: generateId(),
    nama: e.parameter.nama,
    email: e.parameter.email,
    no_kk: e.parameter.no_kk,
    no_hp: e.parameter.no_hp,
    alamat: e.parameter.alamat,
    rw: e.parameter.rw,
    rt: e.parameter.rt,
    tgl_daftar: new Date().toISOString(),
    saldo: 0,
    status: 'aktif',
  };
  appendRow(ss, SHEETS.ANGGOTA, anggota);
  return { success: true, data: anggota };
}

function updateAnggota(ss, e) {
  const data = getAllData(ss, SHEETS.ANGGOTA);
  const index = data.findIndex(a => a.id === e.parameter.id);
  if (index === -1) return { success: false, error: 'Not found' };

  const sheet = getSheet(ss, SHEETS.ANGGOTA);
  const row = index + 2;
  if (e.parameter.nama) sheet.getRange(row, 2).setValue(e.parameter.nama);
  if (e.parameter.email) sheet.getRange(row, 3).setValue(e.parameter.email);
  if (e.parameter.no_kk) sheet.getRange(row, 4).setValue(e.parameter.no_kk);
  if (e.parameter.no_hp) sheet.getRange(row, 5).setValue(e.parameter.no_hp);
  if (e.parameter.alamat) sheet.getRange(row, 6).setValue(e.parameter.alamat);
  if (e.parameter.rw) sheet.getRange(row, 7).setValue(e.parameter.rw);
  if (e.parameter.rt) sheet.getRange(row, 8).setValue(e.parameter.rt);
  if (e.parameter.status) sheet.getRange(row, 11).setValue(e.parameter.status);

  return { success: true };
}

function deleteAnggota(ss, id) {
  const data = getAllData(ss, SHEETS.ANGGOTA);
  const index = data.findIndex(a => a.id === id);
  if (index === -1) return { success: false, error: 'Not found' };

  const sheet = getSheet(ss, SHEETS.ANGGOTA);
  sheet.deleteRow(index + 2);
  return { success: true };
}

function getAllAdmin(ss) {
  const data = getAllData(ss, SHEETS.ADMIN);
  return { success: true, data };
}

function createAdmin(ss, e) {
  const admin = {
    id: generateId(),
    nama: e.parameter.nama,
    no_hp: e.parameter.no_hp,
    pin: e.parameter.pin,
    role: e.parameter.role || 'admin',
    status: 'aktif',
  };
  appendRow(ss, SHEETS.ADMIN, admin);
  return { success: true, data: admin };
}

function updateAdmin(ss, e) {
  const data = getAllData(ss, SHEETS.ADMIN);
  const index = data.findIndex(a => a.id === e.parameter.id);
  if (index === -1) return { success: false, error: 'Not found' };

  const sheet = getSheet(ss, SHEETS.ADMIN);
  const row = index + 2;
  if (e.parameter.nama) sheet.getRange(row, 2).setValue(e.parameter.nama);
  if (e.parameter.no_hp) sheet.getRange(row, 3).setValue(e.parameter.no_hp);
  if (e.parameter.pin) sheet.getRange(row, 4).setValue(e.parameter.pin);
  if (e.parameter.role) sheet.getRange(row, 5).setValue(e.parameter.role);
  if (e.parameter.status) sheet.getRange(row, 6).setValue(e.parameter.status);

  return { success: true };
}

function deleteAdmin(ss, id) {
  const data = getAllData(ss, SHEETS.ADMIN);
  const index = data.findIndex(a => a.id === id);
  if (index === -1) return { success: false, error: 'Not found' };

  const sheet = getSheet(ss, SHEETS.ADMIN);
  sheet.deleteRow(index + 2);
  return { success: true };
}

function updateSaldo(ss, anggotaId, jumlah) {
  const data = getAllData(ss, SHEETS.ANGGOTA);
  const anggota = data.find(a => a.id === anggotaId);
  if (!anggota) return;

  const sheet = getSheet(ss, SHEETS.ANGGOTA);
  const index = data.findIndex(a => a.id === anggotaId);
  const currentSaldo = parseFloat(anggota.saldo) || 0;
  sheet.getRange(index + 2, 10).setValue(currentSaldo + jumlah);
}

function getSimpanan(ss, anggotaId) {
  let data = getAllData(ss, SHEETS.SIMPANAN);
  if (anggotaId) {
    data = data.filter(s => s.anggota_id === anggotaId);
  }
  return { success: true, data };
}

function createSimpanan(ss, e) {
  const simpanan = {
    id: generateId(),
    anggota_id: e.parameter.anggota_id,
    jumlah: parseFloat(e.parameter.jumlah),
    jenis: e.parameter.jenis || 'sukarela',
    tgl_transaksi: e.parameter.tgl_transaksi || new Date().toISOString(),
    keterangan: e.parameter.keterangan || '',
  };
  appendRow(ss, SHEETS.SIMPANAN, simpanan);

  updateSaldo(ss, simpanan.anggota_id, simpanan.jumlah);

  createTransaksiRecord(ss, {
    anggota_id: simpanan.anggota_id,
    jumlah: simpanan.jumlah,
    jenis: 'debit',
    kategori: 'simpanan',
    tgl_transaksi: simpanan.tgl_transaksi,
    keterangan: `Simpanan ${simpanan.jenis}`,
  });

  return { success: true, data: simpanan };
}

function getPinjaman(ss, anggotaId, status) {
  let data = getAllData(ss, SHEETS.PINJAMAN);
  if (anggotaId) data = data.filter(p => p.anggota_id === anggotaId);
  if (status) data = data.filter(p => p.status === status);
  return { success: true, data };
}

function createPinjaman(ss, e) {
  const pinjaman = {
    id: generateId(),
    anggota_id: e.parameter.anggota_id,
    jumlah: parseFloat(e.parameter.jumlah),
    jumlah_bayar: 0,
    sisa: parseFloat(e.parameter.sisa) || parseFloat(e.parameter.jumlah),
    angsuran_bulan: parseFloat(e.parameter.angsuran_bulan),
    lama_angsuran: parseInt(e.parameter.lama_angsuran),
    tgl_pinjam: e.parameter.tgl_pinjam || new Date().toISOString(),
    tgl_lunas: '',
    status: 'aktif',
  };
  appendRow(ss, SHEETS.PINJAMAN, pinjaman);

  updateSaldo(ss, pinjaman.anggota_id, -pinjaman.jumlah);

  createTransaksiRecord(ss, {
    anggota_id: pinjaman.anggota_id,
    jumlah: pinjaman.jumlah,
    jenis: 'kredit',
    kategori: 'pinjaman',
    tgl_transaksi: pinjaman.tgl_pinjam,
    keterangan: 'Pinjaman',
  });

  return { success: true, data: pinjaman };
}

function updatePinjaman(ss, e) {
  const data = getAllData(ss, SHEETS.PINJAMAN);
  const index = data.findIndex(p => p.id === e.parameter.id);
  if (index === -1) return { success: false, error: 'Not found' };

  const sheet = getSheet(ss, SHEETS.PINJAMAN);
  const row = index + 2;
  const current = data[index];

  const jumlah_bayar = parseFloat(e.parameter.jumlah_bayar) || (current.jumlah_bayar + current.angsuran_bulan);
  const sisa = current.sisa - current.angsuran_bulan;
  const status = sisa <= 0 ? 'lunas' : 'aktif';

  sheet.getRange(row, 4).setValue(jumlah_bayar);
  sheet.getRange(row, 5).setValue(Math.max(0, sisa));
  sheet.getRange(row, 10).setValue(status);
  if (status === 'lunas') {
    sheet.getRange(row, 9).setValue(new Date().toISOString());
  }

  updateSaldo(ss, current.anggota_id, current.angsuran_bulan);

  return { success: true };
}

function getTransaksi(ss, startDate, endDate, kategori) {
  let data = getAllData(ss, SHEETS.TRANSAKSI);
  if (startDate) data = data.filter(t => new Date(t.tgl_transaksi) >= new Date(startDate));
  if (endDate) data = data.filter(t => new Date(t.tgl_transaksi) <= new Date(endDate));
  if (kategori) data = data.filter(t => t.kategori === kategori);
  return { success: true, data };
}

function createTransaksi(ss, e) {
  const transaksi = {
    id: generateId(),
    anggota_id: e.parameter.anggota_id,
    jumlah: parseFloat(e.parameter.jumlah),
    jenis: e.parameter.jenis,
    kategori: e.parameter.kategori,
    tgl_transaksi: e.parameter.tgl_transaksi || new Date().toISOString(),
    keterangan: e.parameter.keterangan || '',
  };
  appendRow(ss, SHEETS.TRANSAKSI, transaksi);
  return { success: true, data: transaksi };
}

function createTransaksiRecord(ss, record) {
  const transaksi = {
    id: generateId(),
    anggota_id: record.anggota_id,
    jumlah: record.jumlah,
    jenis: record.jenis,
    kategori: record.kategori,
    tgl_transaksi: record.tgl_transaksi,
    keterangan: record.keterangan,
  };
  appendRow(ss, SHEETS.TRANSAKSI, transaksi);
}

function getDashboard(ss) {
  const anggota = getAllData(ss, SHEETS.ANGGOTA);
  const simpanan = getAllData(ss, SHEETS.SIMPANAN);
  const pinjaman = getAllData(ss, SHEETS.PINJAMAN);

  const aktifCount = anggota.filter(a => a.status === 'aktif').length;
  const totalSimpanan = simpanan.reduce((sum, s) => sum + (parseFloat(s.jumlah) || 0), 0);
  const activePinjaman = pinjaman.filter(p => p.status === 'aktif');
  const totalPinjaman = activePinjaman.reduce((sum, p) => sum + (parseFloat(p.sisa) || 0), 0);

  const now = new Date();
  const bulanIni = anggota.filter(a => {
    const tgl = new Date(a.tgl_daftar);
    return tgl.getMonth() === now.getMonth() && tgl.getFullYear() === now.getFullYear();
  }).length;

  const totalSHU = totalSimpanan - totalPinjaman;

  return {
    success: true,
    data: {
      total_anggota: aktifCount,
      total_simpanan: totalSimpanan,
      total_pinjaman: totalPinjaman,
      total_shu: Math.max(0, totalSHU),
      anggota_baru_bulan_ini: bulanIni,
      pinjaman_aktif: activePinjaman.length,
    }
  };
}