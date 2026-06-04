'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaTrain, FaUser, FaTicketAlt, FaCalendarAlt, FaSignOutAlt, FaSignInAlt, FaUserPlus, FaTachometerAlt } from 'react-icons/fa';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // State untuk auth - langsung dari localStorage
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState('');

  // Cek auth setiap kali component di-render
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    console.log('🔍 Navbar checkAuth - Token:', token ? 'ADA' : 'TIDAK');
    console.log('🔍 Navbar checkAuth - User:', userStr);
    
    if (token && userStr) {
      setIsAuthenticated(true);
      try {
        const user = JSON.parse(userStr);
        setIsAdmin(user.role === 'ADMIN');
        setUsername(user.username);
        console.log('🔍 Navbar - User role:', user.role);
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    } else {
      setIsAuthenticated(false);
      setIsAdmin(false);
      setUsername('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setIsAdmin(false);
    router.push('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-center space-x-2 text-xl font-bold hover:text-blue-200 transition-colors duration-300">
            <FaTrain className="text-2xl" />
            <span>TrainTick</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-6">
            <Link href="/dashboard" className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
              <FaTachometerAlt />
              <span>Dashboard</span>
            </Link>
            <Link href="/jadwal" className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
              <FaCalendarAlt />
              <span>Jadwal</span>
            </Link>
            {isAuthenticated && (
              <Link href="/riwayat" className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
                <FaTicketAlt />
                <span>Tiket Saya</span>
              </Link>
            )}
            {isAdmin && (
              <div className="relative group">
                <button className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
                  <FaUser />
                  <span>Admin ▼</span>
                </button>
                <div className="absolute hidden group-hover:block bg-white text-gray-800 rounded-lg shadow-lg mt-2 w-48 z-10">
                  <Link href="/admin/kereta" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Manajemen Kereta</Link>
                  <Link href="/admin/gerbong" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Manajemen Gerbong</Link>
                  <Link href="/admin/kursi" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Manajemen Kursi</Link>
                  <Link href="/admin/jadwal" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Manajemen Jadwal</Link>
                  <Link href="/admin/pelanggan" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Manajemen Pelanggan</Link>
                  <Link href="/admin/petugas" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Manajemen Petugas</Link>
                  <Link href="/admin/transaksi" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Transaksi</Link>
                  <Link href="/admin/laporan" className="block px-4 py-2 hover:bg-gray-100 transition-colors">Laporan</Link>
                </div>
              </div>
            )}
          </div>

          <div className="hidden md:flex space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link href="/profile" className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
                  <FaUser />
                  <span>{username || 'User'}</span>
                </Link>
                <button onClick={handleLogout} className="hover:text-red-300 transition-colors duration-300 flex items-center space-x-1">
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <Link href="/login" className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
                  <FaSignInAlt />
                  <span>Login</span>
                </Link>
                <Link href="/register" className="hover:text-blue-200 transition-colors duration-300 flex items-center space-x-1">
                  <FaUserPlus />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden text-2xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            ☰
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/dashboard" className="block py-2 hover:text-blue-200 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Dashboard</Link>
            <Link href="/jadwal" className="block py-2 hover:text-blue-200 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Jadwal</Link>
            {isAuthenticated && (
              <Link href="/riwayat" className="block py-2 hover:text-blue-200 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Tiket Saya</Link>
            )}
            {isAdmin && (
              <>
                <div className="pt-2 pb-1 text-sm text-blue-200">--- ADMIN ---</div>
                <Link href="/admin/kereta" className="block py-2 hover:text-blue-200 transition-colors pl-4" onClick={() => setIsMobileMenuOpen(false)}>Kereta</Link>
                <Link href="/admin/gerbong" className="block py-2 hover:text-blue-200 transition-colors pl-4" onClick={() => setIsMobileMenuOpen(false)}>Gerbong</Link>
                <Link href="/admin/kursi" className="block py-2 hover:text-blue-200 transition-colors pl-4" onClick={() => setIsMobileMenuOpen(false)}>Kursi</Link>
                <Link href="/admin/jadwal" className="block py-2 hover:text-blue-200 transition-colors pl-4" onClick={() => setIsMobileMenuOpen(false)}>Jadwal</Link>
                <Link href="/admin/transaksi" className="block py-2 hover:text-blue-200 transition-colors pl-4" onClick={() => setIsMobileMenuOpen(false)}>Transaksi</Link>
                <Link href="/admin/laporan" className="block py-2 hover:text-blue-200 transition-colors pl-4" onClick={() => setIsMobileMenuOpen(false)}>Laporan</Link>
              </>
            )}
            {isAuthenticated ? (
              <>
                <Link href="/profile" className="block py-2 hover:text-blue-200 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Profile</Link>
                <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 hover:text-red-300 transition-colors">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 hover:text-blue-200 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
                <Link href="/register" className="block py-2 hover:text-blue-200 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}