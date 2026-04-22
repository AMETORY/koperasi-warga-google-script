import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { simpananService, anggotaService } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import { useLoading } from '../components/LoadingProvider';

export default function Simpanan() {
  const [showModal, setShowModal] = useState(false);
  const [jenis, setJenis] = useState<'pokok' | 'sukarela'>('sukarela');
  const queryClient = useQueryClient();
  const { isMutating } = useLoading();

  const { data: anggotaData } = useQuery({
    queryKey: ['anggota'],
    queryFn: () => anggotaService.getAll(),
  });

  const { data: simpananData, isLoading } = useQuery({
    queryKey: ['simpanan'],
    queryFn: () => simpananService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: simpananService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['simpanan'] });
      queryClient.invalidateQueries({ queryKey: ['anggota'] });
      setShowModal(false);
    },
  });

  const simpananList = simpananData?.data || [];
  const anggotaMap = new Map(anggotaData?.data?.map((a) => [a.id, a.nama]));

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Simpanan</h2>
        <button
          onClick={() => setShowModal(true)}
          disabled={isMutating}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Setor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Simpanan Pokok</p>
          <p className="text-2xl font-bold text-primary">
            {formatCurrency(
              simpananList
                .filter((s) => s.jenis === 'pokok')
                .reduce((sum, s) => sum + s.jumlah, 0)
            )}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Simpanan Sukarela</p>
          <p className="text-2xl font-bold text-green-500">
            {formatCurrency(
              simpananList
                .filter((s) => s.jenis === 'sukarela')
                .reduce((sum, s) => sum + s.jumlah, 0)
            )}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Simpanan Berjangka</p>
          <p className="text-2xl font-bold text-blue-500">
            {formatCurrency(
              simpananList
                .filter((s) => s.jenis === 'berjangka')
                .reduce((sum, s) => sum + s.jumlah, 0)
            )}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Tanggal</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Anggota</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Jenis</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Jumlah</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {simpananList
              .sort((a, b) => new Date(b.tgl_transaksi).getTime() - new Date(a.tgl_transaksi).getTime())
              .map((simpanan) => (
                <tr key={simpanan.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{formatDate(simpanan.tgl_transaksi)}</td>
                  <td className="px-4 py-3">{anggotaMap.get(simpanan.anggota_id)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        simpanan.jenis === 'pokok'
                          ? 'bg-blue-100 text-blue-700'
                          : simpanan.jenis === 'sukarela'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {simpanan.jenis}
                    </span>
                  </td>
                  <td className="px-4 py-3">{formatCurrency(simpanan.jumlah)}</td>
                  <td className="px-4 py-3">{simpanan.keterangan}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Setor Simpanan</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                createMutation.mutate({
                  anggota_id: formData.get('anggota_id') as string,
                  jumlah: parseInt(formData.get('jumlah') as string),
                  jenis: jenis as 'pokok' | 'sukarela' | 'berjangka',
                  tgl_transaksi: new Date().toISOString(),
                  keterangan: formData.get('keterangan') as string,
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
                      {a.nama}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Jenis Simpanan</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="jenis"
                      value="sukarela"
                      checked={jenis === 'sukarela'}
                      onChange={() => setJenis('sukarela')}
                      disabled={isMutating}
                    />
                    Sukarela
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="jenis"
                      value="pokok"
                      checked={jenis === 'pokok'}
                      onChange={() => setJenis('pokok')}
                      disabled={isMutating}
                    />
                    Pokok
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Jumlah</label>
                <input
                  name="jumlah"
                  type="number"
                  required
                  disabled={isMutating}
                  className="w-full px-3 py-2 border rounded-lg disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Keterangan</label>
                <input
                  name="keterangan"
                  disabled={isMutating}
                  className="w-full px-3 py-2 border rounded-lg disabled:opacity-50"
                />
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
                  className="px-4 py-2 bg-primary text-white rounded-lg disabled:opacity-50"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}