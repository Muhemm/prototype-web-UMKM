import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Store,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGE_MAP } from '../data/menuData';

const AuthShell: React.FC<{
  backLabel: string;
  onBack: () => void;
  children: React.ReactNode;
}> = ({ backLabel, onBack, children }) => {
  const { navigate } = useApp();

  const thumbKeys = [
    'food_ayam_geprek',
    'food_bakso_mie_ayam',
    'food_nasgor_soto_bowl',
    'drink_es_teh_kopi',
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9EC]">
      {/* Left forest green panel matching Figma 02–05 */}
      <aside className="lg:col-span-5 bg-[#2E5A44] text-white p-8 sm:p-12 flex flex-col justify-between gap-10">
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-white text-[#2E5A44] flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              UMKM FOOD
            </span>
          </button>

          <div className="space-y-3 pt-4">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Makan enak,
              <br />
              tanpa ribet.
            </h1>
            <p className="text-sm text-[#D2E2D7] leading-relaxed max-w-sm">
              Pesan makanan dan minuman dari UMKM lokal Bekasi, diantar cepat sampai depan pintu.
            </p>
          </div>

          <div className="space-y-3.5 pt-2 text-sm text-[#E6EFE9]">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </span>
              <span>Driver cepat & tangguh</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </span>
              <span>Ratusan UMKM lokal terdekat</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span>Pembayaran aman</span>
            </div>
          </div>
        </div>

        {/* 4 overlapping circular food thumbnails (Figma 02–05 bottom left) */}
        <div className="flex items-center -space-x-2 pt-4">
          {thumbKeys.map((key) => (
            <div
              key={key}
              className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#2E5A44] bg-white shadow-sm"
            >
              <img
                src={IMAGE_MAP[key]}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </aside>

      {/* Right warm cream panel */}
      <section className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12">
        <div className="max-w-md w-full mx-auto">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5A44] hover:underline mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {backLabel}
          </button>

          {children}
        </div>
        <div />
      </section>
    </div>
  );
};

export const AuthViews: React.FC = () => {
  const {
    view,
    navigate,
    loginWithGoogle,
    loginPrototype,
    registerPrototype,
    completeOtpVerification,
    consumePostAuthRedirect,
    showToast,
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regTerms, setRegTerms] = useState(false);

  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    const ok = await loginWithGoogle();
    setGoogleLoading(false);
    if (ok) {
      const target = consumePostAuthRedirect() || 'home';
      navigate(target);
    }
  };

  if (view === 'auth_login') {
    return (
      <AuthShell backLabel="Kembali ke beranda" onBack={() => navigate('home')}>
        <div className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1C1D1D]">Masuk</h2>
            <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
              Selamat datang kembali! Masuk untuk melanjutkan pesanan Anda.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!identifier.trim()) {
                showToast('Masukkan email atau nomor HP terlebih dahulu.', 'error');
                return;
              }
              if (password.length < 4) {
                showToast('Masukkan password minimal 4 karakter.', 'error');
                return;
              }
              loginPrototype(identifier.trim());
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label htmlFor="login-id" className="block text-xs font-semibold text-[#1C1D1D]">
                Email atau nomor HP
              </label>
              <input
                id="login-id"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                onFocus={() => {
                  if (!identifier) setIdentifier('contoh@email.com');
                }}
                placeholder="contoh@email.com atau 0812xxxxxxxx"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-pw" className="block text-xs font-semibold text-[#1C1D1D]">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-pw"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full px-3.5 py-2.5 pr-20 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#2E5A44] cursor-pointer"
                >
                  {showPassword ? 'Sembunyi' : 'Tampilkan'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[#4A4E49] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E2E0D0] accent-[#2E5A44]"
                />
                <span>Ingat saya</span>
              </label>
              <button
                type="button"
                onClick={() => navigate('auth_forgot')}
                className="font-semibold text-[#2E5A44] hover:underline cursor-pointer"
              >
                Lupa password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
            >
              Masuk
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-[#8A8A80]">
            <div className="flex-1 h-px bg-[#E2E0D0]" />
            <span>atau</span>
            <div className="flex-1 h-px bg-[#E2E0D0]" />
          </div>

          <button
            type="button"
            disabled={googleLoading}
            onClick={() => void handleGoogleSignIn()}
            className="w-full py-2.5 px-4 rounded-lg border border-[#E2E0D0] bg-white text-[#1C1D1D] text-sm font-semibold hover:border-[#2E5A44] transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {googleLoading ? 'Menghubungkan...' : 'Lanjutkan dengan Google'}
          </button>

          <p className="text-center text-xs text-[#6A6A63]">
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={() => navigate('auth_register')}
              className="font-bold text-[#2E5A44] hover:underline cursor-pointer"
            >
              Daftar
            </button>
          </p>
        </div>
      </AuthShell>
    );
  }

  if (view === 'auth_register') {
    return (
      <AuthShell backLabel="Kembali ke beranda" onBack={() => navigate('home')}>
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1C1D1D]">Buat akun</h2>
            <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
              Daftar gratis dan mulai pesan makanan lokal favorit Anda.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!regName.trim() || !regPhone.trim()) {
                showToast('Lengkapi nama lengkap dan nomor HP Anda.', 'error');
                return;
              }
              if (regPassword.length < 8) {
                showToast('Password minimal 8 karakter.', 'error');
                return;
              }
              if (!regTerms) {
                showToast('Setujui Syarat & Ketentuan terlebih dahulu.', 'error');
                return;
              }
              registerPrototype(regName.trim(), regPhone.trim(), regEmail.trim());
            }}
            className="space-y-3.5"
          >
            <div className="space-y-1">
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#1C1D1D]">
                Nama lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Nama Anda"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#1C1D1D]">
                Nomor HP
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#1C1D1D]">
                Email (opsional)
              </label>
              <input
                id="reg-email"
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="contoh@email.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-pw" className="block text-xs font-semibold text-[#1C1D1D]">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-pw"
                  type={showPassword ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full px-3.5 py-2.5 pr-20 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#2E5A44] cursor-pointer"
                >
                  {showPassword ? 'Sembunyi' : 'Tampilkan'}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#4A4E49] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={regTerms}
                onChange={(e) => setRegTerms(e.target.checked)}
                className="accent-[#2E5A44]"
              />
              <span>Saya menyetujui Syarat & Ketentuan dan Kebijakan Privasi</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
            >
              Daftar
            </button>
          </form>

          <p className="text-center text-xs text-[#6A6A63]">
            Sudah punya akun?{' '}
            <button
              type="button"
              onClick={() => navigate('auth_login')}
              className="font-bold text-[#2E5A44] hover:underline cursor-pointer"
            >
              Masuk
            </button>
          </p>
        </div>
      </AuthShell>
    );
  }

  if (view === 'auth_otp') {
    const otpCode = otpDigits.join('');
    return (
      <AuthShell backLabel="Kembali ke pendaftaran" onBack={() => navigate('auth_register')}>
        <div className="space-y-6 text-center">
          <div className="text-left">
            <h2 className="font-display text-2xl font-extrabold text-[#1C1D1D]">
              Verifikasi nomor HP
            </h2>
            <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
              Masukkan kode contoh <strong className="text-[#1C1D1D]">4826</strong>. Tidak ada SMS
              yang dikirim.
            </p>
          </div>

          <div className="flex justify-center gap-3">
            {otpDigits.map((digit, idx) => (
              <input
                key={idx}
                ref={otpRefs[idx]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(-1);
                  const next = [...otpDigits];
                  next[idx] = val;
                  setOtpDigits(next);
                  if (val && idx < 3) {
                    otpRefs[idx + 1].current?.focus();
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !digit && idx > 0) {
                    otpRefs[idx - 1].current?.focus();
                  }
                }}
                className="w-12 h-12 text-center font-display text-xl font-bold rounded-lg bg-white border border-[#E2E0D0] focus:outline-none focus:border-[#2E5A44] tabular-nums"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOtpDigits(['4', '8', '2', '6'])}
            className="text-xs font-semibold text-[#2E5A44] hover:underline cursor-pointer"
          >
            Klik untuk isi kode contoh 4826
          </button>

          <button
            type="button"
            onClick={() => {
              if (otpCode.length < 4) {
                showToast('Masukkan 4 digit kode verifikasi (4826).', 'error');
                return;
              }
              completeOtpVerification();
            }}
            className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
          >
            Verifikasi
          </button>

          <p className="text-xs text-[#6A6A63]">
            Salah nomor?{' '}
            <button
              type="button"
              onClick={() => navigate('auth_register')}
              className="font-bold text-[#2E5A44] hover:underline cursor-pointer"
            >
              Ubah nomor
            </button>
          </p>
        </div>
      </AuthShell>
    );
  }

  if (view === 'auth_success') {
    return (
      <AuthShell backLabel="Kembali ke pendaftaran" onBack={() => navigate('auth_register')}>
        <div className="space-y-6 pt-8 text-center">
          <div className="inline-flex items-center gap-3 justify-center">
            <span className="font-display text-2xl font-extrabold text-[#1C1D1D]">HOREYY</span>
            <CheckCircle2 className="w-9 h-9 text-[#2E5A44]" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[#1C1D1D]">
            Akun Anda Berhasil Dibuat
          </h2>
          <button
            type="button"
            onClick={() => {
              const target = consumePostAuthRedirect() || 'home';
              navigate(target);
            }}
            className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
          >
            Login
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell backLabel="Kembali ke halaman masuk" onBack={() => navigate('auth_login')}>
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#1C1D1D]">Lupa password?</h2>
          <p className="text-xs sm:text-sm text-[#6A6A63] mt-1">
            Pilih email contoh untuk mencoba alur pemulihan akun. Tidak ada email yang dikirim.
          </p>
        </div>

        {forgotSent ? (
          <div className="bg-[#E6EFE9] border border-[#C6DBC9] rounded-xl p-4 space-y-3">
            <p className="text-sm font-bold text-[#2E5A44]">Instruksi pemulihan dikirim</p>
            <p className="text-xs text-[#4A4E49]">
              Silakan lanjutkan masuk ke akun <strong>{forgotEmail}</strong>.
            </p>
            <button
              type="button"
              onClick={() => {
                setForgotSent(false);
                navigate('auth_login');
              }}
              className="w-full py-2.5 rounded-lg bg-[#2E5A44] text-white text-xs font-bold cursor-pointer"
            >
              Masuk sekarang
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!forgotEmail.trim()) {
                showToast('Masukkan email terdaftar Anda.', 'error');
                return;
              }
              setForgotSent(true);
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#1C1D1D]">
                Email terdaftar
              </label>
              <input
                id="forgot-email"
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                onFocus={() => {
                  if (!forgotEmail) setForgotEmail('contoh@email.com');
                }}
                placeholder="contoh@email.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E0D0] text-sm focus:outline-none focus:border-[#2E5A44]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#C14C00] text-white text-sm font-bold hover:bg-[#a64000] transition-colors cursor-pointer"
            >
              Kirim instruksi pemulihan
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[#6A6A63]">
          Sudah ingat password?{' '}
          <button
            type="button"
            onClick={() => navigate('auth_login')}
            className="font-bold text-[#2E5A44] hover:underline cursor-pointer"
          >
            Masuk
          </button>
        </p>
      </div>
    </AuthShell>
  );
};
