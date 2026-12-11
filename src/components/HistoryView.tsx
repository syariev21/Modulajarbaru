import React, {useMemo, useState} from 'react';
import {FileText, FolderOpen, Search, Trash2} from 'lucide-react';
import {DocType, GeneratedDocument} from '../types';

interface HistoryViewProps {
  documents: GeneratedDocument[];
  onOpenDocument: (doc: GeneratedDocument) => void;
  onDeleteDocument: (id: string) => void;
  onCreateNew: () => void;
}

const TYPE_LABELS: Record<DocType, string> = {
  modul_ajar: 'Modul Ajar',
  asesmen: 'Soal & KKTP',
  lkpd: 'LKPD',
  rapor: 'Deskripsi Rapor',
};

export const HistoryView: React.FC<HistoryViewProps> = ({
  documents,
  onOpenDocument,
  onDeleteDocument,
  onCreateNew,
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | DocType>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      const matchesType = filterType === 'all' || d.type === filterType;
      const matchesQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.subject.toLowerCase().includes(q) ||
        d.phaseClass.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [documents, filterType, search]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Riwayat Dokumen Tersimpan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Semua dokumen yang telah Anda buat tersimpan otomatis di perangkat ini dan dapat dibuka ulang kapan saja.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          Total {documents.length} dokumen tersimpan
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul dokumen, mata pelajaran, atau kelas..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pr-3.5 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {(
            [
              {id: 'all', label: 'Semua'},
              {id: 'modul_ajar', label: 'Modul Ajar'},
              {id: 'asesmen', label: 'Asesmen'},
              {id: 'lkpd', label: 'LKPD'},
              {id: 'rapor', label: 'Rapor'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterType === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
            {documents.length === 0 ? 'Belum Ada Dokumen Tersimpan' : 'Tidak Ada Dokumen yang Cocok'}
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-slate-600">
            {documents.length === 0
              ? 'Mulai buat Modul Ajar, Soal & Rubrik KKTP, atau LKPD pertama Anda. Hasilnya akan otomatis tersimpan di sini.'
              : 'Coba ubah kata kunci pencarian atau pilih filter jenis dokumen lainnya.'}
          </p>
          {documents.length === 0 && (
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Buat Dokumen Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpenDocument(doc)}
                  className="text-left font-display text-sm font-bold text-slate-900 hover:text-indigo-600 cursor-pointer"
                >
                  {doc.title}
                </button>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-indigo-700">{TYPE_LABELS[doc.type]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.phaseClass}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(doc.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenDocument(doc)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Buka Dokumen</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteDocument(doc.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 whitespace-nowrap shrink-0 cursor-pointer"
                  aria-label={`Hapus ${doc.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only">Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
