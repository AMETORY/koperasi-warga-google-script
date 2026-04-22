import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import { anggotaService } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import { useLoading } from '../components/LoadingProvider';
import type { Anggota } from '../types';

export default function Anggota() {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState<Partial<Anggota> | null>(null);
  const queryClient = useQueryClient();
  const { isMutating } = useLoading();

  const { data, isLoading } = useQuery({
    queryKey: ['anggota'],
    queryFn: () => anggotaService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: anggotaService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anggota'] });
      setShowModal(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: anggotaService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anggota'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (variables: { id: string; data: Partial<Anggota> }) => anggotaService.update(variables.id, variables.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anggota'] });
      setShowModal(false);
      setEditData(null);
    },
  });

  const anggotaList = data?.data?.filter((a) =>
    a.nama.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Anggota</h2>
        <button
          onClick={() => {
            setEditData(null);
            setShowModal(true);
          }}
          disabled={isMutating}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari anggota..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Nama</th>
              <th className="px-4 py-3 text-left text-sm font-medium">No. HP</th>
              <th className="px-4 py-3 text-left text-sm font-medium">RW/RT</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Saldo</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {anggotaList.map((anggota) => (
              <tr key={anggota.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium">{anggota.nama}</p>
                    <p className="text-sm text-gray-500">{anggota.email}</p>
                  </div>
                </td>
                <td className="px-4 py-3">{anggota.no_hp}</td>
                <td className="px-4 py-3">RW {anggota.rw}/RT {anggota.rt}</td>
                <td className="px-4 py-3">{formatCurrency(anggota.saldo)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      anggota.status === 'aktif'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {anggota.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditData(anggota);
                        setShowModal(true);
                      }}
                      disabled={isMutating}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded disabled:opacity-50"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Hapus anggota ini?')) {
                          deleteMutation.mutate(anggota.id);
                        }
                      }}
                      disabled={isMutating}
                      className="p-1 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">
              {editData ? 'Edit' : 'Tambah'} Anggota
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                if (editData?.id) {
                  updateMutation.mutate({
                    id: editData.id,
                    data: {
                      nama: formData.get('nama') as string,
                      email: formData.get('email') as string,
                      no_kk: formData.get('no_kk') as string,
                      no_hp: formData.get('no_hp') as string,
                      alamat: formData.get('alamat') as string,
                      rw: formData.get('rw') as string,
                      rt: formData.get('rt') as string,
                      status: (formData.get('status') as string || 'aktif') as 'aktif' | 'nonaktif',
                    },
                  });
                } else {
                  createMutation.mutate({
                    nama: formData.get('nama') as string,
                    email: formData.get('email') as string,
                    no_kk: formData.get('no_kk') as string,
                    no_hp: formData.get('no_hp') as string,
                    alamat: formData.get('alamat') as string,
                    rw: formData.get('rw') as string,
                    rt: formData.get('rt') as string,
                    status: 'aktif',
                  });
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Nama</label>
                <input
                  name="nama"
                  defaultValue={editData?.nama}
                  required
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  defaultValue={editData?.email}
                  required
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">No. KK</label>
                  <input
                    name="no_kk"
                    defaultValue={editData?.no_kk}
                    required
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">No. HP</label>
                  <input
                    name="no_hp"
                    defaultValue={editData?.no_hp}
                    required
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Alamat</label>
                <input
                  name="alamat"
                  defaultValue={editData?.alamat}
                  required
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">RW</label>
                  <input
                    name="rw"
                    defaultValue={editData?.rw}
                    required
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">RT</label>
                  <input
                    name="rt"
                    defaultValue={editData?.rt}
                    required
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              {editData?.id && (
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    name="status"
                    defaultValue={editData?.status || 'aktif'}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>
              )}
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