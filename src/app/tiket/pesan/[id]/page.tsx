'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import api from '@/utils/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaUser, FaIdCard, FaChair, FaMoneyBillWave } from 'react-icons/fa';

interface JadwalInfo {
  id: number;
  asal_keberangkatan: string;
  tujuan_keberangkatan: string;
  tanggal_berangkat: string;
  harga: number;
  kereta: {
    nama_kereta: string;
    kelas: string;
  };
}

interface PassengerDetail {
  NIK: string;
  nama_penumpang: string;
}

function PesanTiketContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [jadwal, setJadwal] = useState<JadwalInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [passengers, setPassengers] = useState<PassengerDetail[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [seatIds, setSeatIds] = useState<number[]>([]);

  useEffect(() => {
    fetchJadwal();
    const seatsParam = searchParams.get('seats');
    if (seatsParam) {
      const seatIdArray = seatsParam.split(',').map(id => parseInt(id));
      setSeatIds(seatIdArray);
      setSelectedSeats(seatIdArray.map(() => ''));
      setPassengers(seatIdArray.map(() => ({ NIK: '', nama_penumpang: '' })));
    }
  }, []);

  const fetchJadwal = async () => {
    try {
      const response = await api.get(`/jadwal/${params.id}`);
      setJadwal(response.data);
    } catch (error) {
      console.error('Error fetching jadwal:', error);
      showError('Gagal memuat data jadwal');
    } finally {
      setLoading(false);
    }
  };

  const handlePassengerChange = (index: number, field: keyof PassengerDetail, value: string) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    for (const passenger of passengers) {
      if (!passenger.NIK || !passenger.nama_penumpang) {
        showError('Semua data penumpang harus diisi');
        return;
      }
      if (passenger.NIK.length < 16) {
        showError('NIK harus 16 digit');
        return;
      }
    }

    const loadingId = showLoading('Memproses pemesanan...');

    try {
      const ticketData = {
        jadwalId: parseInt(params.id as string),
        detail_pembelian: passengers.map((passenger, index) => ({
          NIK: passenger.NIK,
          nama_penumpang: passenger.nama_penumpang,
          kursiId: seatIds[index],
        })),
      };

      await api.post('/ticket', ticketData);
      showSuccess('Pemesanan tiket berhasil!');
      setTimeout(() => router.push('/tiket'), 1500);
    } catch (error: any) {
      showError(error.response?.data?.message || 'Pemesanan gagal');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!jadwal) return <div className="text-center py-12">Data tidak ditemukan</div>;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 text-center">Pemesanan Tiket</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Informasi Jadwal */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Detail Perjalanan</h2>
            <div className="space-y-3">
              <p><strong>Kereta:</strong> {jadwal.kereta.nama_kereta} ({jadwal.kereta.kelas})</p>
              <p><strong>Rute:</strong> {jadwal.asal_keberangkatan} → {jadwal.tujuan_keberangkatan}</p>
              <p><strong>Tanggal:</strong> {new Date(jadwal.tanggal_berangkat).toLocaleDateString('id-ID')}</p>
              <p><strong>Jumlah Tiket:</strong> {passengers.length}</p>
              <div className="pt-3 border-t">
                <p className="text-gray-600">Harga per tiket</p>
                <p className="text-2xl font-bold text-primary">
                  Rp {jadwal.harga.toLocaleString('id-ID')}
                </p>
                <p className="text-gray-600 mt-2">Total yang harus dibayar</p>
                <p className="text-3xl font-bold text-success">
                  Rp {(passengers.length * jadwal.harga).toLocaleString('id-ID')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Data Penumpang */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {passengers.map((passenger, index) => (
              <div key={index} className="card">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <FaUser className="text-primary" />
                  <span>Penumpang {index + 1}</span>
                  <span className="text-sm text-gray-500">
                    <FaChair className="inline mr-1" />
                    Kursi: {selectedSeats[index] || 'Memuat...'}
                  </span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      NIK (16 digit)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaIdCard className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={16}
                        pattern="[0-9]{16}"
                        className="input-field pl-10"
                        placeholder="Masukkan NIK 16 digit"
                        value={passenger.NIK}
                        onChange={(e) => handlePassengerChange(index, 'NIK', e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaUser className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        required
                        className="input-field pl-10"
                        placeholder="Masukkan nama lengkap"
                        value={passenger.nama_penumpang}
                        onChange={(e) => handlePassengerChange(index, 'nama_penumpang', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn-secondary"
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn-primary flex items-center space-x-2"
              >
                <FaMoneyBillWave />
                <span>Bayar Sekarang</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function PesanTiketPage() {
  return (
    <ProtectedRoute>
      <PesanTiketContent />
    </ProtectedRoute>
  );
}