'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/utils/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaSearch, FaTrain, FaMapMarkerAlt, FaCalendarAlt, FaMoneyBillWave } from 'react-icons/fa';

interface Jadwal {
  id: number;
  asal_keberangkatan: string;
  tujuan_keberangkatan: string;
  tanggal_berangkat: string;
  tanggal_kedatangan: string;
  harga: number;
  kereta: {
    nama_kereta: string;
    kelas: string;
  };
}

export default function JadwalPage() {
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    asal: '',
    tujuan: '',
    tanggal: '',
  });

  useEffect(() => {
    fetchJadwal();
  }, []);

  const fetchJadwal = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.asal) params.append('asal', filters.asal);
      if (filters.tujuan) params.append('tujuan', filters.tujuan);
      if (filters.tanggal) params.append('tanggal', filters.tanggal);
      
      const response = await api.get(`/jadwal?${params.toString()}`);
      setJadwal(response.data);
    } catch (error) {
      console.error('Error fetching jadwal:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = () => {
    fetchJadwal();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 text-center">Jadwal Kereta</h1>
      
      {/* Filter Section */}
      <div className="card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Asal</label>
            <input
              type="text"
              name="asal"
              value={filters.asal}
              onChange={handleFilterChange}
              placeholder="Kota Asal"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tujuan</label>
            <input
              type="text"
              name="tujuan"
              value={filters.tujuan}
              onChange={handleFilterChange}
              placeholder="Kota Tujuan"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
            <input
              type="date"
              name="tanggal"
              value={filters.tanggal}
              onChange={handleFilterChange}
              className="input-field"
            />
          </div>
          <div className="flex items-end">
            <button onClick={handleSearch} className="btn-primary w-full flex items-center justify-center space-x-2">
              <FaSearch />
              <span>Cari</span>
            </button>
          </div>
        </div>
      </div>

      {/* Jadwal List */}
      <div className="space-y-4">
        {jadwal.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Tidak ada jadwal yang ditemukan</p>
          </div>
        ) : (
          jadwal.map((item) => (
            <div key={item.id} className="card hover:-translate-y-1 transition-all duration-300">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <FaTrain className="text-primary" />
                    <h3 className="text-xl font-semibold">{item.kereta.nama_kereta}</h3>
                    <span className="bg-primary text-white text-xs px-2 py-1 rounded">{item.kereta.kelas}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-600">
                    <div className="flex items-center space-x-2">
                      <FaMapMarkerAlt className="text-secondary" />
                      <span>{item.asal_keberangkatan} → {item.tujuan_keberangkatan}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaCalendarAlt className="text-secondary" />
                      <span>Berangkat: {format(new Date(item.tanggal_berangkat), 'dd MMM yyyy HH:mm', { locale: id })}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaMoneyBillWave className="text-success" />
                      <span className="text-lg font-bold text-primary">
                        Rp {item.harga.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
                <Link
                  href={`/jadwal/${item.id}`}
                  className="btn-primary mt-4 md:mt-0 inline-block text-center"
                >
                  Lihat Detail
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}