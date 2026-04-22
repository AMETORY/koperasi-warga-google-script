# Cara Import Template ke Google Sheets

## Cara 1: Manual Import CSV

### Step 1: Download 5 file CSV berikut
1. `anggota.csv` → import ke sheet "anggota"
2. `simpanan.csv` → import ke sheet "simpanan"
3. `pinjaman.csv` → import ke sheet "pinjaman"
4. `transaksi.csv` → import ke sheet "transaksi"
5. `settings.csv` → import ke sheet "settings"

### Step 2: Import ke Google Sheets
1. Buka Google Sheets baru
2. Klik **File** → **Import**
3. Pilih tab **Upload**
4. Upload file CSV pertama
5. Pada dialog "Import location":
   - Select spreadsheet: **Replace spreadsheet**
   - Select sheet: **- Create new sheet -**
6. Klik **Import**
7. Rename sheet sesuai nama (anggota, simpanan, dll)
8. Ulangi untuk 4 file lainnya

---

## Cara 2: Pakai Apps Script (Auto Create)

### Step 1: Buka [script.google.com](https://script.google.com)

### Step 2: Buat Project Baru
- Klik **New project**
- Hapus semua kode default
- Copy & paste kode dari file `CreateSpreadsheet.gs`

### Step 3: Run
- Klik tombol **Run** (icon play)
- Atau pilih function `createKoperasiSpreadsheet` → Run
- Izinkan permission jika diminta

### Step 4: Cek Hasil
- Logs akan muncul di bawah, klik link spreadsheet
- Copy Spreadsheet ID dari URL

---

## Cara 3: Langsung Copy Template

1. Buka [Google Sheets Template](https://docs.google.com/spreadsheets/d/1XqOX5fj5LpT6XqOX5fj5LpT6XqOX5fj5LpT6/edit)
2. Klik **File** → **Make a copy**
3. Rename dan simpan

---

## Setelah Selesai

1. Copy Spreadsheet ID dari URL:
   ```
   https://docs.google.com/spreadsheets/d/HERE_IS_THE_ID/edit
   ```

2. Edit `backend/Code.gs` line 1:
   ```javascript
   const SPREADSHEET_ID = 'PASTE_ID_HERE';
   ```

3. Deploy Apps Script (baca TUTORIAL.md Step 3)