'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import SeatMap from '@/components/SeatMap';
import { Jadwal, Kursi } from '@/types';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FiMapPin, FiCalendar, FiClock, FiDollarSign, FiUser, FiCreditCard, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PemesananPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jadwalId = searchParams.get('jadwalId');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [jadwal, setJadwal] = useState<Jadwal | null>(null);
  const [kursiList, setKursiList] = useState<Kursi[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [penumpangList, setPenumpangList] = useState<Array<{ NIK: string; nama_penumpang: string }>>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Silakan login terlebih dahulu');
      router.push('/login');
      return;
    }
    
    if (!jadwalId) {
      router.push('/jadwal');
      return;
    }
    
    fetchJadwalDetail();
  }, [jadwalId]);

  const fetchJadwalDetail = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:3000/api/jadwal/${jadwalId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }
      
      const data = await response.json();
      setJadwal(data);
      if (data.kursi_tersedia) {
        setKursiList(data.kursi_tersedia);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat detail jadwal');
    } finally {
      setLoading(false);
    }
  };

  // PERBAIKAN DI SINI!
  const handleSeatSelect = (seatId: number) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        // HAPUS kursi
        const newSelected = prev.filter((id) => id !== seatId);
        // Potong jumlah penumpang sesuai kursi
        setPenumpangList(newSelected.map(() => ({ NIK: '', nama_penumpang: '' })));
        return newSelected;
      } else {
        // TAMBAH kursi
        if (prev.length >= 4) {
          toast.error('Maksimal 4 kursi dalam satu pemesanan');
          return prev;
        }
        const newSelected = [...prev, seatId];
        // Tambah penumpang sesuai kursi baru
        setPenumpangList(newSelected.map(() => ({ NIK: '', nama_penumpang: '' })));
        return newSelected;
      }
    });
  };

  const handlePenumpangChange = (index: number, field: string, value: string) => {
    const updated = [...penumpangList];
    updated[index] = { ...updated[index], [field]: value };
    setPenumpangList(updated);
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Silakan login terlebih dahulu');
      router.push('/login');
      return;
    }

    if (selectedSeats.length === 0) {
      toast.error('Pilih minimal 1 kursi');
      return;
    }

    const invalidPenumpang = penumpangList.some(
      (p) => !p.NIK || !p.nama_penumpang
    );
    if (invalidPenumpang) {
      toast.error('Isi semua data penumpang');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        jadwalId: Number(jadwalId),
        penumpang: selectedSeats.map((seatId, index) => ({
          NIK: penumpangList[index].NIK,
          nama_penumpang: penumpangList[index].nama_penumpang,
          kursiId: seatId,
        })),
      };

      const response = await fetch('http://localhost:3000/api/ticket', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        toast.error('Sesi berakhir, silakan login kembali');
        return;
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Pemesanan gagal');
      }

      toast.success('Pemesanan berhasil!');
      router.push('/riwayat');
    } catch (error: any) {
      toast.error(error.message || 'Pemesanan gagal');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!jadwal) return null;

  const totalHarga = selectedSeats.length * jadwal.harga;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Pemesanan Tiket</h1>
            <p className="text-gray-600">Lengkapi data pemesanan Anda</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Info Jadwal */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FiMapPin className="text-blue-600" />
                  Detail Perjalanan
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-500 text-sm">Rute</p>
                    <p className="font-semibold">{jadwal.asal_keberangkatan} → {jadwal.tujuan_keberangkatan}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">Tanggal</p>
                    <p className="font-semibold">{format(new Date(jadwal.tanggal_berangkat), 'EEEE, dd MMMM yyyy', { locale: id })}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">Waktu</p>
                    <p className="font-semibold">{format(new Date(jadwal.tanggal_berangkat), 'HH:mm')} - {format(new Date(jadwal.tanggal_kedatangan), 'HH:mm')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">Kereta</p>
                    <p className="font-semibold">{jadwal.kereta?.nama_kereta}</p>
                  </div>
                </div>
              </div>

              {/* Seat Map */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4">Pilih Kursi (Maksimal 4 kursi)</h2>
                <SeatMap
                  seats={kursiList}
                  selectedSeats={selectedSeats}
                  onSeatSelect={handleSeatSelect}
                  maxSelect={4}
                />
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {selectedSeats.length > 0 && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FiUser className="text-green-600" />
                    Data Penumpang ({selectedSeats.length} penumpang)
                  </h2>
                  <div className="space-y-4">
                    {penumpangList.map((penumpang, index) => (
                      <div key={index} className="border-b pb-4 last:border-0">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Penumpang {index + 1} - Kursi {selectedSeats[index]}
                        </p>
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="NIK / KTP"
                            value={penumpang.NIK}
                            onChange={(e) => handlePenumpangChange(index, 'NIK', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                          <input
                            type="text"
                            placeholder="Nama Lengkap"
                            value={penumpang.nama_penumpang}
                            onChange={(e) => handlePenumpangChange(index, 'nama_penumpang', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedSeats.length > 0 && (
                <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                  <h2 className="text-lg font-semibold mb-4">Ringkasan Pembayaran</h2>
                  <div className="flex justify-between mb-2">
                    <span>Harga Tiket ({selectedSeats.length} tiket)</span>
                    <span>Rp {(jadwal.harga * selectedSeats.length).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-bold">
                    <span>Total</span>
                    <span className="text-blue-600">Rp {totalHarga.toLocaleString('id-ID')}</span>
                  </div>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg mt-4 hover:bg-blue-700 disabled:opacity-50"
                  >
                    {submitting ? 'Memproses...' : 'Konfirmasi Pemesanan'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}