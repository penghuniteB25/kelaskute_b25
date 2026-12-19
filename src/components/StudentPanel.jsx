import React, { useState } from 'react';
import { ArrowRight, Search, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { DENDA_TELAT } from '../config';

export default function StudentPanel({ list, selected, setSelectedId, role, mingguBerjalan, onSimpanKas }) {
  const [nominal, setNominal] = useState(5000);
  const [metode, setMetode] = useState('QRIS');
  const [denda, setDenda] = useState(false);
  const [cari, setCari] = useState('');

  const filteredList = list.filter(
    (m) => m.nama.toLowerCase().includes(cari.toLowerCase()) || String(m.nim).includes(cari)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSimpanKas({ id_siswa: selected.id, nominal: Number(nominal), metode, kenaDenda: denda });
  };

  const sudahBayarMingguIni = selected ? selected.mingguDibayar >= mingguBerjalan : false;

  return (
    <section className="bg-[#181829] text-white rounded-[32px] p-5 md:p-6 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Kiri: Daftar 21 Mahasiswa */}
      <div className="lg:col-span-5 flex flex-col gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text" placeholder="Cari nama atau NIM..."
            value={cari} onChange={(e) => setCari(e.target.value)}
            className="w-full bg-white/10 text-white placeholder-gray-400 rounded-full pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#5E5CE6]"
          />
        </div>

        <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
          {filteredList.map((m) => {
            const isSel = m.id === selected?.id;
            const kurang = mingguBerjalan - m.mingguDibayar;
            return (
              <div
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`cursor-pointer p-3.5 rounded-2xl flex items-center justify-between transition-all ${
                  isSel ? 'bg-[#5E5CE6]' : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <div>
                  <p className="font-semibold text-sm">{m.nama}</p>
                  <p className="text-[11px] opacity-70">{m.nim} · {m.tanggalTerakhir || 'Belum ada'}</p>
                </div>
                <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                  isSel ? 'bg-white text-[#5E5CE6]' : kurang > 0 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {kurang > 0 ? `Kurang ${kurang}m` : 'Lunas'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kanan: Detail Mahasiswa */}
      {selected && (
        <div className="lg:col-span-7 bg-gradient-to-br from-[#5E5CE6] to-[#3B389E] rounded-[26px] p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl font-bold">{selected.nama}</h3>
                <p className="text-sm opacity-80">NIM: {selected.nim}</p>
              </div>
              <span className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full ${
                sudahBayarMingguIni ? 'bg-emerald-400 text-[#181829]' : 'bg-rose-400 text-[#181829]'
              }`}>
                {sudahBayarMingguIni ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                Minggu ke-{mingguBerjalan}: {sudahBayarMingguIni ? 'Sudah Bayar' : 'Belum Bayar'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <div className="bg-white/10 p-3.5 rounded-2xl">
                <p className="text-[11px] opacity-70">Terbayar</p>
                <p className="text-lg font-bold">{selected.mingguDibayar} Mg</p>
              </div>
              <div className="bg-white/10 p-3.5 rounded-2xl">
                <p className="text-[11px] opacity-70">Total Masuk</p>
                <p className="text-lg font-bold">Rp{selected.totalBayar.toLocaleString('id-ID')}</p>
              </div>
              <div className="bg-white/10 p-3.5 rounded-2xl">
                <p className="text-[11px] opacity-70">Denda</p>
                <p className="text-lg font-bold">Rp{(selected.totalDenda || 0).toLocaleString('id-ID')}</p>
              </div>
              <div className="bg-white/10 p-3.5 rounded-2xl">
                <p className="text-[11px] opacity-70 flex items-center gap-1"><Calendar size={11} /> Tgl Bayar</p>
                <p className="text-sm font-bold mt-1">{selected.tanggalTerakhir || '-'}</p>
              </div>
            </div>
          </div>

          {role === 'admin' ? (
            <form onSubmit={handleSubmit} className="mt-6 bg-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide">Input Kas Manual</span>
                <div className="flex gap-1.5">
                  {[5000, 10000, 25000].map((v) => (
                    <button type="button" key={v} onClick={() => setNominal(v)}
                      className="text-[11px] bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full">
                      {v / 1000}rb
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input type="number" value={nominal} onChange={(e) => setNominal(e.target.value)}
                  className="bg-white text-[#181829] rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none" />
                <select value={metode} onChange={(e) => setMetode(e.target.value)}
                  className="bg-white text-[#181829] rounded-xl px-3 py-2 text-sm focus:outline-none">
                  <option value="QRIS">QRIS</option>
                  <option value="Cash">Cash</option>
                </select>
                <button type="submit"
                  className="bg-white text-[#5E5CE6] hover:bg-gray-100 px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1">
                  Simpan <ArrowRight size={14} />
                </button>
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input type="checkbox" checked={denda} onChange={(e) => setDenda(e.target.checked)} />
                Kena denda (Rp{DENDA_TELAT.toLocaleString('id-ID')})
              </label>
            </form>
          ) : (
            <div className="mt-6 pt-4 border-t border-white/15 text-xs text-white/80">
              Mode <strong>User (Read-Only)</strong>. Anda dapat melihat status minggu ini dan tanggal bayar terakhir di atas.
            </div>
          )}
        </div>
      )}
    </section>
  );
}