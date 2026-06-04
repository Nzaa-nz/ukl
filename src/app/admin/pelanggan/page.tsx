'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaEdit, FaTrash, FaPlus, FaSearch } from 'react-icons/fa';

interface Pelanggan {
  id: number;
  NIK: string;
  nama_penumpang: string;
  alamat: string;
  telp: string;
  user: {
    username: string;
  };
}

function PelangganManagementContent() {
  const [pelanggan, setPelanggan] = useState<Pelanggan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPelanggan, setEditingPelanggan] = useState<Pelanggan | null>(null);
  const [formData, setFormData] = useState({
    NIK: '',
    nama_penumpang: '',
    alamat: '',
    telp: '',
  });

  useEffect(() => {
    fetchPelanggan();
  }, []);

  const fetchPelanggan = async () => {
    try {
      const response = await api.get('/pelanggan');
      setPelanggan(response.data);
    } catch (error) {
      console.error('Error fetching pelanggan:', error);
      showError('Gagal memuat data pelanggan');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.NIK || !formData.nama_penumpang) {
      showError('NIK dan Nama harus diisi');
      return;
    }

    const loadingId = showLoading(editingPelanggan ? 'Mengupdate...' : 'Menyimpan...');

    try {
      if (editingPelanggan) {
        await api.put(`/pelanggan/${editingPelanggan.id}`, formData);
        showSuccess('Pelanggan berhasil diupdate');
      } else {
        await api.post('/pelanggan', formData);
        showSuccess('Pelanggan berhasil ditambahkan');
      }
      setIsModalOpen(false);
      resetForm();
      fetchPelanggan();
    } catch (error: any) {
      showError(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus pelanggan ini?')) {
      const loadingId = showLoading('Menghapus...');
      try {
        await api.delete(`/pelanggan/${id}`);
        showSuccess('Pelanggan berhasil dihapus');
        fetchPelanggan();
      } catch (error: any) {
        showError(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleEdit = (item: Pelanggan) => {
    setEditingPelanggan(item);
    setFormData({
      NIK: item.NIK,
      nama_penumpang: item.nama_penumpang,
      alamat: item.alamat || '',
      telp: item.telp || '',
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingPelanggan(null);
    setFormData({
      NIK: '',
      nama_penumpang: '',
      alamat: '',
      telp: '',
    });
  };

  const filteredPelanggan = pelanggan.filter(p =>
    p.nama_penumpang.toLowerCase().includes(search.toLowerCase()) ||
    p.NIK.includes(search) ||
    p.user.username.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manajemen Pelanggan</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Tambah Pelanggan</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Cari pelanggan..."
            className="input-field pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-md">
          <thead className="bg-primary text-white">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Username</th>
              <th className="px-6 py-3 text-left">NIK</th>
              <th className="px-6 py-3 text-left">Nama Lengkap</th>
              <th className="px-6 py-3 text-left">Telepon</th>
              <th className="px-6 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredPelanggan.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  Belum ada data pelanggan
                </td>
              </tr>
            ) : (
              filteredPelanggan.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-300">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4 font-semibold">{item.user.username}</td>
                  <td className="px-6 py-4">{item.NIK}</td>
                  <td className="px-6 py-4">{item.nama_penumpang}</td>
                  <td className="px-6 py-4">{item.telp || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-800 mr-3 transition-colors duration-300"
                    >
                      <FaEdit className="inline" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-800 transition-colors duration-300"
                    >
                      <FaTrash className="inline" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">
              {editingPelanggan ? 'Edit Pelanggan' : 'Tambah Pelanggan'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    NIK (16 digit) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    pattern="[0-9]{16}"
                    className="input-field"
                    placeholder="Masukkan NIK 16 digit"
                    value={formData.NIK}
                    onChange={(e) => setFormData({ ...formData, NIK: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Masukkan nama lengkap"
                    value={formData.nama_penumpang}
                    onChange={(e) => setFormData({ ...formData, nama_penumpang: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alamat
                  </label>
                  <textarea
                    className="input-field"
                    rows={3}
                    placeholder="Masukkan alamat"
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    className="input-field"
                    placeholder="Masukkan nomor telepon"
                    value={formData.telp}
                    onChange={(e) => setFormData({ ...formData, telp: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  {editingPelanggan ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PelangganManagement() {
  return (
    <AdminRoute>
      <PelangganManagementContent />
    </AdminRoute>
  );
}