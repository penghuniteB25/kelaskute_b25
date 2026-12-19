import React from 'react';
import { AlertCircle, BarChart3, TrendingUp, QrCode, Banknote } from 'lucide-react';

export default function StatCards({ stats, pengeluaran }) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-gray-500">Total Tunggakan</span>
          <span className="p-2 bg-rose-50 text-rose-500 rounded-full"><AlertCircle size={16} /></span>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold">Rp {stats.totalTunggakan.toLocaleString('id-ID')}</h3>
          <p className="text-xs text-rose-500 mt-1">{stats.jumlahNunggak} mahasiswa belum lunas</p>
        </div>
      </div>

      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-gray-500">Total Kas Masuk</span>
          <span className="p-2 bg-[#5E5CE6]/10 text-[#5E5CE6] rounded-full"><BarChart3 size={16} /></span>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold">Rp {stats.totalMasuk.toLocaleString('id-ID')}</h3>
          <p className="text-xs text-emerald-500 mt-1">↑ Dari 21 mahasiswa</p>
        </div>
      </div>

      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-gray-500">Saldo Kas Saat Ini</span>
          <span className="p-2 bg-emerald-50 text-emerald-500 rounded-full"><TrendingUp size={16} /></span>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold">Rp {(stats.totalMasuk - pengeluaran).toLocaleString('id-ID')}</h3>
          <p className="text-xs text-gray-400 mt-1">Pengeluaran: Rp {pengeluaran.toLocaleString('id-ID')}</p>
        </div>
      </div>

      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
        <span className="text-xs font-medium text-gray-500">Metode Pembayaran</span>
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <div className="bg-[#5E5CE6] text-white p-3 rounded-2xl">
            <QrCode size={16} className="mb-1" />
            <p className="text-sm font-bold">QRIS</p>
          </div>
          <div className="bg-[#F5F6FA] text-[#181829] p-3 rounded-2xl">
            <Banknote size={16} className="mb-1 text-emerald-600" />
            <p className="text-sm font-bold">Cash</p>
          </div>
        </div>
      </div>
    </section>
  );
}