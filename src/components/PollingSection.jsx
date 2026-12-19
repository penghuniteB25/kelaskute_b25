import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, Vote, Plus, X } from 'lucide-react';

export default function PollingSection({
  pollingList = [],
  suaraList = [],
  siswaList = [],
  onVote,
  isAdmin = false,
  onAddPolling,
}) {
  const [selectedNimByPoll, setSelectedNimByPoll] = useState({});
  const [selectedOpsiByPoll, setSelectedOpsiByPoll] = useState({});
  const [loadingPollId, setLoadingPollId] = useState(null);

  // State khusus Admin: Judul + Array Opsi Dinamis (bisa tambah/hapus sesuka hati)
  const [judulBaru, setJudulBaru] = useState('');
  const [opsiListBaru, setOpsiListBaru] = useState(['', '']);
  const [loadingCreate, setLoadingCreate] = useState(false);

  const handleOpsiChange = (idx, value) => {
    setOpsiListBaru((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const handleTambahOpsi = () => {
    setOpsiListBaru((prev) => [...prev, '']);
  };

  const handleHapusOpsi = (idx) => {
    if (opsiListBaru.length <= 2) return;
    setOpsiListBaru((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreatePolling = async (e) => {
    e.preventDefault();
    const opsiBersih = opsiListBaru.map((o) => o.trim()).filter(Boolean);

    if (!judulBaru.trim()) {
      alert('Judul / pertanyaan polling wajib diisi.');
      return;
    }
    if (opsiBersih.length < 2) {
      alert('Minimal isi 2 opsi pilihan.');
      return;
    }

    setLoadingCreate(true);
    const ok = await onAddPolling({
      judul: judulBaru.trim(),
      opsi: opsiBersih.join(', '),
    });
    setLoadingCreate(false);

    if (ok) {
      setJudulBaru('');
      setOpsiListBaru(['', '']);
    }
  };

  const handleSubmitVote = async (poll) => {
    const nim = selectedNimByPoll[poll.id];
    const pilihan = selectedOpsiByPoll[poll.id];
    if (!nim || !pilihan) {
      alert('Pilih Nama/NIM dan opsi terlebih dahulu.');
      return;
    }
    setLoadingPollId(poll.id);
    const ok = await onVote({ id_poll: poll.id, nim, pilihan });
    setLoadingPollId(null);
    if (ok) {
      setSelectedNimByPoll((prev) => ({ ...prev, [poll.id]: '' }));
      setSelectedOpsiByPoll((prev) => ({ ...prev, [poll.id]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Vote className="text-[#5E5CE6]" size={22} />
        <h2 className="text-xl font-bold">Polling Kelas TE 2B</h2>
      </div>

      {/* FORM BUAT POLLING BARU (KHUSUS ADMIN - MULTI OPSI DINAMIS) */}
      {isAdmin && (
        <form
          onSubmit={handleCreatePolling}
          className="bg-[#181829] text-white rounded-[24px] p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center gap-2">
            <PlusCircle size={18} className="text-[#7c7aff]" />
            <h3 className="font-bold text-sm">Buat Polling Baru (Mode Admin)</h3>
          </div>

          <input
            type="text"
            placeholder="Judul / Pertanyaan Polling (mis: Jadwal Kelas Pengganti)"
            value={judulBaru}
            onChange={(e) => setJudulBaru(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]"
          />

          <div className="space-y-2">
            <p className="text-xs text-gray-300 font-medium">Daftar Opsi Pilihan:</p>
            {opsiListBaru.map((opsi, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Opsi ${idx + 1}`}
                  value={opsi}
                  onChange={(e) => handleOpsiChange(idx, e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]"
                />
                {opsiListBaru.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleHapusOpsi(idx)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-red-500/30 text-gray-300 hover:text-white transition"
                    title="Hapus opsi"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleTambahOpsi}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#9b9aff] hover:text-white bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-xl transition"
            >
              <Plus size={14} /> Tambah Opsi
            </button>

            <button
              type="submit"
              disabled={loadingCreate}
              className="bg-[#5E5CE6] hover:bg-[#4d4bd1] disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              {loadingCreate ? 'Menyimpan...' : 'Buat Polling'}
            </button>
          </div>
        </form>
      )}

      {/* DAFTAR POLLING */}
      {pollingList.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada polling aktif saat ini.</p>
      ) : (
        pollingList.map((poll, pollIdx) => {
          const opsiArray = String(poll.opsi || '')
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean);

          const suaraPoll = suaraList.filter(
            (s) => String(s.id_poll).trim() === String(poll.id).trim()
          );

          const sudahVoteSet = new Set(suaraPoll.map((s) => String(s.nim).trim()));
          const totalSuara = suaraPoll.length;

          return (
            <div
              key={poll.id || pollIdx}
              className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-lg text-[#181829]">{poll.judul}</h3>
                <span className="text-xs font-semibold bg-[#5E5CE6]/10 text-[#5E5CE6] px-3 py-1 rounded-full">
                  {totalSuara} / {siswaList.length} sudah mengisi
                </span>
              </div>

              <div className="space-y-2">
                {opsiArray.map((opsi, idx) => {
                  const jumlah = suaraPoll.filter((s) => s.pilihan === opsi).length;
                  const persen = totalSuara > 0 ? Math.round((jumlah / totalSuara) * 100) : 0;
                  return (
                    <div key={`${opsi}-${idx}`} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span>{opsi}</span>
                        <span className="text-gray-500">
                          {jumlah} suara ({persen}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#5E5CE6] rounded-full transition-all duration-300"
                          style={{ width: `${persen}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <select
                  value={selectedNimByPoll[poll.id] || ''}
                  onChange={(e) =>
                    setSelectedNimByPoll((prev) => ({
                      ...prev,
                      [poll.id]: e.target.value,
                    }))
                  }
                  className="sm:col-span-5 px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50"
                >
                  <option value="">-- Pilih Nama & NIM --</option>
                  {siswaList.map((s, sIdx) => {
                    const sudah = sudahVoteSet.has(String(s.nim).trim());
                    return (
                      <option key={s.nim || sIdx} value={s.nim} disabled={sudah}>
                        {s.nama} ({s.nim}) {sudah ? '✓ Sudah mengisi' : ''}
                      </option>
                    );
                  })}
                </select>

                <select
                  value={selectedOpsiByPoll[poll.id] || ''}
                  onChange={(e) =>
                    setSelectedOpsiByPoll((prev) => ({
                      ...prev,
                      [poll.id]: e.target.value,
                    }))
                  }
                  className="sm:col-span-4 px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50"
                >
                  <option value="">-- Pilih Opsi --</option>
                  {opsiArray.map((opsi, idx) => (
                    <option key={`${opsi}-${idx}`} value={opsi}>
                      {opsi}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => handleSubmitVote(poll)}
                  disabled={loadingPollId === poll.id}
                  className="sm:col-span-3 bg-[#5E5CE6] hover:bg-[#4d4bd1] disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 size={16} />
                  {loadingPollId === poll.id ? 'Mengirim...' : 'Kirim Suara'}
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}