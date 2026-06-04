'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

interface Kursi {
  id: number;
  no_kursi: string;
  gerbongId: number;
  gerbong?: {
    nama_gerbong: string;
    kereta?: {
      nama_kereta: string;
    };
  };
}

interface GerbongOption {
  id: number;
  nama_gerbong: string;
  kereta?: {
    nama_kereta: string;
  };
}

function KursiManagementContent() {
  const [kursi, setKursi] = useState<Kursi[]>([]);
  const [gerbongList, setGerbongList] = useState<GerbongOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKursi, setEditingKursi] = useState<Kursi | null>(null);
  const [formData, setFormData] = useState({
    no_kursi: '',
    gerbongId: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [kursiRes, gerbongRes] = await Promise.all([
        api.get('/kursi'),
        api.get('/gerbong'),
      ]);
      setKursi(kursiRes.data);
      setGerbongList(gerbongRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      showError('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.no_kursi || !formData.gerbongId) {
      showError('Semua field harus diisi');
      return;
    }

    const loadingId = showLoading(editingKursi ? 'Mengupdate...' : 'Menyimpan...');

    try {
      const data = {
        no_kursi: formData.no_kursi,
        gerbongId: parseInt(formData.gerbongId),
      };

      if (editingKursi) {
        await api.put(`/kursi/${editingKursi.id}`, data);
        showSuccess('Kursi berhasil diupdate');
      } else {
        await api.post('/kursi', data);
        showSuccess('Kursi berhasil ditambahkan');
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      showError(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus kursi ini?')) {
      const loadingId = showLoading('Menghapus...');
      try {
        await api.delete(`/kursi/${id}`);
        showSuccess('Kursi berhasil dihapus');
        fetchData();
      } catch (error: any) {
        showError(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleEdit = (item: Kursi) => {
    setEditingKursi(item);
    setFormData({
      no_kursi: item.no_kursi,
      gerbongId: item.gerbongId.toString(),
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingKursi(null);
    setFormData({
      no_kursi: '',
      gerbongId: '',
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manajemen Kursi</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Tambah Kursi</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-md">
          <thead className="bg-primary text-white">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Nomor Kursi</th>
              <th className="px-6 py-3 text-left">Gerbong</th>
              <th className="px-6 py-3 text-left">Kereta</th>
              <th className="px-6 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kursi.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  Belum ada data kursi
                </td>
              </tr>
            ) : (
              kursi.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-300">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4 font-semibold">{item.no_kursi}</td>
                  <td className="px-6 py-4">{item.gerbong?.nama_gerbong}</td>
                  <td className="px-6 py-4">{item.gerbong?.kereta?.nama_kereta}</td>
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
              {editingKursi ? 'Edit Kursi' : 'Tambah Kursi'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pilih Gerbong *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.gerbongId}
                    onChange={(e) => setFormData({ ...formData, gerbongId: e.target.value })}
                  >
                    <option value="">Pilih Gerbong</option>
                    {gerbongList.map((gerbong) => (
                      <option key={gerbong.id} value={gerbong.id}>
                        {gerbong.nama_gerbong} - {gerbong.kereta?.nama_kereta}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nomor Kursi *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Contoh: A1, B2, C3"
                    value={formData.no_kursi}
                    onChange={(e) => setFormData({ ...formData, no_kursi: e.target.value })}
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
                  {editingKursi ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function KursiManagement() {
  return (
    <AdminRoute>
      <KursiManagementContent />
    </AdminRoute>
  );
}