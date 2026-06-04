'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/utils/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaTicketAlt, FaTrain, FaCalendarAlt, FaMapMarkerAlt, FaPrint } from 'react-icons/fa';
import { showError, showSuccess } from '@/components/ToastNotification';

interface Tiket {
  id: number;
  tanggal_pembelian: string;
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

function TiketContent() {
  const [tikets, setTikets] = useState<Tiket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTikets();
  }, []);

  const fetchTikets = async () => {
    try {
      const response = await api.get('/ticket/mine');
      setTikets(response.data);
    } catch (error) {
      console.error('Error fetching tikets:', error);
      showError('Gagal memuat data tiket');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintNota = async (id: number) => {
    try {
      const response = await api.get(`/ticket/mine/${id}/nota`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `nota_tiket_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showSuccess('Nota berhasil diunduh');
    } catch (error) {
      console.error('Error printing nota:', error);
      showError('Gagal mengunduh nota');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 text-center">Tiket Saya</h1>
      
      {tikets.length === 0 ? (
        <div className="text-center py-12">
          <FaTicketAlt className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Belum ada tiket yang dipesan</p>
          <Link href="/jadwal" className="btn-primary inline-block mt-4">
            Cari Tiket Sekarang
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {tikets.map((tiket) => (
            <div key={tiket.id} className="card hover:-translate-y-1 transition-all duration-300">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-3">
                    <FaTrain className="text-primary" />
                    <h3 className="text-xl font-semibold">{tiket.jadwal.kereta.nama_kereta}</h3>
                    <span className="text-xs text-gray-500">
                      {format(new Date(tiket.tanggal_pembelian), 'dd MMM yyyy', { locale: id })}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-gray-600">
                    <div className="flex items-center space-x-2">
                      <FaMapMarkerAlt className="text-secondary" />
                      <span>{tiket.jadwal.asal_keberangkatan} → {tiket.jadwal.tujuan_keberangkatan}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaCalendarAlt className="text-secondary" />
                      <span>{format(new Date(tiket.jadwal.tanggal_berangkat), 'dd MMM yyyy HH:mm', { locale: id })}</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="font-semibold text-sm">Penumpang:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {tiket.detail_pembelian.map((detail, idx) => (
                        <span key={idx} className="bg-gray-100 px-2 py-1 rounded text-sm">
                          {detail.nama_penumpang} (Kursi {detail.kursi.no_kursi})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 lg:mt-0 flex space-x-3">
                  <Link
                    href={`/tiket/${tiket.id}`}
                    className="btn-secondary inline-flex items-center space-x-1 text-sm"
                  >
                    <span>Detail</span>
                  </Link>
                  <button
                    onClick={() => handlePrintNota(tiket.id)}
                    className="btn-primary inline-flex items-center space-x-1 text-sm"
                  >
                    <FaPrint />
                    <span>Cetak Nota</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TiketPage() {
  return (
    <ProtectedRoute>
      <TiketContent />
    </ProtectedRoute>
  );
}