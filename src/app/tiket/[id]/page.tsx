'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/utils/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaTrain, FaMapMarkerAlt, FaCalendarAlt, FaMoneyBillWave, FaPrint, FaArrowLeft } from 'react-icons/fa';
import { showError, showSuccess } from '@/components/ToastNotification';

interface TiketDetail {
  id: number;
  tanggal_pembelian: string;
  pelanggan: {
    nama_penumpang: string;
    NIK: string;
    alamat: string;
    telp: string;
  };
  jadwal: {
    asal_keberangkatan: string;
    tujuan_keberangkatan: string;
    tanggal_berangkat: string;
    tanggal_kedatangan: string;
    harga: number;
    kereta: {
      nama_kereta: string;
      kelas: string;
    };
  };
  detail_pembelian: Array<{
    nama_penumpang: string;
    NIK: string;
    kursi: {
      no_kursi: string;
      gerbong: {
        nama_gerbong: string;
      };
    };
  }>;
}

function TiketDetailContent() {
  const params = useParams();
  const router = useRouter();
  const [tiket, setTiket] = useState<TiketDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTiketDetail();
  }, []);

  const fetchTiketDetail = async () => {
    try {
      const response = await api.get(`/ticket/mine/${params.id}`);
      setTiket(response.data);
    } catch (error) {
      console.error('Error fetching tiket detail:', error);
      showError('Gagal memuat detail tiket');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintNota = async () => {
    try {
      const response = await api.get(`/ticket/mine/${params.id}/nota`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `nota_tiket_${params.id}.pdf`);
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
  if (!tiket) return <div className="text-center py-12">Tiket tidak ditemukan</div>;

  const totalHarga = tiket.detail_pembelian.length * tiket.jadwal.harga;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center space-x-2 text-primary hover:text-secondary transition-colors duration-300"
      >
        <FaArrowLeft />
        <span>Kembali</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Informasi Tiket */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex justify-between items-start mb-6">
              <h1 className="text-2xl font-bold text-primary">Detail Tiket #{tiket.id}</h1>
              <button
                onClick={handlePrintNota}
                className="btn-primary flex items-center space-x-2"
              >
                <FaPrint />
                <span>Cetak Nota</span>
              </button>
            </div>

            <div className="border-b pb-4 mb-4">
              <h2 className="text-lg font-semibold mb-3">Informasi Perjalanan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500">Kereta</p>
                  <p className="font-semibold">{tiket.jadwal.kereta.nama_kereta}</p>
                  <p className="text-sm text-gray-600">{tiket.jadwal.kereta.kelas}</p>
                </div>
                <div>
                  <p className="text-gray-500">Nomor Pembelian</p>
                  <p className="font-semibold">#TKT{tiket.id.toString().padStart(6, '0')}</p>
                </div>
                <div>
                  <p className="text-gray-500">Tanggal Pembelian</p>
                  <p>{format(new Date(tiket.tanggal_pembelian), 'dd MMM yyyy HH:mm', { locale: id })}</p>
                </div>
              </div>
            </div>

            <div className="border-b pb-4 mb-4">
              <h2 className="text-lg font-semibold mb-3">Rute Perjalanan</h2>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <FaMapMarkerAlt className="text-primary" />
                  <div>
                    <p className="text-gray-500">Keberangkatan</p>
                    <p className="font-semibold">{tiket.jadwal.asal_keberangkatan}</p>
                    <p className="text-sm">{format(new Date(tiket.jadwal.tanggal_berangkat), 'dd MMM yyyy HH:mm', { locale: id })}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FaMapMarkerAlt className="text-danger" />
                  <div>
                    <p className="text-gray-500">Tujuan</p>
                    <p className="font-semibold">{tiket.jadwal.tujuan_keberangkatan}</p>
                    <p className="text-sm">{format(new Date(tiket.jadwal.tanggal_kedatangan), 'dd MMM yyyy HH:mm', { locale: id })}</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-3">Daftar Penumpang</h2>
              <div className="space-y-3">
                {tiket.detail_pembelian.map((detail, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-lg p-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div>
                        <p className="text-gray-500 text-sm">Nama Penumpang</p>
                        <p className="font-semibold">{detail.nama_penumpang}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm">NIK</p>
                        <p>{detail.NIK}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm">Gerbong</p>
                        <p>{detail.kursi.gerbong.nama_gerbong}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm">Nomor Kursi</p>
                        <p className="font-bold text-primary">{detail.kursi.no_kursi}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ringkasan Pembayaran */}
        <div>
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Ringkasan Pembayaran</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Harga per Tiket</span>
                <span>Rp {tiket.jadwal.harga.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Jumlah Tiket</span>
                <span>{tiket.detail_pembelian.length}</span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">Rp {totalHarga.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-3 bg-green-50 rounded-lg">
              <p className="text-success font-semibold text-center">✓ Pembayaran Lunas</p>
              <p className="text-gray-500 text-sm text-center mt-1">
                Tanggal: {format(new Date(tiket.tanggal_pembelian), 'dd MMM yyyy HH:mm', { locale: id })}
              </p>
            </div>

            <Link href="/jadwal" className="btn-primary w-full mt-4 text-center block">
              Pesan Tiket Lagi
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TiketDetailPage() {
  return (
    <ProtectedRoute>
      <TiketDetailContent />
    </ProtectedRoute>
  );
}