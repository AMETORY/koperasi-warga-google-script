# Authentication System

## Opsi 1: Google OAuth (Recommended)

### 1.1 Setup Google Cloud Console

1. Buka [Google Cloud Console](https://console.cloud.google.com)
2. Buat project baru atau pilih existing
3. Ke **APIs & Services** → **Credentials**
4. Klik **Create Credentials** → **OAuth client ID**
5. Configure:
   - Application type: **Web application**
   - Name: "Koperasi RW"
   - Authorized redirect URIs: `http://localhost:5274`
6. Klik Create
7. Copy **Client ID**

### 1.2 Update Google Apps Script

Tambah user handling di `Code.gs`:

```javascript
const CONFIG = {
  SPREADSHEET_ID: 'YOUR_ID',
  CLIENT_ID: 'YOUR_GOOGLE_CLIENT_ID',
  ALLOWED_DOMAINS: ['gmail.com'], //atau spesifik
};
```

### 1.3 Update Frontend

Install:
```bash
npm install @react-oauth/google
```

Tambah Login component.

---

## Opsi 2: Simple Password (Tanpa Google OAuth)

### 2.1 Tambah di settings sheet

Sheet: `settings`

| key | value |
|-----|-------|
| admin_email | admin@koperasi.id |
| admin_password | hashed_password |

### 2.2 Tambah API Check Password

---

## Opsi 3: Firebase Auth

### 3.1 Setup Firebase

1. Buka [Firebase Console](https://console.firebase.google.com)
2. Buat project
3. Enable **Authentication**
4. Pilih Google sign-in
5. Copy web config

### 3.2 Install Firebase SDK

```bash
npm install firebase
```

---

## Rekomendasi

Untuk Koperasi RW, **Opsi 1: Google OAuth** paling cocok karena:
- Anggota sudah punya Gmail
- Tidak perlu manajemen password
- Aman dan terintegrasi

Mau pakai opsi yang mana?