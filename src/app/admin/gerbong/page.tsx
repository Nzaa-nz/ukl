'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

interface Gerbong {
  id: number;
  nama_gerbong: string;
  kuota: number;
  keretaId: number;
  kereta?: {
    nama_kereta: string;
  };
}

interface KeretaOption {
  id: number;
  nama_kereta: string;
}

function GerbongManagementContent() {
  const [gerbong, setGerbong] = useState<Gerbong[]>([]);
  const [keretaList, setKeretaList] = useState<KeretaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGerbong, setEditingGerbong] = useState<Gerbong | null>(null);
  const [formData, setFormData] = useState({
    nama_gerbong: '',
    kuota: '',
    keretaId: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [gerbongRes, keretaRes] = await Promise.all([
        api.get('/gerbong'),
        api.get('/kereta'),
      ]);
      setGerbong(gerbongRes.data);
      setKeretaList(keretaRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      showError('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama_gerbong || !formData.kuota || !formData.keretaId) {
      showError('Semua field harus diisi');
      return;
    }

    const loadingId = showLoading(editingGerbong ? 'Mengupdate...' : 'Menyimpan...');

    try {
      const data = {
        nama_gerbong: formData.nama_gerbong,
        kuota: parseInt(formData.kuota),
        keretaId: parseInt(formData.keretaId),
      };

      if (editingGerbong) {
        await api.put(`/gerbong/${editingGerbong.id}`, data);
        showSuccess('Gerbong berhasil diupdate');
      } else {
        await api.post('/gerbong', data);
        showSuccess('Gerbong berhasil ditambahkan');
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      showError(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus gerbong ini?')) {
      const loadingId = showLoading('Menghapus...');
      try {
        await api.delete(`/gerbong/${id}`);
        showSuccess('Gerbong berhasil dihapus');
        fetchData();
      } catch (error: any) {
        showError(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleEdit = (item: Gerbong) => {
    setEditingGerbong(item);
    setFormData({
      nama_gerbong: item.nama_gerbong,
      kuota: item.kuota.toString(),
      keretaId: item.keretaId.toString(),
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingGerbong(null);
    setFormData({
      nama_gerbong: '',
      kuota: '',
      keretaId: '',
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manajemen Gerbong</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Tambah Gerbong</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-md">
          <thead className="bg-primary text-white">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Nama Gerbong</th>
              <th className="px-6 py-3 text-left">Kereta</th>
              <th className="px-6 py-3 text-center">Kuota</th>
              <th className="px-6 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {gerbong.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  Belum ada data gerbong
                </td>
              </tr>
            ) : (
              gerbong.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-300">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4 font-semibold">{item.nama_gerbong}</td>
                  <td className="px-6 py-4">{item.kereta?.nama_kereta}</td>
                  <td className="px-6 py-4 text-center">{item.kuota} kursi</td>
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
              {editingGerbong ? 'Edit Gerbong' : 'Tambah Gerbong'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pilih Kereta *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.keretaId}
                    onChange={(e) => setFormData({ ...formData, keretaId: e.target.value })}
                  >
                    <option value="">Pilih Kereta</option>
                    {keretaList.map((kereta) => (
                      <option key={kereta.id} value={kereta.id}>
                        {kereta.nama_kereta}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Gerbong *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Contoh: Gerbong A, Gerbong 1"
                    value={formData.nama_gerbong}
                    onChange={(e) => setFormData({ ...formData, nama_gerbong: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kapasitas Kuota *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    className="input-field"
                    placeholder="Jumlah kursi dalam gerbong"
                    value={formData.kuota}
                    onChange={(e) => setFormData({ ...formData, kuota: e.target.value })}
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
                  {editingGerbong ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GerbongManagement() {
  return (
    <AdminRoute>
      <GerbongManagementContent />
    </AdminRoute>
  );
}