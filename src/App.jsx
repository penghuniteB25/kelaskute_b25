import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Home, Wallet, Vote, Bell, Lock, LogOut, Plus, Minus, X } from 'lucide-react';
import { API_URL, DENDA_TELAT } from './config';
import HomeSection from './components/HomeSection';
import StudentPanel from './components/StudentPanel';
import PollingSection from './components/PollingSection';
import Footer from './components/Footer';
import AnnouncementSection from './components/AnnouncementSection';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [mingguBerjalan, setMingguBerjalan] = useState(1);
  const [siswaList, setSiswaList] = useState([]);
  const [transaksiList, setTransaksiList] = useState([]);
  const [pengumumanList, setPengumumanList] = useState([]);
  const [pollingList, setPollingList] = useState([]);
  const [suaraList, setSuaraList] = useState([]);
  const [selectedId, setSelectedId] = useState('');

  const [admin, setAdmin] = useState(() => {
    try {
      const token = localStorage.getItem('te2b_token');
      const saved = localStorage.getItem('te2b_admin');
      return token && saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setErrorMsg('');
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      if (data.status === 'error') throw new Error(data.message || 'API error');

      setMingguBerjalan(Number(data.mingguBerjalan) || 1);
      const siswa = data.siswa || [];
      setSiswaList(siswa);
      if (siswa.length > 0 && !selectedId) {
        setSelectedId(String(siswa[0].id ?? siswa[0].nim));
      }
      setTransaksiList(data.transaksi || []);
      setPengumumanList(data.pengumumanList || []);
      setPollingList(data.pollingList || []);
      setSuaraList(data.suara || []);
    } catch (err) {
      console.error('Gagal mengambil data:', err);
      setErrorMsg('Gagal terhubung ke Google Sheets. Cek API_URL di src/config.js.');
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const postApi = async (payload) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.json();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const data = await postApi({ action: 'login', username: loginUser.trim(), password: loginPass });
      if (data.status === 'success' && data.token) {
        localStorage.setItem('te2b_token', data.token);
        localStorage.setItem('te2b_admin', JSON.stringify(data.admin));
        setAdmin(data.admin);
        setShowLoginModal(false);
        setLoginUser('');
        setLoginPass('');
      } else {
        setLoginError(data.message || 'Username atau password salah!');
      }
    } catch {
      setLoginError('Gagal menghubungi server.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('te2b_token');
    localStorage.removeItem('te2b_token');
    localStorage.removeItem('te2b_admin');
    setAdmin(null);
    if (token) {
      try { await postApi({ action: 'logout', token }); } catch {}
    }
  };

  const handleAuthFailure = (data) => {
    if (String(data.message || '').toLowerCase().includes('sesi admin')) {
      handleLogout();
      setShowLoginModal(true);
    }
    alert(data.message || 'Aksi gagal.');
  };

  // Optimistic UI: langsung berubah di layar tanpa menunggu delay server
  const handleChangeMinggu = async (delta) => {
    const prev = Number(mingguBerjalan);
    const next = Math.max(1, prev + delta);
    setMingguBerjalan(next);

    try {
      const data = await postApi({
        action: 'setMinggu',
        token: localStorage.getItem('te2b_token'),
        minggu: next,
      });
      if (data.status !== 'success') {
        setMingguBerjalan(prev);
        handleAuthFailure(data);
      }
    } catch {
      setMingguBerjalan(prev);
      alert('Gagal menyimpan perubahan minggu ke server.');
    }
  };

  const enrichedSiswaList = useMemo(() => {
    return siswaList.map((s) => {
      const idVal = String(s.id ?? s.nim ?? '').trim();
      const nimVal = String(s.nim ?? '').trim();
      const trxSiswa = transaksiList.filter((t) => {
        const trxId = String(t.id_siswa ?? t.nim ?? '').trim();
        return trxId === idVal || trxId === nimVal;
      });

      const totalBayar = trxSiswa.reduce((sum, t) => sum + (Number(t.nominal) || 0), 0);
      const totalDenda = trxSiswa.reduce((sum, t) => sum + (Number(t.denda) || 0), 0);
      const mingguDibayar = trxSiswa.reduce(
        (sum, t) => sum + (Number(t.minggu_cover) || Math.floor((Number(t.nominal) || 0) / 5000)),
        0
      );
      const lastTrx = trxSiswa[trxSiswa.length - 1];
      const tanggalTerakhir = lastTrx ? String(lastTrx.tanggal || '') : '';

      return {
        ...s,
        id: idVal,
        nim: nimVal,
        totalBayar,
        totalDenda,
        mingguDibayar,
        tanggalTerakhir,
        riwayat: trxSiswa,
      };
    });
  }, [siswaList, transaksiList]);

  const selectedSiswa =
    enrichedSiswaList.find((s) => s.id === String(selectedId)) || enrichedSiswaList[0];

  const handleSimpanKas = async ({ id_siswa, nominal, metode, kenaDenda }) => {
    const mhs = enrichedSiswaList.find((m) => m.id === String(id_siswa));
    if (!mhs) {
      alert('Mahasiswa tidak ditemukan.');
      return false;
    }

    const nominalNum = Number(nominal) || 0;
    const dendaNum = kenaDenda ? (Number(DENDA_TELAT) || 2000) : 0;
    const mingguCover = Math.max(1, Math.floor(nominalNum / 5000));

    const data = await postApi({
      action: 'tambahKas',
      token: localStorage.getItem('te2b_token'),
      id_siswa: mhs.id,
      nim: mhs.nim,
      nominal: nominalNum,
      minggu_cover: mingguCover,
      denda: dendaNum,
      metode: metode || 'Cash',
    });

    if (data.status === 'success') {
      await loadData();
      return true;
    }
    handleAuthFailure(data);
    return false;
  };

  const handleAddPengumuman = async (payload) => {
    const data = await postApi({ action: 'tambahPengumuman', token: localStorage.getItem('te2b_token'), ...payload });
    if (data.status === 'success') { await loadData(); return true; }
    handleAuthFailure(data);
    return false;
  };

  const handleEditPengumuman = async (payload) => {
    const data = await postApi({ action: 'editPengumuman', token: localStorage.getItem('te2b_token'), ...payload });
    if (data.status === 'success') { await loadData(); return true; }
    handleAuthFailure(data);
    return false;
  };

  const handleAddPolling = async ({ judul, opsi }) => {
    const data = await postApi({ action: 'tambahPolling', token: localStorage.getItem('te2b_token'), judul, opsi });
    if (data.status === 'success') { await loadData(); return true; }
    handleAuthFailure(data);
    return false;
  };

  const handleVote = async ({ id_poll, nim, pilihan }) => {
    const data = await postApi({ action: 'vote', id_poll, nim, pilihan });
    if (data.status === 'success') { await loadData(); return true; }
    alert(data.message || 'Gagal mengirim suara.');
    return false;
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'kas', label: 'Kas Kelas', icon: Wallet },
    { id: 'polling', label: 'Polling', icon: Vote },
    { id: 'info', label: 'Pengumuman', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-[#181829]">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/logokelas.jpg" alt="Logo TE 2B" className="w-10 h-10 object-contain rounded-xl" />
            <div>
              <h1 className="font-bold text-base leading-tight">TE 2B POLINES</h1>
              <p className="text-[11px] text-gray-500">Teknik Telekomunikasi</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-gray-100 p-1 rounded-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    activeTab === item.id ? 'bg-[#5E5CE6] text-white shadow-sm' : 'text-gray-600 hover:text-[#181829]'
                  }`}
                >
                  <Icon size={14} />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {admin ? (
            <button onClick={handleLogout} className="flex items-center gap-1.5 bg-[#181829] text-white px-4 py-2 rounded-full text-xs font-semibold">
              <LogOut size={14} /> <span>{admin.nama}</span>
            </button>
          ) : (
            <button onClick={() => setShowLoginModal(true)} className="flex items-center gap-1.5 bg-[#181829] text-white px-4 py-2 rounded-full text-xs font-semibold">
              <Lock size={14} /> <span>Mode Admin</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-2xl">
            {errorMsg}
          </div>
        )}

        {admin && (
          <div className="bg-[#181829] text-white rounded-[24px] px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#9b9aff] font-bold">
                MODE ADMIN · {admin.nama} ({admin.jabatan})
              </p>
              <p className="text-sm font-medium">Atur minggu perkuliahan saat ini</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => handleChangeMinggu(-1)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
                <Minus size={14} />
              </button>
              <span className="bg-[#5E5CE6] px-4 py-1.5 rounded-full text-xs font-bold">
                Minggu ke-{mingguBerjalan}
              </span>
              <button onClick={() => handleChangeMinggu(1)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
                <Plus size={14} />
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-sm text-gray-500">Memuat data dari Google Sheets...</div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeSection
                pengumumanList={pengumumanList}
                mingguBerjalan={mingguBerjalan}
                onGoToTab={setActiveTab}
              />
            )}
            {activeTab === 'kas' && (
              <StudentPanel
                list={enrichedSiswaList}
                selected={selectedSiswa}
                setSelectedId={setSelectedId}
                role={admin ? 'admin' : 'user'}
                mingguBerjalan={mingguBerjalan}
                onSimpanKas={handleSimpanKas}
              />
            )}
            {activeTab === 'polling' && (
              <PollingSection
                pollingList={pollingList}
                suaraList={suaraList}
                siswaList={siswaList}
                onVote={handleVote}
                isAdmin={Boolean(admin)}
                onAddPolling={handleAddPolling}
              />
            )}
            {activeTab === 'info' && (
              <AnnouncementSection
                list={pengumumanList}
                mingguBerjalan={mingguBerjalan}
                role={admin ? 'admin' : 'user'}
                onAdd={handleAddPengumuman}
                onEdit={handleEditPengumuman}
              />
            )}
          </>
        )}
      </main>
      <Footer />
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] p-6 w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Login Mode Admin</h3>
              <button onClick={() => setShowLoginModal(false)} className="text-gray-400 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            {loginError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">{loginError}</p>
            )}
            <form onSubmit={handleLogin} className="space-y-3">
              <input
                type="text"
                placeholder="Username Admin"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
              <input
                type="password"
                placeholder="Password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-[#5E5CE6] hover:bg-[#4d4bd1] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold"
              >
                {loginLoading ? 'Memverifikasi...' : 'Masuk'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}