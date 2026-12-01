import React, { useEffect, useState } from 'react';
import { Check, Copy, MapPin, Navigation, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DRIVER_AVATAR_IMAGE, formatPriceNumber } from '../data/menuData';

const QrSampleSvg: React.FC = () => (
  <svg
    viewBox="0 0 180 180"
    className="w-40 h-40 mx-auto border border-[#E2E0D0] rounded-lg p-2 bg-white"
    aria-label="Kode QRIS contoh"
  >
    <rect x="10" y="10" width="44" height="44" rx="4" fill="#1C1D1D" />
    <rect x="18" y="18" width="28" height="28" rx="2" fill="#FFFFFF" />
    <rect x="24" y="24" width="16" height="16" rx="1" fill="#1C1D1D" />

    <rect x="126" y="10" width="44" height="44" rx="4" fill="#1C1D1D" />
    <rect x="134" y="18" width="28" height="28" rx="2" fill="#FFFFFF" />
    <rect x="140" y="24" width="16" height="16" rx="1" fill="#1C1D1D" />

    <rect x="10" y="126" width="44" height="44" rx="4" fill="#1C1D1D" />
    <rect x="18" y="134" width="28" height="28" rx="2" fill="#FFFFFF" />
    <rect x="24" y="140" width="16" height="16" rx="1" fill="#1C1D1D" />

    <rect x="66" y="18" width="10" height="10" fill="#1C1D1D" />
    <rect x="86" y="18" width="12" height="10" fill="#1C1D1D" />
    <rect x="106" y="26" width="10" height="12" fill="#1C1D1D" />
    <rect x="66" y="40" width="12" height="12" fill="#1C1D1D" />
    <rect x="90" y="42" width="10" height="18" fill="#1C1D1D" />
    <rect x="18" y="66" width="18" height="10" fill="#1C1D1D" />
    <rect x="44" y="66" width="12" height="16" fill="#1C1D1D" />
    <rect x="70" y="66" width="22" height="22" fill="#2E5A44" />
    <rect x="100" y="66" width="12" height="12" fill="#1C1D1D" />
    <rect x="126" y="66" width="18" height="10" fill="#1C1D1D" />
    <rect x="154" y="66" width="16" height="16" fill="#1C1D1D" />
    <rect x="20" y="92" width="12" height="20" fill="#1C1D1D" />
    <rect x="46" y="96" width="16" height="12" fill="#1C1D1D" />
    <rect x="74" y="98" width="16" height="12" fill="#1C1D1D" />
    <rect x="102" y="92" width="16" height="20" fill="#1C1D1D" />
    <rect x="130" y="94" width="12" height="16" fill="#1C1D1D" />
    <rect x="152" y="96" width="18" height="14" fill="#1C1D1D" />
    <rect x="68" y="126" width="14" height="14" fill="#1C1D1D" />
    <rect x="92" y="126" width="18" height="10" fill="#1C1D1D" />
    <rect x="122" y="126" width="14" height="18" fill="#1C1D1D" />
    <rect x="148" y="126" width="22" height="12" fill="#1C1D1D" />
    <rect x="70" y="152" width="24" height="16" fill="#1C1D1D" />
    <rect x="104" y="148" width="16" height="20" fill="#1C1D1D" />
    <rect x="132" y="154" width="14" height="14" fill="#1C1D1D" />
    <rect x="156" y="148" width="14" height="20" fill="#1C1D1D" />
  </svg>
);

export const PaymentView: React.FC = () => {
  const {
    view,
    navigate,
    activeOrder,
    confirmOrderPayment,
    expireOrderPayment,
    regeneratePaymentCode,
    showToast,
  } = useApp();

  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (view !== 'payment_qris' && view !== 'payment_va') return;
    setSecondsLeft(20 * 60);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [view]);

  if (!activeOrder) {
    return (
      <main className="max-w-[700px] mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-sm text-[#6A6A63]">Tidak ada tagihan pembayaran aktif.</p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-6 py-2.5 rounded-lg bg-[#C14C00] text-white text-sm font-bold cursor-pointer"
        >
          Kembali ke menu
        </button>
      </main>
    );
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  if (view === 'payment_expired') {
    return (
      <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
            Waktu pembayaran habis
          </h1>
          <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
            Pesanan belum dibayar. Tidak ada saldo yang dipotong oleh alur pratinjau ini.
          </p>
        </div>

        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E2E0D0] p-8 space-y-5">
          <h2 className="font-display text-base font-extrabold text-[#2E5A44]">
            Buat pembayaran baru
          </h2>
          <p className="text-xs sm:text-sm text-[#6A6A63] leading-relaxed">
            Kode pembayaran berlaku selama 20 menit. Demi keamanan, kode yang kedaluwarsa tidak
            dapat digunakan kembali.
          </p>
          <div className="text-xs sm:text-sm text-[#1C1D1D] font-semibold space-y-0.5">
            <p>Pilihan menu Anda tetap tersimpan.</p>
            <p>Buat kode pembayaran baru untuk melanjutkan.</p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => void regeneratePaymentCode(activeOrder.id)}
              className="w-full py-3 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] cursor-pointer"
            >
              Buat kode pembayaran baru
            </button>
            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="w-full py-3 rounded-lg border border-[#2E5A44] text-[#2E5A44] text-xs sm:text-sm font-bold hover:bg-[#E6EFE9] cursor-pointer"
            >
              Ubah metode pembayaran
            </button>
          </div>
        </div>
      </main>
    );
  }

  const isQris = view === 'payment_qris';

  const handleCopyVa = () => {
    void navigator.clipboard?.writeText(activeOrder.virtualAccount.replace(/\s+/g, ''));
    setCopied(true);
    showToast('Nomor Virtual Account disalin', 'success');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          {isQris ? 'Bayar dengan QRIS' : `Bayar dengan ${activeOrder.bankName}`}
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Selesaikan pembayaran agar restoran dapat memproses pesanan Anda.
        </p>
      </div>

      {/* Top mint banner matching Figma 13 & 14 */}
      <div className="bg-[#E6EFE9] rounded-xl px-5 py-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold text-[#4A4E49]">Total pembayaran</p>
          <p className="font-display text-xl font-extrabold text-[#2E5A44] tabular-nums">
            Rp {formatPriceNumber(activeOrder.totalAmount)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold text-[#4A4E49]">Batas waktu pembayaran</p>
          <p className="font-display text-lg font-extrabold text-[#2E5A44] tabular-nums">
            {mm}:{ss} menit
          </p>
        </div>
      </div>

      {/* Two equal white cards below */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <div className="md:col-span-6 bg-white rounded-2xl border border-[#E2E0D0] p-6 flex flex-col justify-between gap-5">
          {isQris ? (
            <div className="space-y-4 text-center">
              <p className="text-xs font-bold text-[#1C1D1D]">
                Scan kode QR melalui aplikasi pilihan Anda
              </p>
              <QrSampleSvg />
              <div className="space-y-0.5 text-left">
                <p className="text-[11px] font-bold text-[#2E5A44]">
                  CONTOH QR · BUKAN UNTUK TRANSAKSI
                </p>
                <p className="font-mono text-[11px] text-[#6A6A63]">NMID: ID2025444802321</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="font-display text-sm font-bold text-[#2E5A44]">
                {activeOrder.bankName}
              </h2>
              <div className="space-y-1">
                <p className="text-[11px] text-[#6A6A63]">Nomor Virtual Account</p>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-lg sm:text-xl font-extrabold text-[#1C1D1D] tabular-nums">
                    {activeOrder.virtualAccount}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyVa}
                    aria-label="Salin nomor Virtual Account"
                    className="p-2 rounded-lg bg-[#E6EFE9] text-[#2E5A44] hover:bg-[#d8e8dd] cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-[#6A6A63]">Nomor contoh dari desain awal.</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] text-[#6A6A63]">Bayar sesuai nominal</p>
                <p className="font-display text-lg font-extrabold text-[#2E5A44] tabular-nums">
                  Rp {formatPriceNumber(activeOrder.totalAmount)}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => void confirmOrderPayment(activeOrder.id)}
            className="w-full py-3 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
          >
            Cek status pembayaran
          </button>
        </div>

        <div className="md:col-span-6 bg-white rounded-2xl border border-[#E2E0D0] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h2 className="font-display text-sm font-extrabold text-[#1C1D1D]">Cara membayar</h2>
            <ol className="space-y-3 text-xs sm:text-sm text-[#4A4E49]">
              {(isQris
                ? [
                    'Buka aplikasi bank atau dompet digital yang mendukung QRIS.',
                    'Scan kode QR dari perangkat lain atau pilih gambar QR dari galeri.',
                    'Periksa nominal total yang tertera, lalu konfirmasikan pembayaran.',
                    'Status diperbarui setelah pembayaran berhasil.',
                  ]
                : [
                    'Buka BCA mobile, pilih m-Transfer lalu BCA Virtual Account.',
                    'Masukkan nomor Virtual Account yang tertera di sebelah kiri.',
                    'Periksa penerima dan total tagihan sebelum melanjutkan.',
                    'Masukkan PIN Anda. Simpan bukti pembayaran.',
                  ]
              ).map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded bg-[#E6EFE9] text-[#2E5A44] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-1.5 text-xs pt-2">
            <button
              type="button"
              onClick={() => navigate('help')}
              className="block font-bold text-[#2E5A44] hover:underline cursor-pointer"
            >
              Butuh bantuan?
            </button>
            <button
              type="button"
              onClick={() => void expireOrderPayment(activeOrder.id)}
              className="block text-[#6A6A63] hover:text-[#C14C00] hover:underline cursor-pointer"
            >
              Pembayaran kedaluwarsa?
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export const PaymentSuccessView: React.FC = () => {
  const { activeOrder, advanceOrderStatus, navigate } = useApp();
  if (!activeOrder) return null;

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Pembayaran berhasil!
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Terima kasih. Restoran akan segera menyiapkan pesanan Anda.
        </p>
      </div>

      {/* Left-aligned mint success card matching Figma 16 */}
      <div className="max-w-md space-y-4">
        <div className="bg-[#E6EFE9] rounded-2xl p-6 space-y-4">
          <p className="text-[11px] font-extrabold tracking-wider text-[#2E5A44]">LUNAS</p>
          <h2 className="font-display text-xl font-extrabold text-[#2E5A44] leading-snug">
            Makanan enak sedang menuju harimu.
          </h2>
          <p className="text-xs text-[#4A4E49]">{activeOrder.deliveryAddress}</p>
          <p className="text-xs font-bold text-[#1C1D1D]">Estimasi tiba 15–20 menit</p>
          <button
            type="button"
            onClick={() => void advanceOrderStatus(activeOrder.id, 'preparing')}
            className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] cursor-pointer"
          >
            Lihat status pesanan
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="flex-1 py-2.5 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] cursor-pointer"
          >
            Pesanan saya
          </button>
          <button
            type="button"
            onClick={() => navigate('help')}
            className="flex-1 py-2.5 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] cursor-pointer"
          >
            Butuh bantuan?
          </button>
        </div>
      </div>
    </main>
  );
};

export const OrderPreparingView: React.FC = () => {
  const { activeOrder, advanceOrderStatus, navigate } = useApp();
  if (!activeOrder) return null;

  const steps = [
    { num: '01', title: 'Pembayaran diterima', desc: 'Pembayaran Anda sudah dikonfirmasi.' },
    { num: '02', title: 'Restoran menyiapkan', desc: 'Menu pilihan Anda sedang disiapkan.' },
    { num: '03', title: 'Dalam pengantaran', desc: 'Driver mengambil lalu mengantar pesanan.' },
    { num: '04', title: 'Pesanan diterima', desc: 'Konfirmasi setelah makanan Anda tiba.' },
  ];

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Pesanan sedang disiapkan
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Restoran telah menerima pesanan Anda.
        </p>
      </div>

      {/* White progress card matching Figma 17 */}
      <div className="max-w-md space-y-4">
        <div className="bg-white rounded-2xl border border-[#E2E0D0] p-6 space-y-5">
          <div>
            <p className="text-[11px] text-[#6A6A63]">Estimasi tiba</p>
            <p className="font-display text-xl font-extrabold text-[#2E5A44]">15–20 menit</p>
          </div>

          <div className="space-y-4">
            {steps.map((s) => (
              <div key={s.num} className="space-y-0.5">
                <p className="font-display text-xs sm:text-sm font-bold text-[#1C1D1D]">
                  <span className="text-[#2E5A44] mr-2">{s.num}</span>
                  {s.title}
                </p>
                <p className="text-xs text-[#6A6A63] pl-6">{s.desc}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void advanceOrderStatus(activeOrder.id, 'delivering')}
            className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] cursor-pointer"
          >
            Lihat pengantaran
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('help')}
          className="px-6 py-2.5 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] cursor-pointer"
        >
          Butuh bantuan?
        </button>
      </div>
    </main>
  );
};

export const OrderDeliveringView: React.FC = () => {
  const { activeOrder, advanceOrderStatus, navigate } = useApp();
  if (!activeOrder) return null;

  return (
    <main className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Pesanan sedang diantar
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Driver sudah mengambil pesanan. Bersiap menikmati makanan favorit Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left white driver card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E0D0] p-5 space-y-5">
          <div className="flex items-center gap-3.5">
            <img
              src={DRIVER_AVATAR_IMAGE}
              alt={activeOrder.driverName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-[#2E5A44]"
            />
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#1C1D1D]">
                {activeOrder.driverName}
              </h2>
              <p className="text-[11px] text-[#6A6A63]">
                {activeOrder.driverVehicle} · {activeOrder.driverPlate}
              </p>
              <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1C1D1D]">
                <Star className="w-3 h-3 fill-[#FFCC00] text-[#FFCC00]" />
                5,0 · 250 ulasan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#E6EFE9] rounded-xl p-3">
              <p className="text-[11px] text-[#4A4E49]">Estimasi tiba</p>
              <p className="font-display text-base font-extrabold text-[#2E5A44]">3 menit</p>
            </div>
            <div className="bg-[#E6EFE9] rounded-xl p-3">
              <p className="text-[11px] text-[#4A4E49]">Jarak tersisa</p>
              <p className="font-display text-base font-extrabold text-[#1C1D1D]">0,8 km</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <p className="text-[#6A6A63]">Penjemputan</p>
              <p className="font-bold text-[#1C1D1D]">
                {activeOrder.items[0]?.vendor || 'Ayam Geprek Kaliabang · Bekasi'}
              </p>
            </div>
            <div>
              <p className="text-[#6A6A63]">Tujuan · Rumah</p>
              <p className="font-bold text-[#1C1D1D]">{activeOrder.deliveryAddress}</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('chat_driver')}
              className="w-full py-2.5 rounded-lg border border-[#2E5A44] text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] cursor-pointer"
            >
              Hubungi driver
            </button>
            <button
              type="button"
              onClick={() => void advanceOrderStatus(activeOrder.id, 'completed')}
              className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] cursor-pointer"
            >
              Konfirmasi pesanan diterima
            </button>
          </div>
        </div>

        {/* Right route illustration card matching Figma 18 */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E0D0] overflow-hidden">
            <div className="px-5 py-3 border-b border-[#E2E0D0]">
              <p className="text-xs font-bold text-[#1C1D1D]">Ilustrasi peta dari desain awal</p>
              <p className="text-[11px] text-[#6A6A63]">
                Bukan posisi langsung atau rute geografis pesanan.
              </p>
            </div>
            <div className="bg-[#EEF2EC] p-4 relative">
              <svg viewBox="0 0 520 260" className="w-full h-56 rounded-xl bg-[#E5EBE3]" aria-label="Peta rute pengantaran">
                {/* Road grid background */}
                <path d="M0 60 H520 M0 150 H520 M110 0 V260 M280 0 V260 M420 0 V260" stroke="#FFFFFF" strokeWidth="8" />
                <path d="M0 220 L520 110" stroke="#FFFFFF" strokeWidth="6" />
                {/* Blue route line matching Figma 18 */}
                <path
                  d="M90 195 L180 185 L210 120 L315 115 L360 65"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Origin green pin */}
                <circle cx="90" cy="195" r="10" fill="#2E5A44" stroke="#FFFFFF" strokeWidth="3" />
                {/* Driver dot */}
                <circle cx="210" cy="120" r="10" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
                {/* Destination red pin */}
                <circle cx="360" cy="65" r="10" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
              </svg>
              <div className="mt-3 bg-white rounded-xl px-4 py-2.5 flex items-center justify-between text-xs border border-[#E2E0D0]">
                <span className="inline-flex items-center gap-2 font-semibold text-[#2E5A44]">
                  <Navigation className="w-3.5 h-3.5" />
                  Menuju {activeOrder.deliveryAddress}
                </span>
                <span className="text-[#6A6A63] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF7C12]" />
                  Bekasi Timur
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#E6EFE9] rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#2E5A44]">Makanan belum sampai?</p>
              <p className="text-[11px] text-[#4A4E49]">
                Hubungi driver atau bantuan. Konfirmasikan hanya setelah pesanan diterima.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('help')}
              className="px-4 py-2 rounded-lg bg-white text-[#2E5A44] text-xs font-bold border border-[#C6DBC9] shrink-0 cursor-pointer"
            >
              Bantuan
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export const OrderCompletedView: React.FC = () => {
  const { activeOrder, navigate, reorderItems } = useApp();
  if (!activeOrder) return null;

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Pesanan Anda telah selesai
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Terima kasih telah mendukung UMKM lokal melalui UMKM FOOD.
        </p>
      </div>

      {/* Left-aligned mint completion card matching Figma 19 */}
      <div className="max-w-md space-y-4">
        <div className="bg-[#E6EFE9] rounded-2xl p-6 space-y-4">
          <p className="text-[11px] font-extrabold tracking-wider text-[#2E5A44]">
            PESANAN DITERIMA
          </p>
          <h2 className="font-display text-xl font-extrabold text-[#2E5A44]">
            Selamat menikmati!
          </h2>
          <p className="text-xs text-[#4A4E49]">Pesanan berhasil diterima dan selesai pada</p>
          <p className="font-display text-sm font-extrabold text-[#2E5A44]">
            {activeOrder.completedAtText || 'Senin, 2 Nov 2026 · 07.30 WIB'}
          </p>
          {!activeOrder.hasReview && (
            <button
              type="button"
              onClick={() => navigate('review')}
              className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] cursor-pointer"
            >
              Beri ulasan pesanan
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void reorderItems(activeOrder)}
            className="flex-1 py-2.5 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] cursor-pointer"
          >
            Pesan lagi
          </button>
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="flex-1 py-2.5 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] cursor-pointer"
          >
            Lihat pesanan saya
          </button>
        </div>
      </div>
    </main>
  );
};
