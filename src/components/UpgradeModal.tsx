import React from 'react';
import {AlertTriangle, KeyRound, X} from 'lucide-react';
import {LicenseState} from '../types';
import {LicenseActivationCard} from './LicenseView';

interface UpgradeModalProps {
  open: boolean;
  reason: string;
  license: LicenseState;
  onClose: () => void;
  onActivate: (code: string) => void;
  onAdminVerify: (email: string) => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  open,
  reason,
  license,
  onClose,
  onActivate,
  onAdminVerify,
}) => {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
              Akses Fitur PRO
            </p>
            <h3 className="mt-0.5 font-display text-xl font-bold text-slate-900">
              Upgrade ke Versi PRO (Sekali Bayar Selamanya)
            </h3>
            {reason && <p className="mt-1 text-sm text-slate-600">{reason}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Tutup modal upgrade"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <LicenseActivationCard
          license={license}
          onActivate={onActivate}
          onAdminVerify={(email) => {
            onAdminVerify(email);
            onClose();
          }}
          showAdminToggle
        />
      </div>
    </div>
  );
};

interface MissingKeyModalProps {
  open: boolean;
  providerLabel: string;
  onClose: () => void;
  onGoToSettings: () => void;
}

export const MissingKeyModal: React.FC<MissingKeyModalProps> = ({
  open,
  providerLabel,
  onClose,
  onGoToSettings,
}) => {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Tutup peringatan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
          API Key {providerLabel} Belum Diisi
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          ModulKilat AI bekerja langsung dari perangkat Anda menggunakan API Key gratis milik Anda sendiri (Google Gemini atau Groq). Silakan isi API Key terlebih dahulu di menu Pengaturan AI.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            onClick={onGoToSettings}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound className="h-4 w-4" />
            <span>Buka Pengaturan AI</span>
          </button>
        </div>
      </div>
    </div>
  );
};
