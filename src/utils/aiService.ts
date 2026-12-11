import {
  AISettings,
  AsesmenData,
  AsesmenInput,
  DocType,
  LkpdData,
  LkpdInput,
  ModulAjarData,
  ModulAjarInput,
  RaporData,
  RaporInput,
  TeacherProfile,
} from '../types';

export interface ConnectionTestResult {
  ok: boolean;
  message: string;
  latencyMs?: number;
}

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function callGemini(apiKey: string, model: string, prompt: string, expectJson: boolean): Promise<string> {
  const cleanModel = model.trim() || 'gemini-3.5-flash-lite';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const body: Record<string, unknown> = {
    contents: [{role: 'user', parts: [{text: prompt}]}],
    generationConfig: expectJson
      ? {
          temperature: 0.7,
          responseMimeType: 'application/json',
        }
      : {
          temperature: 0.2,
          maxOutputTokens: 64,
        },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => ({}));
    const errMsg = (errPayload as {error?: {message?: string}})?.error?.message || response.statusText;
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(`API Key Gemini tidak valid atau akses ditolak (${response.status}): ${errMsg}`);
    }
    if (response.status === 429) {
      throw new Error('Kuota sementara Gemini API tercapai (429). Coba tunggu beberapa detik atau periksa kuota Anda.');
    }
    throw new Error(`Gagal menghubungi Gemini API (${response.status}): ${errMsg}`);
  }

  const data = (await response.json()) as {
    candidates?: {content?: {parts?: {text?: string}[]}}[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Respons dari Gemini API kosong. Silakan coba ulangi.');
  }
  return text;
}

async function callGroq(apiKey: string, model: string, prompt: string, expectJson: boolean): Promise<string> {
  const cleanModel = model.trim() || 'llama-3.3-70b-versatile';
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const body: Record<string, unknown> = {
    model: cleanModel,
    temperature: expectJson ? 0.65 : 0.1,
    messages: [
      {
        role: 'system',
        content: expectJson
          ? 'Anda adalah asisten ahli Kurikulum Merdeka Indonesia. Selalu balas HANYA dengan JSON valid sesuai skema yang diminta tanpa teks tambahan.'
          : 'Anda adalah asisten uji koneksi.',
      },
      {role: 'user', content: prompt},
    ],
  };

  if (expectJson) {
    body.response_format = {type: 'json_object'};
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => ({}));
    const errMsg = (errPayload as {error?: {message?: string}})?.error?.message || response.statusText;
    if (response.status === 401 || response.status === 403) {
      throw new Error(`API Key Groq tidak valid atau ditolak (${response.status}): ${errMsg}`);
    }
    if (response.status === 429) {
      throw new Error('Batas permintaan Groq API tercapai (429). Tunggu sebentar lalu coba lagi.');
    }
    throw new Error(`Gagal menghubungi Groq API (${response.status}): ${errMsg}`);
  }

  const data = (await response.json()) as {
    choices?: {message?: {content?: string}}[];
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('Respons dari Groq API kosong. Silakan coba lagi.');
  }
  return text;
}

export async function testAIConnection(settings: AISettings): Promise<ConnectionTestResult> {
  const key = settings.provider === 'gemini' ? settings.geminiApiKey.trim() : settings.groqApiKey.trim();
  if (!key) {
    return {ok: false, message: 'Masukkan API Key terlebih dahulu sebelum menguji koneksi.'};
  }
  const start = performance.now();
  try {
    const reply =
      settings.provider === 'gemini'
        ? await callGemini(key, settings.geminiModel, 'Balas tepat satu kata: TERHUBUNG', false)
        : await callGroq(key, settings.groqModel, 'Balas tepat satu kata: TERHUBUNG', false);
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: true,
      latencyMs,
      message: `Koneksi ${settings.provider === 'gemini' ? 'Google Gemini' : 'Groq'} berhasil (${latencyMs} ms). Respons: "${reply.trim().slice(0, 40)}"`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Gagal terhubung ke layanan AI.',
    };
  }
}

function buildPrompt(
  type: DocType,
  input: ModulAjarInput | AsesmenInput | LkpdInput | RaporInput,
  profile: TeacherProfile,
): string {
  const schoolCtx = `Konteks Sekolah: ${profile.schoolName} (${profile.educationLevel}), Tahun Ajaran ${profile.academicYear}, Kota ${profile.city}, Penyusun: ${profile.teacherName}.`;

  if (type === 'modul_ajar') {
    const v = input as ModulAjarInput;
    return `Buat Modul Ajar Kurikulum Merdeka lengkap dalam bahasa Indonesia yang profesional, operasional, dan siap pakai di kelas.
${schoolCtx}
Parameter Input:
- Fase/Kelas: ${v.phaseClass}
- Mata Pelajaran: ${v.subject}
- Topik/Materi Pokok: ${v.topic}
- Alokasi Waktu: ${v.timeAllocation}
- Model Pembelajaran: ${v.learningModel}
- Catatan Tambahan Guru: ${v.additionalNotes || 'Tidak ada'}

Kembalikan HANYA objek JSON valid dengan struktur tepat berikut:
{
  "title": "Judul Modul Ajar yang spesifik dan menarik",
  "subject": "${v.subject}",
  "phaseClass": "${v.phaseClass}",
  "topic": "${v.topic}",
  "timeAllocation": "${v.timeAllocation}",
  "learningModel": "${v.learningModel}",
  "initialCompetency": "Deskripsi kompetensi awal prasyarat peserta didik",
  "pancasilaProfile": ["Dimensi 1 beserta penjelasan singkat relevansinya", "Dimensi 2...", "Dimensi 3..."],
  "facilities": ["Sarana/prasarana 1", "Sarana/prasarana 2", "Media pembelajaran"],
  "learningObjectives": ["Tujuan Pembelajaran 1 (mengandung ABCD / kompetensi + konten)", "Tujuan Pembelajaran 2..."],
  "meaningfulUnderstanding": "Kalimat pemahaman bermakna bagi kehidupan siswa",
  "triggerQuestions": ["Pertanyaan pemantik 1?", "Pertanyaan pemantik 2?", "Pertanyaan pemantik 3?"],
  "steps": {
    "opening": {
      "duration": "misal: 10 menit",
      "activities": ["Langkah pendahuluan 1", "Langkah pendahuluan 2", "Apersepsi dan motivasi"]
    },
    "core": {
      "duration": "misal: 50 menit",
      "syntaxPhase": "Uraian sintaks ${v.learningModel}",
      "activities": ["Langkah inti 1 sesuai sintaks model", "Langkah inti 2...", "Langkah inti 3...", "Langkah inti 4..."],
      "differentiation": {
        "content": "Strategi diferensiasi konten untuk ragam kesiapan belajar siswa",
        "process": "Strategi diferensiasi proses pendampingan di kelas",
        "product": "Strategi diferensiasi produk/hasil karya siswa"
      }
    },
    "closing": {
      "duration": "misal: 10 menit",
      "activities": ["Refleksi bersama", "Kesimpulan materi", "Tindak lanjut dan doa penutup"]
    }
  },
  "assessment": {
    "diagnostic": "Teknik dan instrumen asesmen awal/diagnostik",
    "formative": "Teknik observasi/asesmen proses selama pembelajaran",
    "summative": "Teknik evaluasi ketercapaian tujuan pembelajaran"
  },
  "enrichmentAndRemedial": {
    "enrichment": "Program pengayaan untuk siswa yang melampaui capaian",
    "remedial": "Program remedial/pendampingan untuk siswa yang perlu bimbingan"
  }
}`;
  }

  if (type === 'asesmen') {
    const v = input as AsesmenInput;
    return `Buat perangkat Kisi-Kisi, Naskah Soal Asesmen, Kunci Jawaban, dan Rubrik KKTP Kurikulum Merdeka dalam bahasa Indonesia yang rapi.
${schoolCtx}
Parameter Input:
- Mata Pelajaran: ${v.subject}
- Kelas/Fase: ${v.phaseClass}
- Topik/Materi: ${v.topic}
- Jenis Soal: ${v.questionType}
- Jumlah Soal: ${v.questionCount}
- Tingkat Kesulitan: ${v.difficulty}

Buat tepat ${v.questionCount} soal pada array "questions". Jika Jenis Soal adalah "Pilihan Ganda" atau "Campuran" (untuk soal PG), sertakan properti "options" berisi 4 pilihan jawaban berlabel "A. ...", "B. ...", "C. ...", "D. ...". Untuk Isian Singkat atau Uraian, kosongkan "options" (array kosong []).
Kembalikan HANYA objek JSON valid dengan struktur tepat berikut:
{
  "title": "Judul Asesmen Sumatif/Formatif",
  "subject": "${v.subject}",
  "phaseClass": "${v.phaseClass}",
  "topic": "${v.topic}",
  "questionType": "${v.questionType}",
  "difficulty": "${v.difficulty}",
  "blueprint": [
    {
      "no": 1,
      "indicator": "Indikator pencapaian soal",
      "cognitiveLevel": "C1/C2/C3/C4/C5",
      "form": "Pilihan Ganda / Isian / Uraian",
      "questionNumbers": "1-2"
    }
  ],
  "questions": [
    {
      "no": 1,
      "stem": "Pertanyaan soal lengkap dan jelas",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "answerKey": "Kunci jawaban tepat",
      "explanation": "Pembahasan singkat mengapa jawaban tersebut benar"
    }
  ],
  "kktpRubric": [
    {
      "criteria": "Aspek/Kriteria Ketercapaian 1",
      "needsGuidance": "Deskripsi capaian skala Perlu Bimbingan (0-60)",
      "sufficient": "Deskripsi capaian skala Cukup (61-75)",
      "good": "Deskripsi capaian skala Baik (76-88)",
      "veryGood": "Deskripsi capaian skala Sangat Baik (89-100)"
    }
  ]
}`;
  }

  if (type === 'lkpd') {
    const v = input as LkpdInput;
    return `Buat Lembar Kerja Peserta Didik (LKPD) Kurikulum Merdeka yang menarik, komunikatif untuk siswa, dan mudah dicetak.
${schoolCtx}
Parameter Input:
- Mata Pelajaran: ${v.subject}
- Kelas/Fase: ${v.phaseClass}
- Topik: ${v.topic}
- Jenis Aktivitas: ${v.activityType}
- Tujuan Aktivitas: ${v.activityGoal}

Kembalikan HANYA objek JSON valid dengan struktur tepat berikut:
{
  "title": "Judul LKPD yang kreatif dan memotivasi siswa",
  "subject": "${v.subject}",
  "phaseClass": "${v.phaseClass}",
  "topic": "${v.topic}",
  "activityType": "${v.activityType}",
  "activityGoal": "${v.activityGoal}",
  "instructions": ["Petunjuk pengerjaan 1 untuk siswa", "Petunjuk pengerjaan 2...", "Petunjuk 3..."],
  "toolsAndMaterials": ["Alat atau bahan 1", "Alat atau bahan 2", "Sumber belajar"],
  "tasks": [
    {
      "stepNumber": 1,
      "title": "Judul Tahap/Aktivitas 1",
      "prompt": "Instruksi kerja dan pertanyaan panduan yang jelas untuk dikerjakan siswa",
      "answerSpaceLines": 4
    }
  ],
  "reflectionQuestions": [
    "Pertanyaan refleksi diri siswa 1?",
    "Pertanyaan refleksi diri siswa 2?",
    "Bagaimana perasaanmu saat mempelajari materi ini?"
  ]
}`;
  }

  const v = input as RaporInput;
  return `Buat Deskripsi Rapor Kurikulum Merdeka secara batch untuk seluruh siswa berikut.
${schoolCtx}
Parameter Input:
- Mata Pelajaran: ${v.subject}
- Kelas/Fase: ${v.phaseClass}
- Daftar Tujuan Pembelajaran (TP) Semester Ini:
${v.learningObjectives}

Daftar Siswa & Nilai/Catatan Mentah (satu baris per siswa):
${v.studentsRaw}

Aturan Penulisan Deskripsi Rapor:
1. Setiap siswa wajib dibuatkan 1 paragraf deskripsi rapor (2-3 kalimat) yang personal, positif, santun, komunikatif kepada orang tua, dan bervariasi antar siswa (hindari kalimat yang persis sama/template kaku).
2. Sebutkan kompetensi/TP yang sudah dikuasai dengan sangat baik serta kompetensi yang masih perlu bimbingan/pendampingan berdasarkan nilai atau catatan guru.
3. Kembalikan HANYA objek JSON valid dengan struktur tepat berikut:
{
  "title": "Rekap Deskripsi Capaian Kompetensi Rapor",
  "subject": "${v.subject}",
  "phaseClass": "${v.phaseClass}",
  "learningObjectivesSummary": "Ringkasan cakupan TP semester ini",
  "students": [
    {
      "no": 1,
      "studentName": "Nama Siswa persis sesuai daftar",
      "rawNote": "Nilai/catatan input",
      "reportDescription": "Paragraf deskripsi rapor yang personal, positif, dan komunikatif"
    }
  ]
}`;
}

export async function generateDocumentWithAI(
  type: DocType,
  input: ModulAjarInput | AsesmenInput | LkpdInput | RaporInput,
  profile: TeacherProfile,
  settings: AISettings,
): Promise<ModulAjarData | AsesmenData | LkpdData | RaporData> {
  const apiKey = settings.provider === 'gemini' ? settings.geminiApiKey.trim() : settings.groqApiKey.trim();
  if (!apiKey) {
    throw new Error('API Key belum diisi. Silakan lengkapi API Key di menu Pengaturan AI.');
  }

  const prompt = buildPrompt(type, input, profile);
  const rawText =
    settings.provider === 'gemini'
      ? await callGemini(apiKey, settings.geminiModel, prompt, true)
      : await callGroq(apiKey, settings.groqModel, prompt, true);

  const jsonStr = extractJsonString(rawText);
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Format JSON tidak valid.');
    }
    return parsed as ModulAjarData | AsesmenData | LkpdData | RaporData;
  } catch {
    throw new Error('AI mengembalikan format yang sulit diproses. Silakan klik Buat Dokumen kembali.');
  }
}
