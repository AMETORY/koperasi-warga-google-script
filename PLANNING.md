# Planning: Aplikasi Koperasi Warga RW

## 1. Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| State Management | React Query + Zustand |
| Backend | Google Apps Script (Web App) |
| Database | Google Sheets |
| Authentication | Google OAuth (via GAS) |

## 2. Database Schema (Google Sheets)

### 2.1 Sheet: `anggota`
| Kolom | Tipe | Keterangan |
|------|-----|------------|
| A | Text | `id` (UUID) |
| B | Text | `nama` |
| C | Text | `email` |
| D | Text | `no_kk` |
| E | Text | `no_hp` |
| F | Text | `alamat` |
| G | Text | `rw` |
| H | Text | `rt` |
| I | Date | `tgl_daftar` |
| J | Number | `saldo` |
| K | Text | `status` (aktif/nonaktif) |

### 2.2 Sheet: `simpanan`
| Kolom | Tipe | Keterangan |
|------|-----|------------|
| A | Text | `id` |
| B | Text | `anggota_id` |
| C | Number | `jumlah` |
| D | Text | `jenis` (pokok/sukarela/berjangka) |
| E | Date | `tgl_transaksi` |
| F | Text | `keterangan` |

### 2.3 Sheet: `pinjaman`
| Kolom | Tipe | Keterangan |
|------|-----|------------|
| A | Text | `id` |
| B | Text | `anggota_id` |
| C | Number | `jumlah` |
| D | Number | `jumlah_bayar` (sudah lunas) |
| E | Number | `sisa` |
| F | Number | `angsuran_bulan` |
| G | Number | `lama_angsuran` |
| H | Date | `tgl_pinjam` |
| I | Date | `tgl_lunas` |
| J | Text | `status` (aktif/lunas) |

### 2.4 Sheet: `transaksi`
| Kolom | Tipe | Keterangan |
|------|-----|------------|
| A | Text | `id` |
| B | Text | `anggota_id` |
| C | Number | `jumlah` |
| D | Text | `jenis` (debit/kredit) |
| E | Text | `kategori` |
| F | Date | `tgl_transaksi` |
| G | Text | `keterangan` |

### 2.5 Sheet: `settings`
| Kolom | Tipe | Keterangan |
|------|-----|------------|
| A | Text | `key` |
| B | Text | `value` |

## 3. API Endpoints (Google Apps Script)

| Method | Endpoint | Deskripsi |
|--------|----------|------------|
| GET | `/api/anggota` | List semua anggota |
| GET | `/api/anggota/:id` | Detail anggota |
| POST | `/api/anggota` | Tambah anggota |
| PUT | `/api/anggota/:id` | Update anggota |
| DELETE | `/api/anggota/:id` | Hapus anggota |
| GET | `/api/simpanan` | List simpanan |
| POST | `/api/simpanan` | Tambah simpanan |
| GET | `/api/pinjaman` | List pinjaman |
| POST | `/api/pinjaman` | Ajukan pinjaman |
| PUT | `/api/pinjaman/:id` | Update angsuran |
| GET | `/api/transaksi` | List transaksi |
| POST | `/api/transaksi` | Tambah transaksi |
| GET | `/api/dashboard` | Stats untuk dashboard |

## 4. Features

### 4.1 Fitur Utama
- [ ] Dashboard (total anggota, total simpanan, total pinjaman, SHU)
- [ ] Kelola Anggota (CRUD)
- [ ] Kelola Simpanan (setor/tarik)
- [ ] Kelola Pinjaman (ajuan/angsuran)
- [ ] Laporan Transaksi
- [ ] Laporan Keuangan

### 4.2 Fitur Minor
- [ ] Export ke Excel/PDF
- [ ] Notifikasi (email)
- [ ] Calculator SHU

## 5. UI/UX Design

### 5.1 Halaman
1. **Login** - Login dengan Google
2. **Dashboard** - Stats cards + recent transactions
3. **Anggota** - Data table + form modal
4. **Simpanan** - Form setor/tarik
5. **Pinjaman** - Form ajuan + list angsuran
6. **Laporan** - Table + filter date

### 5.2 Color Palette
| Purpose | Color |
|---------|-------|
| Primary | `#10B981` (green-500) |
| Secondary | `#3B82F6` (blue-500) |
| Accent | `#F59E0B` (amber-500) |
| Background | `#F3F4F6` (gray-100) |
| Text | `#1F2937` (gray-800) |

## 6. Project Structure

```
/koperasi-rw-app
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components
│   ├── hooks/         # Custom hooks
│   ├── services/     # API calls
│   ├── stores/        # Zustand stores
│   ├── types/         # TypeScript types
│   └── utils/         # Helper functions
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json

/koperasi-rw-script
├── Code.gs             # Main GAS file
└── appsscript.json     # GAS config
```

## 7. Milestones

| Milestone | Deskripsi |
|-----------|----------|
| 1 | Setup GAS + Sheets + API |
| 2 | Setup React + Vite + Tailwind |
| 3 | Auth + Dashboard |
| 4 | CRUD Anggota |
| 5 | Simpanan + Pinjaman |
| 6 | Laporan |
| 7 | Polish + Deploy |

## 8. Deployment

| Layer | Platform |
|-------|----------|
| Frontend | Vercel / Netlify |
| Backend | Google Apps Script |
| Database | Google Sheets |