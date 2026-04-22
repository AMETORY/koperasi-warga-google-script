import type { Anggota, Simpanan, Pinjaman, Transaksi, DashboardStats, ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';

let authToken = '';

export function setAuthToken(token: string) {
  authToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
}

export function getAuthToken(): string {
  if (!authToken) {
    authToken = localStorage.getItem('token') || '';
  }
  return authToken;
}

export function clearAuthToken() {
  authToken = '';
  localStorage.removeItem('token');
}

async function fetchApi<T>(action: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
  const url = new URL(API_URL);
  url.searchParams.set('action', action);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value) url.searchParams.set(key, value);
    });
  }

  try {
    const response = await fetch(url.toString());
    const text = await response.text();
    
    try {
      return JSON.parse(text);
    } catch {
      return { success: false, error: 'Invalid response' };
    }
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export const authService = {
  login: async (hp: string, pin: string) => {
    const result = await fetchApi<{ token: string; user: { nama: string; role: string; hp: string } }>('login', { hp, pin });
    if (result.success && result.data?.token) {
      setAuthToken(result.data.token);
    }
    return result;
  },
  logout: async () => {
    clearAuthToken();
    return { success: true };
  },
  isLoggedIn: () => !!getAuthToken(),
};

export const anggotaService = {
  getAll: async () => fetchApi<Anggota[]>('getAnggota'),
  getById: async (id: string) => fetchApi<Anggota>('getAnggotaById', { id }),
  create: async (data: Partial<Anggota>) => {
    const params: Record<string, string> = {};
    if (data.nama) params.nama = data.nama;
    if (data.email) params.email = data.email;
    if (data.no_kk) params.no_kk = data.no_kk;
    if (data.no_hp) params.no_hp = data.no_hp;
    if (data.alamat) params.alamat = data.alamat;
    if (data.rw) params.rw = data.rw;
    if (data.rt) params.rt = data.rt;
    return fetchApi<Anggota>('createAnggota', params);
  },
  update: async (id: string, data: Partial<Anggota>) => {
    const params: Record<string, string> = { id };
    if (data.nama) params.nama = data.nama;
    if (data.email) params.email = data.email;
    if (data.no_kk) params.no_kk = data.no_kk;
    if (data.no_hp) params.no_hp = data.no_hp;
    if (data.alamat) params.alamat = data.alamat;
    if (data.rw) params.rw = data.rw;
    if (data.rt) params.rt = data.rt;
    if (data.status) params.status = data.status;
    return fetchApi<Anggota>('updateAnggota', params);
  },
  delete: async (id: string) => fetchApi<void>('deleteAnggota', { id }),
};

export const simpananService = {
  getAll: async (params?: { anggota_id?: string }) => 
    fetchApi<Simpanan[]>('getSimpanan', params),
  create: async (data: Partial<Simpanan>) => {
    const params: Record<string, string> = {};
    if (data.anggota_id) params.anggota_id = data.anggota_id;
    if (data.jumlah) params.jumlah = String(data.jumlah);
    if (data.jenis) params.jenis = data.jenis;
    if (data.keterangan) params.keterangan = data.keterangan;
    return fetchApi<Simpanan>('createSimpanan', params);
  },
};

export const pinjamanService = {
  getAll: async (params?: { anggota_id?: string; status?: string }) =>
    fetchApi<Pinjaman[]>('getPinjaman', params),
  create: async (data: Partial<Pinjaman>) => {
    const params: Record<string, string> = {};
    if (data.anggota_id) params.anggota_id = data.anggota_id;
    if (data.jumlah) params.jumlah = String(data.jumlah);
    if (data.angsuran_bulan) params.angsuran_bulan = String(data.angsuran_bulan);
    if (data.lama_angsuran) params.lama_angsuran = String(data.lama_angsuran);
    if (data.sisa) params.sisa = String(data.sisa);
    return fetchApi<Pinjaman>('createPinjaman', params);
  },
  update: async (id: string, data: Partial<Pinjaman>) => {
    const params: Record<string, string> = { id };
    if (data.jumlah_bayar) params.jumlah_bayar = String(data.jumlah_bayar);
    return fetchApi<Pinjaman>('updatePinjaman', params);
  },
};

export const transaksiService = {
  getAll: async (params?: { startDate?: string; endDate?: string; kategori?: string }) =>
    fetchApi<Transaksi[]>('getTransaksi', params),
  create: async (data: Partial<Transaksi>) => {
    const params: Record<string, string> = {};
    if (data.anggota_id) params.anggota_id = data.anggota_id;
    if (data.jumlah) params.jumlah = String(data.jumlah);
    if (data.jenis) params.jenis = data.jenis;
    if (data.kategori) params.kategori = data.kategori;
    if (data.keterangan) params.keterangan = data.keterangan;
    return fetchApi<Transaksi>('createTransaksi', params);
  },
};

export const dashboardService = {
  getStats: async () => fetchApi<DashboardStats>('getDashboard'),
};