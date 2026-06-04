'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

interface Kereta {
  id: number;
  nama_kereta: string;
  deskripsi: string;
  kelas: string;
}

function KeretaManagementContent() {
  const [kereta, setKereta] = useState<Kereta[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKereta, setEditingKereta] = useState<Kereta | null>(null);
  const [formData, setFormData] = useState({
    nama_kereta: '',
    deskripsi: '',
    kelas: '',
  });

  useEffect(() => {
    fetchKereta();
  }, []);

  const fetchKereta = async () => {
    try {
      const response = await api.get('/kereta');
      setKereta(response.data);
    } catch (error) {
      console.error('Error fetching kereta:', error);
      showError('Gagal memuat data kereta');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama_kereta || !formData.kelas) {
      showError('Nama kereta dan kelas harus diisi');
      return;
    }

    const loadingId = showLoading(editingKereta ? 'Mengupdate...' : 'Menyimpan...');

    try {
      if (editingKereta) {
        await api.put(`/kereta/${editingKereta.id}`, formData);
        showSuccess('Kereta berhasil diupdate');
      } else {
        await api.post('/kereta', formData);
        showSuccess('Kereta berhasil ditambahkan');
      }
      setIsModalOpen(false);
      resetForm();
      fetchKereta();
    } catch (error: any) {
      showError(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus kereta ini?')) {
      const loadingId = showLoading('Menghapus...');
      try {
        await api.delete(`/kereta/${id}`);
        showSuccess('Kereta berhasil dihapus');
        fetchKereta();
      } catch (error: any) {
        showError(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleEdit = (item: Kereta) => {
    setEditingKereta(item);
    setFormData({
      nama_kereta: item.nama_kereta,
      deskripsi: item.deskripsi || '',
      kelas: item.kelas,
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingKereta(null);
    setFormData({
      nama_kereta: '',
      deskripsi: '',
      kelas: '',
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manajemen Kereta</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Tambah Kereta</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-md">
          <thead className="bg-primary text-white">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Nama Kereta</th>
              <th className="px-6 py-3 text-left">Kelas</th>
              <th className="px-6 py-3 text-left">Deskripsi</th>
              <th className="px-6 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kereta.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  Belum ada data kereta
                </td>
              </tr>
            ) : (
              kereta.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-300">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4 font-semibold">{item.nama_kereta}</td>
                  <td className="px-6 py-4">
                    <span className="bg-primary text-white px-2 py-1 rounded text-sm">{item.kelas}</span>
                  </td>
                  <td className="px-6 py-4">{item.deskripsi || '-'}</td>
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
              {editingKereta ? 'Edit Kereta' : 'Tambah Kereta'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Kereta *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.nama_kereta}
                    onChange={(e) => setFormData({ ...formData, nama_kereta: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kelas *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.kelas}
                    onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
                  >
                    <option value="">Pilih Kelas</option>
                    <option value="Executive">Executive</option>
                    <option value="Business">Business</option>
                    <option value="Economy">Economy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi
                  </label>
                  <textarea
                    className="input-field"
                    rows={3}
                    value={formData.deskripsi}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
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
                  {editingKereta ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function KeretaManagement() {
  return (
    <AdminRoute>
      <KeretaManagementContent />
    </AdminRoute>
  );
}