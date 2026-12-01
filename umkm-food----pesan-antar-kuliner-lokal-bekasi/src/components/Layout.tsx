import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Info,
  MapPin,
  Menu,
  ShoppingCart,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BrandLogo: React.FC<{ inverted?: boolean; onClick?: () => void }> = ({
  inverted = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5A44] rounded"
  >
    <span
      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
        inverted ? 'bg-white text-[#2E5A44]' : 'bg-[#2E5A44] text-white'
      }`}
    >
      <UtensilsCrossed className="w-4 h-4" />
    </span>
    <span
      className={`font-display text-base sm:text-lg font-extrabold tracking-tight ${
        inverted ? 'text-white' : 'text-[#2E5A44]'
      }`}
    >
      UMKM FOOD
    </span>
  </button>
);

export const Navbar: React.FC = () => {
  const {
    view,
    navigate,
    session,
    isCloudSynced,
    loginWithGoogle,
    logout,
    cartCount,
    address,
    activeOrder,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (view.startsWith('auth_')) return null;

  const isLoggedIn = session.mode !== 'guest';
  const isHome = view === 'home';

  const go = (fn: () => void) => {
    setMobileMenuOpen(false);
    fn();
  };

  // Sub-page contextual single-button header matching Figma screens 09–27
  if (!isHome) {
    const rightAction = (() => {
      if (view === 'search') {
        return (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-semibold hover:bg-[#a64000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Keranjang{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            </button>
          </div>
        );
      }
      if (view === 'checkout') {
        return (
          <button
            type="button"
            onClick={() => navigate('cart')}
            className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kembali ke keranjang
          </button>
        );
      }
      if (view === 'payment_qris' || view === 'payment_va' || view === 'payment_expired') {
        return (
          <button
            type="button"
            onClick={() => navigate('checkout')}
            className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ubah pembayaran
          </button>
        );
      }
      if (view === 'order_delivering') {
        return (
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pesanan saya
          </button>
        );
      }
      if (view === 'chat_cs') {
        return (
          <button
            type="button"
            onClick={() => navigate('help')}
            className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kembali ke bantuan
          </button>
        );
      }
      if (view === 'chat_driver') {
        return (
          <button
            type="button"
            onClick={() => navigate(activeOrder ? 'order_delivering' : 'help')}
            className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kembali ke pelacakan
          </button>
        );
      }
      return (
        <div className="flex items-center gap-2.5">
          {view === 'detail' && (
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C14C00] text-white text-xs sm:text-sm font-semibold hover:bg-[#a64000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{cartCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-xs sm:text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Beranda
          </button>
        </div>
      );
    })();

    return (
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E3D5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo onClick={() => navigate('home')} />
          {rightAction}
        </div>
      </header>
    );
  }

  // Home Header: matches Figma 01 (Beranda tamu) and 06 (Beranda logged in)
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E5E3D5]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <BrandLogo onClick={() => go(() => navigate('home'))} />

        {/* Center address bar when signed in (Figma 06) */}
        {isLoggedIn && (
          <button
            type="button"
            onClick={() => go(() => navigate('address'))}
            title={address.fullAddress}
            className="hidden md:inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#1C1D1D] hover:text-[#2E5A44] max-w-[300px] cursor-pointer px-3 py-1.5 rounded-lg hover:bg-[#FAF9EC] transition-colors"
          >
            <MapPin className="w-4 h-4 text-[#FF7C12] shrink-0" />
            <span className="truncate">{address.fullAddress}</span>
          </button>
        )}

        {/* Right actions */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {isLoggedIn ? (
            <>
              {!isCloudSynced && (
                <button
                  type="button"
                  onClick={() => void loginWithGoogle()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E6EFE9] text-[#2E5A44] text-xs font-semibold hover:bg-[#d7e7dc] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  Simpan Cloud
                </button>
              )}
              <button
                type="button"
                onClick={() => go(() => navigate('orders'))}
                className="text-sm font-medium text-[#1C1D1D] hover:text-[#2E5A44] px-2 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pesanan saya
              </button>
              <button
                type="button"
                onClick={() => go(() => navigate('cart'))}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C14C00] text-white text-sm font-semibold hover:bg-[#a64000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Keranjang{cartCount > 0 ? ` (${cartCount})` : ''}</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="px-4 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={() => go(() => navigate('cart'))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E3D5] bg-[#FAF9EC] text-[#1C1D1D] text-sm font-semibold hover:border-[#2E5A44] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 text-[#2E5A44]" />
                  <span className="tabular-nums">{cartCount}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => go(() => navigate('orders'))}
                className="text-sm font-medium text-[#4A4E49] hover:text-[#1C1D1D] px-2 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pesanan saya
              </button>
              <button
                type="button"
                onClick={() => go(() => navigate('auth_login'))}
                className="px-5 py-2 rounded-lg border border-[#2E5A44] bg-white text-[#2E5A44] text-sm font-semibold hover:bg-[#E6EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => go(() => navigate('auth_register'))}
                className="px-5 py-2 rounded-lg bg-[#C14C00] text-white text-sm font-semibold hover:bg-[#a64000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Daftar
              </button>
            </>
          )}
        </div>

        {/* Mobile cart + menu */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => go(() => navigate('cart'))}
            aria-label="Keranjang"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#C14C00] text-white text-xs font-semibold cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && <span className="tabular-nums">{cartCount}</span>}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5E3D5] bg-white text-[#1C1D1D] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[#E5E3D5] bg-white px-4 py-3 space-y-2">
          <button
            type="button"
            onClick={() => go(() => navigate('address'))}
            className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#1C1D1D] bg-[#FAF9EC]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#FF7C12]" />
            <span className="truncate">{address.fullAddress}</span>
          </button>
          <button
            type="button"
            onClick={() => go(() => navigate('orders'))}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#1C1D1D] hover:bg-[#FAF9EC]"
          >
            Pesanan saya
          </button>
          <button
            type="button"
            onClick={() => go(() => navigate('help'))}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#1C1D1D] hover:bg-[#FAF9EC]"
          >
            Pusat bantuan
          </button>
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => go(() => void logout())}
              className="w-full py-2 rounded-lg border border-[#2E5A44] text-[#2E5A44] text-sm font-semibold"
            >
              Keluar
            </button>
          ) : (
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => go(() => navigate('auth_login'))}
                className="flex-1 py-2 rounded-lg border border-[#2E5A44] text-[#2E5A44] text-sm font-semibold"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => go(() => navigate('auth_register'))}
                className="flex-1 py-2 rounded-lg bg-[#C14C00] text-white text-sm font-semibold"
              >
                Daftar
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export const Footer: React.FC = () => {
  const { view, navigate } = useApp();
  if (view.startsWith('auth_')) return null;

  return (
    <footer className="bg-[#2E5A44] text-white mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-display text-sm sm:text-base font-extrabold tracking-tight">
          UMKM FOOD
        </span>

        <button
          type="button"
          onClick={() => navigate('help')}
          className="px-6 py-2 rounded-lg bg-white text-[#2E5A44] text-xs sm:text-sm font-bold hover:bg-[#E6EFE9] transition-colors cursor-pointer"
        >
          Pusat bantuan
        </button>

        <p className="text-xs text-[#D2E2D7] text-center sm:text-right">
          © 2026 UMKM FOOD · Dukung usaha lokal Bekasi
        </p>
      </div>
    </footer>
  );
};

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const Icon =
    toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
  const bg =
    toast.tone === 'success'
      ? 'bg-[#2E5A44] text-white'
      : toast.tone === 'error'
      ? 'bg-[#991B1B] text-white'
      : 'bg-[#1C1D1D] text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl shadow-lg px-4 py-3 flex items-center gap-3 ${bg}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <p className="text-sm font-medium leading-snug flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Tutup notifikasi"
        className="opacity-80 hover:opacity-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
