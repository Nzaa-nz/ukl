'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { FaCalendarAlt, FaTicketAlt, FaMoneyBillWave, FaChartLine } from 'react-icons/fa';

interface DashboardStats {
  totalJadwal: number;
  totalTiketTerjual: number;
  totalPendapatan: number;
}

export default function DashboardPage() {
  const { user, isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalJadwal: 0,
    totalTiketTerjual: 0,
    totalPendapatan: 0,
  });
  const [loading, setLoading] = useState(true);
  const [userTickets, setUserTickets] = useState<any[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      // Fetch jadwal count
      const jadwalRes = await fetch('http://localhost:3000/api/jadwal');
      const jadwalData = await jadwalRes.json();
      
      const token = localStorage.getItem('token');
      
      if (isAdmin) {
        // ADMIN: Fetch semua data
        try {
          const tiketRes = await fetch('http://localhost:3000/api/ticket', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (tiketRes.ok) {
            const tiketData = await tiketRes.json();
            
            let totalTiket = 0;
            let totalPendapatan = 0;
            
            for (const t of tiketData) {
              const detailCount = t.details?.length || 0;
              totalTiket += detailCount;
              totalPendapatan += (t.jadwal?.harga || 0) * detailCount;
            }
            
            setStats({
              totalJadwal: jadwalData.length || 0,
              totalTiketTerjual: totalTiket,
              totalPendapatan: totalPendapatan,
            });
          }
        } catch (err) {
          console.error('Error admin fetch:', err);
        }
      } else {
        // PENUMPANG: Hanya fetch tiket sendiri
        try {
          const tiketRes = await fetch('http://localhost:3000/api/ticket/mine', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (tiketRes.ok) {
            const tiketData = await tiketRes.json();
            setUserTickets(tiketData);
            
            let totalTiket = 0;
            let totalPendapatan = 0;
            
            for (const t of tiketData) {
              const detailCount = t.details?.length || 0;
              totalTiket += detailCount;
              totalPendapatan += (t.jadwal?.harga || 0) * detailCount;
            }
            
            setStats({
              totalJadwal: jadwalData.length || 0,
              totalTiketTerjual: totalTiket,
              totalPendapatan: totalPendapatan,
            });
          }
        } catch (err) {
          console.error('Error user fetch:', err);
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Selamat Datang di TrainTick</h1>
          <p className="text-xl text-gray-600 mb-8">Platform pemesanan tiket kereta online terpercaya</p>
          <div className="space-x-4">
            <Link href="/login" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
              Login
            </Link>
            <Link href="/register" className="inline-block bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600 mb-8">
          Selamat datang kembali, <span className="font-semibold">{user?.username}</span>!
        </p>

        {/* Stats Cards - Hanya untuk ADMIN yang lihat Total Pendapatan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm opacity-90">Total Jadwal</p>
                <p className="text-3xl font-bold">{stats.totalJadwal}</p>
              </div>
              <FaCalendarAlt className="text-4xl opacity-50" />
            </div>
            <Link href="/jadwal" className="text-sm opacity-90 hover:opacity-100 mt-2 inline-block">
              Lihat Jadwal →
            </Link>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm opacity-90">
                  {isAdmin ? 'Total Tiket Terjual' : 'Tiket Saya'}
                </p>
                <p className="text-3xl font-bold">{stats.totalTiketTerjual}</p>
              </div>
              <FaTicketAlt className="text-4xl opacity-50" />
            </div>
            <Link href={isAdmin ? "/admin/transaksi" : "/riwayat"} className="text-sm opacity-90 hover:opacity-100 mt-2 inline-block">
              {isAdmin ? 'Lihat Semua Transaksi →' : 'Lihat Riwayat →'}
            </Link>
          </div>
        </div>

        {/* Total Pendapatan - HANYA UNTUK ADMIN */}
        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-8">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm opacity-90">Total Pendapatan (Keseluruhan)</p>
                  <p className="text-3xl font-bold">Rp {stats.totalPendapatan.toLocaleString('id-ID')}</p>
                </div>
                <FaMoneyBillWave className="text-4xl opacity-50" />
              </div>
              <Link href="/admin/laporan" className="text-sm opacity-90 hover:opacity-100 mt-2 inline-block">
                Lihat Laporan Lengkap →
              </Link>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Aksi Cepat</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link href="/jadwal" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-center hover:bg-blue-700">
                Cari Tiket
              </Link>
              <Link href={isAdmin ? "/admin/transaksi" : "/riwayat"} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-center hover:bg-gray-700">
                {isAdmin ? 'Lihat Transaksi' : 'Riwayat Tiket'}
              </Link>
              {isAdmin && (
                <>
                  <Link href="/admin/kereta" className="bg-gray-600 text-white px-4 py-2 rounded-lg text-center hover:bg-gray-700">
                    Kelola Kereta
                  </Link>
                  <Link href="/admin/jadwal" className="bg-gray-600 text-white px-4 py-2 rounded-lg text-center hover:bg-gray-700">
                    Kelola Jadwal
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Informasi</h2>
            <div className="space-y-2">
              <p className="text-gray-600">✅ Login sebagai: <span className="font-semibold">{user?.role === 'ADMIN' ? 'Administrator' : 'Penumpang'}</span></p>
              <p className="text-gray-600">✅ Sistem siap digunakan</p>
              <p className="text-gray-600">✅ Silakan cari jadwal dan pesan tiket</p>
              {!isAdmin && userTickets.length === 0 && (
                <p className="text-yellow-600">⚠️ Anda belum memiliki tiket. Yuk pesan tiket sekarang!</p>
              )}
            </div>
          </div>
        </div>

        {/* Admin Menu - HANYA UNTUK ADMIN */}
        {isAdmin && (
          <div className="mt-8 bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Menu Admin</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <Link href="/admin/kereta" className="bg-gray-100 p-3 rounded-lg text-center hover:bg-gray-200 transition">
                🚂 Kereta
              </Link>
              <Link href="/admin/gerbong" className="bg-gray-100 p-3 rounded-lg text-center hover:bg-gray-200 transition">
                🚃 Gerbong
              </Link>
              <Link href="/admin/kursi" className="bg-gray-100 p-3 rounded-lg text-center hover:bg-gray-200 transition">
                💺 Kursi
              </Link>
              <Link href="/admin/jadwal" className="bg-gray-100 p-3 rounded-lg text-center hover:bg-gray-200 transition">
                📅 Jadwal
              </Link>
              <Link href="/admin/transaksi" className="bg-gray-100 p-3 rounded-lg text-center hover:bg-gray-200 transition">
                💰 Transaksi
              </Link>
              <Link href="/admin/laporan" className="bg-gray-100 p-3 rounded-lg text-center hover:bg-gray-200 transition">
                📊 Laporan
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}