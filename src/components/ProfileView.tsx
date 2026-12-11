import React, {useState} from 'react';
import {Building2, Check, RotateCcw, Save, UserCheck} from 'lucide-react';
import {EducationLevel, TeacherProfile} from '../types';
import {DEFAULT_PROFILE} from '../utils/storage';

interface ProfileViewProps {
  profile: TeacherProfile;
  onSave: (next: TeacherProfile) => void;
  onNotify: (message: string, variant?: 'success' | 'info' | 'error') => void;
}

const PHASE_OPTIONS = [
  'Fase A (Kelas 1)',
  'Fase A (Kelas 2)',
  'Fase B (Kelas 3)',
  'Fase B (Kelas 4)',
  'Fase C (Kelas 5)',
  'Fase C (Kelas 6)',
  'Fase D (Kelas 7)',
  'Fase D (Kelas 8)',
  'Fase D (Kelas 9)',
  'Fase E (Kelas 10)',
  'Fase F (Kelas 11)',
  'Fase F (Kelas 12)',
];

const LEVEL_OPTIONS: EducationLevel[] = ['SD/MI', 'SMP/MTs', 'SMA/MA', 'SMK'];

export const ProfileView: React.FC<ProfileViewProps> = ({profile, onSave, onNotify}) => {
  const [form, setForm] = useState<TeacherProfile>(profile);
  const [savedJustNow, setSavedJustNow] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setSavedJustNow(true);
    onNotify('Profil guru & sekolah berhasil disimpan ke perangkat Anda.', 'success');
    setTimeout(() => setSavedJustNow(false), 2000);
  };

  const handleReset = () => {
    setForm(DEFAULT_PROFILE);
    onSave(DEFAULT_PROFILE);
    onNotify('Profil dikembalikan ke contoh bawaan.', 'info');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Profil Guru &amp; Satuan Pendidikan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Data ini tersimpan secara lokal di perangkat dan otomatis mengisi bagian identitas serta blok tanda tangan pada setiap dokumen.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Isi Contoh Bawaan</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <UserCheck className="h-5 w-5 text-indigo-600" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Identitas Pendidik
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="teacherName" className="block text-sm font-medium text-slate-700">
                Nama Lengkap &amp; Gelar Guru
              </label>
              <input
                id="teacherName"
                type="text"
                required
                value={form.teacherName}
                onChange={(e) => setForm({...form, teacherName: e.target.value})}
                placeholder="Contoh: Siti Aminah, S.Pd."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="teacherEmail" className="block text-sm font-medium text-slate-700">
                Email Guru
              </label>
              <input
                id="teacherEmail"
                type="email"
                value={form.email || ''}
                onChange={(e) => setForm({...form, email: e.target.value})}
                placeholder="nama@sekolah.sch.id"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="nipOrNuptk" className="block text-sm font-medium text-slate-700">
                NIP / NUPTK Guru
              </label>
              <input
                id="nipOrNuptk"
                type="text"
                value={form.nipOrNuptk}
                onChange={(e) => setForm({...form, nipOrNuptk: e.target.value})}
                placeholder="Contoh: 19890512 201903 2 008"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="educationLevel" className="block text-sm font-medium text-slate-700">
                Jenjang Pendidikan
              </label>
              <select
                id="educationLevel"
                value={form.educationLevel}
                onChange={(e) => setForm({...form, educationLevel: e.target.value as EducationLevel})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                {LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="defaultPhaseClass" className="block text-sm font-medium text-slate-700">
                Fase / Kelas Default
              </label>
              <select
                id="defaultPhaseClass"
                value={form.defaultPhaseClass}
                onChange={(e) => setForm({...form, defaultPhaseClass: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                {PHASE_OPTIONS.map((phase) => (
                  <option key={phase} value={phase}>
                    {phase}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <Building2 className="h-5 w-5 text-emerald-600" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Identitas Sekolah &amp; Pengesahan
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="schoolName" className="block text-sm font-medium text-slate-700">
                Nama Sekolah / Madrasah
              </label>
              <input
                id="schoolName"
                type="text"
                required
                value={form.schoolName}
                onChange={(e) => setForm({...form, schoolName: e.target.value})}
                placeholder="Contoh: SD Negeri Harapan Bangsa 01"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="principalName" className="block text-sm font-medium text-slate-700">
                Nama Kepala Sekolah
              </label>
              <input
                id="principalName"
                type="text"
                required
                value={form.principalName}
                onChange={(e) => setForm({...form, principalName: e.target.value})}
                placeholder="Contoh: Drs. Budi Santoso, M.Pd."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="principalNip" className="block text-sm font-medium text-slate-700">
                NIP Kepala Sekolah
              </label>
              <input
                id="principalNip"
                type="text"
                value={form.principalNip}
                onChange={(e) => setForm({...form, principalNip: e.target.value})}
                placeholder="Contoh: 19720817 199802 1 003"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-slate-700">
                Kota / Kabupaten (untuk Tanggal TTD)
              </label>
              <input
                id="city"
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({...form, city: e.target.value})}
                placeholder="Contoh: Bandung"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="academicYear" className="block text-sm font-medium text-slate-700">
                Tahun Ajaran
              </label>
              <input
                id="academicYear"
                type="text"
                required
                value={form.academicYear}
                onChange={(e) => setForm({...form, academicYear: e.target.value})}
                placeholder="Contoh: 2025/2026"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedJustNow ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            <span>{savedJustNow ? 'Tersimpan' : 'Simpan Profil Guru'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
