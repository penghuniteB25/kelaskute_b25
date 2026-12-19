import React, { useState, useMemo } from 'react';
import { Bell, Calendar, Plus, Edit3, Save, X } from 'lucide-react';

export default function AnnouncementSection({ list, mingguBerjalan, role, onAdd, onEdit }) {
  const [filterMode, setFilterMode] = useState('minggu_ini'); // 'minggu_ini' | 'semua' | 'pilih'
  const [pilihMinggu, setPilihMinggu] = useState(mingguBerjalan);

  // State Form Admin (Tambah / Edit)
  const [editId, setEditId] = useState(null);
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [minggu, setMinggu] = useState(mingguBerjalan);

  const daftarMinggu = useMemo(() => {
    const setMg = new Set([mingguBerjalan, ...list.map((i) => Number(i.minggu))]);
    return Array.from(setMg).sort((a, b) => b - a);
  }, [list, mingguBerjalan]);

  const filteredList = useMemo(() => {
    if (filterMode === 'semua') return list;
    const target = filterMode === 'minggu_ini' ? mingguBerjalan : Number(pilihMinggu);
    return list.filter((item) => Number(item.minggu) === target);
  }, [list, filterMode, pilihMinggu, mingguBerjalan]);

  const handleStartEdit = (item) => {
    setEditId(item.id);
    setJudul(item.judul);
    setIsi(item.isi);
    setMinggu(item.minggu);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditId(null);
    setJudul('');
    setIsi('');
    setMinggu(mingguBerjalan);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!judul.trim() || !isi.trim()) return;
    if (editId) {
      onEdit({ id: editId, minggu: Number(minggu), judul, isi });
    } else {
      onAdd({ minggu: Number(minggu), judul, isi });
    }
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* FORM KHUSUS ADMIN: Tambah / Edit Pengumuman */}
      {role === 'admin' && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#181829] text-white rounded-[28px] p-6 space-y-4 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              {editId ? (
                <Edit3 size={18} className="text-[#9b9aff]" />
              ) : (
                <Plus size={18} className="text-[#9b9aff]" />
              )}
              {editId ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
            </h3>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
              >
                <X size={14} /> Batal Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Judul Pengumuman..."
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="sm:col-span-3 bg-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#5E5CE6]"
            />
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
              <span className="text-xs text-gray-400 shrink-0">Minggu ke-</span>
              <input
                type="number"
                min={1}
                required
                value={minggu}
                onChange={(e) => setMinggu(e.target.value)}
                className="w-full bg-transparent text-sm font-bold focus:outline-none"
              />
            </div>
          </div>

          <textarea
            rows={3}
            required
            placeholder="Tulis isi pengumuman lengkap di sini..."
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            className="w-full bg-white/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#5E5CE6]"
          />

          <button
            type="submit"
            className="bg-[#5E5CE6] hover:bg-[#4d4bd1] text-white px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2"
          >
            <Save size={15} /> {editId ? 'Simpan Perubahan' : 'Publikasikan Pengumuman'}
          </button>
        </form>
      )}

      {/* FILTER BAR PENGUMUMAN */}
      <div className="bg-white p-2 rounded-2xl border border-gray-200 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilterMode('minggu_ini')}
          className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold transition text-center ${
            filterMode === 'minggu_ini'
              ? 'bg-[#5E5CE6] text-white'
              : 'bg-[#F5F6FA] text-gray-600 hover:text-[#181829]'
          }`}
        >
          Minggu Ini (Ke-{mingguBerjalan})
        </button>

        <button
          onClick={() => setFilterMode('semua')}
          className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold transition text-center ${
            filterMode === 'semua'
              ? 'bg-[#5E5CE6] text-white'
              : 'bg-[#F5F6FA] text-gray-600 hover:text-[#181829]'
          }`}
        >
          Semua ({list.length})
        </button>

        <div className="w-full sm:w-auto flex items-center gap-2 bg-[#F5F6FA] rounded-xl px-3 py-1.5">
          <span className="text-xs text-gray-400 shrink-0">Pilih:</span>
          <select
            value={filterMode === 'pilih' ? pilihMinggu : ''}
            onChange={(e) => {
              setPilihMinggu(Number(e.target.value));
              setFilterMode('pilih');
            }}
            className={`w-full sm:w-auto text-xs font-semibold rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer ${
              filterMode === 'pilih' ? 'bg-[#5E5CE6] text-white' : 'bg-white text-gray-700'
            }`}
          >
            <option value="" disabled>
              Minggu...
            </option>
            {daftarMinggu.map((mg) => (
              <option key={mg} value={mg} className="text-[#181829] bg-white">
                Minggu ke-{mg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* DAFTAR PENGUMUMAN */}
      {filteredList.length === 0 ? (
        <div className="bg-white rounded-[28px] p-10 text-center text-gray-400 text-sm border border-gray-100">
          Belum ada pengumuman untuk filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredList.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-[26px] p-6 shadow-sm border border-gray-100 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-[#5E5CE6]/10 text-[#5E5CE6] px-3 py-1 rounded-full">
                    <Bell size={12} /> Minggu ke-{item.minggu}
                  </span>
                  <span className="text-[11px] text-gray-400 flex items-center gap-1">
                    <Calendar size={11} /> Update: {item.tanggal}
                  </span>
                </div>
                <h4 className="text-lg font-bold pt-1">{item.judul}</h4>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {item.isi}
                </p>
              </div>

              {role === 'admin' && (
                <div className="pt-3 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={() => handleStartEdit(item)}
                    className="text-xs font-semibold text-[#5E5CE6] hover:underline flex items-center gap-1"
                  >
                    <Edit3 size={13} /> Edit Pengumuman
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}