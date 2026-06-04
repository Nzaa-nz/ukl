'use client';

import Link from 'next/link';
import { FaTrain, FaTicketAlt, FaUserFriends, FaShieldAlt } from 'react-icons/fa';

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4 animate-slide-up">RailyTick</h1>
          <p className="text-xl mb-8 animate-slide-up">Pemesanan Tiket Kereta Online Mudah dan Cepat</p>
          <Link href="/jadwal" className="inline-block bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105">
            Cari Tiket Sekarang
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Layanan Kami</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="card text-center group hover:-translate-y-2 transition-all duration-300">
            <FaTrain className="text-5xl text-primary mx-auto mb-4 group-hover:scale-110 transition-transform duration-300" />
            <h3 className="text-xl font-semibold mb-2">Jadwal Lengkap</h3>
            <p className="text-gray-600">Informasi jadwal kereta terkini dan akurat</p>
          </div>
          <div className="card text-center group hover:-translate-y-2 transition-all duration-300">
            <FaTicketAlt className="text-5xl text-primary mx-auto mb-4 group-hover:scale-110 transition-transform duration-300" />
            <h3 className="text-xl font-semibold mb-2">Pesan Tiket</h3>
            <p className="text-gray-600">Pemesanan tiket online 24 jam</p>
          </div>
          <div className="card text-center group hover:-translate-y-2 transition-all duration-300">
            <FaUserFriends className="text-5xl text-primary mx-auto mb-4 group-hover:scale-110 transition-transform duration-300" />
            <h3 className="text-xl font-semibold mb-2">Pelayanan Terbaik</h3>
            <p className="text-gray-600">Customer service siap membantu Anda</p>
          </div>
          <div className="card text-center group hover:-translate-y-2 transition-all duration-300">
            <FaShieldAlt className="text-5xl text-primary mx-auto mb-4 group-hover:scale-110 transition-transform duration-300" />
            <h3 className="text-xl font-semibold mb-2">Aman & Terpercaya</h3>
            <p className="text-gray-600">Transaksi aman dan data terjamin</p>
          </div>
        </div>
      </div>
    </div>
  );
}