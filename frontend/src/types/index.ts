export interface User {
  nama: string;
  role: 'admin';
  hp: string;
}

export interface LoginResponse {
  success: boolean;
  data?: {
    token: string;
    user: User;
  };
  error?: string;
}

export interface Anggota {
  id: string;
  nama: string;
  email: string;
  no_kk: string;
  no_hp: string;
  alamat: string;
  rw: string;
  rt: string;
  tgl_daftar: string;
  saldo: number;
  status: 'aktif' | 'nonaktif';
}

export interface Simpanan {
  id: string;
  anggota_id: string;
  jumlah: number;
  jenis: 'pokok' | 'sukarela' | 'berjangka';
  tgl_transaksi: string;
  keterangan: string;
}

export interface Pinjaman {
  id: string;
  anggota_id: string;
  jumlah: number;
  jumlah_bayar: number;
  sisa: number;
  angsuran_bulan: number;
  lama_angsuran: number;
  tgl_pinjam: string;
  tgl_lunas: string;
  status: 'aktif' | 'lunas';
}

export interface Transaksi {
  id: string;
  anggota_id: string;
  jumlah: number;
  jenis: 'debit' | 'kredit';
  kategori: string;
  tgl_transaksi: string;
  keterangan: string;
}

export interface DashboardStats {
  total_anggota: number;
  total_simpanan: number;
  total_pinjaman: number;
  total_shu: number;
  anggota_baru_bulan_ini: number;
  pinjaman_aktif: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}