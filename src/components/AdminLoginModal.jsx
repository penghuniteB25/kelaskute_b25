import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { API_URL } from '../config';

export default function AdminLoginModal({ onClose, onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Jika API_URL masih kosong (mode dummy), terima login apa saja yang tidak kosong
    if (!API_URL) {
      localStorage.setItem('kas_admin_auth', JSON.stringify({ username, password }));
      onLoginSuccess({ username, password });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'login', username, password }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        localStorage.setItem('kas_admin_auth', JSON.stringify({ username, password }));
        onLoginSuccess({ username, password });
      } else {
        alert(data.message || 'Username atau Password salah!');
      }
    } catch {
      alert('Gagal terhubung ke server.');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-[#181829]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[28px] p-6 w-full max-w-sm shadow-2xl relative">
        <button onClick={onClose} className="absolute right-5 top-5 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
        <div className="w-12 h-12 rounded-2xl bg-[#5E5CE6]/10 text-[#5E5CE6] flex items-center justify-center mb-4">
          <Lock size={22} />
        </div>
        <h3 className="text-xl font-bold">Login Admin</h3>
        <p className="text-xs text-gray-400 mt-1">Sesi login akan tersimpan di perangkat ini.</p>

        <form onSubmit={handleLogin} className="mt-5 space-y-3">
          <input
            type="text" required placeholder="Username"
            value={username} onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-[#F5F6FA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]"
          />
          <input
            type="password" required placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#F5F6FA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#5E5CE6]"
          />
          <button
            type="submit" disabled={loading}
            className="w-full bg-[#5E5CE6] hover:bg-[#4d4bd1] text-white font-semibold py-2.5 rounded-xl text-sm transition"
          >
            {loading ? 'Memeriksa...' : 'Masuk ke Mode Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}