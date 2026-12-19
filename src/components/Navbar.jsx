import React from 'react';
import { Home, Wallet, Vote, FileText, Lock, Unlock, LogOut } from 'lucide-react';

export default function Navbar({ role, onClickAdmin, onLogout, activeTab, setActiveTab }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
        <div className="w-11 h-11 rounded-xl bg-[#5E5CE6]/10 border-2 border-dashed border-[#5E5CE6]/40 flex items-center justify-center text-[#5E5CE6] font-bold text-xs">
          LOGO
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight leading-none">TE 2B POLINES</h1>
          <p className="text-xs text-gray-400 mt-1">Teknik Telekomunikasi</p>
        </div>
      </div>

      <nav className="flex items-center bg-[#181829] text-gray-300 p-1.5 rounded-full shadow-lg overflow-x-auto">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'kas', label: 'Kas Kelas', icon: Wallet },
          { id: 'polling', label: 'Polling', icon: Vote },
          { id: 'info', label: 'Pengumuman', icon: FileText },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                active ? 'bg-[#5E5CE6] text-white shadow-md shadow-[#5E5CE6]/40' : 'hover:text-white'
              }`}
            >
              <Icon size={15} /> {item.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={onClickAdmin}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
            role === 'admin'
              ? 'bg-[#181829] text-white border-[#181829]'
              : 'bg-white text-gray-700 border-gray-200 hover:border-[#5E5CE6]'
          }`}
        >
          {role === 'admin' ? <Unlock size={14} /> : <Lock size={14} />}
          {role === 'admin' ? 'Mode Admin' : 'Masuk Admin'}
        </button>

        {role === 'admin' && (
          <button onClick={onLogout} title="Keluar" className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-100 rounded-full">
            <LogOut size={15} />
          </button>
        )}
      </div>
    </header>
  );
}