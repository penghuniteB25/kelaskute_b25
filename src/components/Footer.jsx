import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-200 bg-white/70">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500 text-center sm:text-left">
        <div>
          <strong className="text-[#181829]">Kelas TE 2B</strong> · Teknik Telekomunikasi · Jurusan Teknik Elektro
        </div>
        <div>
          Politeknik Negeri Semarang (Polines) © {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}