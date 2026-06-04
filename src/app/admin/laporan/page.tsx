'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showError } from '@/components/ToastNotification';
import { FaFileExcel, FaChartLine, FaCalendarAlt } from 'react-icons/fa';

interface RekapData {
  bulan: string;
  total_pendapatan: number;
  jumlah_transaksi: number;
}

function LaporanContent() {
  const [rekap, setRekap] = useState<RekapData[]>([]);
  const [loading, setLoading] = useState(true);
  const [tahun, setTahun] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchRekap();
  }, [tahun]);

  const fetchRekap = async () => {
    setLoading(true);
    try {
      const response = await api.get('/ticket/rekap/pemasukan');
      setRekap(response.data);
    } catch (error) {
      console.error('Error fetching rekap:', error);
      showError('Gagal memuat data laporan');
    } finally {
      setLoading(false);
    }
  };

  const totalPendapatan = rekap.reduce((sum, item) => sum + item.total_pendapatan, 0);
  const totalTransaksi = rekap.reduce((sum, item) => sum + item.jumlah_transaksi, 0);
  const rataRataPerTransaksi = totalTransaksi > 0 ? totalPendapatan / totalTransaksi : 0;

  const maxPendapatan = Math.max(...rekap.map(item => item.total_pendapatan), 0);
  const bulanTerbaik = rekap.find(item => item.total_pendapatan === maxPendapatan);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 text-center">Laporan Keuangan</h1>

      {/* Year Selector */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <select
            className="input-field pl-10 w-48"
            value={tahun}
            onChange={(e) => setTahun(parseInt(e.target.value))}
          >
            <option value={2023}>2023</option>
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-r from-primary to-secondary text-white transform hover:scale-105 transition-all duration-300">
          <h3 className="text-sm opacity-90">Total Pendapatan</h3>
          <p className="text-3xl font-bold mt-2">Rp {totalPendapatan.toLocaleString('id-ID')}</p>
        </div>
        <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white transform hover:scale-105 transition-all duration-300">
          <h3 className="text-sm opacity-90">Total Tiket Terjual</h3>
          <p className="text-3xl font-bold mt-2">{totalTransaksi}</p>
        </div>
        <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white transform hover:scale-105 transition-all duration-300">
          <h3 className="text-sm opacity-90">Rata-rata per Tiket</h3>
          <p className="text-3xl font-bold mt-2">Rp {Math.round(rataRataPerTransaksi).toLocaleString('id-ID')}</p>
        </div>
        <div className="card bg-gradient-to-r from-orange-500 to-orange-600 text-white transform hover:scale-105 transition-all duration-300">
          <h3 className="text-sm opacity-90">Bulan Terbaik</h3>
          <p className="text-xl font-bold mt-2">{bulanTerbaik?.bulan || '-'}</p>
          <p className="text-sm">Rp {bulanTerbaik?.total_pendapatan.toLocaleString('id-ID')}</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
          <FaChartLine className="text-primary" />
          <span>Grafik Pendapatan per Bulan</span>
        </h2>
        <div className="overflow-x-auto">
          <div className="min-w-[600px]">
            <div className="flex items-end space-x-2 h-64 mt-4">
              {rekap.map((item, index) => {
                const height = maxPendapatan > 0 ? (item.total_pendapatan / maxPendapatan) * 200 : 0;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="relative w-full group">
                      <div
                        className="bg-primary hover:bg-secondary transition-all duration-300 rounded-t-lg"
                        style={{ height: `${height}px` }}
                      >
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                          Rp {item.total_pendapatan.toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm mt-2 font-semibold">{item.bulan}</p>
                    <p className="text-xs text-gray-500">{item.jumlah_transaksi} tiket</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Detail Pendapatan per Bulan</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-primary text-white">
                <th className="px-6 py-3 text-left rounded-tl-lg">Bulan</th>
                <th className="px-6 py-3 text-right">Pendapatan</th>
                <th className="px-6 py-3 text-center">Jumlah Tiket</th>
                <th className="px-6 py-3 text-right rounded-tr-lg">Rata-rata per Tiket</th>
              </tr>
            </thead>
            <tbody>
              {rekap.map((item, index) => (
                <tr
                  key={item.bulan}
                  className={`border-b hover:bg-gray-50 transition-colors duration-300 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  }`}
                >
                  <td className="px-6 py-4 font-semibold">{item.bulan}</td>
                  <td className="px-6 py-4 text-right text-primary font-semibold">
                    Rp {item.total_pendapatan.toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-4 text-center">{item.jumlah_transaksi}</td>
                  <td className="px-6 py-4 text-right">
                    Rp {item.jumlah_transaksi > 0
                      ? Math.round(item.total_pendapatan / item.jumlah_transaksi).toLocaleString('id-ID')
                      : '0'}
                  </td>
                </tr>
              ))}
              {rekap.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    Belum ada data transaksi
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot className="bg-gray-100 font-semibold">
              <tr>
                <td className="px-6 py-4">Total</td>
                <td className="px-6 py-4 text-right text-primary">
                  Rp {totalPendapatan.toLocaleString('id-ID')}
                </td>
                <td className="px-6 py-4 text-center">{totalTransaksi}</td>
                <td className="px-6 py-4 text-right">
                  Rp {Math.round(rataRataPerTransaksi).toLocaleString('id-ID')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Export Button */}
      <div className="flex justify-end mt-6">
        <button
          onClick={() => {
            // Export to CSV
            const headers = ['Bulan', 'Pendapatan', 'Jumlah Tiket', 'Rata-rata per Tiket'];
            const rows = rekap.map(item => [
              item.bulan,
              item.total_pendapatan,
              item.jumlah_transaksi,
              item.jumlah_transaksi > 0 ? Math.round(item.total_pendapatan / item.jumlah_transaksi) : 0
            ]);
            
            const csvContent = [headers, ...rows]
              .map(row => row.join(','))
              .join('\n');
            
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `laporan_keuangan_${tahun}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaFileExcel />
          <span>Export ke CSV</span>
        </button>
      </div>
    </div>
  );
}

export default function LaporanPage() {
  return (
    <AdminRoute>
      <LaporanContent />
    </AdminRoute>
  );
}