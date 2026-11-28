import { useMemo, useState } from 'react';
import { Inbox, Mail, Search, Trash2 } from 'lucide-react';
import type { ContactInquiryRecord } from '../../types/baglongfan';
import { buildWhatsAppUrl } from '../../utils/quoteLogic';
import { WhatsAppOfficialIcon } from '../FloatingWhatsAppButton';

interface AdminInquiriesPageProps {
  inquiries: ContactInquiryRecord[];
  onDeleteInquiry?: (inquiryId: string) => Promise<void> | void;
}

export function AdminInquiriesPage({ inquiries, onDeleteInquiry }: AdminInquiriesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter((inq) =>
      [inq.name, inq.email, inq.whatsapp, inq.company, inq.subject, inq.message]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [inquiries, searchQuery]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303C2B]">
            CUSTOMER INBOX
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#172027] mt-0.5">
            Contact Messages ({inquiries.length})
          </h1>
          <p className="text-xs sm:text-sm text-[#58625D] mt-0.5">
            General sourcing inquiries submitted from your public Contact page.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#727C77] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, subject..."
            aria-label="Search contact messages"
            className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm bg-white border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E3E6DF] rounded-xl p-12 text-center space-y-2">
          <Inbox className="w-9 h-9 text-[#A6B0A8] mx-auto" />
          <p className="text-sm font-semibold text-[#172027]">
            {inquiries.length === 0
              ? 'No contact messages yet'
              : `No messages match "${searchQuery}"`}
          </p>
          <p className="text-xs text-[#58625D]">
            Messages submitted via /contact will appear here with 1-click WhatsApp and email reply
            buttons.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((inq) => (
            <article
              key={inq.id}
              className="bg-white border border-[#E3E6DF] rounded-xl p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-[#172027]">{inq.subject}</h2>
                    {inq.language && (
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#F5F6F3] border border-[#E3E6DF] text-[#58625D]">
                        {inq.language}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#58625D] mt-0.5">
                    <span className="font-semibold text-[#172027]">{inq.name}</span>
                    {inq.company ? ` · ${inq.company}` : ''} ·{' '}
                    {new Date(inq.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {inq.whatsapp && (
                    <a
                      href={buildWhatsAppUrl(
                        inq.whatsapp,
                        `Hello ${inq.name}, replying to your Longfan Bags inquiry regarding "${inq.subject}":`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5D] rounded-lg transition-colors"
                    >
                      <WhatsAppOfficialIcon className="w-4 h-4" />
                      <span>Reply on WhatsApp</span>
                    </a>
                  )}
                  <a
                    href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 font-medium text-[#172027] border border-[#CFD4C9] hover:border-[#172027] rounded-lg transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#303C2B]" />
                    <span>{inq.email}</span>
                  </a>

                  {onDeleteInquiry &&
                    (confirmDeleteId === inq.id ? (
                      <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                        <button
                          type="button"
                          disabled={deletingId === inq.id}
                          onClick={async () => {
                            setDeletingId(inq.id);
                            try {
                              await onDeleteInquiry(inq.id);
                              setConfirmDeleteId(null);
                            } finally {
                              setDeletingId(null);
                            }
                          }}
                          className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                        >
                          {deletingId === inq.id ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs text-[#58625D] hover:text-[#172027] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(inq.id)}
                        aria-label={`Delete message from ${inq.name}`}
                        title="Delete message"
                        className="p-2 text-[#727C77] hover:text-red-600 border border-[#E3E6DF] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ))}
                </div>
              </div>

              <p className="text-sm text-[#39423E] whitespace-pre-wrap leading-relaxed bg-[#F9FAF8] p-4 rounded-lg border border-[#EFEFEA]">
                {inq.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
