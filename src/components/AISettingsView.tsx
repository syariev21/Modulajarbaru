import React, {useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Eye,
  EyeOff,
  ExternalLink,
  HelpCircle,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {AIProvider, AISettings} from '../types';
import {ConnectionTestResult, testAIConnection} from '../utils/aiService';

interface AISettingsViewProps {
  settings: AISettings;
  onSave: (next: AISettings) => void;
  onNotify: (message: string, variant?: 'success' | 'info' | 'error') => void;
}

export const AISettingsView: React.FC<AISettingsViewProps> = ({settings, onSave, onNotify}) => {
  const [form, setForm] = useState<AISettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [openGuide, setOpenGuide] = useState<'gemini' | 'groq' | null>('gemini');

  const handleSelectProvider = (provider: AIProvider) => {
    const next = {...form, provider};
    setForm(next);
    setTestResult(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onNotify('Pengaturan AI (BYOK) berhasil disimpan di perangkat.', 'success');
  };

  const handleTest = async () => {
    onSave(form);
    setTesting(true);
    setTestResult(null);
    const res = await testAIConnection(form);
    setTestResult(res);
    setTesting(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Pengaturan AI Mandiri (BYOK)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Pilih penyedia AI gratis dan masukkan API Key Anda sendiri. Kunci disimpan secara aman hanya di browser perangkat Anda (localStorage) dan dikirim langsung ke server resmi penyedia AI.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-semibold text-slate-900">
            1. Pilih Penyedia AI
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSelectProvider('gemini')}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                form.provider === 'gemini'
                  ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                  <Cpu className="h-4 w-4 text-indigo-600" />
                  Google Gemini API
                </span>
                <span className="text-xs font-medium text-emerald-700">Gratis &amp; Direkomendasikan</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Model default: <span className="font-mono">gemini-3.5-flash-lite</span>. Sangat cerdas untuk konteks Kurikulum Merdeka dan format JSON terstruktur.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectProvider('groq')}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                form.provider === 'groq'
                  ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                  <Zap className="h-4 w-4 text-emerald-600" />
                  Groq API (Llama 3.3)
                </span>
                <span className="text-xs font-medium text-slate-500">Super Cepat</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Model default: <span className="font-mono">llama-3.3-70b-versatile</span>. Kecepatan respons kilat dengan endpoint OpenAI-compatible.
              </p>
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-indigo-600" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                2. Kredensial {form.provider === 'gemini' ? 'Google Gemini' : 'Groq Cloud'}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Tersimpan Lokal
            </span>
          </div>

          {form.provider === 'gemini' ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="geminiKey" className="block text-sm font-medium text-slate-700">
                  Google Gemini API Key
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="geminiKey"
                    type={showKey ? 'text' : 'password'}
                    value={form.geminiApiKey}
                    onChange={(e) => setForm({...form, geminiApiKey: e.target.value})}
                    placeholder="AIzaSy..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-11 pl-3.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    aria-label={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="geminiModel" className="block text-sm font-medium text-slate-700">
                  Model Gemini
                </label>
                <input
                  id="geminiModel"
                  type="text"
                  value={form.geminiModel}
                  onChange={(e) => setForm({...form, geminiModel: e.target.value})}
                  placeholder="gemini-3.5-flash-lite"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor="groqKey" className="block text-sm font-medium text-slate-700">
                  Groq API Key
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="groqKey"
                    type={showKey ? 'text' : 'password'}
                    value={form.groqApiKey}
                    onChange={(e) => setForm({...form, groqApiKey: e.target.value})}
                    placeholder="gsk_..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-11 pl-3.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    aria-label={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="groqModel" className="block text-sm font-medium text-slate-700">
                  Model Groq
                </label>
                <input
                  id="groqModel"
                  type="text"
                  value={form.groqModel}
                  onChange={(e) => setForm({...form, groqModel: e.target.value})}
                  placeholder="llama-3.3-70b-versatile"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
            </div>
          )}

          {testResult && (
            <div
              className={`mt-5 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${
                testResult.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {testing ? <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> : <Zap className="h-4 w-4 text-emerald-600" />}
              <span>{testing ? 'Menguji Koneksi...' : 'Tes Koneksi API'}</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </section>
      </form>

      {/* Accordion Panduan Cara Mendapatkan API Key Gratis */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-indigo-600" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Panduan Cara Mendapatkan API Key Gratis
          </h3>
        </div>

        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          <div>
            <button
              type="button"
              onClick={() => setOpenGuide(openGuide === 'gemini' ? null : 'gemini')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <span>Panduan Google Gemini API (Gratis — Google AI Studio)</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform ${
                  openGuide === 'gemini' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openGuide === 'gemini' && (
              <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 text-sm text-slate-700">
                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    Buka halaman resmi{' '}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 underline hover:text-indigo-800"
                    >
                      Google AI Studio (aistudio.google.com/apikey)
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    .
                  </li>
                  <li>Masuk menggunakan akun Gmail / Google Anda seperti biasa.</li>
                  <li>
                    Klik tombol biru <strong>&ldquo;Create API key&rdquo;</strong>, lalu pilih <em>Create API key in new project</em>.
                  </li>
                  <li>
                    Salin (Copy) kode kunci yang diawali huruf <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-slate-200">AIzaSy...</code>.
                  </li>
                  <li>
                    Tempel (Paste) di kolom <strong>Google Gemini API Key</strong> di atas, lalu klik <strong>Tes Koneksi API</strong> dan <strong>Simpan Pengaturan</strong>.
                  </li>
                </ol>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setOpenGuide(openGuide === 'groq' ? null : 'groq')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <span>Panduan Groq API Gratis (Llama 3.3 Super Cepat)</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform ${
                  openGuide === 'groq' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openGuide === 'groq' && (
              <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 text-sm text-slate-700">
                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    Kunjungi{' '}
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 underline hover:text-indigo-800"
                    >
                      Groq Cloud Console (console.groq.com/keys)
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    .
                  </li>
                  <li>Daftar atau masuk secara gratis menggunakan akun Google atau Email Anda.</li>
                  <li>
                    Klik tombol <strong>&ldquo;Create API Key&rdquo;</strong>, beri nama bebas (misal: <em>ModulKilat</em>).
                  </li>
                  <li>
                    Salin kunci yang diawali <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-slate-200">gsk_...</code> lalu tempel di kolom <strong>Groq API Key</strong> di atas.
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
