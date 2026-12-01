import React, { useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPriceNumber, getMenuImage, RATING_LABELS } from '../data/menuData';
import { OrderRecord } from '../types';

export const OrdersHistoryView: React.FC = () => {
  const { orders, navigate, setActiveOrderId, reorderItems, deleteCompletedOrder } = useApp();

  if (orders.length === 0) {
    return (
      <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
            Pesanan saya
          </h1>
          <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
            Pantau pesanan aktif dan temukan kembali pesanan favorit Anda.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E0D0] p-8 space-y-4">
          <h2 className="font-display text-base font-extrabold text-[#2E5A44]">Belum ada pesanan</h2>
          <p className="text-xs sm:text-sm text-[#6A6A63]">
            Pesanan akan muncul di sini setelah Anda menyelesaikan simulasi pembayaran.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-6 py-2 rounded-lg border border-[#2E5A44] text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] cursor-pointer"
          >
            Jelajah menu
          </button>
        </div>
      </main>
    );
  }

  const openOrderFlow = (order: OrderRecord) => {
    setActiveOrderId(order.id);
    if (order.status === 'pending_payment') {
      navigate(order.paymentMethod === 'qris' ? 'payment_qris' : 'payment_va');
    } else if (order.status === 'expired') {
      navigate('payment_expired');
    } else if (order.status === 'paid') {
      navigate('payment_success');
    } else if (order.status === 'preparing') {
      navigate('order_preparing');
    } else if (order.status === 'delivering') {
      navigate('order_delivering');
    } else {
      navigate('order_completed');
    }
  };

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Pesanan saya
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Pantau pesanan aktif dan temukan kembali pesanan favorit Anda.
        </p>
      </div>

      {/* Matching Figma 20 layout */}
      <div className="space-y-5">
        {orders.map((order) => {
          const firstItem = order.items[0];
          return (
            <div key={order.id} className="space-y-3">
              <div className="bg-white rounded-xl border border-[#2E5A44]/40 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={getMenuImage(firstItem?.imageKey)}
                    alt={firstItem?.title || 'Pesanan'}
                    referrerPolicy="no-referrer"
                    className="w-16 h-12 rounded-lg object-cover bg-[#F3F2E7] shrink-0"
                  />
                  <div>
                    <h2 className="font-display text-sm font-bold text-[#1C1D1D]">
                      {firstItem?.title || 'Pesanan UMKM FOOD'}
                      {order.items.length > 1 ? ` + ${order.items.length - 1} lainnya` : ''}
                    </h2>
                    <p className="text-[11px] text-[#6A6A63]">{order.orderCode}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-5 sm:gap-8">
                  <span className="font-display text-sm font-bold text-[#2E5A44] tabular-nums">
                    Rp {formatPriceNumber(order.totalAmount)}
                  </span>

                  {order.status === 'completed' && !order.hasReview && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveOrderId(order.id);
                        navigate('review');
                      }}
                      className="text-xs font-semibold text-[#1C1D1D] hover:text-[#2E5A44] cursor-pointer"
                    >
                      Beri Ulasan
                    </button>
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void reorderItems(order)}
                      className="px-6 py-2 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] cursor-pointer"
                    >
                      Pesan lagi
                    </button>

                    {order.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => void deleteCompletedOrder(order.id)}
                        aria-label="Hapus pesanan selesai"
                        title="Hapus pesanan selesai"
                        className="p-2 rounded-lg text-[#1C1D1D] hover:text-[#991B1B] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => openOrderFlow(order)}
                  className="px-8 py-2.5 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] cursor-pointer"
                >
                  {order.status === 'pending_payment' ? 'Bayar sekarang' : 'Lihat status pesanan'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
};

export const ReviewView: React.FC = () => {
  const { view, activeOrder, submitReview, navigate, showToast } = useApp();
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (view === 'review_success') {
    return (
      <main className="max-w-[700px] mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-2xl border border-[#E2E0D0] p-8 sm:p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#2E5A44] mx-auto" />
          <h1 className="font-display text-2xl font-extrabold text-[#1C1D1D]">
            Terima kasih atas ulasan Anda!
          </h1>
          <p className="text-xs sm:text-sm text-[#6A6A63] max-w-md mx-auto">
            Ulasan Anda telah tersimpan dan membantu UMKM lokal Bekasi tumbuh lebih baik.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-7 py-2.5 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] cursor-pointer"
          >
            Kembali ke menu
          </button>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    if (rating < 1 || rating > 5) {
      showToast('Pilih nilai 1–5 dahulu sebelum mengirim ulasan.', 'error');
      return;
    }
    setSubmitting(true);
    await submitReview(activeOrder.id, rating, comment);
    setSubmitting(false);
  };

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Bagaimana pesanan Anda?
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Ulasan Anda membantu UMKM lokal tumbuh lebih baik.
        </p>
      </div>

      {/* Centered white review card matching Figma 21 */}
      <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E2E0D0] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-base font-extrabold text-[#1C1D1D]">
            Ulasan pesanan Anda
          </h2>
          <p className="text-xs text-[#6A6A63] mt-0.5">
            Bagikan pengalaman menu dan pengantaran Anda.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#1C1D1D]">Beri nilai 1–5</p>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((num) => {
                const active = rating === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#2E5A44] border-[#2E5A44] text-white'
                        : 'bg-white border-[#2E5A44]/40 text-[#2E5A44] hover:bg-[#E6EFE9]'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-bold text-[#2E5A44]">
              {rating > 0
                ? `${rating} dari 5 · ${RATING_LABELS[rating]}`
                : 'Pilih penilaian Anda'}
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="block text-xs font-semibold text-[#1C1D1D]">
              Ulasan (opsional)
            </label>
            <input
              id="review-comment"
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan pengalaman Anda"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
            />
          </div>

          {rating === 0 && (
            <p className="text-[11px] text-[#6A6A63]">Pilih nilai sebelum mengirim ulasan.</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              rating > 0
                ? 'bg-[#C14C00] text-white hover:bg-[#a64000]'
                : 'bg-[#E6EFE9] text-[#6A6A63]'
            }`}
          >
            {submitting
              ? 'Mengirim...'
              : rating > 0
              ? 'Kirim ulasan'
              : 'Pilih nilai 1–5 dahulu'}
          </button>
        </form>
      </div>
    </main>
  );
};

const FAQS = [
  {
    q: 'Pembayaran belum terkonfirmasi',
    a: 'Periksa nominal dan metode yang dipilih. Jangan membayar dua kali. Buka kembali halaman pembayaran untuk mengecek status.',
  },
  {
    q: 'Kode pembayaran kedaluwarsa',
    a: 'Kembali ke checkout lalu buat kode baru. Kode pembayaran hanya berlaku selama 20 menit.',
  },
  {
    q: 'Pesanan belum sampai',
    a: 'Periksa status pengantaran dan estimasi tiba. Jangan konfirmasikan pesanan sebelum benar-benar diterima.',
  },
  {
    q: 'Ingin mengubah atau menghapus pesanan?',
    a: 'Sebelum membayar, kembali ke keranjang untuk mengubah paket atau menghapusnya. Setelah dibayar, periksa status pesanan terlebih dahulu.',
  },
];

export const HelpCenterView: React.FC = () => {
  const { navigate } = useApp();

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Ada yang bisa dibantu?
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Temukan langkah berikutnya tanpa kehilangan pesanan Anda.
        </p>
      </div>

      {/* Two mint cards side by side matching Figma 22 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#E6EFE9] rounded-xl p-5 space-y-3">
          <div>
            <h2 className="font-display text-sm font-extrabold text-[#2E5A44]">
              Customer service
            </h2>
            <p className="text-xs text-[#4A4E49] mt-0.5">
              Bantuan pembayaran, menu, dan kendala pesanan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('chat_cs')}
            className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] cursor-pointer"
          >
            Chat customer service
          </button>
        </div>

        <div className="bg-[#E6EFE9] rounded-xl p-5 space-y-3">
          <div>
            <h2 className="font-display text-sm font-extrabold text-[#2E5A44]">
              Driver pengantar
            </h2>
            <p className="text-xs text-[#4A4E49] mt-0.5">
              Sampaikan petunjuk alamat dan titik penerimaan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('chat_driver')}
            className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] cursor-pointer"
          >
            Chat driver
          </button>
        </div>
      </div>

      {/* White FAQ card matching Figma 22 */}
      <section className="bg-white rounded-2xl border border-[#E2E0D0] p-6 space-y-5">
        {FAQS.map((item, idx) => (
          <div key={idx} className="space-y-1">
            <h3 className="font-display text-xs sm:text-sm font-bold text-[#2E5A44]">{item.q}</h3>
            <p className="text-xs text-[#6A6A63] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </section>
    </main>
  );
};

export const ChatView: React.FC = () => {
  const { view, navigate, csMessages, driverMessages, sendChatMessage, activeOrder } = useApp();
  const isCs = view === 'chat_cs';
  const messages = isCs ? csMessages : driverMessages;
  const [input, setInput] = useState('');

  const quickPrompts = isCs
    ? [
        'Pembayaran saya belum terkonfirmasi',
        'Pesanan saya belum sampai',
        'Ingin mengubah catatan alamat',
      ]
    : [
        'Tolong hubungi saya saat tiba di gerbang ya',
        'Titipkan di pos satpam depan rumah',
        'Posisi sudah sampai mana Kak?',
      ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setInput('');
    await sendChatMessage(isCs ? 'cs' : 'driver', text);
  };

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          {isCs ? 'Customer service' : 'Hubungi driver'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left white chat box matching Figma 25 & 26 */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-[#E2E0D0] p-6 space-y-5">
          <div>
            <h2 className="font-display text-sm font-extrabold text-[#2E5A44]">
              {isCs ? 'Tim bantuan UMKM FOOD' : 'Eveline · Driver pengantar'}
            </h2>
            <p className="text-[10px] font-bold tracking-wider text-[#6A6A63] mt-0.5">
              SIMULASI PERCAKAPAN
            </p>
          </div>

          <div className="space-y-3 min-h-[260px] max-h-[380px] overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#2E5A44] text-white'
                      : 'bg-[#E6EFE9] text-[#1C1D1D]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setInput(q)}
                  className="text-[11px] font-medium text-[#2E5A44] bg-[#FAF9EC] border border-[#E2E0D0] hover:border-[#2E5A44] px-2.5 py-1 rounded-md cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isCs ? 'Masukkan Pesan' : 'Pilih pesan untuk driver'}
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#FAF9EC] border border-[#E2E0D0] text-xs sm:text-sm focus:outline-none focus:border-[#2E5A44]"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer shrink-0"
              >
                Kirim
              </button>
            </form>
            <p className="text-[11px] text-[#6A6A63]">
              Klik kolom pesan untuk memilih contoh, lalu tekan Kirim.
            </p>
          </div>
        </section>

        {/* Right mint sidebar matching Figma 25 & 26 */}
        <aside className="lg:col-span-4 bg-[#E6EFE9] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-sm font-extrabold text-[#2E5A44]">
            {isCs ? 'Bantuan yang Anda butuhkan' : 'Informasi pengantaran'}
          </h2>
          {isCs ? (
            <p className="text-xs text-[#4A4E49]">Kami siap melayani dengan senang hati</p>
          ) : (
            <div className="text-xs text-[#4A4E49] space-y-2">
              <p className="font-bold text-[#1C1D1D]">
                Eveline · VESPA PRIMAVERA
                <br />B 6226 KZ
              </p>
              <p>
                Estimasi contoh: 3 menit.
                <br />
                Tujuan mengikuti alamat Anda.
              </p>
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            {isCs ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('orders')}
                  className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#C6DBC9] text-center text-xs font-bold text-[#2E5A44] hover:bg-[#FAF9EC] cursor-pointer"
                >
                  Lihat pesanan saya
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeOrder) {
                      navigate(activeOrder.paymentMethod === 'qris' ? 'payment_qris' : 'payment_va');
                    } else {
                      navigate('orders');
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#C6DBC9] text-center text-xs font-bold text-[#2E5A44] hover:bg-[#FAF9EC] cursor-pointer"
                >
                  Periksa pembayaran
                </button>
                <button
                  type="button"
                  onClick={() => setInput('Kendala Pembayaran')}
                  className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#C6DBC9] text-center text-xs font-bold text-[#2E5A44] hover:bg-[#FAF9EC] cursor-pointer"
                >
                  Kendala Pembayaran
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate(activeOrder ? 'order_delivering' : 'orders')}
                  className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#C6DBC9] text-center text-xs font-bold text-[#2E5A44] hover:bg-[#FAF9EC] cursor-pointer"
                >
                  Lihat pelacakan
                </button>
                <button
                  type="button"
                  onClick={() => navigate('chat_cs')}
                  className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#C6DBC9] text-center text-xs font-bold text-[#2E5A44] hover:bg-[#FAF9EC] cursor-pointer"
                >
                  Customer service
                </button>
                <button
                  type="button"
                  onClick={() => navigate('help')}
                  className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#C6DBC9] text-center text-xs font-bold text-[#2E5A44] hover:bg-[#FAF9EC] cursor-pointer"
                >
                  Pusat bantuan
                </button>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
};
