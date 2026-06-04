'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/utils/api';
import { isAuthenticated } from '@/utils/auth';
import LoadingSpinner from '@/components/LoadingSpinner';
import SeatMap from '@/components/SeatMap';
import { showError } from '@/components/ToastNotification';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaTrain, FaMapMarkerAlt, FaCalendarAlt, FaMoneyBillWave, FaChair } from 'react-icons/fa';

interface JadwalDetail {
  id: number;
  asal_keberangkatan: string;
  tujuan_keberangkatan: string;
  tanggal_berangkat: string;
  tanggal_kedatangan: string;
  harga: number;
  kereta: {
    id: number;
    nama_kereta: string;
    kelas: string;
    deskripsi: string;
  };
  kursi_tersedia: Array<{
    id: number;
    no_kursi: string;
    gerbong: {
      nama_gerbong: string;
    };
  }>;
}

export default function JadwalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [jadwal, setJadwal] = useState<JadwalDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);

  useEffect(() => {
    fetchJadwalDetail();
  }, []);

  const fetchJadwalDetail = async () => {
    try {
      const response = await api.get(`/jadwal/${params.id}`);
      setJadwal(response.data);
    } catch (error) {
      console.error('Error fetching jadwal detail:', error);
      showError('Gagal memuat detail jadwal');
    } finally {
      setLoading(false);
    }
  };

  const handleSeatSelect = (seatId: number, seatNumber: string) => {
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(id => id !== seatId));
    } else {
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const handleBookTicket = () => {
    if (!isAuthenticated()) {
      showError('Silakan login terlebih dahulu');
      router.push('/login');
      return;
    }

    if (selectedSeats.length === 0) {
      showError('Pilih kursi terlebih dahulu');
      return;
    }

    router.push(`/tiket/pesan/${params.id}?seats=${selectedSeats.join(',')}`);
  };

  if (loading) return <LoadingSpinner />;
  if (!jadwal) return <div className="text-center py-12">Jadwal tidak ditemukan</div>;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Jadwal Info */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Detail Perjalanan</h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <FaTrain className="text-primary text-xl" />
              <div>
                <p className="text-gray-500">Kereta</p>
                <p className="font-semibold">{jadwal.kereta.nama_kereta}</p>
                <p className="text-sm text-gray-600">{jadwal.kereta.kelas}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <FaMapMarkerAlt className="text-primary text-xl" />
              <div>
                <p className="text-gray-500">Rute</p>
                <p className="font-semibold">{jadwal.asal_keberangkatan} → {jadwal.tujuan_keberangkatan}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <FaCalendarAlt className="text-primary text-xl" />
              <div>
                <p className="text-gray-500">Waktu Keberangkatan</p>
                <p className="font-semibold">{format(new Date(jadwal.tanggal_berangkat), 'dd MMM yyyy HH:mm', { locale: id })}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <FaCalendarAlt className="text-primary text-xl" />
              <div>
                <p className="text-gray-500">Waktu Kedatangan</p>
                <p className="font-semibold">{format(new Date(jadwal.tanggal_kedatangan), 'dd MMM yyyy HH:mm', { locale: id })}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <FaMoneyBillWave className="text-primary text-xl" />
              <div>
                <p className="text-gray-500">Harga per Tiket</p>
                <p className="font-bold text-2xl text-primary">Rp {jadwal.harga.toLocaleString('id-ID')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Seat Selection */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
            <FaChair />
            <span>Pilih Kursi</span>
          </h2>
          <SeatMap
            seats={jadwal.kursi_tersedia.map(kursi => ({
              ...kursi,
              isAvailable: true,
            }))}
            onSeatSelect={handleSeatSelect}
            selectedSeats={selectedSeats}
          />
          <div className="mt-6">
            <div className="mb-4">
              <p className="text-gray-600">Kursi yang dipilih: {selectedSeats.length}</p>
              <p className="text-lg font-bold">
                Total: Rp {(selectedSeats.length * jadwal.harga).toLocaleString('id-ID')}
              </p>
            </div>
            <button onClick={handleBookTicket} className="btn-primary w-full">
              Lanjutkan Pemesanan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}