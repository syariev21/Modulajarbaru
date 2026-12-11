import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Award,
  CheckCircle2,
  FilePlus2,
  History,
  Info,
  KeyRound,
  Lock,
  Settings2,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {AdminPanelView} from './components/AdminPanelView';
import {AISettingsView} from './components/AISettingsView';
import {GeneratorView} from './components/GeneratorView';
import {HistoryView} from './components/HistoryView';
import {LicenseView} from './components/LicenseView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {ProfileView} from './components/ProfileView';
import {PWAInstallButton} from './components/PWAInstallButton';
import {MissingKeyModal, UpgradeModal} from './components/UpgradeModal';
import {
  AdminCodeRecord,
  AISettings,
  GeneratedDocument,
  LicenseState,
  NavSection,
  TeacherProfile,
} from './types';
import {
  isAdminEmail,
  loadAdminCodes,
  loadAISettings,
  loadHistory,
  loadLicense,
  loadProfile,
  saveAdminCodes,
  saveAISettings,
  saveHistory,
  saveLicense,
  saveProfile,
} from './utils/storage';

interface ToastState {
  id: number;
  message: string;
  variant: 'success' | 'info' | 'error';
}

const BASE_NAV_ITEMS: {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{className?: string}>;
  badge?: string;
}[] = [
  {id: 'generator', label: 'Buat Dokumen', shortLabel: 'Buat', icon: FilePlus2},
  {id: 'history', label: 'Riwayat Dokumen', shortLabel: 'Riwayat', icon: History},
  {id: 'profile', label: 'Profil Guru & Sekolah', shortLabel: 'Profil', icon: UserCheck},
  {id: 'settings', label: 'Pengaturan AI (BYOK)', shortLabel: 'AI Key', icon: Settings2},
  {id: 'license', label: 'Aktivasi Lisensi', shortLabel: 'Lisensi', icon: KeyRound},
];

export default function App() {
  const [section, setSection] = useState<NavSection>('generator');
  const [profile, setProfile] = useState<TeacherProfile>(() => loadProfile());
  const [aiSettings, setAiSettings] = useState<AISettings>(() => loadAISettings());
  const [license, setLicense] = useState<LicenseState>(() => {
    const savedLicense = loadLicense();
    const savedProfile = loadProfile();
    if (isAdminEmail(savedProfile.email || '') && (!savedLicense.isAdmin || !savedLicense.isPro)) {
      const upgraded: LicenseState = {
        ...savedLicense,
        isPro: true,
        isAdmin: true,
        activatedCode: savedLicense.activatedCode || 'SUPER-ADMIN',
        activatedAt: savedLicense.activatedAt || new Date().toISOString(),
      };
      saveLicense(upgraded);
      return upgraded;
    }
    return savedLicense;
  });
  const [history, setHistory] = useState<GeneratedDocument[]>(() => loadHistory());
  const [adminCodes, setAdminCodes] = useState<AdminCodeRecord[]>(() => loadAdminCodes());
  const [activeDocument, setActiveDocument] = useState<GeneratedDocument | null>(() => {
    const initial = loadHistory();
    return initial.length > 0 ? initial[0] : null;
  });

  const [upgradeModal, setUpgradeModal] = useState<{open: boolean; reason: string}>({
    open: false,
    reason: '',
  });
  const [missingKeyOpen, setMissingKeyOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback((message: string, variant: 'success' | 'info' | 'error' = 'info') => {
    const id = Date.now();
    setToast({id, message, variant});
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const grantAdminPro = useCallback(
    (sourceLabel: string) => {
      setLicense((prev) => {
        const next: LicenseState = {
          ...prev,
          isPro: true,
          isAdmin: true,
          activatedCode: prev.activatedCode || 'SUPER-ADMIN',
          activatedAt: prev.activatedAt || new Date().toISOString(),
        };
        saveLicense(next);
        return next;
      });
      notify(`Akses Super Admin (${sourceLabel}) & PRO aktif.`, 'success');
    },
    [notify],
  );

  const handleSaveProfile = (next: TeacherProfile) => {
    setProfile(next);
    saveProfile(next);
    if (isAdminEmail(next.email || '')) {
      grantAdminPro('Profil Guru');
    }
  };

  const handleSaveAISettings = (next: AISettings) => {
    setAiSettings(next);
    saveAISettings(next);
  };

  const handleActivateLicense = (code: string) => {
    const nextLicense: LicenseState = {
      ...license,
      isPro: true,
      activatedCode: code,
      activatedAt: new Date().toISOString(),
    };
    setLicense(nextLicense);
    saveLicense(nextLicense);
    notify('Selamat! Lisensi PRO ModulKilat AI aktif selamanya.', 'success');
  };

  const handleAdminVerify = (email: string) => {
    if (isAdminEmail(email)) {
      grantAdminPro('Login Admin');
      setSection('admin');
    }
  };

  const handleAddAdminCode = (record: AdminCodeRecord) => {
    const next = [record, ...adminCodes];
    setAdminCodes(next);
    saveAdminCodes(next);
  };

  const handleDeleteAdminCode = (id: string) => {
    const next = adminCodes.filter((item) => item.id !== id);
    setAdminCodes(next);
    saveAdminCodes(next);
    notify('Catatan kode aktivasi dihapus.', 'info');
  };

  const handleDocumentGenerated = (doc: GeneratedDocument) => {
    const nextHistory = [doc, ...history].slice(0, 50);
    setHistory(nextHistory);
    saveHistory(nextHistory);
    setActiveDocument(doc);

    if (!license.isPro) {
      const nextLicense: LicenseState = {
        ...license,
        trialUsed: Math.min(license.trialLimit, license.trialUsed + 1),
      };
      setLicense(nextLicense);
      saveLicense(nextLicense);
    }
  };

  const handleOpenFromHistory = (doc: GeneratedDocument) => {
    setActiveDocument(doc);
    setSection('generator');
    notify(`Membuka dokumen "${doc.title}"`, 'info');
  };

  const handleDeleteFromHistory = (id: string) => {
    const nextHistory = history.filter((d) => d.id !== id);
    setHistory(nextHistory);
    saveHistory(nextHistory);
    if (activeDocument?.id === id) {
      setActiveDocument(nextHistory[0] || null);
    }
    notify('Dokumen dihapus dari riwayat perangkat.', 'info');
  };

  const navItems = useMemo(() => {
    if (!license.isAdmin) {
      return BASE_NAV_ITEMS;
    }
    return [
      ...BASE_NAV_ITEMS,
      {
        id: 'admin' as NavSection,
        label: 'Panel Admin',
        shortLabel: 'Admin',
        icon: ShieldCheck,
        badge: 'ADMIN',
      },
    ];
  }, [license.isAdmin]);

  const remainingTrial = Math.max(0, license.trialLimit - license.trialUsed);
  const currentNav = navItems.find((item) => item.id === section);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block truncate font-display text-base font-extrabold tracking-tight text-slate-900">
                ModulKilat AI
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-500">
                Kurikulum Merdeka
              </span>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-3" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span className="rounded bg-indigo-600 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-white">
                      {item.badge}
                    </span>
                  ) : item.id === 'history' && history.length > 0 ? (
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {history.length}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-slate-100 p-4">
            <PWAInstallButton />

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="truncate text-xs font-semibold text-slate-800">{profile.teacherName}</p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">{profile.schoolName}</p>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
          {/* Top Bar */}
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3.5 backdrop-blur-sm sm:gap-4 sm:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white md:hidden">
                <Zap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
                  <span className="sm:hidden">ModulKilat AI</span>
                  <span className="hidden sm:inline md:hidden">ModulKilat AI · {currentNav?.label}</span>
                  <span className="hidden md:inline">{currentNav?.label}</span>
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <div className="md:hidden">
                <PWAInstallButton compact />
              </div>

              {license.isPro ? (
                <button
                  type="button"
                  onClick={() => setSection(license.isAdmin ? 'admin' : 'license')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-xs sm:hover:bg-transparent sm:hover:text-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 shrink-0" />
                  <span className="sm:hidden">{license.isAdmin ? 'Admin' : 'PRO'}</span>
                  <span className="hidden sm:inline">
                    {license.isAdmin ? 'Super Admin · PRO' : 'Lisensi PRO Aktif'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setUpgradeModal({
                      open: true,
                      reason:
                        'Aktifkan versi PRO untuk menikmati generate dokumen tanpa batas, ekspor Word (.doc), dan Deskripsi Rapor Batch.',
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 transition-colors hover:bg-amber-100 sm:gap-2 sm:px-3 sm:text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-700 shrink-0" />
                  <span className="tabular-nums sm:hidden">
                    Trial: {remainingTrial}/{license.trialLimit}
                  </span>
                  <span className="hidden tabular-nums sm:inline">
                    Mode Trial: Sisa {remainingTrial}/{license.trialLimit} Dokumen
                  </span>
                </button>
              )}
            </div>
          </header>

          {/* Main Content Viewport */}
          <main className="flex-1 p-4 sm:p-8">
            {section === 'generator' && (
              <GeneratorView
                profile={profile}
                aiSettings={aiSettings}
                license={license}
                activeDocument={activeDocument}
                onDocumentGenerated={handleDocumentGenerated}
                onRequirePro={(reason) => setUpgradeModal({open: true, reason})}
                onRequireApiKey={() => setMissingKeyOpen(true)}
                onNotify={notify}
              />
            )}

            {section === 'history' && (
              <HistoryView
                documents={history}
                onOpenDocument={handleOpenFromHistory}
                onDeleteDocument={handleDeleteFromHistory}
                onCreateNew={() => setSection('generator')}
              />
            )}

            {section === 'profile' && (
              <ProfileView
                profile={profile}
                onSave={handleSaveProfile}
                onNotify={notify}
              />
            )}

            {section === 'settings' && (
              <AISettingsView
                settings={aiSettings}
                onSave={handleSaveAISettings}
                onNotify={notify}
              />
            )}

            {section === 'license' && (
              <LicenseView
                license={license}
                onActivate={handleActivateLicense}
                onAdminVerify={handleAdminVerify}
              />
            )}

            {section === 'admin' && license.isAdmin && (
              <AdminPanelView
                records={adminCodes}
                onAddRecord={handleAddAdminCode}
                onDeleteRecord={handleDeleteAdminCode}
                onNotify={notify}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi seluler"
        className={`no-print fixed right-0 bottom-0 left-0 z-40 grid h-16 border-t border-slate-200 bg-white md:hidden ${
          navItems.length === 6 ? 'grid-cols-6' : 'grid-cols-5'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-indigo-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate max-w-full px-1">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Indicators */}
      <UpgradeModal
        open={upgradeModal.open}
        reason={upgradeModal.reason}
        license={license}
        onClose={() => setUpgradeModal({open: false, reason: ''})}
        onActivate={handleActivateLicense}
        onAdminVerify={handleAdminVerify}
      />

      <MissingKeyModal
        open={missingKeyOpen}
        providerLabel={aiSettings.provider === 'gemini' ? 'Google Gemini' : 'Groq'}
        onClose={() => setMissingKeyOpen(false)}
        onGoToSettings={() => {
          setMissingKeyOpen(false);
          setSection('settings');
        }}
      />

      <OfflineIndicator />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed top-20 right-4 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-lg"
        >
          {toast.variant === 'success' && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          {toast.variant === 'error' && (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          {toast.variant === 'info' && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          )}
          <span className="flex-1 text-xs sm:text-sm font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="rounded p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
