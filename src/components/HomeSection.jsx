import React, { useState } from 'react';
import { FolderOpen, Bell, Camera, ArrowUpRight, Radio } from 'lucide-react';
import { DRIVE_MATERI_URL } from '../config';

// Tambahkan foto sebanyak yang kamu mau (taruh filenya di folder public/)
// Rasio 9:16 (portrait) atau 16:9 (landscape) akan terdeteksi otomatis!
const GALERI_KELAS = [
  { judul: 'Komunikasi Data', img: '/foto_1.jpeg' },
  { judul: 'Medan Elektromagnetik', img: '/foto_2.jpeg' },
  { judul: 'Komunikasi Data', img: '/foto_3.jpeg' },
  { judul: 'Rancangan Proyek Telekomunikasi', img: '/foto_4.jpeg' },
  // { judul: 'Makrab TE 2B', img: '/foto4.jpg' },
  // { judul: 'Kunjungan Industri', img: '/foto5.jpg' },
];

function KartuFoto({ item }) {
  // Default landscape (16:9), otomatis berubah ke portrait (9:16) saat gambar selesai dimuat
  const [isPortrait, setIsPortrait] = useState(false);

  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    if (naturalHeight > naturalWidth) {
      setIsPortrait(true);
    } else {
      setIsPortrait(false);
    }
  };

  return (
    <div
      className={`relative shrink-0 h-[240px] sm:h-[300px] rounded-[24px] overflow-hidden bg-[#181829] shadow-md ${
        isPortrait ? 'aspect-[9/16]' : 'aspect-[16/9]'
      }`}
    >
      <img
        src={item.img}
        alt={item.judul}
        onLoad={handleLoad}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3.5 sm:p-4">
        <p className="text-white font-semibold text-xs sm:text-sm truncate">{item.judul}</p>
      </div>
    </div>
  );
}

export default function HomeSection({ pengumumanList, mingguBerjalan, onGoToTab }) {
  const infoMingguIni = pengumumanList.filter(
    (p) => Number(p.minggu) === Number(mingguBerjalan)
  );

  // Gandakan array agar animasi berjalan menyambung tanpa putus (infinite loop)
  const loopFotos = [...GALERI_KELAS, ...GALERI_KELAS];

  return (
    <div className="space-y-6">
      {/* HERO PERKENALAN KELAS */}
      <section className="bg-[#181829] text-white rounded-[32px] p-6 md:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-2 bg-[#5E5CE6]/20 text-[#9b9aff] px-3.5 py-1.5 rounded-full text-xs font-semibold">
            <Radio size={14} /> Politeknik Negeri Semarang · Minggu ke-{mingguBerjalan}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold leading-tight">
            Selamat Datang di Portal Resmi <span className="text-[#7c7aff]">Kelas TE 2B</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed max-w-xl">
            Program Studi <strong>Teknik Telekomunikasi</strong>, Jurusan{' '}
            <strong>Teknik Elektro</strong>, Politeknik Negeri Semarang. Pusat transparansi kas,
            arsip materi perkuliahan, pengumuman mingguan, dan polling kelas untuk 21 mahasiswa TE
            2B.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onGoToTab('kas')}
              className="bg-[#5E5CE6] hover:bg-[#4d4bd1] text-white px-5 py-2.5 rounded-full text-sm font-semibold transition"
            >
              Cek Status Kas
            </button>
            <a
              href={DRIVE_MATERI_URL}
              target="_blank"
              rel="noreferrer"
              className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition"
            >
              <FolderOpen size={16} /> Google Drive Materi <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        {/* RINGKASAN PENGUMUMAN MINGGU INI */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#5E5CE6] to-[#3B389E] rounded-[26px] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <Bell size={13} /> Pengumuman Minggu ke-{mingguBerjalan}
            </span>
          </div>

          {infoMingguIni.length === 0 ? (
            <p className="text-sm text-white/80 pt-1">
              Belum ada pengumuman untuk minggu ke-{mingguBerjalan}.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
              {infoMingguIni.map((p) => (
                <div key={p.id} className="bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between items-center gap-2">
                    <p className="font-bold text-xs">{p.judul}</p>
                    <span className="text-[10px] text-white/70 shrink-0">{p.tanggal}</span>
                  </div>
                  <p className="text-xs text-white/90 mt-1 line-clamp-2">{p.isi}</p>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => onGoToTab('info')}
            className="text-xs font-semibold underline underline-offset-4 text-white/90 hover:text-white pt-1 inline-block"
          >
            Lihat semua riwayat pengumuman →
          </button>
        </div>
      </section>

      {/* GALERI FOTO KELAS (AUTO-FIT 9:16 & 16:9, BERJALAN KANAN KE KIRI) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Camera size={20} className="text-[#5E5CE6] shrink-0" /> Dokumentasi Kelas TE 2B
          </h3>
          <span className="text-xs text-gray-400">
            {GALERI_KELAS.length} Foto · Arahkan kursor untuk jeda
          </span>
        </div>

        <div className="relative overflow-hidden rounded-[28px] py-2">
          <div className="animate-marquee-kiri gap-4 pr-4">
            {loopFotos.map((item, idx) => (
              <KartuFoto key={idx} item={item} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}