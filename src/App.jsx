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

export default function App() {
  const [adminAuth, setAdminAuth] = useState(() => {
    const saved = localStorage.getItem('kas_admin_auth');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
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
  const [errorMsg, setErrorMsg] = useState('');

  const [pengumumanList, setPengumumanList] = useState([]);
  const [pollingList, setPollingList] = useState([]);
  const [suara, setSuara] = useState([]);

  const loadData = async () => {
    setLoading(true);
    setErrorMsg('');

    if (!API_URL) {
      setErrorMsg('API_URL di src/config.js masih kosong. Isi dengan URL /exec Google Apps Script.');
      setDataSiswa([]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.mingguBerjalan) setMingguBerjalan(Number(data.mingguBerjalan));
      if (Array.isArray(data.pengumumanList)) setPengumumanList(data.pengumumanList);
      if (Array.isArray(data.pollingList)) setPollingList(data.pollingList);
      if (Array.isArray(data.suara)) setSuara(data.suara);

      const siswaList = Array.isArray(data.siswa) ? data.siswa : [];
      const transaksiList = Array.isArray(data.transaksi) ? data.transaksi : [];

      const merged = siswaList.map((s) => {
        const trxs = transaksiList.filter((t) => String(t.id_siswa) === String(s.id));
        const lastTrx = trxs[trxs.length - 1];
        return {
          ...s,
          mingguDibayar: trxs.reduce((a, b) => a + (Number(b.minggu_cover) || 0), 0),
          totalBayar: trxs.reduce((a, b) => a + (Number(b.nominal) || 0), 0),
          totalDenda: trxs.reduce((a, b) => a + (Number(b.denda) || 0), 0),
          tanggalTerakhir: lastTrx ? lastTrx.tanggal : null,
        };
      });

      setDataSiswa(merged);
      if (merged.length > 0 && !selectedId) setSelectedId(merged[0].id);
    } catch (err) {
      console.error('Gagal mengambil data dari Google Sheets:', err);
      setErrorMsg('Gagal terhubung ke Google Sheets. Cek API_URL & pastikan deployment Apps Script disetel ke Anyone.');
      setDataSiswa([]);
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
    const labelAdmin = adminAuth ? `${adminAuth.nama} (${adminAuth.jabatan})` : '';
    const tempItem = { id: 'INFO-' + Date.now(), minggu, judul, isi, tanggal, admin: labelAdmin };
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
    const labelAdmin = adminAuth ? `Diedit: ${adminAuth.nama} (${adminAuth.jabatan})` : '';
    setPengumumanList((prev) =>
      prev.map((p) => (p.id === id ? { ...p, minggu, judul, isi, tanggal, admin: labelAdmin } : p))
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
    const labelAdmin = adminAuth ? `${adminAuth.nama} (${adminAuth.jabatan})` : '';
    const tempPoll = { id_poll: 'POLL-' + Date.now(), pertanyaan, opsi, tanggal, admin: labelAdmin };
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
    const nominalNum = Number(nominal) || 0;
    const minggu_cover =
      kenaDenda && nominalNum >= 10000
        ? Math.floor((nominalNum - DENDA_TELAT) / TARIF_NORMAL)
        : Math.floor(nominalNum / TARIF_NORMAL);
    const denda = kenaDenda ? DENDA_TELAT : 0;
    const tanggal = today();

    if (!API_URL) {
      alert('API_URL belum diatur di src/config.js!');
      return;
    }

    await fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify({
        action: 'tambahKas',
        id_siswa,
        nominal: nominalNum,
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
    const totalMasuk = dataSiswa.reduce((a, m) => a + (Number(m.totalBayar) || 0), 0);
    const totalTunggakan = dataSiswa.reduce(
      (a, m) => a + Math.max(0, mingguBerjalan - (Number(m.mingguDibayar) || 0)) * TARIF_NORMAL,
      0
    );
    const jumlahNunggak = dataSiswa.filter(
      (m) => (Number(m.mingguDibayar) || 0) < mingguBerjalan
    ).length;
    const jumlahLunas = dataSiswa.length - jumlahNunggak;
    return { totalMasuk, totalTunggakan, jumlahNunggak, jumlahLunas, totalSiswa: dataSiswa.length };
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

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-4">
            {errorMsg}
          </div>
        )}

        {role === 'admin' && (
          <div className="bg-[#181829] text-white rounded-[24px] p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#9b9aff] font-semibold uppercase tracking-wide">
                Mode Admin · {adminAuth?.nama || 'Admin'} ({adminAuth?.jabatan || 'Pengurus'})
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
              {dataSiswa.length === 0 ? (
                <div className="bg-white rounded-[28px] p-10 text-center text-gray-400 text-sm border border-gray-100">
                  Data siswa di Google Sheets masih kosong.
                </div>
              ) : (
                <StudentPanel
                  list={dataSiswa}
                  selected={selected}
                  setSelectedId={setSelectedId}
                  role={role}
                  mingguBerjalan={mingguBerjalan}
                  onSimpanKas={handleSimpanKas}
                />
              )}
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