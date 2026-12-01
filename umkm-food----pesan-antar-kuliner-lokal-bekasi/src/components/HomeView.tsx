import React, { useMemo, useState } from 'react';
import { ChevronRight, Cloud, MapPin, Plus, Search, Star, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatRupiah,
  getMenuImage,
  HERO_IMAGE,
  IMAGE_MAP,
  MENU_CATALOG,
  POPULAR_CATEGORIES,
} from '../data/menuData';
import { MenuItem } from '../types';

export const MenuCard: React.FC<{ item: MenuItem }> = ({ item }) => {
  const { openMenuDetail, addToCart } = useApp();

  return (
    <article className="group bg-white rounded-xl border border-[#E5E3D5] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F2E7]">
        <button
          type="button"
          onClick={() => openMenuDetail(item)}
          className="w-full h-full block cursor-pointer"
        >
          <img
            src={item.imageUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void addToCart(item, 1);
          }}
          aria-label={`Tambah ${item.title} ke keranjang`}
          className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#C14C00] text-white flex items-center justify-center shadow-md hover:bg-[#a64000] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => openMenuDetail(item)}
        className="p-4 flex-1 flex flex-col justify-between text-left gap-3 cursor-pointer"
      >
        <div>
          <h3 className="font-display text-sm sm:text-base font-bold text-[#1C1D1D] leading-snug group-hover:text-[#2E5A44] transition-colors">
            {item.title}
          </h3>
          <p className="text-xs text-[#6A6A63] mt-0.5 line-clamp-1">{item.subtitle}</p>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#4A4E49]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#1C1D1D] tabular-nums">
              <Star className="w-3 h-3 fill-[#FFCC00] text-[#FFCC00]" />
              {item.rating.toFixed(1).replace('.', ',')} ({item.reviewCount})
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{item.etaText}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{item.distanceKm.toFixed(1).replace('.', ',')} km</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-block px-2.5 py-1 rounded-md bg-[#E6EFE9] text-[#2E5A44] text-[11px] font-semibold">
              Ongkir {formatRupiah(item.deliveryFee)}
            </span>
            <span className="font-display text-xs font-bold text-[#1C1D1D] tabular-nums">
              {formatRupiah(item.price)}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
};

export const HomeView: React.FC = () => {
  const {
    session,
    isCloudSynced,
    loginWithGoogle,
    searchQuery,
    setSearchQuery,
    openSearchWithQuery,
    selectedCategoryFilter,
    selectedPopularTag,
    setSelectedPopularTag,
    sortMode,
    setSortMode,
    navigate,
  } = useApp();

  const [showAllMenus, setShowAllMenus] = useState(false);

  const isLoggedIn = session.mode !== 'guest';

  const filteredItems = useMemo(() => {
    let list = [...MENU_CATALOG];
    if (selectedCategoryFilter !== 'all') {
      list = list.filter((item) => item.category === selectedCategoryFilter);
    }
    if (selectedPopularTag) {
      list = list.filter(
        (item) =>
          item.popularTag.toLowerCase() === selectedPopularTag.toLowerCase() ||
          item.title.toLowerCase().includes(selectedPopularTag.toLowerCase())
      );
    }
    if (sortMode === 'terdekat') {
      list.sort((a, b) => a.distanceKm - b.distanceKm);
    } else if (sortMode === 'termurah') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortMode === 'terpopuler') {
      list.sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount);
    }
    const defaultCount = isLoggedIn ? 8 : 4;
    return showAllMenus ? list : list.slice(0, defaultCount);
  }, [selectedCategoryFilter, selectedPopularTag, sortMode, showAllMenus, isLoggedIn]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openSearchWithQuery(searchQuery, selectedCategoryFilter);
  };

  return (
    <main>
      {/* Cloud database banner */}
      {!isCloudSynced && (
        <div className="bg-[#E6EFE9] border-b border-[#C6DBC9]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[#202521]">
              <Cloud className="w-3.5 h-3.5 text-[#2E5A44] shrink-0" />
              <span>
                Masuk dengan Google agar keranjang, alamat, dan riwayat pesanan tersimpan permanen di
                database cloud.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              className="px-3.5 py-1.5 rounded-lg bg-[#2E5A44] text-white text-xs font-semibold hover:bg-[#234735] transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
            >
              Hubungkan Google
            </button>
          </div>
        </div>
      )}

      {/* Hero Section (Figma 01 & 06) */}
      <section className="bg-[#FAF9EC] py-10 sm:py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <button
              type="button"
              onClick={() => navigate('address')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6EFE9] text-[#2E5A44] text-xs font-semibold hover:bg-[#d8e8dd] transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#2E5A44]" />
              <span>Makanan lokal Bekasi, diantar cepat</span>
            </button>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#1C1D1D] leading-[1.12] text-balance">
              Lapar? Pesan makanan lokal favoritmu.
            </h1>

            <p className="text-sm sm:text-base text-[#6A6A63] max-w-lg leading-relaxed">
              Temukan makanan dan minuman dari UMKM terdekat, lalu kami antar langsung ke pintu
              Anda.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="flex items-center gap-2 bg-white p-1.5 pl-4 rounded-xl border border-[#E2E0D0] shadow-xs max-w-lg"
            >
              <Search className="w-4 h-4 text-[#6A6A63] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Makanan & Minuman"
                className="flex-1 py-2 text-sm text-[#1C1D1D] placeholder:text-[#8A8A80] focus:outline-none min-w-0"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-bold hover:bg-[#a64000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isLoggedIn ? 'Cari' : 'Cari makanan'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-72 h-72 sm:w-88 sm:h-88">
              {/* Outer soft peach ring + circular food image */}
              <div className="w-full h-full rounded-full p-4 bg-[#FFEAD6] shadow-xs">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-white bg-white">
                  <img
                    src={HERO_IMAGE}
                    alt="Ayam Geprek Kaliabang UMKM FOOD"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Floating top-right rating card */}
              <div className="absolute -top-2 right-0 sm:right-2 bg-white rounded-xl border border-[#E5E3D5] shadow-md px-3.5 py-2 flex items-center gap-2.5">
                <Star className="w-5 h-5 fill-[#FFCC00] text-[#FFCC00] shrink-0" />
                <div>
                  <p className="text-xs font-extrabold text-[#1C1D1D] leading-tight">4,8 rating</p>
                  <p className="text-[11px] text-[#6A6A63] leading-tight">dari 500+ ulasan</p>
                </div>
              </div>

              {/* Floating bottom-left ETA card */}
              <div className="absolute bottom-2 -left-2 sm:left-0 bg-white rounded-xl border border-[#E5E3D5] shadow-md px-3.5 py-2 flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#E6EFE9] text-[#2E5A44] flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] text-[#6A6A63] leading-tight">Estimasi tiba</p>
                  <p className="text-xs font-extrabold text-[#1C1D1D] leading-tight">15–20 menit</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Populer White Band */}
      <section className="bg-white py-9 border-y border-[#ECEAE0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1C1D1D]">
                Kategori populer
              </h2>
              <p className="text-xs sm:text-sm text-[#6A6A63] mt-0.5">
                Pilih yang sedang Anda inginkan
              </p>
            </div>
            {selectedPopularTag && (
              <button
                type="button"
                onClick={() => setSelectedPopularTag(null)}
                className="text-xs font-semibold text-[#C14C00] hover:underline cursor-pointer"
              >
                Reset kategori
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 sm:gap-6">
            {POPULAR_CATEGORIES.map((cat) => {
              const isActive = selectedPopularTag === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedPopularTag(isActive ? null : cat.id)}
                  className="group flex flex-col items-center gap-2.5 cursor-pointer"
                >
                  <div
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 transition-all bg-[#FAF9EC] ${
                      isActive
                        ? 'border-[#C14C00] ring-4 ring-[#FFF0E0]'
                        : 'border-[#E5E3D5] group-hover:border-[#2E5A44]'
                    }`}
                  >
                    <img
                      src={getMenuImage(cat.imageKey)}
                      alt={cat.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span
                    className={`text-xs sm:text-sm font-semibold transition-colors ${
                      isActive ? 'text-[#C14C00]' : 'text-[#1C1D1D] group-hover:text-[#2E5A44]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Terdekat dari Anda Cream Band */}
      <section className="bg-[#FAF9EC] py-10 sm:py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1C1D1D]">
                Terdekat dari Anda
              </h2>
              <p className="text-xs sm:text-sm text-[#6A6A63] mt-0.5">
                Dipilih berdasarkan jarak dan rating
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllMenus((v) => !v)}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#2E5A44] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{showAllMenus ? 'Tampilkan ringkas' : 'Lihat semua'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented filter pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: 'terdekat', label: 'Terdekat' },
                { id: 'termurah', label: 'Termurah' },
                { id: 'terpopuler', label: 'Terpopuler' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSortMode(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  sortMode === tab.id
                    ? 'bg-[#2E5A44] border-[#2E5A44] text-white'
                    : 'bg-white border-[#E5E3D5] text-[#4A4E49] hover:border-[#2E5A44]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredItems.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Mengapa UMKM FOOD? White Band (Figma 01) */}
      <section className="bg-white py-12 border-t border-[#ECEAE0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1C1D1D]">
              Mengapa UMKM FOOD?
            </h2>
            <p className="text-xs sm:text-sm text-[#6A6A63] mt-0.5">
              Mendukung usaha lokal, dengan pengalaman pesan-antar yang nyaman
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Driver cepat & tangguh */}
            <div className="bg-[#FAF9EC] rounded-2xl border border-[#E5E3D5] p-5 space-y-4">
              <div className="aspect-[16/9] rounded-xl bg-white border border-[#ECEAE0] overflow-hidden flex items-center justify-center p-4">
                <svg viewBox="0 0 240 120" className="w-full h-full" aria-hidden="true">
                  <rect x="0" y="95" width="240" height="25" fill="#E6EFE9" rx="4" />
                  <path d="M25 95 L55 35 L95 35 L95 95 Z" fill="#C14C00" opacity="0.16" />
                  <rect x="28" y="30" width="52" height="12" rx="3" fill="#2E5A44" />
                  <circle cx="120" cy="86" r="14" fill="#1C1D1D" />
                  <circle cx="120" cy="86" r="6" fill="#FFFFFF" />
                  <circle cx="182" cy="86" r="14" fill="#1C1D1D" />
                  <circle cx="182" cy="86" r="6" fill="#FFFFFF" />
                  <path d="M118 82 L145 55 L186 64 L182 82 Z" fill="#C14C00" />
                  <rect x="108" y="45" width="28" height="24" rx="4" fill="#2E5A44" />
                  <circle cx="156" cy="36" r="10" fill="#2E5A44" />
                  <path d="M144 48 Q158 46 164 62 L144 64 Z" fill="#2E5A44" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1C1D1D]">
                  Driver cepat & tangguh
                </h3>
                <p className="text-xs text-[#6A6A63] mt-1 leading-relaxed">
                  Siap mengantar pesanan Anda kapan saja ke mana saja di Bekasi.
                </p>
              </div>
            </div>

            {/* Card 2: Layanan sepenuh hati */}
            <div className="bg-[#FAF9EC] rounded-2xl border border-[#E5E3D5] p-5 space-y-4">
              <div className="aspect-[16/9] rounded-xl bg-white border border-[#ECEAE0] overflow-hidden flex items-center justify-center p-4">
                <svg viewBox="0 0 240 120" className="w-full h-full" aria-hidden="true">
                  <rect x="35" y="18" width="120" height="84" rx="10" fill="#2E5A44" />
                  <rect x="42" y="25" width="106" height="70" rx="6" fill="#FAF9EC" />
                  <circle cx="70" cy="48" r="13" fill="#C14C00" opacity="0.85" />
                  <circle cx="112" cy="48" r="13" fill="#2E5A44" opacity="0.85" />
                  <circle cx="70" cy="78" r="11" fill="#FFCC00" />
                  <circle cx="112" cy="78" r="11" fill="#E6EFE9" />
                  <circle cx="185" cy="42" r="16" fill="#FFEAD6" />
                  <path d="M164 96 Q185 60 212 96 Z" fill="#C14C00" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1C1D1D]">
                  Layanan sepenuh hati
                </h3>
                <p className="text-xs text-[#6A6A63] mt-1 leading-relaxed">
                  Kami melayani Anda dengan sepenuh hati dari pesan hingga tiba.
                </p>
              </div>
            </div>

            {/* Card 3: Harga terbaik, rasa lokal */}
            <div className="bg-[#FAF9EC] rounded-2xl border border-[#E5E3D5] p-5 space-y-4">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-white border border-[#ECEAE0]">
                <img
                  src={IMAGE_MAP.food_nasgor_soto_bowl}
                  alt="Hidangan kuliner lokal UMKM Bekasi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1C1D1D]">
                  Harga terbaik, rasa lokal
                </h3>
                <p className="text-xs text-[#6A6A63] mt-1 leading-relaxed">
                  Beragam makanan lokal dengan penawaran terbaik untuk Anda.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
