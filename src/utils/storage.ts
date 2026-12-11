import {
  AdminCodeRecord,
  AISettings,
  GeneratedDocument,
  LicenseState,
  TeacherProfile,
} from '../types';

const KEYS = {
  PROFILE: 'modulkila_profile_v1',
  AI_SETTINGS: 'modulkila_ai_settings_v1',
  LICENSE: 'modulkila_license_v1',
  HISTORY: 'modulkila_history_v1',
  ADMIN_CODES: 'modulkila_admin_codes_v1',
};

export const ADMIN_EMAIL = 'september21only@gmail.com';

export function isAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

export const DEFAULT_PROFILE: TeacherProfile = {
  teacherName: 'Siti Aminah, S.Pd.',
  email: '',
  nipOrNuptk: '19890512 201903 2 008',
  schoolName: 'SD Negeri Harapan Bangsa 01',
  educationLevel: 'SD/MI',
  defaultPhaseClass: 'Fase B (Kelas 4)',
  principalName: 'Drs. Budi Santoso, M.Pd.',
  principalNip: '19720817 199802 1 003',
  city: 'Bandung',
  academicYear: '2025/2026',
};

export const DEFAULT_AI_SETTINGS: AISettings = {
  provider: 'gemini',
  geminiApiKey: '',
  geminiModel: 'gemini-3.5-flash-lite',
  groqApiKey: '',
  groqModel: 'llama-3.3-70b-versatile',
};

export const DEFAULT_LICENSE: LicenseState = {
  isPro: false,
  isAdmin: false,
  trialUsed: 0,
  trialLimit: 3,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return {...fallback, ...JSON.parse(raw)};
  } catch {
    return fallback;
  }
}

export function loadProfile(): TeacherProfile {
  return safeRead<TeacherProfile>(KEYS.PROFILE, DEFAULT_PROFILE);
}

export function saveProfile(profile: TeacherProfile): void {
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export function loadAISettings(): AISettings {
  return safeRead<AISettings>(KEYS.AI_SETTINGS, DEFAULT_AI_SETTINGS);
}

export function saveAISettings(settings: AISettings): void {
  localStorage.setItem(KEYS.AI_SETTINGS, JSON.stringify(settings));
}

export function loadLicense(): LicenseState {
  return safeRead<LicenseState>(KEYS.LICENSE, DEFAULT_LICENSE);
}

export function saveLicense(license: LicenseState): void {
  localStorage.setItem(KEYS.LICENSE, JSON.stringify(license));
}

export function loadHistory(): GeneratedDocument[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(docs: GeneratedDocument[]): void {
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(docs));
}

export function loadAdminCodes(): AdminCodeRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.ADMIN_CODES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAdminCodes(records: AdminCodeRecord[]): void {
  localStorage.setItem(KEYS.ADMIN_CODES, JSON.stringify(records));
}

/**
 * Menghitung 4 digit checksum dari 4 karakter alfanumerik XXXX:
 * String((sumAscii * 7) % 10000).padStart(4, '0')
 */
export function calculateChecksum(xxxx: string): string {
  let sumAscii = 0;
  for (let i = 0; i < xxxx.length; i++) {
    sumAscii += xxxx.charCodeAt(i);
  }
  return String((sumAscii * 7) % 10000).padStart(4, '0');
}

/**
 * Membuat kode aktivasi baru berformat MK-XXXX-YYYY menggunakan calculateChecksum
 */
export function generateLicenseCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let xxxx = '';
  for (let i = 0; i < 4; i++) {
    xxxx += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const yyyy = calculateChecksum(xxxx);
  return `MK-${xxxx}-${yyyy}`;
}

/**
 * Validasi kode aktivasi offline:
 * - Kode master testing: MK-GURU-2026
 * - Format standar: MK-XXXX-YYYY (XXXX = 4 alfanumerik A-Z/0-9, YYYY = calculateChecksum(XXXX))
 */
export function validateLicenseCode(rawCode: string): boolean {
  const code = rawCode.trim().toUpperCase();
  if (code === 'MK-GURU-2026') {
    return true;
  }
  const match = /^MK-([A-Z0-9]{4})-(\d{4})$/.exec(code);
  if (!match) {
    return false;
  }
  const xxxx = match[1];
  const yyyy = match[2];
  return calculateChecksum(xxxx) === yyyy;
}

export function getActiveApiKey(settings: AISettings): string {
  return settings.provider === 'gemini' ? 'server-managed' : settings.groqApiKey.trim();
}

export function isAIConfigured(settings: AISettings): boolean {
  if (settings.provider === 'gemini') {
    return true;
  }
  return Boolean(settings.groqApiKey.trim());
}
