import React, {useRef, useState} from 'react';
import {Check, Copy, FileDown, Lock, Printer} from 'lucide-react';
import {
  AsesmenData,
  GeneratedDocument,
  LicenseState,
  LkpdData,
  ModulAjarData,
  RaporData,
} from '../types';
import {exportElementToWordDoc, formatDocumentAsPlainText} from '../utils/exportUtils';

interface A4DocumentPreviewProps {
  document: GeneratedDocument;
  license: LicenseState;
  onRequirePro: (reason: string) => void;
  onNotify: (message: string, variant?: 'success' | 'info' | 'error') => void;
}

export const A4DocumentPreview: React.FC<A4DocumentPreviewProps> = ({
  document: doc,
  license,
  onRequirePro,
  onNotify,
}) => {
  const a4Ref = useRef<HTMLDivElement>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedRow, setCopiedRow] = useState<number | null>(null);

  const p = doc.profileSnapshot;
  const formattedDate = new Date(doc.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleCopyAll = async () => {
    try {
      const text = formatDocumentAsPlainText(doc);
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      onNotify('Seluruh isi dokumen berhasil disalin ke clipboard.', 'success');
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      onNotify('Gagal menyalin teks. Izinkan akses clipboard pada browser Anda.', 'error');
    }
  };

  const handleDownloadWord = () => {
    if (!license.isPro) {
      onRequirePro('Fitur Download Microsoft Word (.doc) tersedia setelah aktivasi lisensi PRO.');
      return;
    }
    if (!a4Ref.current) return;
    exportElementToWordDoc(a4Ref.current, `${doc.type}-${doc.subject}-${doc.title}`);
    onNotify('File Microsoft Word (.doc) sedang diunduh.', 'success');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleCopyRow = async (no: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRow(no);
      onNotify('Deskripsi rapor siswa berhasil disalin.', 'success');
      setTimeout(() => setCopiedRow(null), 1500);
    } catch {
      onNotify('Gagal menyalin teks.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      {/* Action Toolbar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Preview Dokumen A4</p>
          <h3 className="truncate font-display text-sm font-bold text-slate-900">{doc.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedAll ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
            <span>{copiedAll ? 'Tersalin' : 'Salin Teks'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadWord}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              license.isPro
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileDown className="h-4 w-4" />
            <span>Download Word (.doc)</span>
            {!license.isPro && <Lock className="h-3.5 w-3.5 text-amber-600" />}
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* A4 Paper Sheet */}
      <div className="print-only-container overflow-x-auto pb-4">
        <article
          ref={a4Ref}
          className="a4-document mx-auto w-full max-w-[210mm] rounded-xl border border-slate-200 bg-white p-6 text-[13.5px] leading-relaxed text-slate-900 shadow-sm sm:p-11"
        >
          {/* Kop & Identitas Dokumen */}
          <header className="border-b-2 border-slate-900 pb-4 text-center">
            <p className="text-xs font-semibold tracking-widest text-slate-600 uppercase">
              Perangkat Administrasi Kurikulum Merdeka
            </p>
            <h1 className="mt-1 font-display text-xl font-extrabold tracking-tight text-slate-900 uppercase">
              {doc.title}
            </h1>
            <p className="mt-0.5 text-sm font-semibold text-slate-700">
              {p.schoolName} · Tahun Ajaran {p.academicYear}
            </p>
          </header>

          {/* Tabel Identitas Umum */}
          <section className="mt-5">
            <table className="w-full border-collapse text-xs sm:text-[13px]">
              <tbody>
                <tr>
                  <th className="w-40 bg-slate-100 font-semibold text-slate-800">Satuan Pendidikan</th>
                  <td>{p.schoolName} ({p.educationLevel})</td>
                  <th className="w-36 bg-slate-100 font-semibold text-slate-800">Tahun Ajaran</th>
                  <td>{p.academicYear}</td>
                </tr>
                <tr>
                  <th className="bg-slate-100 font-semibold text-slate-800">Nama Penyusun</th>
                  <td>{p.teacherName}</td>
                  <th className="bg-slate-100 font-semibold text-slate-800">NIP / NUPTK</th>
                  <td className="font-mono">{p.nipOrNuptk || '-'}</td>
                </tr>
                <tr>
                  <th className="bg-slate-100 font-semibold text-slate-800">Mata Pelajaran</th>
                  <td>{doc.subject}</td>
                  <th className="bg-slate-100 font-semibold text-slate-800">Fase / Kelas</th>
                  <td>{doc.phaseClass}</td>
                </tr>
                {doc.type === 'modul_ajar' && (
                  <tr>
                    <th className="bg-slate-100 font-semibold text-slate-800">Alokasi Waktu</th>
                    <td>{(doc.data as ModulAjarData).timeAllocation}</td>
                    <th className="bg-slate-100 font-semibold text-slate-800">Model Belajar</th>
                    <td>{(doc.data as ModulAjarData).learningModel}</td>
                  </tr>
                )}
                {doc.type === 'asesmen' && (
                  <tr>
                    <th className="bg-slate-100 font-semibold text-slate-800">Jenis Soal</th>
                    <td>{(doc.data as AsesmenData).questionType}</td>
                    <th className="bg-slate-100 font-semibold text-slate-800">Level Kesulitan</th>
                    <td>{(doc.data as AsesmenData).difficulty}</td>
                  </tr>
                )}
                {doc.type === 'lkpd' && (
                  <tr>
                    <th className="bg-slate-100 font-semibold text-slate-800">Topik Materi</th>
                    <td>{(doc.data as LkpdData).topic}</td>
                    <th className="bg-slate-100 font-semibold text-slate-800">Bentuk Aktivitas</th>
                    <td>{(doc.data as LkpdData).activityType}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* KONTEN TAB A: MODUL AJAR */}
          {doc.type === 'modul_ajar' && <ModulAjarBody data={doc.data as ModulAjarData} />}

          {/* KONTEN TAB B: ASESMEN & KKTP */}
          {doc.type === 'asesmen' && <AsesmenBody data={doc.data as AsesmenData} />}

          {/* KONTEN TAB C: LKPD */}
          {doc.type === 'lkpd' && <LkpdBody data={doc.data as LkpdData} />}

          {/* KONTEN TAB D: RAPOR BATCH */}
          {doc.type === 'rapor' && (
            <RaporBody
              data={doc.data as RaporData}
              copiedRow={copiedRow}
              onCopyRow={handleCopyRow}
            />
          )}

          {/* Blok Tanda Tangan Resmi */}
          <footer className="print-break-inside-avoid mt-10 pt-4">
            <table className="signature-table w-full border-0 text-[13px]">
              <tbody>
                <tr>
                  <td className="w-1/2 border-0 p-0 align-top">
                    <p>Mengetahui,</p>
                    <p>Kepala Sekolah</p>
                    <div className="h-16" />
                    <p className="font-bold underline">{p.principalName}</p>
                    <p className="font-mono text-xs text-slate-600">
                      NIP. {p.principalNip || '-'}
                    </p>
                  </td>
                  <td className="w-1/2 border-0 p-0 pl-8 align-top">
                    <p>
                      {p.city}, {formattedDate}
                    </p>
                    <p>Guru Kelas / Mata Pelajaran</p>
                    <div className="h-16" />
                    <p className="font-bold underline">{p.teacherName}</p>
                    <p className="font-mono text-xs text-slate-600">
                      NIP/NUPTK. {p.nipOrNuptk || '-'}
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </footer>
        </article>
      </div>
    </div>
  );
};

const ModulAjarBody: React.FC<{data: ModulAjarData}> = ({data}) => (
  <div className="mt-6 space-y-5">
    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        A. Kompetensi Awal &amp; Profil Pelajar Pancasila
      </h2>
      <p className="mt-2">
        <strong>Kompetensi Awal:</strong> {data.initialCompetency}
      </p>
      <div className="mt-2">
        <strong>Dimensi Profil Pelajar Pancasila:</strong>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {data.pancasilaProfile.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        B. Sarana dan Prasarana
      </h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {data.facilities.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        C. Komponen Inti Pembelajaran
      </h2>
      <div className="mt-2 space-y-3">
        <div>
          <strong>1. Tujuan Pembelajaran (TP):</strong>
          <ol className="mt-1 list-decimal space-y-1 pl-5">
            {data.learningObjectives.map((tp, idx) => (
              <li key={idx}>{tp}</li>
            ))}
          </ol>
        </div>
        <div>
          <strong>2. Pemahaman Bermakna:</strong>
          <p className="mt-1">{data.meaningfulUnderstanding}</p>
        </div>
        <div>
          <strong>3. Pertanyaan Pemantik:</strong>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {data.triggerQuestions.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        D. Langkah-Langkah Pembelajaran
      </h2>
      <table className="mt-2 w-full border-collapse text-xs sm:text-[13px]">
        <thead>
          <tr>
            <th className="w-36">Tahap &amp; Durasi</th>
            <th>Deskripsi Kegiatan Pembelajaran</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="font-semibold">
              Pendahuluan
              <div className="mt-1 font-mono text-xs font-normal text-slate-600">
                ({data.steps.opening.duration})
              </div>
            </td>
            <td>
              <ul className="list-disc space-y-1 pl-4">
                {data.steps.opening.activities.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </td>
          </tr>
          <tr>
            <td className="font-semibold">
              Kegiatan Inti
              <div className="mt-1 font-mono text-xs font-normal text-slate-600">
                ({data.steps.core.duration})
              </div>
              <div className="mt-1.5 text-[11px] font-medium text-indigo-800">
                {data.steps.core.syntaxPhase}
              </div>
            </td>
            <td>
              <ol className="list-decimal space-y-1.5 pl-4">
                {data.steps.core.activities.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ol>
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                <p className="font-semibold text-slate-800">Strategi Pembelajaran Berdiferensiasi:</p>
                <ul className="mt-1 space-y-1">
                  <li>
                    <strong>Konten:</strong> {data.steps.core.differentiation.content}
                  </li>
                  <li>
                    <strong>Proses:</strong> {data.steps.core.differentiation.process}
                  </li>
                  <li>
                    <strong>Produk:</strong> {data.steps.core.differentiation.product}
                  </li>
                </ul>
              </div>
            </td>
          </tr>
          <tr>
            <td className="font-semibold">
              Penutup
              <div className="mt-1 font-mono text-xs font-normal text-slate-600">
                ({data.steps.closing.duration})
              </div>
            </td>
            <td>
              <ul className="list-disc space-y-1 pl-4">
                {data.steps.closing.activities.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section className="print-break-inside-avoid">
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        E. Asesmen, Pengayaan &amp; Remedial
      </h2>
      <table className="mt-2 w-full border-collapse text-xs sm:text-[13px]">
        <tbody>
          <tr>
            <th className="w-44">Asesmen Diagnostik</th>
            <td>{data.assessment.diagnostic}</td>
          </tr>
          <tr>
            <th>Asesmen Formatif</th>
            <td>{data.assessment.formative}</td>
          </tr>
          <tr>
            <th>Asesmen Sumatif</th>
            <td>{data.assessment.summative}</td>
          </tr>
          <tr>
            <th>Pengayaan</th>
            <td>{data.enrichmentAndRemedial.enrichment}</td>
          </tr>
          <tr>
            <th>Remedial</th>
            <td>{data.enrichmentAndRemedial.remedial}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
);

const AsesmenBody: React.FC<{data: AsesmenData}> = ({data}) => (
  <div className="mt-6 space-y-6">
    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        A. Kisi-Kisi Soal Asesmen ({data.topic})
      </h2>
      <table className="mt-2 w-full border-collapse text-xs sm:text-[13px]">
        <thead>
          <tr>
            <th className="w-10 text-center">No</th>
            <th>Indikator Soal</th>
            <th className="w-24">Level</th>
            <th className="w-28">Bentuk</th>
            <th className="w-20 text-center">No. Soal</th>
          </tr>
        </thead>
        <tbody>
          {data.blueprint.map((b) => (
            <tr key={b.no}>
              <td className="text-center tabular-nums">{b.no}</td>
              <td>{b.indicator}</td>
              <td>{b.cognitiveLevel}</td>
              <td>{b.form}</td>
              <td className="text-center tabular-nums">{b.questionNumbers}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        B. Naskah Soal Siap Pakai
      </h2>
      <div className="mt-3 space-y-4">
        {data.questions.map((q) => (
          <div key={q.no} className="print-break-inside-avoid">
            <p className="font-medium">
              <span className="mr-1.5 font-semibold tabular-nums">{q.no}.</span>
              {q.stem}
            </p>
            {q.options && q.options.length > 0 && (
              <ul className="mt-1.5 space-y-1 pl-6 text-slate-800">
                {q.options.map((opt, idx) => (
                  <li key={idx}>{opt}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>

    <section className="print-break-inside-avoid">
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        C. Kunci Jawaban &amp; Pembahasan Singkat
      </h2>
      <table className="mt-2 w-full border-collapse text-xs sm:text-[13px]">
        <thead>
          <tr>
            <th className="w-12 text-center">No</th>
            <th className="w-40">Kunci Jawaban</th>
            <th>Pembahasan Singkat</th>
          </tr>
        </thead>
        <tbody>
          {data.questions.map((q) => (
            <tr key={q.no}>
              <td className="text-center tabular-nums">{q.no}</td>
              <td className="font-semibold">{q.answerKey}</td>
              <td>{q.explanation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    <section className="print-break-inside-avoid">
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        D. Rubrik Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)
      </h2>
      <table className="mt-2 w-full border-collapse text-xs">
        <thead>
          <tr>
            <th>Kriteria / Aspek</th>
            <th>Perlu Bimbingan</th>
            <th>Cukup</th>
            <th>Baik</th>
            <th>Sangat Baik</th>
          </tr>
        </thead>
        <tbody>
          {data.kktpRubric.map((r, idx) => (
            <tr key={idx}>
              <td className="font-semibold">{r.criteria}</td>
              <td>{r.needsGuidance}</td>
              <td>{r.sufficient}</td>
              <td>{r.good}</td>
              <td>{r.veryGood}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  </div>
);

const LkpdBody: React.FC<{data: LkpdData}> = ({data}) => (
  <div className="mt-6 space-y-5">
    {/* Kotak Identitas Siswa */}
    <section className="rounded-lg border border-slate-300 bg-slate-50/70 p-4 text-xs sm:text-[13px]">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <p>
          <strong>Nama Siswa / Kelompok:</strong> ......................................................
        </p>
        <p>
          <strong>Kelas / Hari, Tanggal:</strong> {data.phaseClass} / ...............................
        </p>
      </div>
      <p className="mt-2">
        <strong>Tujuan Aktivitas:</strong> {data.activityGoal}
      </p>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        A. Petunjuk Pengerjaan
      </h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {data.instructions.map((ins, idx) => (
          <li key={idx}>{ins}</li>
        ))}
      </ol>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        B. Alat dan Bahan
      </h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {data.toolsAndMaterials.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </section>

    <section>
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        C. Langkah Kerja &amp; Pertanyaan Panduan
      </h2>
      <div className="mt-3 space-y-4">
        {data.tasks.map((task) => (
          <div key={task.stepNumber} className="print-break-inside-avoid rounded-lg border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-900">
              Kegiatan {task.stepNumber}: {task.title}
            </h3>
            <p className="mt-1 text-slate-700">{task.prompt}</p>
            <div className="answer-box mt-3 space-y-4 rounded border border-dashed border-slate-300 bg-slate-50/40 p-3">
              {Array.from({length: Math.max(2, Math.min(6, task.answerSpaceLines || 3))}).map((_, idx) => (
                <div key={idx} className="border-b border-dotted border-slate-300 pt-4" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>

    <section className="print-break-inside-avoid">
      <h2 className="border-b border-slate-200 pb-1 font-display text-sm font-bold text-indigo-950 uppercase">
        D. Kolom Refleksi Siswa
      </h2>
      <div className="mt-2 space-y-3 rounded-lg border border-slate-200 p-4">
        {data.reflectionQuestions.map((q, idx) => (
          <div key={idx}>
            <p className="font-medium text-slate-800">
              {idx + 1}. {q}
            </p>
            <div className="mt-2 border-b border-dotted border-slate-300 pt-4" />
          </div>
        ))}
      </div>
    </section>
  </div>
);

const RaporBody: React.FC<{
  data: RaporData;
  copiedRow: number | null;
  onCopyRow: (no: number, text: string) => void;
}> = ({data, copiedRow, onCopyRow}) => (
  <div className="mt-6 space-y-4">
    <p className="text-xs sm:text-[13px]">
      <strong>Cakupan Tujuan Pembelajaran:</strong> {data.learningObjectivesSummary}
    </p>

    <table className="w-full border-collapse text-xs sm:text-[13px]">
      <thead>
        <tr>
          <th className="w-10 text-center">No</th>
          <th className="w-40">Nama Siswa</th>
          <th className="w-32">Nilai / Catatan</th>
          <th>Deskripsi Capaian Kompetensi Rapor</th>
          <th className="no-print w-20 text-center">Salin</th>
        </tr>
      </thead>
      <tbody>
        {data.students.map((s) => (
          <tr key={s.no}>
            <td className="text-center tabular-nums">{s.no}</td>
            <td className="font-semibold">{s.studentName}</td>
            <td className="text-slate-600">{s.rawNote}</td>
            <td className="leading-relaxed">{s.reportDescription}</td>
            <td className="no-print text-center">
              <button
                type="button"
                onClick={() => onCopyRow(s.no, s.reportDescription)}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedRow === s.no ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span>OK</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
