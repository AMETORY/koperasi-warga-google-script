import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, CheckCircle } from 'lucide-react';
import { pinjamanService, anggotaService } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import { useLoading } from '../components/LoadingProvider';

export default function Pinjaman() {
  const [showModal, setShowModal] = useState(false);
  const queryClient = useQueryClient();
  const { isMutating } = useLoading();

  const { data: anggotaData } = useQuery({
    queryKey: ['anggota'],
    queryFn: () => anggotaService.getAll(),
  });

  const { data: pinjamanData, isLoading } = useQuery({
    queryKey: ['pinjaman'],
    queryFn: () => pinjamanService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: pinjamanService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pinjaman'] });
      queryClient.invalidateQueries({ queryKey: ['anggota'] });
      setShowModal(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, jumlah_bayar }: { id: string; jumlah_bayar: number }) =>
      pinjamanService.update(id, { jumlah_bayar }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pinjaman'] });
    },
  });

  const pinjamanList = pinjamanData?.data || [];
  const anggotaMap = new Map(anggotaData?.data?.map((a) => [a.id, a.nama]));
  const activePinjaman = pinjamanList.filter((p) => p.status === 'aktif');
  const lunasPinjaman = pinjamanList.filter((p) => p.status === 'lunas');

  const totalPinjaman = activePinjaman.reduce((sum, p) => sum + p.jumlah, 0);
  const totalBayar = activePinjaman.reduce((sum, p) => sum + p.jumlah_bayar, 0);

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Pinjaman</h2>
        <button
          onClick={() => setShowModal(true)}
          disabled={isMutating}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Ajukan Pinjaman
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Total Pinjaman Aktif</p>
          <p className="text-2xl font-bold text-orange-500">{formatCurrency(totalPinjaman)}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Total Dibayar</p>
          <p className="text-2xl font-bold text-green-500">{formatCurrency(totalBayar)}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Sisa Bayar</p>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(totalPinjaman - totalBayar)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="px-4 py-3 border-b">
          <h3 className="font-semibold">Pinjaman Aktif</h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Tanggal</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Anggota</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Jumlah</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Dibayar</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Sisa</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Angsuran</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {activePinjaman.map((pinjaman) => (
              <tr key={pinjaman.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{formatDate(pinjaman.tgl_pinjam)}</td>
                <td className="px-4 py-3">{anggotaMap.get(pinjaman.anggota_id)}</td>
                <td className="px-4 py-3">{formatCurrency(pinjaman.jumlah)}</td>
                <td className="px-4 py-3">{formatCurrency(pinjaman.jumlah_bayar)}</td>
                <td className="px-4 py-3">{formatCurrency(pinjaman.sisa)}</td>
                <td className="px-4 py-3">
                  {formatCurrency(pinjaman.angsuran_bulan)}/bln ({pinjaman.lama_angsuran} bln)
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => {
                      updateMutation.mutate({
                        id: pinjaman.id,
                        jumlah_bayar: pinjaman.jumlah_bayar + pinjaman.angsuran_bulan,
                      });
                    }}
                    disabled={isMutating}
                    className="flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 disabled:opacity-50"
                  >
                    <CheckCircle className="w-3 h-3" /> Bayar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lunasPinjaman.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-4 py-3 border-b">
            <h3 className="font-semibold">Pinjaman Lunas</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium">Tanggal</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Anggota</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Jumlah</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Lunas</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {lunasPinjaman.map((pinjaman) => (
                <tr key={pinjaman.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{formatDate(pinjaman.tgl_pinjam)}</td>
                  <td className="px-4 py-3">{anggotaMap.get(pinjaman.anggota_id)}</td>
                  <td className="px-4 py-3">{formatCurrency(pinjaman.jumlah)}</td>
                  <td className="px-4 py-3">{formatDate(pinjaman.tgl_lunas)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Ajukan Pinjaman</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const jumlah = parseInt(formData.get('jumlah') as string);
                const lama = parseInt(formData.get('lama_angsuran') as string);
                const bunga = 0.12;
                const totalBunga = jumlah * bunga * (lama / 12);
                const totalAngsuran = (jumlah + totalBunga) / lama;

                createMutation.mutate({
                  anggota_id: formData.get('anggota_id') as string,
                  jumlah,
                  jumlah_bayar: 0,
                  sisa: jumlah + totalBunga,
                  angsuran_bulan: Math.round(totalAngsuran),
                  lama_angsuran: lama,
                  tgl_pinjam: new Date().toISOString(),
                  status: 'aktif',
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Anggota</label>
                <select
                  name="anggota_id"
                  required
                  disabled={isMutating}
                  className="w-full px-3 py-2 border rounded-lg disabled:opacity-50"
                >
                  <option value="">Pilih anggota...</option>
                  {anggotaData?.data?.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nama} - Saldo: {formatCurrency(a.saldo)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Jumlah Pinjaman</label>
                <input
                  name="jumlah"
                  type="number"
                  required
                  disabled={isMutating}
                  className="w-full px-3 py-2 border rounded-lg disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lama Angsuran (bulan)</label>
                <select name="lama_angsuran" required disabled={isMutating} className="w-full px-3 py-2 border rounded-lg disabled:opacity-50">
                  <option value="3">3 Bulan</option>
                  <option value="6">6 Bulan</option>
                  <option value="12">12 Bulan</option>
                  <option value="24">24 Bulan</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={isMutating}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg disabled:opacity-50"
                >
                  Ajukan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}