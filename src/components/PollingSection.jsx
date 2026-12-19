import React, { useState } from 'react';
import { Vote, Calendar, Plus, Trash2, CheckCircle2, Save } from 'lucide-react';

export default function PollingSection({ pollingList, suara, role, onVote, onAddPoll }) {
  // State Buat Polling Baru (Admin) - Opsi dinamis
  const [pertanyaan, setPertanyaan] = useState('');
  const [opsiList, setOpsiList] = useState(['', '']);

  // State Vote per Polling (disimpan berdasarkan id_poll)
  const [voteForm, setVoteForm] = useState({});

  const handleAddOpsi = () => setOpsiList([...opsiList, '']);
  const handleRemoveOpsi = (idx) => {
    if (opsiList.length <= 2) return;
    setOpsiList(opsiList.filter((_, i) => i !== idx));
  };
  const handleChangeOpsi = (idx, val) => {
    const copy = [...opsiList];
    copy[idx] = val;
    setOpsiList(copy);
  };

  const handleCreatePoll = (e) => {
    e.preventDefault();
    const validOpsi = opsiList.map((o) => o.trim()).filter(Boolean);
    if (!pertanyaan.trim() || validOpsi.length < 2) {
      return alert('Isi pertanyaan dan minimal 2 opsi!');
    }
    onAddPoll({ pertanyaan, opsi: validOpsi });
    setPertanyaan('');
    setOpsiList(['', '']);
  };

  const updateForm = (id_poll, field, value) => {
    setVoteForm((prev) => ({
      ...prev,
      [id_poll]: { ...(prev[id_poll] || {}), [field]: value },
    }));
  };

  const submitVote = (e, id_poll) => {
    e.preventDefault();
    const f = voteForm[id_poll] || {};
    if (!f.nama || !f.nim || !f.pilihan) return alert('Isi Nama, NIM, dan pilih salah satu opsi!');
    onVote({ id_poll, nama: f.nama, nim: f.nim, pilihan: f.pilihan });
    setVoteForm((prev) => ({ ...prev, [id_poll]: { nama: '', nim: '', pilihan: '' } }));
  };

  return (
    <div className="space-y-6">
      {/* FORM KHUSUS ADMIN: Buat Polling Baru dengan Opsi Dinamis */}
      {role === 'admin' && (
        <form onSubmit={handleCreatePoll} className="bg-[#181829] text-white rounded-[28px] p-6 space-y-4 shadow-lg">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Plus size={18} className="text-[#9b9aff]" /> Buat Polling Baru (Opsi Bebas)
          </h3>

          <input
            type="text" required placeholder="Tulis pertanyaan polling..."
            value={pertanyaan} onChange={(e) => setPertanyaan(e.target.value)}
            className="w-full bg-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#5E5CE6]"
          />

          <div className="space-y-2">
            <p className="text-xs text-gray-400">Daftar Opsi (klik "+ Tambah Opsi" jika butuh lebih banyak):</p>
            {opsiList.map((opsi, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text" required placeholder={`Opsi ${idx + 1}`}
                  value={opsi} onChange={(e) => handleChangeOpsi(idx, e.target.value)}
                  className="flex-1 bg-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#5E5CE6]"
                />
                {opsiList.length > 2 && (
                  <button type="button" onClick={() => handleRemoveOpsi(idx)} className="p-2 text-rose-400 hover:bg-white/10 rounded-xl">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button" onClick={handleAddOpsi}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus size={14} /> Tambah Opsi
            </button>
            <button
              type="submit"
              className="bg-[#5E5CE6] hover:bg-[#4d4bd1] text-white px-5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5"
            >
              <Save size={14} /> Publikasikan Polling
            </button>
          </div>
        </form>
      )}

      {/* DAFTAR SEMUA POLLING YANG TERSIMPAN */}
      {pollingList.length === 0 ? (
        <div className="bg-white rounded-[28px] p-10 text-center text-gray-400 text-sm">Belum ada polling.</div>
      ) : (
        <div className="space-y-6">
          {pollingList.map((poll) => {
            const suaraPoll = suara.filter((s) => s.id_poll === poll.id_poll);
            const total = suaraPoll.length || 1;
            const form = voteForm[poll.id_poll] || {};

            return (
              <section key={poll.id_poll} className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-white rounded-[28px] p-6 shadow-sm border border-gray-100">
                {/* Kiri: Hasil & Form Vote */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Calendar size={12} /> Dibuat: <strong>{poll.tanggal}</strong>
                    </span>
                    <h4 className="text-xl font-bold mt-1 flex items-center gap-2">
                      <Vote size={20} className="text-[#5E5CE6]" /> {poll.pertanyaan}
                    </h4>
                  </div>

                  {/* Progress Bar Opsi Dinamis */}
                  <div className="space-y-2.5">
                    {poll.opsi.map((opt, idx) => {
                      const count = suaraPoll.filter((s) => s.pilihan === opt).length;
                      const pct = suaraPoll.length ? Math.round((count / total) * 100) : 0;
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{opt}</span>
                            <span>{count} suara ({pct}%)</span>
                          </div>
                          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#5E5CE6] rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Form Isi Nama & NIM */}
                  <form onSubmit={(e) => submitVote(e, poll.id_poll)} className="pt-4 border-t border-gray-100 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text" required placeholder="Nama Lengkap"
                        value={form.nama || ''} onChange={(e) => updateForm(poll.id_poll, 'nama', e.target.value)}
                        className="bg-[#F5F6FA] rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]"
                      />
                      <input
                        type="text" required placeholder="NIM"
                        value={form.nim || ''} onChange={(e) => updateForm(poll.id_poll, 'nim', e.target.value)}
                        className="bg-[#F5F6FA] rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {poll.opsi.map((opt, idx) => (
                        <button
                          type="button" key={idx}
                          onClick={() => updateForm(poll.id_poll, 'pilihan', opt)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                            form.pilihan === opt
                              ? 'bg-[#5E5CE6] text-white border-[#5E5CE6]'
                              : 'bg-white border-gray-200 hover:border-[#5E5CE6]'
                          }`}
                        >
                          {form.pilihan === opt && <CheckCircle2 size={14} />} {opt}
                        </button>
                      ))}
                    </div>
                    <button type="submit" className="bg-[#181829] hover:bg-[#2a2a42] text-white px-6 py-2 rounded-xl text-xs font-bold">
                      Kirim Suara
                    </button>
                  </form>
                </div>

                {/* Kanan: Daftar Pemilih */}
                <div className="lg:col-span-5 bg-[#181829] text-white rounded-[22px] p-5 flex flex-col">
                  <p className="text-sm font-bold mb-3">Pemilih ({suaraPoll.length})</p>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {suaraPoll.length === 0 ? (
                      <p className="text-xs text-gray-400">Belum ada suara masuk.</p>
                    ) : (
                      suaraPoll.map((s, i) => (
                        <div key={i} className="bg-white/5 px-3 py-2 rounded-xl flex justify-between items-center text-xs gap-2">
                          <span className="truncate"><strong>{s.nama}</strong> ({s.nim})</span>
                          <span className="text-[#9b9aff] font-semibold shrink-0">{s.pilihan}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}