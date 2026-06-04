'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaEdit, FaTrash, FaPlus, FaSearch, FaUserShield } from 'react-icons/fa';

interface Petugas {
  id: number;
  nama_petugas: string;
  alamat: string;
  telp: string;
  user: {
    username: string;
  };
}

function PetugasManagementContent() {
  const [petugas, setPetugas] = useState<Petugas[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPetugas, setEditingPetugas] = useState<Petugas | null>(null);
  const [formData, setFormData] = useState({
    nama_petugas: '',
    alamat: '',
    telp: '',
  });

  useEffect(() => {
    fetchPetugas();
  }, []);

  const fetchPetugas = async () => {
    try {
      const response = await api.get('/petugas');
      setPetugas(response.data);
    } catch (error) {
      console.error('Error fetching petugas:', error);
      showError('Gagal memuat data petugas');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama_petugas) {
      showError('Nama petugas harus diisi');
      return;
    }

    const loadingId = showLoading(editingPetugas ? 'Mengupdate...' : 'Menyimpan...');

    try {
      if (editingPetugas) {
        await api.put(`/petugas/${editingPetugas.id}`, formData);
        showSuccess('Petugas berhasil diupdate');
      } else {
        await api.post('/petugas', formData);
        showSuccess('Petugas berhasil ditambahkan');
      }
      setIsModalOpen(false);
      resetForm();
      fetchPetugas();
    } catch (error: any) {
      showError(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus petugas ini?')) {
      const loadingId = showLoading('Menghapus...');
      try {
        await api.delete(`/petugas/${id}`);
        showSuccess('Petugas berhasil dihapus');
        fetchPetugas();
      } catch (error: any) {
        showError(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleEdit = (item: Petugas) => {
    setEditingPetugas(item);
    setFormData({
      nama_petugas: item.nama_petugas,
      alamat: item.alamat || '',
      telp: item.telp || '',
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingPetugas(null);
    setFormData({
      nama_petugas: '',
      alamat: '',
      telp: '',
    });
  };

  const filteredPetugas = petugas.filter(p =>
    p.nama_petugas.toLowerCase().includes(search.toLowerCase()) ||
    p.user.username.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manajemen Petugas</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Tambah Petugas</span>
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
            placeholder="Cari petugas..."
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
              <th className="px-6 py-3 text-left">Nama Petugas</th>
              <th className="px-6 py-3 text-left">Alamat</th>
              <th className="px-6 py-3 text-left">Telepon</th>
              <th className="px-6 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredPetugas.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  Belum ada data petugas
                </td>
              </tr>
            ) : (
              filteredPetugas.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-300">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4 font-semibold">{item.user.username}</td>
                  <td className="px-6 py-4">{item.nama_petugas}</td>
                  <td className="px-6 py-4">{item.alamat || '-'}</td>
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
            <div className="flex items-center space-x-2 mb-4">
              <FaUserShield className="text-primary text-2xl" />
              <h2 className="text-2xl font-bold">
                {editingPetugas ? 'Edit Petugas' : 'Tambah Petugas'}
              </h2>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Petugas *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Masukkan nama petugas"
                    value={formData.nama_petugas}
                    onChange={(e) => setFormData({ ...formData, nama_petugas: e.target.value })}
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
                  {editingPetugas ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PetugasManagement() {
  return (
    <AdminRoute>
      <PetugasManagementContent />
    </AdminRoute>
  );
}