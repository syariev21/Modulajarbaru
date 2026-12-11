import {AsesmenData, GeneratedDocument, LkpdData, ModulAjarData, RaporData} from '../types';

export function exportElementToWordDoc(element: HTMLElement, fileBaseName: string): void {
  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.no-print, button').forEach((el) => el.remove());

  const cleanFileName = fileBaseName
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const htmlDocument = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${fileBaseName}</title>
  <style>
    @page {
      size: A4;
      margin: 2cm 2cm 2cm 2cm;
    }
    body {
      font-family: 'Calibri', 'Segoe UI', Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.5;
      color: #111827;
    }
    h1 { font-size: 15pt; font-weight: bold; margin: 0 0 6pt 0; color: #0f172a; }
    h2 { font-size: 12pt; font-weight: bold; margin: 14pt 0 6pt 0; color: #1e1b4b; border-bottom: 1px solid #cbd5e1; padding-bottom: 3pt; }
    h3 { font-size: 11pt; font-weight: bold; margin: 10pt 0 4pt 0; color: #0f172a; }
    p { margin: 4pt 0; }
    ul, ol { margin: 4pt 0 8pt 18pt; padding: 0; }
    li { margin-bottom: 3pt; }
    table { width: 100%; border-collapse: collapse; margin: 8pt 0 12pt 0; }
    th, td { border: 1px solid #94a3b8; padding: 6pt 8pt; vertical-align: top; font-size: 10pt; }
    th { background-color: #eef2ff; font-weight: bold; text-align: left; }
    .signature-table td { border: none !important; padding: 6pt 0; }
    .answer-box { border: 1px dashed #94a3b8; min-height: 48pt; margin-top: 6pt; padding: 6pt; }
  </style>
</head>
<body>
  ${clone.innerHTML}
</body>
</html>`;

  const blob = new Blob(['\ufeff', htmlDocument], {type: 'application/msword;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${cleanFileName || 'dokumen-modulkila'}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatDocumentAsPlainText(doc: GeneratedDocument): string {
  const p = doc.profileSnapshot;
  const lines: string[] = [];

  lines.push(p.schoolName.toUpperCase());
  lines.push(`Tahun Ajaran ${p.academicYear} | ${p.educationLevel} | ${doc.phaseClass}`);
  lines.push('============================================================');
  lines.push(doc.title.toUpperCase());
  lines.push(`Mata Pelajaran: ${doc.subject}`);
  lines.push(`Penyusun: ${p.teacherName} (NIP/NUPTK: ${p.nipOrNuptk || '-'})`);
  lines.push('');

  if (doc.type === 'modul_ajar') {
    const d = doc.data as ModulAjarData;
    lines.push(`Topik: ${d.topic} | Alokasi Waktu: ${d.timeAllocation} | Model: ${d.learningModel}`);
    lines.push('\n1. KOMPETENSI AWAL');
    lines.push(d.initialCompetency);
    lines.push('\n2. DIMENSI PROFIL PELAJAR PANCASILA');
    d.pancasilaProfile.forEach((item) => lines.push(`- ${item}`));
    lines.push('\n3. SARANA DAN PRASARANA');
    d.facilities.forEach((item) => lines.push(`- ${item}`));
    lines.push('\n4. TUJUAN PEMBELAJARAN');
    d.learningObjectives.forEach((item, idx) => lines.push(`${idx + 1}. ${item}`));
    lines.push('\n5. PEMAHAMAN BERMAKNA');
    lines.push(d.meaningfulUnderstanding);
    lines.push('\n6. PERTANYAAN PEMANTIK');
    d.triggerQuestions.forEach((item) => lines.push(`- ${item}`));
    lines.push('\n7. LANGKAH-LANGKAH PEMBELAJARAN');
    lines.push(`A. Pendahuluan (${d.steps.opening.duration})`);
    d.steps.opening.activities.forEach((a) => lines.push(`   - ${a}`));
    lines.push(`B. Kegiatan Inti (${d.steps.core.duration}) - ${d.steps.core.syntaxPhase}`);
    d.steps.core.activities.forEach((a) => lines.push(`   - ${a}`));
    lines.push(`   Diferensiasi Konten: ${d.steps.core.differentiation.content}`);
    lines.push(`   Diferensiasi Proses: ${d.steps.core.differentiation.process}`);
    lines.push(`   Diferensiasi Produk: ${d.steps.core.differentiation.product}`);
    lines.push(`C. Penutup (${d.steps.closing.duration})`);
    d.steps.closing.activities.forEach((a) => lines.push(`   - ${a}`));
    lines.push('\n8. ASESMEN');
    lines.push(`- Diagnostik: ${d.assessment.diagnostic}`);
    lines.push(`- Formatif: ${d.assessment.formative}`);
    lines.push(`- Sumatif: ${d.assessment.summative}`);
    lines.push('\n9. PENGAYAAN & REMEDIAL');
    lines.push(`- Pengayaan: ${d.enrichmentAndRemedial.enrichment}`);
    lines.push(`- Remedial: ${d.enrichmentAndRemedial.remedial}`);
  } else if (doc.type === 'asesmen') {
    const d = doc.data as AsesmenData;
    lines.push(`Topik: ${d.topic} | Jenis: ${d.questionType} | Tingkat Kesulitan: ${d.difficulty}`);
    lines.push('\nA. KISI-KISI SOAL');
    d.blueprint.forEach((b) =>
      lines.push(`${b.no}. ${b.indicator} [${b.cognitiveLevel} | ${b.form} | No. ${b.questionNumbers}]`),
    );
    lines.push('\nB. NASKAH SOAL');
    d.questions.forEach((q) => {
      lines.push(`${q.no}. ${q.stem}`);
      if (q.options && q.options.length > 0) {
        q.options.forEach((opt) => lines.push(`   ${opt}`));
      }
    });
    lines.push('\nC. KUNCI JAWABAN & PEMBAHASAN');
    d.questions.forEach((q) => lines.push(`${q.no}. Jawaban: ${q.answerKey} — ${q.explanation}`));
    lines.push('\nD. RUBRIK KKTP (4 SKALA)');
    d.kktpRubric.forEach((r) => {
      lines.push(`Kriteria: ${r.criteria}`);
      lines.push(`  - Perlu Bimbingan: ${r.needsGuidance}`);
      lines.push(`  - Cukup: ${r.sufficient}`);
      lines.push(`  - Baik: ${r.good}`);
      lines.push(`  - Sangat Baik: ${r.veryGood}`);
    });
  } else if (doc.type === 'lkpd') {
    const d = doc.data as LkpdData;
    lines.push(`Topik: ${d.topic} | Aktivitas: ${d.activityType}`);
    lines.push(`Tujuan Aktivitas: ${d.activityGoal}`);
    lines.push('\nPETUNJUK PENGERJAAN');
    d.instructions.forEach((i, idx) => lines.push(`${idx + 1}. ${i}`));
    lines.push('\nALAT DAN BAHAN');
    d.toolsAndMaterials.forEach((t) => lines.push(`- ${t}`));
    lines.push('\nLANGKAH KERJA & PERTANYAAN PANDUAN');
    d.tasks.forEach((t) => lines.push(`${t.stepNumber}. ${t.title}\n   ${t.prompt}`));
    lines.push('\nREFLEKSI SISWA');
    d.reflectionQuestions.forEach((r) => lines.push(`- ${r}`));
  } else if (doc.type === 'rapor') {
    const d = doc.data as RaporData;
    lines.push(`Ringkasan TP: ${d.learningObjectivesSummary}\n`);
    d.students.forEach((s) => {
      lines.push(`${s.no}. ${s.studentName} (${s.rawNote})`);
      lines.push(`   ${s.reportDescription}\n`);
    });
  }

  lines.push('\n------------------------------------------------------------');
  lines.push(`Mengetahui, Kepala Sekolah          ${p.city}, ${new Date(doc.createdAt).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}`);
  lines.push(`                                    Guru Kelas / Mata Pelajaran`);
  lines.push(`\n${p.principalName}                ${p.teacherName}`);
  lines.push(`NIP. ${p.principalNip || '-'}            NIP/NUPTK. ${p.nipOrNuptk || '-'}`);

  return lines.join('\n');
}
