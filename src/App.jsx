import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import StatCards from './components/StatCards';
import StudentPanel from './components/StudentPanel';
import AnnouncementSection from './components/AnnouncementSection';
import PollingSection from './components/PollingSection';
import AdminLoginModal from './components/AdminLoginModal';
import Footer from './components/Footer';
import { API_URL, MINGGU_BERJALAN as DEFAULT_MINGGU, TARIF_NORMAL, DENDA_TELAT } from './config';

const DUMMY_SISWA = Array.from({ length: 21 }, (_, i) => {
  const num = i + 1;
  const mingguDibayar = num % 5 === 0 ? 12 : num % 3 === 0 ? 8 : 10;
  const dendaCount = num % 3 === 0 ? 1 : 0;
  return {
    id: `MHS-${String(num).padStart(2, '0')}`,
    nama: `Mahasiswa ${num}`,
    nim: `3.33.24.1.${String(num).padStart(2, '0')}`,
    mingguDibayar,
    totalBayar: mingguDibayar * TARIF_NORMAL + dendaCount * DENDA_TELAT,
    totalDenda: dendaCount * DENDA_TELAT,
    tanggalTerakhir: num % 3 === 0 ? '05/12/2026' : '18/12/2026',
  };
});

export default function App() {
  const [adminAuth, setAdminAuth] = useState(() => {
    const saved = localStorage.getItem('kas_admin_auth');
    return saved ? JSON.parse(saved) : null;
  });

  const [role, setRole] = useState(() => {
    const savedAuth = localStorage.getItem('kas_admin_auth');
    const savedRole = localStorage.getItem('kas_admin_role');
    if (savedRole) return savedRole;
    return savedAuth ? 'admin' : 'umum';
  });

  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [mingguBerjalan, setMingguBerjalan] = useState(DEFAULT_MINGGU);
  const [dataSiswa, setDataSiswa] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [pengumumanList, setPengumumanList] = useState([
    {
      id: 'INFO-1',
      minggu: 10,
      judul: 'Deadline Laporan Praktikum',
      isi: 'Kumpulkan laporan praktikum Telekomunikasi hari Jumat pukul 15.00 WIB.',
      tanggal: '19/12/2026',
    },
    {
      id: 'INFO-2',
      minggu: 9,
      judul: 'Jadwal Pengganti Kuliah',
      isi: 'Kuliah hari Selasa dipindah ke Lab Jaringan lantai 2.',
      tanggal: '12/12/2026',
    },
  ]);

  const [pollingList, setPollingList] = useState([
    {
      id_poll: 'POLL-1',
      pertanyaan: 'Desain PDL Kelas TE 2B pilih warna apa?',
      opsi: ['Navy Gelap', 'Abu-abu Misty', 'Hitam Elegan'],
      tanggal: '19/12/2026',
    },
  ]);

  const [suara, setSuara] = useState([]);

  const loadData = async () => {
    setLoading(true);
    if (!API_URL) {
      setDataSiswa(DUMMY_SISWA);
      if (!selectedId) setSelectedId(DUMMY_SISWA[0].id);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      if (data.mingguBerjalan) setMingguBerjalan(data.mingguBerjalan);
      if (data.pengumumanList) setPengumumanList(data.pengumumanList);
      if (data.pollingList) setPollingList(data.pollingList);
      if (data.suara) setSuara(data.suara);

      const merged = data.siswa.map((s) => {
        const trxs = data.transaksi.filter((t) => t.id_siswa === s.id);
        const lastTrx = trxs[trxs.length - 1];
        return {
          ...s,
          mingguDibayar: trxs.reduce((a, b) => a + b.minggu_cover, 0),
          totalBayar: trxs.reduce((a, b) => a + b.nominal, 0),
          totalDenda: trxs.reduce((a, b) => a + b.denda, 0),
          tanggalTerakhir: lastTrx ? lastTrx.tanggal : null,
        };
      });
      setDataSiswa(merged);
      if (merged.length > 0 && !selectedId) setSelectedId(merged[0].id);
    } catch {
      setDataSiswa(DUMMY_SISWA);
      setSelectedId(DUMMY_SISWA[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const today = () => new Date().toLocaleDateString('id-ID');

  const handleClickAdmin = () => {
    if (role === 'admin') {
      setRole('umum');
      localStorage.setItem('kas_admin_role', 'umum');
      return;
    }
    if (adminAuth) {
      setRole('admin');
      localStorage.setItem('kas_admin_role', 'admin');
    } else {
      setShowLogin(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('kas_admin_auth');
    localStorage.removeItem('kas_admin_role');
    setAdminAuth(null);
    setRole('umum');
  };

  const handleUbahMinggu = async (baru) => {
    const num = Number(baru);
    if (num < 1) return;
    setMingguBerjalan(num);
    if (API_URL && adminAuth) {
      await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'setMinggu', minggu: num, ...adminAuth }),
      });
    }
  };

  const handleAddPengumuman = async ({ minggu, judul, isi }) => {
    const tanggal = today();
    const tempItem = { id: 'INFO-' + Date.now(), minggu, judul, isi, tanggal };
    setPengumumanList((prev) => [tempItem, ...prev]);
    if (API_URL && adminAuth) {
      await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'addPengumuman', minggu, judul, isi, tanggal, ...adminAuth }),
      });
      loadData();
    }
  };

  const handleEditPengumuman = async ({ id, minggu, judul, isi }) => {
    const tanggal = today();
    setPengumumanList((prev) =>
      prev.map((p) => (p.id === id ? { ...p, minggu, judul, isi, tanggal } : p))
    );
    if (API_URL && adminAuth) {
      await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'editPengumuman', id, minggu, judul, isi, tanggal, ...adminAuth }),
      });
    }
  };

  const handleAddPoll = async ({ pertanyaan, opsi }) => {
    const tanggal = today();
    const tempPoll = { id_poll: 'POLL-' + Date.now(), pertanyaan, opsi, tanggal };
    setPollingList((prev) => [tempPoll, ...prev]);
    if (API_URL && adminAuth) {
      await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'addPolling', pertanyaan, opsi, tanggal, ...adminAuth }),
      });
      loadData();
    }
  };

  const handleVote = async ({ id_poll, nama, nim, pilihan }) => {
    const tanggal = today();
    setSuara((prev) => [...prev, { id_poll, tanggal, nama, nim, pilihan }]);
    if (API_URL) {
      await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'vote', id_poll, tanggal, nama, nim, pilihan }),
      });
    }
    alert('Terima kasih, suara kamu sudah tercatat!');
  };

  const handleSimpanKas = async ({ id_siswa, nominal, metode, kenaDenda }) => {
    const minggu_cover =
      kenaDenda && nominal >= 10000
        ? Math.floor((nominal - DENDA_TELAT) / TARIF_NORMAL)
        : Math.floor(nominal / TARIF_NORMAL);
    const denda = kenaDenda ? DENDA_TELAT : 0;
    const tanggal = today();

    if (!API_URL) {
      setDataSiswa((prev) =>
        prev.map((m) =>
          m.id === id_siswa
            ? {
                ...m,
                mingguDibayar: m.mingguDibayar + minggu_cover,
                totalBayar: m.totalBayar + nominal,
                totalDenda: (m.totalDenda || 0) + denda,
                tanggalTerakhir: tanggal,
              }
            : m
        )
      );
      alert(`[Mode Dummy] Tersimpan Rp${nominal.toLocaleString('id-ID')}`);
      return;
    }

    await fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify({
        action: 'tambahKas',
        id_siswa,
        nominal,
        minggu_cover,
        denda,
        metode,
        tanggal,
        ...adminAuth,
      }),
    });
    alert('Data kas tersimpan ke Google Sheets!');
    loadData();
  };

  const stats = useMemo(() => {
    const totalMasuk = dataSiswa.reduce((a, m) => a + m.totalBayar, 0);
    const totalTunggakan = dataSiswa.reduce(
      (a, m) => a + Math.max(0, mingguBerjalan - m.mingguDibayar) * TARIF_NORMAL,
      0
    );
    const jumlahNunggak = dataSiswa.filter((m) => m.mingguDibayar < mingguBerjalan).length;
    return { totalMasuk, totalTunggakan, jumlahNunggak };
  }, [dataSiswa, mingguBerjalan]);

  const selected = dataSiswa.find((m) => m.id === selectedId) || dataSiswa[0];

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 md:p-6 max-w-[1400px] mx-auto">
      <div className="space-y-6">
        <Navbar
          role={role}
          onClickAdmin={handleClickAdmin}
          onLogout={handleLogout}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {showLogin && (
          <AdminLoginModal
            onClose={() => setShowLogin(false)}
            onLoginSuccess={(auth) => {
              setAdminAuth(auth);
              setShowLogin(false);
              setRole('admin');
              localStorage.setItem('kas_admin_role', 'admin');
            }}
          />
        )}

        {role === 'admin' && (
          <div className="bg-[#181829] text-white rounded-[24px] p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#9b9aff] font-semibold uppercase tracking-wide">
                Kontrol Admin TE 2B
              </p>
              <p className="text-sm">Atur minggu perkuliahan saat ini</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleUbahMinggu(mingguBerjalan - 1)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20"
              >
                -
              </button>
              <span className="px-4 py-1.5 bg-[#5E5CE6] rounded-full text-sm font-bold">
                Minggu ke-{mingguBerjalan}
              </span>
              <button
                onClick={() => handleUbahMinggu(mingguBerjalan + 1)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20"
              >
                +
              </button>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeSection
            pengumumanList={pengumumanList}
            mingguBerjalan={mingguBerjalan}
            onGoToTab={setActiveTab}
          />
        )}

        {activeTab === 'kas' &&
          (loading ? (
            <p className="text-center py-20 text-gray-400">Memuat data kas...</p>
          ) : (
            <>
              <StatCards stats={stats} pengeluaran={0} />
              <StudentPanel
                list={dataSiswa}
                selected={selected}
                setSelectedId={setSelectedId}
                role={role}
                mingguBerjalan={mingguBerjalan}
                onSimpanKas={handleSimpanKas}
              />
            </>
          ))}

        {activeTab === 'polling' && (
          <PollingSection
            pollingList={pollingList}
            suara={suara}
            role={role}
            onVote={handleVote}
            onAddPoll={handleAddPoll}
          />
        )}

        {activeTab === 'info' && (
          <AnnouncementSection
            list={pengumumanList}
            mingguBerjalan={mingguBerjalan}
            role={role}
            onAdd={handleAddPengumuman}
            onEdit={handleEditPengumuman}
          />
        )}
      </div>

      <Footer />
    </div>
  );
}