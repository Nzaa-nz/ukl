'use client';

import { useState, useEffect } from 'react';
import AdminRoute from '@/components/AdminRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/utils/api';
import { showSuccess, showError, showLoading } from '@/components/ToastNotification';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

interface JadwalAdmin {
  id: number;
  asal_keberangkatan: string;
  tujuan_keberangkatan: string;
  tanggal_berangkat: string;
  tanggal_kedatangan: string;
  harga: number;
  keretaId: number;
  kereta?: {
    nama_kereta: string;
  };
}

interface KeretaOption {
  id: number;
  nama_kereta: string;
}

function JadwalManagementContent() {
  const [jadwal, setJadwal] = useState<JadwalAdmin[]>([]);
  const [keretaList, setKeretaList] = useState<KeretaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJadwal, setEditingJadwal] = useState<JadwalAdmin | null>(null);
  const [formData, setFormData] = useState({
    asal_keberangkatan: '',
    tujuan_keberangkatan: '',
    tanggal_berangkat: '',
    tanggal_kedatangan: '',
    harga: '',
    keretaId: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [jadwalRes, keretaRes] = await Promise.all([
        api.get('/jadwal'),
        api.get('/kereta'),
      ]);
      setJadwal(jadwalRes.data);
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
    if (!formData.asal_keberangkatan || !formData.tujuan_keberangkatan || 
        !formData.tanggal_berangkat || !formData.tanggal_kedatangan || 
        !formData.harga || !formData.keretaId) {
      showError('Semua field harus diisi');
      return;
    }

    const loadingId = showLoading(editingJadwal ? 'Mengupdate...' : 'Menyimpan...');

    try {
      const data = {
        asal_keberangkatan: formData.asal_keberangkatan,
        tujuan_keberangkatan: formData.tujuan_keberangkatan,
        tanggal_berangkat: new Date(formData.tanggal_berangkat).toISOString(),
        tanggal_kedatangan: new Date(formData.tanggal_kedatangan).toISOString(),
        harga: parseFloat(formData.harga),
        keretaId: parseInt(formData.keretaId),
      };

      if (editingJadwal) {
        await api.put(`/jadwal/${editingJadwal.id}`, data);
        showSuccess('Jadwal berhasil diupdate');
      } else {
        await api.post('/jadwal', data);
        showSuccess('Jadwal berhasil ditambahkan');
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      showError(error.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus jadwal ini?')) {
      const loadingId = showLoading('Menghapus...');
      try {
        await api.delete(`/jadwal/${id}`);
        showSuccess('Jadwal berhasil dihapus');
        fetchData();
      } catch (error: any) {
        showError(error.response?.data?.message || 'Gagal menghapus data');
      }
    }
  };

  const handleEdit = (item: JadwalAdmin) => {
    setEditingJadwal(item);
    setFormData({
      asal_keberangkatan: item.asal_keberangkatan,
      tujuan_keberangkatan: item.tujuan_keberangkatan,
      tanggal_berangkat: item.tanggal_berangkat.slice(0, 16),
      tanggal_kedatangan: item.tanggal_kedatangan.slice(0, 16),
      harga: item.harga.toString(),
      keretaId: item.keretaId.toString(),
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingJadwal(null);
    setFormData({
      asal_keberangkatan: '',
      tujuan_keberangkatan: '',
      tanggal_berangkat: '',
      tanggal_kedatangan: '',
      harga: '',
      keretaId: '',
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manajemen Jadwal</h1>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Tambah Jadwal</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-md">
          <thead className="bg-primary text-white">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Kereta</th>
              <th className="px-6 py-3 text-left">Rute</th>
              <th className="px-6 py-3 text-left">Tanggal Berangkat</th>
              <th className="px-6 py-3 text-left">Tanggal Kedatangan</th>
              <th className="px-6 py-3 text-right">Harga</th>
              <th className="px-6 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {jadwal.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  Belum ada data jadwal
                </td>
              </tr>
            ) : (
              jadwal.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors duration-300">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4 font-semibold">{item.kereta?.nama_kereta}</td>
                  <td className="px-6 py-4">{item.asal_keberangkatan} → {item.tujuan_keberangkatan}</td>
                  <td className="px-6 py-4">{new Date(item.tanggal_berangkat).toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4">{new Date(item.tanggal_kedatangan).toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-right">Rp {item.harga.toLocaleString('id-ID')}</td>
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
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingJadwal ? 'Edit Jadwal' : 'Tambah Jadwal'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kereta *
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
                    Asal Keberangkatan *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Contoh: Jakarta"
                    value={formData.asal_keberangkatan}
                    onChange={(e) => setFormData({ ...formData, asal_keberangkatan: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tujuan Keberangkatan *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Contoh: Surabaya"
                    value={formData.tujuan_keberangkatan}
                    onChange={(e) => setFormData({ ...formData, tujuan_keberangkatan: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Harga *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    className="input-field"
                    placeholder="Harga per tiket"
                    value={formData.harga}
                    onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tanggal Berangkat *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="input-field"
                    value={formData.tanggal_berangkat}
                    onChange={(e) => setFormData({ ...formData, tanggal_berangkat: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tanggal Kedatangan *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="input-field"
                    value={formData.tanggal_kedatangan}
                    onChange={(e) => setFormData({ ...formData, tanggal_kedatangan: e.target.value })}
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
                  {editingJadwal ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function JadwalManagement() {
  return (
    <AdminRoute>
      <JadwalManagementContent />
    </AdminRoute>
  );
}