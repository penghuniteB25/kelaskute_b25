import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-12 pt-6 pb-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
      <div>
        <strong className="text-[#181829]">Kelas TE 2B</strong> · Teknik Telekomunikasi · Jurusan Teknik Elektro
      </div>
      <div>
        Politeknik Negeri Semarang (Polines) © {new Date().getFullYear()}
      </div>
    </footer>
  );
}