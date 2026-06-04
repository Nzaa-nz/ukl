'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaPrint, FaSearch, FaEye } from 'react-icons/fa';
import { showSuccess, showError } from '@/components/ToastNotification';

interface Transaksi {
  id: number;
  tanggal_pembelian: string;
  pelanggan: {
    nama_penumpang: string;
    NIK: string;
  };
  jadwal: {
    asal_keberangkatan: string;
    tujuan_keberangkatan: string;
    tanggal_berangkat: string;
    harga: number;
    kereta: {
      nama_kereta: string;
    };
  };
  detail_pembelian: Array<{
    nama_penumpang: string;
    kursi: {
      no_kursi: string;
    };
  }>;
}

function TransaksiContent() {
  const [transaksi, setTransaksi] = useState<Transaksi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTransaksi, setSelectedTransaksi] = useState<Transaksi | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchTransaksi();
  }, []);

  const fetchTransaksi = async () => {
    try {
      const response = await api.get('/ticket');
      setTransaksi(response.data);
    } catch (error) {
      console.error('Error fetching transaksi:', error);
      showError('Gagal memuat data transaksi');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintNota = async (id: number) => {
    try {
      const response = await api.get(`/ticket/${id}/nota`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `nota_transaksi_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showSuccess('Nota berhasil diunduh');
    } catch (error) {
      console.error('Error printing nota:', error);
      showError('Gagal mengunduh nota');
    }
  };

  const handleViewDetail = (item: Transaksi) => {
    setSelectedTransaksi(item);
    setIsModalOpen(true);
  };

  const filteredTransaksi = transaksi.filter(t =>
    t.pelanggan.nama_penumpang.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toString().includes(search)
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 text-center">Manajemen Transaksi</h1>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Cari berdasarkan nama atau ID transaksi..."
            className="input-field pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <p className="text-sm opacity-90">Total Transaksi</p>
          <p className="text-3xl font-bold">{transaksi.length}</p>
        </div>
        <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
          <p className="text-sm opacity-90">Total Tiket Terjual</p>
          <p className="text-3xl font-bold">
            {transaksi.reduce((sum, t) => sum + t.detail_pembelian.length, 0)}
          </p>
        </div>
        <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <p className="text-sm opacity-90">Total Pendapatan</p>
          <p className="text-3xl font-bold">
            Rp {transaksi.reduce((sum, t) => sum + (t.detail_pembelian.length * t.jadwal.harga), 0).toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Transaksi List */}
      <div className="space-y-4">
        {filteredTransaksi.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada transaksi ditemukan</p>
          </div>
        ) : (
          filteredTransaksi.map((item) => (
            <div key={item.id} className="card hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-4">
                <div>
                  <h3 className="text-xl font-bold text-primary">Transaksi #{item.id.toString().padStart(6, '0')}</h3>
                  <p className="text-sm text-gray-500">
                    {format(new Date(item.tanggal_pembelian), 'dd MMMM yyyy HH:mm', { locale: id })}
                  </p>
                </div>
                <div className="flex space-x-2 mt-3 lg:mt-0">
                  <button
                    onClick={() => handleViewDetail(item)}
                    className="btn-secondary flex items-center space-x-1 text-sm"
                  >
                    <FaEye />
                    <span>Detail</span>
                  </button>
                  <button
                    onClick={() => handlePrintNota(item.id)}
                    className="btn-primary flex items-center space-x-1 text-sm"
                  >
                    <FaPrint />
                    <span>Cetak Nota</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Pembeli</p>
                  <p className="font-semibold">{item.pelanggan.nama_penumpang}</p>
                  <p className="text-sm text-gray-600">NIK: {item.pelanggan.NIK}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Perjalanan</p>
                  <p className="font-semibold">{item.jadwal.kereta.nama_kereta}</p>
                  <p className="text-sm">{item.jadwal.asal_keberangkatan} → {item.jadwal.tujuan_keberangkatan}</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-gray-500 text-sm">Jumlah Tiket</p>
                    <p className="font-bold text-lg">{item.detail_pembelian.length}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">Total Harga</p>
                    <p className="font-bold text-xl text-primary">
                      Rp {(item.detail_pembelian.length * item.jadwal.harga).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {isModalOpen && selectedTransaksi && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-primary">
                Detail Transaksi #{selectedTransaksi.id.toString().padStart(6, '0')}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Informasi Pembeli</h3>
                <p><span className="text-gray-600">Nama:</span> {selectedTransaksi.pelanggan.nama_penumpang}</p>
                <p><span className="text-gray-600">NIK:</span> {selectedTransaksi.pelanggan.NIK}</p>
                <p><span className="text-gray-600">Tanggal Pembelian:</span> {format(new Date(selectedTransaksi.tanggal_pembelian), 'dd MMMM yyyy HH:mm', { locale: id })}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Informasi Perjalanan</h3>
                <p><span className="text-gray-600">Kereta:</span> {selectedTransaksi.jadwal.kereta.nama_kereta}</p>
                <p><span className="text-gray-600">Rute:</span> {selectedTransaksi.jadwal.asal_keberangkatan} → {selectedTransaksi.jadwal.tujuan_keberangkatan}</p>
                <p><span className="text-gray-600">Tanggal Berangkat:</span> {format(new Date(selectedTransaksi.jadwal.tanggal_berangkat), 'dd MMMM yyyy HH:mm', { locale: id })}</p>
                <p><span className="text-gray-600">Harga per Tiket:</span> Rp {selectedTransaksi.jadwal.harga.toLocaleString('id-ID')}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Daftar Penumpang</h3>
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">No</th>
                      <th className="text-left py-2">Nama Penumpang</th>
                      <th className="text-left py-2">Nomor Kursi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTransaksi.detail_pembelian.map((detail, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-2">{idx + 1}</td>
                        <td className="py-2">{detail.nama_penumpang}</td>
                        <td className="py-2">{detail.kursi.no_kursi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-primary text-white p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total Pembayaran</span>
                  <span className="text-2xl font-bold">
                    Rp {(selectedTransaksi.detail_pembelian.length * selectedTransaksi.jadwal.harga).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => handlePrintNota(selectedTransaksi.id)}
                className="btn-primary flex items-center space-x-2"
              >
                <FaPrint />
                <span>Cetak Nota</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TransaksiPage() {
  return (
    <AdminRoute>
      <TransaksiContent />
    </AdminRoute>
  );
}