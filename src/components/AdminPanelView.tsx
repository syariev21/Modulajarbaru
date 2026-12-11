import React, {useState} from 'react';
import {
  Check,
  Copy,
  KeyRound,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {AdminCodeRecord} from '../types';
import {generateLicenseCode} from '../utils/storage';

interface AdminPanelViewProps {
  records: AdminCodeRecord[];
  onAddRecord: (record: AdminCodeRecord) => void;
  onDeleteRecord: (id: string) => void;
  onNotify: (message: string, variant?: 'success' | 'info' | 'error') => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  records,
  onAddRecord,
  onDeleteRecord,
  onNotify,
}) => {
  const [buyerNote, setBuyerNote] = useState('');
  const [latestCode, setLatestCode] = useState<string>(records[0]?.code || '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const newCode = generateLicenseCode();
    const newRecord: AdminCodeRecord = {
      id: `adm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: newCode,
      buyerNote: buyerNote.trim() || 'Pembeli Umum',
      createdAt: new Date().toISOString(),
    };
    onAddRecord(newRecord);
    setLatestCode(newCode);
    setBuyerNote('');
    onNotify(`Kode aktivasi baru ${newCode} berhasil dibuat.`, 'success');
  };

  const copyCode = async (code: string, tag: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(tag);
      onNotify(`Kode ${code} disalin ke clipboard.`, 'success');
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify('Gagal menyalin ke clipboard.', 'error');
    }
  };

  const copyWhatsAppTemplate = async (code: string, tag: string) => {
    const message = `Terima kasih sudah membeli ModulKilat AI PRO! Berikut Kode Aktivasi Anda: ${code}. Silakan masukkan di menu Aktivasi Lisensi pada aplikasi.`;
    try {
      await navigator.clipboard.writeText(message);
      setCopiedId(tag);
      onNotify('Pesan WhatsApp pembeli berhasil disalin ke clipboard.', 'success');
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify('Gagal menyalin pesan WhatsApp.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Panel Super Admin
            </h2>
            <span className="rounded bg-indigo-600 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-white uppercase">
              ADMIN
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Buat kode aktivasi lisensi PRO untuk pembeli dan kelola riwayat kode yang telah diterbitkan.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Mode Super Admin Aktif</span>
        </span>
      </div>

      {/* Form Generator Kode */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <form onSubmit={handleGenerate} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="buyerNoteInput" className="block text-sm font-medium text-slate-700">
              Nama Pembeli / Catatan (Opsional)
            </label>
            <input
              id="buyerNoteInput"
              type="text"
              value={buyerNote}
              onChange={(e) => setBuyerNote(e.target.value)}
              placeholder="Misal: Ibu Rina - SDN 03 Surabaya (Transfer BCA)"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Generate Kode Aktivasi Baru</span>
          </button>
        </form>

        {latestCode && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">
                  Kode Aktivasi Siap Kirim
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-slate-900 tabular-nums">
                  {latestCode}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyCode(latestCode, 'latest-code')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'latest-code' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-500" />
                  )}
                  <span>Salin Kode</span>
                </button>

                <button
                  type="button"
                  onClick={() => copyWhatsAppTemplate(latestCode, 'latest-wa')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'latest-wa' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <MessageSquare className="h-4 w-4" />
                  )}
                  <span>Salin Pesan WA Pembeli</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Tabel Riwayat Kode */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-600" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Riwayat Kode Aktivasi Diterbitkan
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {records.length} kode tercatat
          </span>
        </div>

        {records.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            Belum ada kode aktivasi yang dibuat. Klik tombol <strong>Generate Kode Aktivasi Baru</strong> di atas untuk membuat kode pertama.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Tanggal</th>
                  <th className="px-5 py-3">Nama Pembeli / Catatan</th>
                  <th className="px-5 py-3">Kode Aktivasi</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {new Date(rec.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-800">{rec.buyerNote}</td>
                    <td className="px-5 py-3 font-mono font-semibold text-indigo-700 whitespace-nowrap tabular-nums">
                      {rec.code}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyCode(rec.code, `${rec.id}-code`)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedId === `${rec.id}-code` ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>Salin Kode</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyWhatsAppTemplate(rec.code, `${rec.id}-wa`)}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedId === `${rec.id}-wa` ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <MessageSquare className="h-3.5 w-3.5" />
                          )}
                          <span>Pesan WA</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          aria-label={`Hapus catatan ${rec.code}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
