# Tutorial: Setup Koperasi RW App dengan Google Apps Script

## Prerequisites
- Akun Google (@gmail.com)
- Akses ke Google Sheets

---

## Step 1: Buat Google Spreadsheet

1. Buka [Google Sheets](https://sheets.google.com)
2. Klik **Blank** untuk buat baru
3. Rename sheet menjadi: `anggota`, `simpanan`, `pinjaman`, `transaksi`, `settings`
   - Klik kanan pada tab sheet → Rename
4. Tambahkan headers di masing-masing sheet:

### Sheet: anggota (Row 1)
| A | B | C | D | E | F | G | H | I | J | K |
|---|---|---|---|---|---|---|---|---|---|---|
| id | nama | email | no_kk | no_hp | alamat | rw | rt | tgl_daftar | saldo | status |
| txt | txt | txt | txt | txt | txt | txt | txt | date | num | txt |

### Sheet: simpanan
| A | B | C | D | E | F |
|---|---|---|---|---|---|
| id | anggota_id | jumlah | jenis | tgl_transaksi | keterangan |
| txt | txt | num | txt | date | txt |

### Sheet: pinjaman
| A | B | C | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|
| id | anggota_id | jumlah | jumlah_bayar | sisa | angsuran_bulan | lama_angsuran | tgl_pinjam | tgl_lunas | status |
| txt | txt | num | num | num | num | num | date | date | txt |

### Sheet: transaksi
| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| id | anggota_id | jumlah | jenis | kategori | tgl_transaksi | keterangan |
| txt | txt | num | txt | txt | date | txt |

### Sheet: settings
| A | B |
|---|---|
| key | value |
| txt | txt |

5. **Penting**: Copy URL spreadsheet, ambil ID dari URL:
   ```
   https://docs.google.com/spreadsheets/d/HERE_IS_THE_ID/edit#gid=0
   ```
   Contoh ID: `1abc123xyz...def456`

---

## Step 2: Setup Google Apps Script

### Option A: Cara Baru (Google Sheet + App Script Terintegrasi)

1. Di spreadsheet yang sudah dibuat:
2. Klik **Extensions** → **Apps Script**
3. Akan terbuka tab baru dengan Editor Apps Script
4. Hapus semua kode yang ada
5. Copy semua isi file `backend/Code.gs` ke editor
6. Edit line pertama:
   ```javascript
   const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
   ```
   Ganti `'YOUR_SPREADSHEET_ID'` dengan ID yang sudah dicopy dari Step 1

### Option B: Cara Manual ( appsscript.com )

1. Buka [script.google.com](https://script.google.com)
2. Klik **New Project**
3. Nama project: "Koperasi RW API"
4. Klik **File** → **New** → **Spreadsheet** (untuk buat linked spreadsheet)
5. Pilih spreadsheet yang sudah dibuat
6. Copy kode dari `backend/Code.gs`
7. Edit `SPREADSHEET_ID`

---

## Step 3: Deploy sebagai Web App

1. Di Apps Script Editor, klik tombol **Deploy** (warna biru)
2. Pilih **New deployment**
3. Atau klik icon **Deploy** → **New deployment**
4. Configure:
   - Select type: **Web app**
   - Description: "v1.0"
   - Execute as: **Me** (email kamu)
   - Who has access: **Anyone** (supaya web bisa diakses dari frontend)
5. Klik **Deploy**
6. Copy **Web app URL**:
   ```
   https://script.google.com/macros/s/ABCD123xyz.../exec
   ```

---

## Step 4: Config Frontend

1. Buka `frontend/src/services/api.ts`
2. Edit line:
   ```typescript
   const API_URL = import.meta.env.VITE_API_URL || 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';
   ```
   Ganti dengan Web App URL dari Step 3

### Alternative: Pakai Environment Variable

1. Buat file `.env` di folder `frontend/`:
   ```
   VITE_API_URL=https://script.google.com/macros/s/ABCD123.../exec
   ```
2. Run:
   ```bash
   cd frontend
   npm run dev
   ```

---

## Step 5: Testing API (Optional)

Buka browser, akses URL:
```
https://script.google.com/macros/s/ABCD123.../exec?action=getDashboard
```

Response yang diharapkan:
```json
{
  "success": true,
  "data": {
    "total_anggota": 0,
    "total_simpanan": 0,
    "total_pinjaman": 0,
    "total_shu": 0,
    "anggota_baru_bulan_ini": 0,
    "pinjaman_aktif": 0
  }
}
```

---

## Step 6: Running Frontend

```bash
cd frontend
npm run dev
```

Buka browser: http://localhost:5173

---

## Troubleshooting

### Error: "You do not have permission"
- Pastikan deploy dengan "Anyone" access
- Atau cek apakah spreadsheet sudah dishare ke email kamu

### Error: "Spreadsheet not found"
- Pastikan SPREADSHEET_ID benar
- Cek apakah sheet名称 benar (anggota, simpanan, pinjaman, transaksi)

### Error: CORS
- Google Apps Script sudah handle CORS lewatContentService
- Kalau masih erro, cek logs di Apps Script → Executions

### Logs
- Di Apps Script Editor: **Executions** menu untuk lihat logs

---

## Struktur API

| Action | Method | Description |
|--------|--------|-------------|
| getAnggota | GET | List semua anggota |
| getAnggotaById | GET | Detail anggota |
| createAnggota | POST | Tambah anggota |
| updateAnggota | PUT | Update anggota |
| deleteAnggota | DELETE | Hapus anggota |
| getSimpanan | GET | List simpanan |
| createSimpanan | POST | Setor simpanan |
| getPinjaman | GET | List pinjaman |
| createPinjaman | POST | Ajukan pinjaman |
| updatePinjaman | PUT | Bayar angsuran |
| getTransaksi | GET | List transaksi |
| getDashboard | GET | Stats dashboard |