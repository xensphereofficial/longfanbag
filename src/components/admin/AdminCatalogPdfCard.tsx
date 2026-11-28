import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';

interface CatalogPdfMeta {
  storedName: string;
  originalName: string;
  sizeBytes: number;
  uploadedAt: string;
}

interface AdminCatalogPdfCardProps {
  token: string;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function AdminCatalogPdfCard({ token }: AdminCatalogPdfCardProps) {
  const [meta, setMeta] = useState<CatalogPdfMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [cacheBust, setCacheBust] = useState(() => Date.now());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/admin/catalog-pdf', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = (await res.json()) as { catalog?: CatalogPdfMeta | null };
        if (active) {
          setMeta(data.catalog ?? null);
        }
      } catch {
        // Ignore transient load error
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchStatus();
    return () => {
      active = false;
    };
  }, [token]);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setFeedback(null);

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') && file.type !== 'application/pdf') {
      setFeedback({
        type: 'error',
        text: 'Please choose a valid .pdf catalog file.',
      });
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        text: 'PDF catalog file must be 25 MB or smaller.',
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/catalog-pdf', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = (await res.json()) as { catalog?: CatalogPdfMeta; error?: string };
      if (!res.ok || !data.catalog) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not upload PDF catalog. Please try again.',
        });
        return;
      }
      setMeta(data.catalog);
      setCacheBust(Date.now());
      setConfirmReset(false);
      setFeedback({
        type: 'success',
        text: `Custom PDF catalog "${data.catalog.originalName}" is now live for all website downloads.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while uploading PDF catalog.',
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRevertToAuto = async () => {
    setFeedback(null);
    setRemoving(true);
    try {
      const res = await fetch('/api/admin/catalog-pdf', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setFeedback({
          type: 'error',
          text: data.error || 'Could not revert to auto-generated PDF catalog.',
        });
        return;
      }
      setMeta(null);
      setConfirmReset(false);
      setCacheBust(Date.now());
      setFeedback({
        type: 'success',
        text: 'Reverted to automatic live PDF catalog generated from your published products.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while removing custom PDF catalog.',
      });
    } finally {
      setRemoving(false);
    }
  };

  return (
    <section
      aria-label="Wholesale PDF Catalog Upload"
      className="bg-white border border-[#E3E6DF] rounded-xl p-5 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-lg bg-[#F0F4EC] text-[#303C2B] inline-flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#172027]">
                Wholesale PDF Catalog
              </h2>
              {loading ? (
                <span className="text-[11px] font-mono text-[#727C77]">Checking...</span>
              ) : meta ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Custom PDF Active</span>
                </span>
              ) : (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F5F6F3] text-[#4A534E] border border-[#E3E6DF]">
                  Auto-Generated Catalog
                </span>
              )}
            </div>

            {meta ? (
              <p className="text-xs text-[#58625D] mt-1 truncate">
                <span className="font-semibold text-[#172027]">{meta.originalName}</span> ·{' '}
                <span className="font-mono">{formatFileSize(meta.sizeBytes)}</span> · Uploaded{' '}
                {new Date(meta.uploadedAt).toLocaleDateString()}
              </p>
            ) : (
              <p className="text-xs text-[#58625D] mt-1">
                Upload your own PDF catalog (up to 25 MB) to replace the auto-generated file across
                every Download Catalog button on your website.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => void handleFileSelected(e.target.files?.[0])}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>
              {uploading
                ? 'Uploading PDF...'
                : meta
                ? 'Replace PDF Catalog'
                : 'Upload PDF Catalog'}
            </span>
          </button>

          <a
            href={`/api/catalog.pdf?v=${cacheBust}`}
            download={meta?.originalName || 'Longfan-Bags-Reference-Catalog.pdf'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172027] bg-[#F5F6F3] hover:bg-[#E8EBE4] border border-[#DDE0D8] rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#303C2B]" />
            <span>Download Live PDF</span>
          </a>

          {meta &&
            (confirmReset ? (
              <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5 text-xs">
                <button
                  type="button"
                  disabled={removing}
                  onClick={() => void handleRevertToAuto()}
                  className="font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  {removing ? 'Removing...' : 'Confirm Remove'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[#58625D] hover:text-[#172027] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                title="Remove custom PDF and revert to auto-generated catalog"
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#58625D] hover:text-red-700 border border-[#E3E6DF] hover:border-red-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Use Auto</span>
              </button>
            ))}
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          className={`text-xs font-medium px-3.5 py-2.5 rounded-lg border ${
            feedback.type === 'success'
              ? 'text-[#1F5623] bg-[#EEF5EE] border-[#C5DEC6]'
              : 'text-red-800 bg-red-50 border-red-200'
          }`}
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
}
