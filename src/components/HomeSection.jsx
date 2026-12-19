import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FolderOpen, Bell, Camera, ArrowUpRight, Radio, X, ImageIcon } from 'lucide-react';
import { DRIVE_MATERI_URL } from '../config';

// Tambah/ganti foto sebanyak yang kamu mau di sini.
// Untuk foto lokal, taruh di folder public/dokumentasi/ lalu tulis img: '/dokumentasi/namafile.jpg'
const GALERI_KELAS = [
  { judul: 'Komunikasi Data', img: 'foto_1.jpeg',},
  { judul: 'Medan Elektromagnetik', img: 'foto_2.jpeg',},
  { judul: 'Komunikasi Data', img: 'foto_3.jpeg',},
  { judul: 'Rancangan Proyek Telekomunikasi', img: 'foto_4.jpeg',},
 // { judul: 'Praktikum Lab Telekomunikasi', img: 'ecup_affan.jpeg',},
];

// Kecepatan gerak otomatis (pixel/detik) — makin besar makin cepat
const SPEED_PX_PER_SEC = 45;

function wrapPos(pos, loopWidth) {
  if (loopWidth <= 0) return 0;
  return ((pos % loopWidth) + loopWidth) % loopWidth;
}

export default function HomeSection({ pengumumanList = [], mingguBerjalan, onGoToTab }) {
  const infoMingguIni = pengumumanList.filter(
    (p) => Number(p.minggu) === Number(mingguBerjalan)
  );

  const scrollRef = useRef(null);
  const groupRef = useRef(null);
  const posRef = useRef(0);
  const isDraggingRef = useRef(false);
  const pointerIdRef = useRef(null);
  const isHoveredRef = useRef(false);
  const pauseUntilRef = useRef(0);
  const startXRef = useRef(0);
  const startPosRef = useRef(0);
  const dragMovedRef = useRef(0);

  const [ratios, setRatios] = useState({}); // { [imgSrc]: '16:9' | '9:16' }
  const [errors, setErrors] = useState({}); // { [imgSrc]: true }
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Gandakan jika jumlah foto masih sedikit agar jalur loop selalu penuh di layar lebar
  const displayGaleri = useMemo(() => {
    if (GALERI_KELAS.length === 0) return [];
    let base = [...GALERI_KELAS];
    while (base.length < 8) {
      base = [...base, ...GALERI_KELAS];
    }
    return base;
  }, []);

  const detectRatio = (src, img) => {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const orientation = img.naturalWidth >= img.naturalHeight ? '16:9' : '9:16';
    setRatios((prev) => (prev[src] === orientation ? prev : { ...prev, [src]: orientation }));
  };

  // Deteksi foto yang sudah tersimpan di cache browser saat pertama tampil
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const imgs = container.querySelectorAll('img[data-src]');
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        detectRatio(img.dataset.src, img);
      }
    });
  }, [displayGaleri.length]);

  // Animasi jalan otomatis kanan -> kiri
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const container = scrollRef.current;
      const group = groupRef.current;

      if (
        container &&
        group &&
        !isDraggingRef.current &&
        !isHoveredRef.current &&
        !selectedPhoto &&
        now >= pauseUntilRef.current
      ) {
        const loopWidth = group.offsetWidth;
        if (loopWidth > 0) {
          posRef.current = wrapPos(posRef.current + SPEED_PX_PER_SEC * dt, loopWidth);
          container.scrollLeft = posRef.current;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedPhoto, displayGaleri.length]);

  // Drag manual (mouse & swipe sentuh)
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDraggingRef.current || e.pointerId !== pointerIdRef.current) return;
      const container = scrollRef.current;
      const group = groupRef.current;
      if (!container || !group) return;

      const deltaX = e.clientX - startXRef.current;
      dragMovedRef.current = Math.max(dragMovedRef.current, Math.abs(deltaX));

      const loopWidth = group.offsetWidth;
      if (loopWidth > 0) {
        posRef.current = wrapPos(startPosRef.current - deltaX, loopWidth);
        container.scrollLeft = posRef.current;
      }
    };

    const handlePointerUp = (e) => {
      if (!isDraggingRef.current || e.pointerId !== pointerIdRef.current) return;
      isDraggingRef.current = false;
      pointerIdRef.current = null;
      pauseUntilRef.current = performance.now() + 500;
      setIsGrabbing(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  // Tutup lightbox pakai tombol Escape
  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPhoto]);

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDraggingRef.current = true;
    pointerIdRef.current = e.pointerId;
    setIsGrabbing(true);
    startXRef.current = e.clientX;
    startPosRef.current = posRef.current;
    dragMovedRef.current = 0;
  };

  // Support geser horizontal via trackpad atau Shift + Scroll
  const handleWheel = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      const delta = Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY;
      const container = scrollRef.current;
      const group = groupRef.current;
      if (container && group && group.offsetWidth > 0) {
        posRef.current = wrapPos(posRef.current + delta, group.offsetWidth);
        container.scrollLeft = posRef.current;
        pauseUntilRef.current = performance.now() + 800;
      }
    }
  };

  const renderCard = (item, prefix, idx) => {
    const isPortrait = ratios[item.img] === '9:16';
    const isError = Boolean(errors[item.img]);

    return (
      <div
        key={`${prefix}-${idx}`}
        onClick={() => {
          if (dragMovedRef.current < 6 && !isError) {
            setSelectedPhoto(item);
          }
        }}
        className={`relative shrink-0 h-[220px] sm:h-[260px] md:h-[280px] ${
          isPortrait ? 'aspect-[9/16]' : 'aspect-video'
        } rounded-[24px] overflow-hidden bg-[#181829] shadow-sm border border-gray-200/70 group transition-[aspect-ratio] duration-300`}
      >
        {isError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-400 px-3 text-center">
            <ImageIcon size={24} />
            <span className="text-[11px] break-all">{item.img}</span>
          </div>
        ) : (
          <img
            src={item.img}
            data-src={item.img}
            alt={item.judul || 'Dokumentasi TE 2B'}
            draggable={false}
            onLoad={(e) => detectRatio(item.img, e.currentTarget)}
            onError={() =>
              setErrors((prev) => (prev[item.img] ? prev : { ...prev, [item.img]: true }))
            }
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}

        {item.judul && !isError && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 py-3 pointer-events-none">
            <p className="font-semibold text-xs sm:text-sm text-white truncate">
              {item.judul}
            </p>
          </div>
        )}
      </div>
    );
  };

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

      {/* GALERI FOTO KELAS (AUTO-SCROLL KANAN KE KIRI + DRAG MANUAL + AUTO 16:9 / 9:16) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Camera size={20} className="text-[#5E5CE6] shrink-0" /> Dokumentasi Kelas TE 2B
          </h3>
          <span className="text-[11px] font-medium text-gray-500 bg-white border border-gray-200 px-3 py-1 rounded-full self-start sm:self-auto">
            Geser manual · Klik foto untuk perbesar
          </span>
        </div>

        <div className="relative">
          {/* Gradasi halus sisi kiri dan kanan */}
          <div className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-10 z-10 bg-gradient-to-r from-[#f5f6fa] to-transparent" />
          <div className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-10 z-10 bg-gradient-to-l from-[#f5f6fa] to-transparent" />

          <div
            ref={scrollRef}
            onPointerDown={handlePointerDown}
            onWheel={handleWheel}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') isHoveredRef.current = true;
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') isHoveredRef.current = false;
            }}
            className={`overflow-hidden select-none touch-pan-y overscroll-x-contain py-1 ${
              isGrabbing ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div className="flex w-max">
              <div ref={groupRef} className="flex shrink-0 items-center gap-4 pr-4">
                {displayGaleri.map((item, idx) => renderCard(item, 'a', idx))}
              </div>
              <div aria-hidden="true" className="flex shrink-0 items-center gap-4 pr-4">
                {displayGaleri.map((item, idx) => renderCard(item, 'b', idx))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODAL PREVIEW FOTO PENUH */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
            aria-label="Tutup preview"
          >
            <X size={20} />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-[92vw] max-h-[88vh] flex flex-col items-center gap-3"
          >
            <img
              src={selectedPhoto.img}
              alt={selectedPhoto.judul || 'Dokumentasi TE 2B'}
              className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
            />
            {selectedPhoto.judul && (
              <p className="text-white/90 text-sm font-medium text-center">
                {selectedPhoto.judul}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}