import React, { useState } from 'react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DELIVERY_FEE,
  formatPriceNumber,
  formatRupiah,
  SERVICE_FEE,
} from '../data/menuData';

export const AddressView: React.FC = () => {
  const { address, saveAddress, navigate, cart, showToast } = useApp();
  const [recipientName, setRecipientName] = useState(address.recipientName);
  const [phone, setPhone] = useState(address.phone);
  const [fullAddress, setFullAddress] = useState(address.fullAddress);
  const [notes, setNotes] = useState(address.notes);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !phone.trim() || fullAddress.trim().length < 5) {
      showToast('Mohon lengkapi nama penerima, nomor HP, dan alamat lengkap.', 'error');
      return;
    }
    setSaving(true);
    await saveAddress({
      label: 'Rumah',
      recipientName,
      phone,
      fullAddress,
      notes,
    });
    setSaving(false);
    navigate(cart.length > 0 ? 'checkout' : 'home');
  };

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Ke mana pesanan diantar?
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Pastikan alamat lengkap agar pesanan mudah ditemukan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E0D0] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-sm font-bold text-[#2E5A44]">Alamat utama · Rumah</h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="addr-name" className="block text-xs font-semibold text-[#1C1D1D]">
                Nama penerima
              </label>
              <input
                id="addr-name"
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Penerima pesanan"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="addr-phone" className="block text-xs font-semibold text-[#1C1D1D]">
                Nomor HP
              </label>
              <input
                id="addr-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812 3456 7890"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="addr-full" className="block text-xs font-semibold text-[#1C1D1D]">
                Alamat lengkap
              </label>
              <input
                id="addr-full"
                type="text"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Jl. Melati Raya No.12 Bekasi Timur"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="addr-notes" className="block text-xs font-semibold text-[#1C1D1D]">
                Catatan untuk driver (opsional)
              </label>
              <input
                id="addr-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Hubungi saya saat pesanan tiba"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-lg bg-[#C14C00] text-white text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan alamat & lanjutkan'}
            </button>
          </form>
        </div>

        <aside className="lg:col-span-5 bg-[#E6EFE9] border border-[#C6DBC9] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-sm font-bold text-[#2E5A44]">Pengantaran di Bekasi</h2>
          <p className="text-xs sm:text-sm text-[#4A4E49] leading-relaxed">
            Alamat ini akan digunakan pada ringkasan pembayaran dan pelacakan pesanan.
          </p>
          <div className="pt-2">
            <p className="text-xs font-semibold text-[#2E5A44]">Estimasi tiba</p>
            <p className="font-display text-base font-extrabold text-[#1C1D1D]">15–20 menit</p>
          </div>
        </aside>
      </div>
    </main>
  );
};

export const CartView: React.FC = () => {
  const {
    cart,
    selectedCartItems,
    cartSelectedSubtotal,
    updateCartQuantity,
    toggleCartItemSelected,
    toggleSelectAllCart,
    removeFromCart,
    proceedToCheckout,
    openSearchWithQuery,
  } = useApp();

  const allSelected = cart.length > 0 && cart.every((c) => c.selected);

  if (cart.length === 0) {
    return (
      <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
            Keranjang Anda masih kosong
          </h1>
          <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
            Yuk, temukan makanan lokal favorit untuk mengisi hari Anda.
          </p>
        </div>

        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#E2E0D0] p-8 space-y-5">
          <ShoppingCart className="w-7 h-7 text-[#6A6A63]" />
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-extrabold text-[#1C1D1D]">
              Belum ada menu yang dipilih
            </h2>
            <p className="text-xs sm:text-sm text-[#6A6A63] leading-relaxed">
              Mulai dari paket ayam geprek + nasi + es teh. Harga paket Rp20.000 sebelum ongkir
              dan biaya layanan.
            </p>
          </div>
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => openSearchWithQuery('', 'makanan')}
              className="w-full py-3 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
            >
              Jelajahi makanan
            </button>
            <button
              type="button"
              onClick={() => openSearchWithQuery('', 'minuman')}
              className="w-full py-3 rounded-lg border border-[#2E5A44] text-[#2E5A44] text-xs sm:text-sm font-bold hover:bg-[#E6EFE9] transition-colors cursor-pointer"
            >
              Lihat minuman
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[980px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Keranjang Anda
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Tambah, kurangi, atau hapus pilihan Anda sebelum pembayaran.
        </p>
      </div>

      {/* Wide cart item rows matching Figma 11 */}
      <div className="space-y-3">
        {cart.map((item) => (
          <div
            key={item.menuId}
            className="bg-white rounded-xl border border-[#2E5A44]/40 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 flex-1">
              <input
                type="checkbox"
                checked={item.selected}
                onChange={() => void toggleCartItemSelected(item.menuId)}
                aria-label={`Pilih ${item.title}`}
                className="w-4 h-4 accent-[#2E5A44] rounded cursor-pointer shrink-0"
              />
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-16 h-12 rounded-lg object-cover bg-[#F3F2E7] shrink-0"
              />
              <h2 className="font-display text-sm font-bold text-[#1C1D1D]">{item.title}</h2>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-10 pl-8 sm:pl-0">
              <span className="font-display text-sm font-extrabold text-[#2E5A44] tabular-nums">
                {formatRupiah(item.price)}
              </span>

              <div className="inline-flex items-center gap-3 border border-[#E2E0D0] rounded-lg px-2 py-1 bg-[#FAF9EC]">
                <button
                  type="button"
                  onClick={() => void updateCartQuantity(item.menuId, -1)}
                  aria-label={`Kurangi ${item.title}`}
                  className="text-[#1C1D1D] hover:text-[#C14C00] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-4 text-center text-xs font-bold tabular-nums">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => void updateCartQuantity(item.menuId, 1)}
                  aria-label={`Tambah ${item.title}`}
                  className="text-[#1C1D1D] hover:text-[#2E5A44] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void removeFromCart(item.menuId)}
                className="text-xs font-semibold text-[#1C1D1D] hover:text-[#991B1B] cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add food / Add drink buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => openSearchWithQuery('', 'makanan')}
          className="px-5 py-2 rounded-lg border border-[#2E5A44] bg-white text-xs font-semibold text-[#2E5A44] hover:bg-[#E6EFE9] cursor-pointer"
        >
          Tambah makanan
        </button>
        <button
          type="button"
          onClick={() => openSearchWithQuery('', 'minuman')}
          className="px-5 py-2 rounded-lg border border-[#2E5A44] bg-white text-xs font-semibold text-[#2E5A44] hover:bg-[#E6EFE9] cursor-pointer"
        >
          Tambah minuman
        </button>
      </div>

      {/* Compact bottom summary bar matching Figma 11 */}
      <div className="bg-white rounded-xl border border-[#2E5A44]/40 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-4 max-w-xl">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1D1D] cursor-pointer">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={() => void toggleSelectAllCart()}
            className="w-4 h-4 accent-[#2E5A44] rounded cursor-pointer"
          />
          <span>Pilih Semua</span>
        </label>

        <span className="text-xs text-[#6A6A63] tabular-nums">
          Total: {selectedCartItems.length} Produk
        </span>

        <span className="font-display text-sm font-extrabold text-[#1C1D1D] tabular-nums">
          {formatRupiah(cartSelectedSubtotal)}
        </span>

        <button
          type="button"
          disabled={selectedCartItems.length === 0}
          onClick={proceedToCheckout}
          className="px-6 py-2.5 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] transition-colors disabled:opacity-50 cursor-pointer"
        >
          Checkout
        </button>
      </div>
    </main>
  );
};

export const CheckoutView: React.FC = () => {
  const {
    navigate,
    address,
    selectedCartItems,
    cartSelectedSubtotal,
    paymentMethod,
    setPaymentMethod,
    selectedBank,
    setSelectedBank,
    placeOrder,
  } = useApp();

  const [submitting, setSubmitting] = useState(false);

  const totalAmount = cartSelectedSubtotal + DELIVERY_FEE + SERVICE_FEE;

  const handlePay = async () => {
    setSubmitting(true);
    await placeOrder();
    setSubmitting(false);
  };

  return (
    <main className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Periksa & bayar
        </h1>
        <p className="text-xs text-[#6A6A63] mt-1">Keranjang / Checkout / Pembayaran</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Address card */}
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#1C1D1D]">Diantar ke · {address.label}</p>
              <p className="text-xs sm:text-sm text-[#4A4E49]">{address.fullAddress}</p>
              <p className="text-xs font-semibold text-[#2E5A44]">Estimasi tiba 15–20 menit</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('address')}
              className="px-4 py-1.5 rounded-lg border border-[#2E5A44] text-xs font-bold text-[#2E5A44] hover:bg-[#E6EFE9] cursor-pointer shrink-0"
            >
              Ubah
            </button>
          </div>

          {/* Menu pilihan Anda */}
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#1C1D1D]">Menu pilihan Anda</h2>
            <div className="divide-y divide-[#F0EFE2]">
              {selectedCartItems.map((item) => (
                <div key={item.menuId} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover bg-[#F3F2E7]"
                    />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#1C1D1D]">{item.title}</p>
                      <p className="text-[11px] text-[#6A6A63] tabular-nums">
                        {item.quantity}x · {formatRupiah(item.price)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#1C1D1D] tabular-nums">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pilih metode pembayaran */}
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#1C1D1D]">
              Pilih metode pembayaran
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('bca_va')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  paymentMethod === 'bca_va'
                    ? 'border-[#2E5A44] bg-[#E6EFE9]'
                    : 'border-[#E2E0D0] bg-[#FAF9EC] hover:border-[#2E5A44]'
                }`}
              >
                <p className="font-display text-xs sm:text-sm font-bold text-[#1C1D1D]">
                  Transfer Bank
                </p>
                <p className="text-[11px] text-[#6A6A63]">Melalui Virtual Account</p>
                {paymentMethod === 'bca_va' && (
                  <p className="text-[11px] font-bold text-[#2E5A44] pt-1">● Dipilih</p>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('qris')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  paymentMethod === 'qris'
                    ? 'border-[#2E5A44] bg-[#E6EFE9]'
                    : 'border-[#E2E0D0] bg-[#FAF9EC] hover:border-[#2E5A44]'
                }`}
              >
                <p className="font-display text-xs sm:text-sm font-bold text-[#1C1D1D]">QRIS</p>
                <p className="text-[11px] text-[#6A6A63]">Bank atau dompet digital</p>
                {paymentMethod === 'qris' && (
                  <p className="text-[11px] font-bold text-[#2E5A44] pt-1">● Dipilih</p>
                )}
              </button>
            </div>

            {paymentMethod === 'bca_va' && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label htmlFor="bank-select" className="text-xs font-semibold text-[#6A6A63]">
                  Pilihan Bank
                </label>
                <select
                  id="bank-select"
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="px-3.5 py-2 rounded-lg border border-[#E2E0D0] bg-white text-xs font-semibold text-[#1C1D1D] focus:outline-none focus:border-[#2E5A44] cursor-pointer"
                >
                  <option value="BCA Virtual Account">BCA Virtual Account</option>
                  <option value="Mandiri Virtual Account">Mandiri Virtual Account</option>
                  <option value="BNI Virtual Account">BNI Virtual Account</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Right Ringkasan biaya */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E0D0] p-6 space-y-5">
          <h2 className="font-display text-base font-extrabold text-[#1C1D1D]">Ringkasan biaya</h2>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between text-[#4A4E49]">
              <span>Subtotal menu</span>
              <span className="font-semibold text-[#1C1D1D] tabular-nums">
                Rp {formatPriceNumber(cartSelectedSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#4A4E49]">
              <span>Biaya pengantaran</span>
              <span className="font-semibold text-[#1C1D1D] tabular-nums">
                Rp {formatPriceNumber(DELIVERY_FEE)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#4A4E49]">
              <span>Biaya layanan</span>
              <span className="font-semibold text-[#1C1D1D] tabular-nums">
                Rp {formatPriceNumber(SERVICE_FEE)}
              </span>
            </div>

            <div className="border-t border-[#E2E0D0] pt-3 flex items-center justify-between">
              <span className="font-bold text-[#1C1D1D]">Total</span>
              <span className="font-display text-xl font-extrabold text-[#2E5A44] tabular-nums">
                Rp {formatPriceNumber(totalAmount)}
              </span>
            </div>
          </div>

          <div className="space-y-0.5 text-xs">
            <p className="text-[#6A6A63]">Metode dipilih</p>
            <p className="font-bold text-[#2E5A44]">
              {paymentMethod === 'qris' ? 'QRIS' : selectedBank}
            </p>
          </div>

          <p className="text-[11px] text-[#6A6A63] leading-relaxed">
            Dengan melanjutkan, Anda menyetujui rincian pesanan dan biaya di atas.
          </p>

          <button
            type="button"
            disabled={submitting || selectedCartItems.length === 0}
            onClick={() => void handlePay()}
            className="w-full py-3 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Memproses pesanan...' : 'Bayar sekarang'}
          </button>
        </aside>
      </div>
    </main>
  );
};
