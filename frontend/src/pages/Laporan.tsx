import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { transaksiService } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';

export default function Laporan() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [kategori, setKategori] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['transaksi', startDate, endDate, kategori],
    queryFn: () =>
      transaksiService.getAll({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        kategori: kategori || undefined,
      }),
  });

  const transaksiList = data?.data || [];
  const totalDebit = transaksiList.filter((t) => t.jenis === 'debit').reduce((sum, t) => sum + t.jumlah, 0);
  const totalKredit = transaksiList.filter((t) => t.jenis === 'kredit').reduce((sum, t) => sum + t.jumlah, 0);

  const exportCSV = () => {
    const headers = ['Tanggal', 'Anggota', 'Jenis', 'Kategori', 'Jumlah', 'Keterangan'];
    const rows = transaksiList.map((t) => [
      formatDate(t.tgl_transaksi),
      t.anggota_id,
      t.jenis,
      t.kategori,
      t.jumlah.toString(),
      t.keterangan,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-${startDate}-${endDate}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Laporan</h2>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Tanggal Mulai</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tanggal Selesai</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Kategori</label>
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Semua</option>
            <option value="simpanan">Simpanan</option>
            <option value="pinjaman">Pinjaman</option>
            <option value="SHU">SHU</option>
            <option value="operasional">Operasional</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Total Debit</p>
          <p className="text-2xl font-bold text-green-500">{formatCurrency(totalDebit)}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Total Kredit</p>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(totalKredit)}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <p className="text-sm text-gray-500">Saldo</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(totalDebit - totalKredit)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Tanggal</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Jenis</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Kategori</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Jumlah</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center">
                  Loading...
                </td>
              </tr>
            ) : transaksiList.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Tidak ada data
                </td>
              </tr>
            ) : (
              transaksiList
                .sort((a, b) => new Date(b.tgl_transaksi).getTime() - new Date(a.tgl_transaksi).getTime())
                .map((transaksi) => (
                  <tr key={transaksi.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{formatDate(transaksi.tgl_transaksi)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          transaksi.jenis === 'debit'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {transaksi.jenis}
                      </span>
                    </td>
                    <td className="px-4 py-3">{transaksi.kategori}</td>
                    <td className="px-4 py-3 font-medium">
                      {transaksi.jenis === 'debit' ? '+' : '-'}
                      {formatCurrency(transaksi.jumlah)}
                    </td>
                    <td className="px-4 py-3">{transaksi.keterangan}</td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}