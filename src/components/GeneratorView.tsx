import React, {useState} from 'react';
import {
  AlertCircle,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  Loader2,
  Lock,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  AISettings,
  AsesmenInput,
  DocType,
  GeneratedDocument,
  LicenseState,
  LkpdInput,
  ModulAjarInput,
  RaporInput,
  TeacherProfile,
} from '../types';
import {generateDocumentWithAI} from '../utils/aiService';
import {getActiveApiKey} from '../utils/storage';
import {A4DocumentPreview} from './A4DocumentPreview';

interface GeneratorViewProps {
  profile: TeacherProfile;
  aiSettings: AISettings;
  license: LicenseState;
  activeDocument: GeneratedDocument | null;
  onDocumentGenerated: (doc: GeneratedDocument) => void;
  onRequirePro: (reason: string) => void;
  onRequireApiKey: () => void;
  onNotify: (message: string, variant?: 'success' | 'info' | 'error') => void;
}

const FASE_KELAS_OPTIONS = [
  'Fase A (Kelas 1–2 SD)',
  'Fase B (Kelas 3–4 SD)',
  'Fase C (Kelas 5–6 SD)',
  'Fase D (Kelas 7–9 SMP)',
  'Fase E (Kelas 10 SMA/SMK)',
  'Fase F (Kelas 11–12 SMA/SMK)',
];

const LEARNING_MODELS = [
  'Problem Based Learning',
  'Project Based Learning',
  'Discovery Learning',
  'Pembelajaran Berdiferensiasi',
  'Ceramah Interaktif',
];

export const GeneratorView: React.FC<GeneratorViewProps> = ({
  profile,
  aiSettings,
  license,
  activeDocument,
  onDocumentGenerated,
  onRequirePro,
  onRequireApiKey,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<DocType>(activeDocument?.type || 'modul_ajar');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Tab A state
  const [modulInput, setModulInput] = useState<ModulAjarInput>({
    phaseClass: profile.defaultPhaseClass || 'Fase B (Kelas 4)',
    subject: 'Matematika',
    topic: '',
    timeAllocation: '2 x 35 menit',
    learningModel: 'Problem Based Learning',
    additionalNotes: '',
  });

  // Tab B state
  const [asesmenInput, setAsesmenInput] = useState<AsesmenInput>({
    phaseClass: profile.defaultPhaseClass || 'Fase B (Kelas 4)',
    subject: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
    topic: '',
    questionType: 'Campuran (PG & Uraian)',
    questionCount: 5,
    difficulty: 'MOTS & HOTS',
  });

  // Tab C state
  const [lkpdInput, setLkpdInput] = useState<LkpdInput>({
    phaseClass: profile.defaultPhaseClass || 'Fase B (Kelas 4)',
    subject: 'Bahasa Indonesia',
    topic: '',
    activityType: 'Kelompok',
    activityGoal: '',
  });

  // Tab D state
  const [raporInput, setRaporInput] = useState<RaporInput>({
    subject: 'Matematika',
    phaseClass: profile.defaultPhaseClass || 'Fase B (Kelas 4)',
    learningObjectives: '',
    studentsRaw: '',
  });

  const handleSelectTab = (tab: DocType) => {
    if (tab === 'rapor' && !license.isPro) {
      onRequirePro('Generator Deskripsi Rapor Otomatis (Batch Siswa) khusus untuk pengguna PRO.');
      return;
    }
    setActiveTab(tab);
    setErrorMsg('');
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!license.isPro && activeTab === 'rapor') {
      onRequirePro('Generator Deskripsi Rapor Otomatis (Batch Siswa) khusus untuk pengguna PRO.');
      return;
    }

    if (!license.isPro && license.trialUsed >= license.trialLimit) {
      onRequirePro('Kuota gratis Mode Trial (3/3 dokumen) Anda telah habis. Aktifkan lisensi PRO untuk generate tanpa batas.');
      return;
    }

    if (!getActiveApiKey(aiSettings)) {
      onRequireApiKey();
      return;
    }

    const inputMap = {
      modul_ajar: modulInput,
      asesmen: asesmenInput,
      lkpd: lkpdInput,
      rapor: raporInput,
    };

    const selectedInput = inputMap[activeTab];
    setIsGenerating(true);

    try {
      const generatedData = await generateDocumentWithAI(activeTab, selectedInput, profile, aiSettings);
      const newDoc: GeneratedDocument = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: activeTab,
        title: generatedData.title || 'Dokumen Kurikulum Merdeka',
        subject: generatedData.subject || selectedInput.subject,
        phaseClass: generatedData.phaseClass || selectedInput.phaseClass,
        createdAt: new Date().toISOString(),
        profileSnapshot: {...profile},
        data: generatedData,
      };
      onDocumentGenerated(newDoc);
      onNotify('Dokumen berhasil dibuat dan tersimpan ke riwayat.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi AI.';
      setErrorMsg(msg);
      onNotify(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs: {id: DocType; label: string; icon: React.ComponentType<{className?: string}>; locked?: boolean}[] = [
    {id: 'modul_ajar', label: 'Modul Ajar', icon: BookOpen},
    {id: 'asesmen', label: 'Soal & Rubrik KKTP', icon: ClipboardCheck},
    {id: 'lkpd', label: 'LKPD Siswa', icon: FileSpreadsheet},
    {id: 'rapor', label: 'Deskripsi Rapor Batch', icon: Users, locked: !license.isPro},
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header + Tabs */}
      <div className="no-print space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Generator Administrasi Kurikulum Merdeka
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pilih jenis dokumen, lengkapi parameter materi, lalu hasilkan perangkat ajar siap cetak dengan identitas sekolah Anda.
          </p>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/80 p-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.locked && <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Panel */}
      <form onSubmit={handleGenerate} className="no-print rounded-xl border border-slate-200 bg-white p-6">
        {activeTab === 'modul_ajar' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="ma-phase" className="block text-sm font-medium text-slate-700">
                Fase / Kelas
              </label>
              <select
                id="ma-phase"
                value={modulInput.phaseClass}
                onChange={(e) => setModulInput({...modulInput, phaseClass: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                {!FASE_KELAS_OPTIONS.includes(modulInput.phaseClass) && (
                  <option value={modulInput.phaseClass}>{modulInput.phaseClass}</option>
                )}
                {FASE_KELAS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ma-subject" className="block text-sm font-medium text-slate-700">
                Mata Pelajaran
              </label>
              <input
                id="ma-subject"
                type="text"
                required
                value={modulInput.subject}
                onChange={(e) => setModulInput({...modulInput, subject: e.target.value})}
                placeholder="Misal: Matematika, IPAS, Bahasa Indonesia"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ma-topic" className="block text-sm font-medium text-slate-700">
                Topik / Materi Pokok
              </label>
              <input
                id="ma-topic"
                type="text"
                required
                value={modulInput.topic}
                onChange={(e) => setModulInput({...modulInput, topic: e.target.value})}
                placeholder="Misal: Pecahan Senilai dan Operasinya dalam Kehidupan Sehari-hari"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ma-time" className="block text-sm font-medium text-slate-700">
                Alokasi Waktu
              </label>
              <input
                id="ma-time"
                type="text"
                required
                value={modulInput.timeAllocation}
                onChange={(e) => setModulInput({...modulInput, timeAllocation: e.target.value})}
                placeholder="Misal: 2 x 35 menit"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ma-model" className="block text-sm font-medium text-slate-700">
                Model Pembelajaran
              </label>
              <select
                id="ma-model"
                value={modulInput.learningModel}
                onChange={(e) => setModulInput({...modulInput, learningModel: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                {LEARNING_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ma-notes" className="block text-sm font-medium text-slate-700">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="ma-notes"
                rows={2}
                value={modulInput.additionalNotes}
                onChange={(e) => setModulInput({...modulInput, additionalNotes: e.target.value})}
                placeholder="Misal: Fokuskan aktivitas kelompok dengan media kartu pecahan atau konteks lingkungan sekitar sekolah."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'asesmen' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="as-subject" className="block text-sm font-medium text-slate-700">
                Mata Pelajaran
              </label>
              <input
                id="as-subject"
                type="text"
                required
                value={asesmenInput.subject}
                onChange={(e) => setAsesmenInput({...asesmenInput, subject: e.target.value})}
                placeholder="Misal: IPAS, Bahasa Inggris, Matematika"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="as-phase" className="block text-sm font-medium text-slate-700">
                Kelas / Fase
              </label>
              <select
                id="as-phase"
                value={asesmenInput.phaseClass}
                onChange={(e) => setAsesmenInput({...asesmenInput, phaseClass: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                {!FASE_KELAS_OPTIONS.includes(asesmenInput.phaseClass) && (
                  <option value={asesmenInput.phaseClass}>{asesmenInput.phaseClass}</option>
                )}
                {FASE_KELAS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="as-topic" className="block text-sm font-medium text-slate-700">
                Topik / Lingkup Materi
              </label>
              <input
                id="as-topic"
                type="text"
                required
                value={asesmenInput.topic}
                onChange={(e) => setAsesmenInput({...asesmenInput, topic: e.target.value})}
                placeholder="Misal: Fotosintesis dan Perubahan Wujud Benda"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="as-type" className="block text-sm font-medium text-slate-700">
                Jenis Soal
              </label>
              <select
                id="as-type"
                value={asesmenInput.questionType}
                onChange={(e) => setAsesmenInput({...asesmenInput, questionType: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                <option value="Pilihan Ganda">Pilihan Ganda</option>
                <option value="Isian Singkat">Isian Singkat</option>
                <option value="Uraian">Uraian</option>
                <option value="Campuran (PG & Uraian)">Campuran</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="as-count" className="block text-sm font-medium text-slate-700">
                  Jumlah Soal
                </label>
                <input
                  id="as-count"
                  type="number"
                  min={2}
                  max={20}
                  required
                  value={asesmenInput.questionCount}
                  onChange={(e) =>
                    setAsesmenInput({
                      ...asesmenInput,
                      questionCount: Math.max(2, Math.min(20, Number(e.target.value) || 5)),
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="as-diff" className="block text-sm font-medium text-slate-700">
                  Tingkat Kesulitan
                </label>
                <select
                  id="as-diff"
                  value={asesmenInput.difficulty}
                  onChange={(e) => setAsesmenInput({...asesmenInput, difficulty: e.target.value})}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  <option value="LOTS">LOTS</option>
                  <option value="MOTS">MOTS</option>
                  <option value="HOTS">HOTS</option>
                  <option value="Campuran LOTS–HOTS">Campuran</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'lkpd' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="lk-subject" className="block text-sm font-medium text-slate-700">
                Mata Pelajaran
              </label>
              <input
                id="lk-subject"
                type="text"
                required
                value={lkpdInput.subject}
                onChange={(e) => setLkpdInput({...lkpdInput, subject: e.target.value})}
                placeholder="Misal: Bahasa Indonesia, IPA, PPKn"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lk-phase" className="block text-sm font-medium text-slate-700">
                Kelas / Fase
              </label>
              <select
                id="lk-phase"
                value={lkpdInput.phaseClass}
                onChange={(e) => setLkpdInput({...lkpdInput, phaseClass: e.target.value})}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                {!FASE_KELAS_OPTIONS.includes(lkpdInput.phaseClass) && (
                  <option value={lkpdInput.phaseClass}>{lkpdInput.phaseClass}</option>
                )}
                {FASE_KELAS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lk-topic" className="block text-sm font-medium text-slate-700">
                Topik Aktivitas
              </label>
              <input
                id="lk-topic"
                type="text"
                required
                value={lkpdInput.topic}
                onChange={(e) => setLkpdInput({...lkpdInput, topic: e.target.value})}
                placeholder="Misal: Mengidentifikasi Ide Pokok Paragraf"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lk-type" className="block text-sm font-medium text-slate-700">
                Jenis Aktivitas
              </label>
              <select
                id="lk-type"
                value={lkpdInput.activityType}
                onChange={(e) =>
                  setLkpdInput({...lkpdInput, activityType: e.target.value as 'Individu' | 'Kelompok'})
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              >
                <option value="Individu">Individu</option>
                <option value="Kelompok">Kelompok</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="lk-goal" className="block text-sm font-medium text-slate-700">
                Tujuan Aktivitas Siswa
              </label>
              <textarea
                id="lk-goal"
                rows={2}
                required
                value={lkpdInput.activityGoal}
                onChange={(e) => setLkpdInput({...lkpdInput, activityGoal: e.target.value})}
                placeholder="Misal: Peserta didik mampu menemukan ide pokok dan menyusun ringkasan teks narasi secara berdiskusi."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'rapor' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="rp-subject" className="block text-sm font-medium text-slate-700">
                  Mata Pelajaran
                </label>
                <input
                  id="rp-subject"
                  type="text"
                  required
                  value={raporInput.subject}
                  onChange={(e) => setRaporInput({...raporInput, subject: e.target.value})}
                  placeholder="Misal: Matematika"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="rp-phase" className="block text-sm font-medium text-slate-700">
                  Kelas / Fase
                </label>
                <select
                  id="rp-phase"
                  value={raporInput.phaseClass}
                  onChange={(e) => setRaporInput({...raporInput, phaseClass: e.target.value})}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                >
                  {!FASE_KELAS_OPTIONS.includes(raporInput.phaseClass) && (
                    <option value={raporInput.phaseClass}>{raporInput.phaseClass}</option>
                  )}
                  {FASE_KELAS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="rp-tp" className="block text-sm font-medium text-slate-700">
                Daftar Tujuan Pembelajaran (TP) Semester Ini
              </label>
              <textarea
                id="rp-tp"
                rows={3}
                required
                value={raporInput.learningObjectives}
                onChange={(e) => setRaporInput({...raporInput, learningObjectives: e.target.value})}
                placeholder="Misal:&#10;1. Memahami operasi hitung bilangan cacah sampai 10.000&#10;2. Mengenal pecahan senilai dan membandingkan pecahan&#10;3. Mengukur luas dan keliling bangun datar sederhana"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="rp-students" className="block text-sm font-medium text-slate-700">
                  Daftar Siswa &amp; Nilai/Catatan (Format: Nama Siswa - Nilai/Catatan, 1 baris per siswa)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setRaporInput({
                      ...raporInput,
                      learningObjectives:
                        raporInput.learningObjectives ||
                        '1. Operasi hitung bilangan cacah\n2. Pecahan senilai\n3. Pengukuran luas dan keliling',
                      studentsRaw:
                        'Ahmad Fauzan - 92, sangat teliti menghitung pecahan namun perlu lebih aktif berdiskusi\nBunga Citra - 78, memahami bilangan cacah dengan baik, perlu bimbingan pada keliling bangun datar\nChandra Wijaya - 85, konsisten dan cepat memahami konsep pengukuran luas\nDina Marlina - 69, menunjukkan usaha belajar yang baik, masih butuh pendampingan operasi pembagian',
                    })
                  }
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Isi Contoh Data Siswa
                </button>
              </div>
              <textarea
                id="rp-students"
                rows={5}
                required
                value={raporInput.studentsRaw}
                onChange={(e) => setRaporInput({...raporInput, studentsRaw: e.target.value})}
                placeholder="Ahmad Fauzan - 92, sangat teliti pada pecahan, perlu lebih percaya diri saat presentasi&#10;Bunga Citra - 76, baik pada bilangan cacah, perlu bimbingan mengukur luas bangun datar"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Identitas penyusun otomatis menggunakan profil <strong>{profile.teacherName}</strong> ({profile.schoolName}).
          </p>
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-65 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Menyusun Dokumen...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Buat Dokumen Sekarang</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Loading Skeleton */}
      {isGenerating && (
        <div className="no-print mx-auto max-w-[210mm] space-y-4 rounded-xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-3 text-sm font-medium text-indigo-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>
              Sedang menyusun perangkat Kurikulum Merdeka menggunakan{' '}
              {aiSettings.provider === 'gemini' ? 'Google Gemini' : 'Groq AI'}...
            </span>
          </div>
          <div className="space-y-3 pt-2">
            <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
            <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-32 w-full animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      )}

      {/* A4 Preview */}
      {!isGenerating && activeDocument && (
        <A4DocumentPreview
          document={activeDocument}
          license={license}
          onRequirePro={onRequirePro}
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
