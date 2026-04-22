import { useQuery } from '@tanstack/react-query';
import { Users, PiggyBank, HandCoins, TrendingUp } from 'lucide-react';
import { dashboardService } from '../services/api';
import { formatCurrency } from '../utils/helpers';

const stats = [
  { name: 'Total Anggota', key: 'total_anggota', icon: Users, color: 'bg-blue-500' },
  { name: 'Total Simpanan', key: 'total_simpanan', icon: PiggyBank, color: 'bg-green-500' },
  { name: 'Total Pinjaman', key: 'total_pinjaman', icon: HandCoins, color: 'bg-orange-500' },
  { name: 'SHU', key: 'total_shu', icon: TrendingUp, color: 'bg-purple-500' },
];

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getStats(),
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const statsData = data?.data || {
    total_anggota: 0,
    total_simpanan: 0,
    total_pinjaman: 0,
    total_shu: 0,
    anggota_baru_bulan_ini: 0,
    pinjaman_aktif: 0,
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.key}
            className="bg-white rounded-xl p-6 shadow-sm border"
          >
            <div className="flex items-center gap-4">
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.name}</p>
                <p className="text-xl font-bold">
                  {stat.key === 'total_anggota'
                    ? statsData[stat.key as keyof typeof statsData]
                    : formatCurrency(statsData[stat.key as keyof typeof statsData])}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="font-semibold mb-4">Anggota Baru Bulan Ini</h3>
          <p className="text-3xl font-bold text-primary">{statsData.anggota_baru_bulan_ini}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="font-semibold mb-4">Pinjaman Aktif</h3>
          <p className="text-3xl font-bold text-orange-500">{statsData.pinjaman_aktif}</p>
        </div>
      </div>
    </div>
  );
}