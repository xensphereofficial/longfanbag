import { useMemo, useState } from 'react';
import { ChevronDown, Mail, Search } from 'lucide-react';
import type { EmailLogRecord } from '../../types/baglongfan';

interface AdminOutboxPageProps {
  emailLogs: EmailLogRecord[];
}

export function AdminOutboxPage({ emailLogs }: AdminOutboxPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'smtp' | 'logged_only'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(emailLogs[0]?.id ?? null);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return emailLogs.filter((log) => {
      if (modeFilter !== 'all' && log.deliveryMode !== modeFilter) return false;
      if (!q) return true;
      return (
        log.subject.toLowerCase().includes(q) ||
        log.recipient.toLowerCase().includes(q) ||
        log.bodyPreview.toLowerCase().includes(q)
      );
    });
  }, [emailLogs, searchQuery, modeFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303C2B]">
            NOTIFICATIONS LOG
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#172027] mt-0.5">
            Email Notification Outbox ({emailLogs.length})
          </h1>
          <p className="text-xs sm:text-sm text-[#58625D] mt-1">
            Every quote alert, reply, and contact confirmation is logged here. Configure SMTP
            variables (<span className="font-mono">SMTP_HOST</span>,{' '}
            <span className="font-mono">SMTP_USER</span>,{' '}
            <span className="font-mono">SMTP_PASS</span>) for live delivery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#727C77] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipient, subject..."
              aria-label="Search email outbox"
              className="w-full sm:w-56 ps-9 pe-3 py-2 text-xs sm:text-sm bg-white border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
            />
          </div>

          <select
            aria-label="Filter by delivery mode"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as 'all' | 'smtp' | 'logged_only')}
            className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
          >
            <option value="all">All Modes</option>
            <option value="smtp">SMTP Sent</option>
            <option value="logged_only">Logged Only</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#E3E6DF] rounded-xl overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Mail className="w-9 h-9 text-[#A6B0A8] mx-auto" />
            <p className="text-sm font-semibold text-[#172027]">No matching email logs</p>
            <p className="text-xs text-[#58625D]">
              Email notifications triggered by new quote requests or admin replies will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EFEFEA]">
            {filteredLogs.map((log) => {
              const isOpen = expandedId === log.id;
              return (
                <div key={log.id} className="bg-white">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? null : log.id)}
                    className="w-full text-start px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-semibold text-[#172027] truncate">{log.subject}</p>
                      <p className="text-xs text-[#58625D]">
                        To: <span className="font-mono text-[#172027]">{log.recipient}</span> ·{' '}
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                      <span
                        className={`font-mono text-[11px] px-2.5 py-1 rounded-md border ${
                          log.deliveryMode === 'smtp'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-[#F5F6F3] border-[#E3E6DF] text-[#303C2B]'
                        }`}
                      >
                        {log.deliveryMode} · {log.status}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#727C77] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && log.bodyPreview && (
                    <div className="px-5 pb-4">
                      <pre className="text-xs text-[#39423E] bg-[#F9FAF8] border border-[#E3E6DF] rounded-lg p-3.5 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
                        {log.bodyPreview}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
