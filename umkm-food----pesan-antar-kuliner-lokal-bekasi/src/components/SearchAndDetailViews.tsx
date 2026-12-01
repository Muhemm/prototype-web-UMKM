import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DELIVERY_FEE,
  formatPriceNumber,
  formatRupiah,
  MENU_CATALOG,
  SERVICE_FEE,
} from '../data/menuData';

export const SearchView: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    cart,
    addToCart,
    updateCartQuantity,
    openMenuDetail,
  } = useApp();

  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_CATALOG.filter((item) => {
      const catMatch =
        selectedCategoryFilter === 'all' || item.category === selectedCategoryFilter;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.vendor.toLowerCase().includes(q) ||
        item.popularTag.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [searchQuery, selectedCategoryFilter]);

  return (
    <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Hasil pencarian
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          Ketik untuk mencari menu favorit Anda. Tambahkan menu langsung dari hasil di bawah.
        </p>
      </div>

      {/* Wide white search input bar matching Figma 27 */}
      <div className="bg-white rounded-xl border border-[#E2E0D0] px-4 py-2.5 flex items-center gap-3">
        <Search className="w-4 h-4 text-[#6A6A63] shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Ayam geprek"
          className="flex-1 text-sm text-[#1C1D1D] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus kata kunci"
            className="text-[#6A6A63] hover:text-[#1C1D1D] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E0D0] p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#1C1D1D]">Menu tidak ditemukan</p>
          <p className="text-xs sm:text-sm text-[#6A6A63]">
            Coba kata kunci lain seperti Ayam geprek, Bakso, Mie Ayam, atau Es Teh.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {results.map((item) => {
            const inCart = cart.find((c) => c.menuId === item.id);
            const qty = inCart?.quantity ?? 0;

            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E2E0D0] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => openMenuDetail(item)}
                  className="aspect-[16/10] w-full overflow-hidden bg-[#F3F2E7] cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => openMenuDetail(item)}
                      className="text-left cursor-pointer"
                    >
                      <h2 className="font-display text-sm sm:text-base font-bold text-[#1C1D1D] hover:text-[#2E5A44]">
                        {item.title}
                      </h2>
                    </button>
                    <p className="text-xs text-[#6A6A63] mt-0.5 line-clamp-1">{item.subtitle}</p>
                    <p className="text-[11px] text-[#2E5A44] mt-1">
                      Tersedia {item.reviewCount} · rating {item.rating.toFixed(1)}/5
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <p className="font-display text-base font-extrabold text-[#1C1D1D] tabular-nums">
                      Rp{formatPriceNumber(item.price)}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={qty === 0}
                        onClick={() => void updateCartQuantity(item.id, -1)}
                        aria-label={`Kurangi ${item.title}`}
                        className="w-8 h-8 rounded-lg border border-[#E2E0D0] bg-white text-[#1C1D1D] flex items-center justify-center disabled:opacity-40 hover:border-[#2E5A44] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => void addToCart(item, 1)}
                        className="flex-1 py-2 px-3 rounded-lg bg-[#C14C00] text-white text-xs font-bold hover:bg-[#a64000] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom quick category filter buttons matching Figma 27 */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSelectedCategoryFilter(selectedCategoryFilter === 'makanan' ? 'all' : 'makanan');
          }}
          className={`px-5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            selectedCategoryFilter === 'makanan'
              ? 'bg-[#2E5A44] border-[#2E5A44] text-white'
              : 'bg-white border-[#2E5A44] text-[#2E5A44] hover:bg-[#E6EFE9]'
          }`}
        >
          Jelajah makanan
        </button>
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSelectedCategoryFilter(selectedCategoryFilter === 'minuman' ? 'all' : 'minuman');
          }}
          className={`px-5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            selectedCategoryFilter === 'minuman'
              ? 'bg-[#2E5A44] border-[#2E5A44] text-white'
              : 'bg-white border-[#2E5A44] text-[#2E5A44] hover:bg-[#E6EFE9]'
          }`}
        >
          Jelajah minuman
        </button>
      </div>
    </main>
  );
};

export const ProductDetailView: React.FC = () => {
  const { selectedMenuItem, addToCart, buyNowItem, navigate } = useApp();

  return (
    <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1D1D]">
          Paket lengkap, perut senang.
        </h1>
        <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
          {selectedMenuItem.vendor} · Estimasi 15–20 menit
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left card + Kembali ke menu */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-4 space-y-4">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#F3F2E7]">
              <img
                src={selectedMenuItem.imageUrl}
                alt={selectedMenuItem.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <img
                src={selectedMenuItem.imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover bg-[#F3F2E7] shrink-0"
              />
              <div>
                <p className="text-xs font-bold text-[#2E5A44]">{selectedMenuItem.highlightNote}</p>
                <p className="text-xs text-[#6A6A63]">{selectedMenuItem.subtitle}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-5 py-2.5 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs font-bold hover:bg-[#E6EFE9] transition-colors cursor-pointer"
          >
            Kembali ke menu
          </button>
        </div>

        {/* Right package details card matching Figma 09 */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E0D0] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1C1D1D]">
              {selectedMenuItem.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#6A6A63] leading-relaxed">
              {selectedMenuItem.description}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#1C1D1D]">Isi paket</h3>
            <ul className="space-y-2.5">
              {selectedMenuItem.packageItems.map((pkg, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between text-xs sm:text-sm text-[#4A4E49]"
                >
                  <span>{pkg.name}</span>
                  <span className="font-semibold text-[#1C1D1D] tabular-nums">
                    Rp{formatPriceNumber(pkg.price)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#E2E0D0] pt-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#1C1D1D]">Harga paket</span>
              <span className="font-display text-2xl font-extrabold text-[#2E5A44] tabular-nums">
                Rp{formatPriceNumber(selectedMenuItem.price)}
              </span>
            </div>
            <p className="text-xs text-[#6A6A63]">
              Belum termasuk ongkir {formatRupiah(DELIVERY_FEE)} dan layanan{' '}
              {formatRupiah(SERVICE_FEE)}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => void addToCart(selectedMenuItem, 1)}
              className="py-3 px-4 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
            >
              Tambahkan Ke Keranjang
            </button>
            <button
              type="button"
              onClick={() => void buyNowItem(selectedMenuItem, 1)}
              className="py-3 px-4 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
            >
              Bayar Sekarang
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
