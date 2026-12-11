import React, {useState} from 'react';
import {
  Award,
  CheckCircle2,
  KeyRound,
  LockOpen,
  MessageCircle,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {LicenseState} from '../types';
import {isAdminEmail, validateLicenseCode} from '../utils/storage';

export const WHATSAPP_BUY_URL =
  'https://wa.me/6281234567890?text=Halo%20Admin,%20saya%20mau%20beli%20kode%20aktivasi%20ModulKilat%20AI';

interface LicenseFormProps {
  license: LicenseState;
  onActivate: (code: string) => void;
  onAdminVerify: (email: string) => void;
  showAdminToggle?: boolean;
}

export const LicenseActivationCard: React.FC<LicenseFormProps> = ({
  license,
  onActivate,
  onAdminVerify,
  showAdminToggle = false,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [justActivated, setJustActivated] = useState(false);

  const [adminOpen, setAdminOpen] = useState(!showAdminToggle);
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg('Masukkan kode aktivasi terlebih dahulu.');
      return;
    }
    if (!validateLicenseCode(cleaned)) {
      setErrorMsg('Kode aktivasi tidak valid. Periksa kembali format MK-XXXX-YYYY Anda.');
      return;
    }
    setErrorMsg('');
    onActivate(cleaned);
    setJustActivated(true);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminEmail(adminEmailInput)) {
      setAdminError('Email tidak terdaftar sebagai akun Super Admin.');
      return;
    }
    setAdminError('');
    onAdminVerify(adminEmailInput.trim());
  };

  if (license.isPro) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-emerald-950">
                  {justActivated
                    ? 'Selamat! Lisensi PRO Berhasil Diaktifkan'
                    : license.isAdmin
                      ? 'Akun Super Admin & Lisensi PRO Aktif'
                      : 'Lisensi PRO Aktif Selamanya'}
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  Seluruh fitur ModulKilat AI terbuka penuh tanpa batas kuota dokumen, termasuk ekspor Microsoft Word (.doc) dan Generator Deskripsi Rapor Batch.
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-emerald-700">
                  <span>
                    Status:{' '}
                    <strong className="font-mono">
                      {license.isAdmin ? 'SUPER ADMIN' : license.activatedCode || 'MK-PRO'}
                    </strong>
                  </span>
                  {license.activatedAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Aktif sejak{' '}
                        {new Date(license.activatedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 self-start rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{license.isAdmin ? 'Admin · PRO Penuh' : 'Status: PRO Penuh'}</span>
            </div>
          </div>
        </div>

        {!license.isAdmin && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="font-display text-sm font-semibold text-slate-900">Login Admin</h4>
            <p className="mt-1 text-xs text-slate-600">
              Masukkan email Super Admin untuk membuka Panel Admin pembuat kode lisensi.
            </p>
            <form onSubmit={handleAdminSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                value={adminEmailInput}
                onChange={(e) => {
                  setAdminEmailInput(e.target.value);
                  if (adminError) setAdminError('');
                }}
                placeholder="Email Admin..."
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Verifikasi Admin
              </button>
            </form>
            {adminError && <p className="mt-1.5 text-xs text-red-600">{adminError}</p>}
          </div>
        )}
      </div>
    );
  }

  const remaining = Math.max(0, license.trialLimit - license.trialUsed);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Upgrade ke Versi PRO (Sekali Bayar Selamanya)
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Saat ini Anda berada di <strong>Mode Trial Gratis</strong> (sisa kuota{' '}
            <span className="font-mono font-semibold tabular-nums text-indigo-600">
              {remaining}/{license.trialLimit}
            </span>{' '}
            dokumen). Aktivasi lisensi PRO berlaku permanen di perangkat Anda tanpa biaya langganan bulanan.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>Generate Modul Ajar, LKPD, &amp; Soal Asesmen tanpa batas</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>Buka fitur Download Microsoft Word (.doc) siap edit</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>Buka Generator Deskripsi Rapor Batch seluruh kelas</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>Aktivasi offline cepat, tanpa langganan bulanan</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-end">
          <form onSubmit={handleActivate} className="flex-1 space-y-2">
            <label htmlFor="licenseCodeInput" className="block text-sm font-medium text-slate-700">
              Masukkan Kode Aktivasi
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="licenseCodeInput"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toUpperCase());
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="MK-XXXX-YYYY"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 font-mono text-sm uppercase tracking-wider text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LockOpen className="h-4 w-4" />
                <span>Aktifkan Lisensi</span>
              </button>
            </div>
            {errorMsg && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                <XCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errorMsg}</span>
              </p>
            )}
          </form>

          <a
            href={WHATSAPP_BUY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Beli Kode Aktivasi via WhatsApp</span>
          </a>
        </div>

        {/* Login Admin / Akses Admin */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          {showAdminToggle && !adminOpen ? (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-indigo-600 cursor-pointer"
              >
                Akses Admin
              </button>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">Login Admin</p>
                {showAdminToggle && (
                  <button
                    type="button"
                    onClick={() => setAdminOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Tutup
                  </button>
                )}
              </div>
              <form onSubmit={handleAdminSubmit} className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={adminEmailInput}
                  onChange={(e) => {
                    setAdminEmailInput(e.target.value);
                    if (adminError) setAdminError('');
                  }}
                  placeholder="Masukkan email Super Admin..."
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Masuk Admin
                </button>
              </form>
              {adminError && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                  <XCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{adminError}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-xs text-slate-600">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <p>
          Validasi kode lisensi berjalan 100% secara offline di perangkat Anda. Setelah aktivasi berhasil, aplikasi tetap dapat membuka seluruh fitur PRO kapan saja.
        </p>
      </div>
    </div>
  );
};

interface LicenseViewProps {
  license: LicenseState;
  onActivate: (code: string) => void;
  onAdminVerify: (email: string) => void;
}

export const LicenseView: React.FC<LicenseViewProps> = ({license, onActivate, onAdminVerify}) => {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Aktivasi Lisensi ModulKilat AI
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Kelola status lisensi aplikasi Anda dan buka seluruh kemampuan administrasi guru tanpa batas.
        </p>
      </div>
      <LicenseActivationCard
        license={license}
        onActivate={onActivate}
        onAdminVerify={onAdminVerify}
      />
    </div>
  );
};
