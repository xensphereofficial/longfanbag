import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Download, TrendingUp } from 'lucide-react';
import type { ContactInquiryRecord, QuoteRequestRecord } from '../../types/baglongfan';

export interface DailyActivityPoint {
  dateKey: string; // YYYY-MM-DD (local calendar date)
  shortLabel: string; // e.g. "Nov 27"
  fullLabel: string; // e.g. "Thu, Nov 27, 2026"
  quotes: number;
  inquiries: number;
  total: number;
}

type RangeDays = 7 | 14 | 30;
type ChartKind = 'area' | 'bar';

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildDailyActivitySeries(
  quotes: QuoteRequestRecord[],
  inquiries: ContactInquiryRecord[],
  days: RangeDays = 30,
  now: Date = new Date()
): DailyActivityPoint[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const fullFmt = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const bucketMap = new Map<string, DailyActivityPoint>();
  const orderedKeys: string[] = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = toLocalDateKey(d);
    orderedKeys.push(key);
    bucketMap.set(key, {
      dateKey: key,
      shortLabel: shortFmt.format(d),
      fullLabel: fullFmt.format(d),
      quotes: 0,
      inquiries: 0,
      total: 0,
    });
  }

  for (const q of quotes) {
    const parsed = new Date(q.createdAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const bucket = bucketMap.get(toLocalDateKey(parsed));
    if (bucket) {
      bucket.quotes += 1;
      bucket.total += 1;
    }
  }

  for (const inq of inquiries) {
    const parsed = new Date(inq.createdAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const bucket = bucketMap.get(toLocalDateKey(parsed));
    if (bucket) {
      bucket.inquiries += 1;
      bucket.total += 1;
    }
  }

  return orderedKeys.map((key) => bucketMap.get(key)!);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    payload?: DailyActivityPoint;
  }>;
}

function ActivityTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="bg-white border border-[#D4D9CE] rounded-lg px-3.5 py-2.5 shadow-sm text-xs min-w-[175px]">
      <p className="font-semibold text-[#172027] pb-1.5 mb-1.5 border-b border-[#EFEFEA]">
        {point.fullLabel}
      </p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#4A534E]">
            <span className="w-2 h-2 rounded-full bg-[#303C2B]" />
            <span>Quote Requests</span>
          </span>
          <span className="font-mono font-bold text-[#172027] tabular-nums">{point.quotes}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#4A534E]">
            <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
            <span>Contact Inquiries</span>
          </span>
          <span className="font-mono font-bold text-[#172027] tabular-nums">{point.inquiries}</span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1 mt-1 border-t border-[#F0F2EC]">
          <span className="font-semibold text-[#172027]">Total Leads</span>
          <span className="font-mono font-bold text-[#303C2B] tabular-nums">{point.total}</span>
        </div>
      </div>
    </div>
  );
}

interface AdminAnalyticsChartProps {
  quotes: QuoteRequestRecord[];
  inquiries: ContactInquiryRecord[];
}

export function AdminAnalyticsChart({ quotes, inquiries }: AdminAnalyticsChartProps) {
  const [rangeDays, setRangeDays] = useState<RangeDays>(30);
  const [chartKind, setChartKind] = useState<ChartKind>('area');

  const series = useMemo(
    () => buildDailyActivitySeries(quotes, inquiries, rangeDays),
    [quotes, inquiries, rangeDays]
  );

  const summary = useMemo(() => {
    let quoteTotal = 0;
    let inquiryTotal = 0;
    let peakPoint: DailyActivityPoint | null = null;

    for (const point of series) {
      quoteTotal += point.quotes;
      inquiryTotal += point.inquiries;
      if (point.total > 0 && (!peakPoint || point.total >= peakPoint.total)) {
        peakPoint = point;
      }
    }

    const combined = quoteTotal + inquiryTotal;
    const dailyAvg = combined / rangeDays;
    return {
      quoteTotal,
      inquiryTotal,
      combined,
      dailyAvg,
      peakPoint,
      rangeStart: series[0]?.shortLabel ?? '',
      rangeEnd: series[series.length - 1]?.shortLabel ?? '',
    };
  }, [series, rangeDays]);

  const handleExportCsv = () => {
    const header = 'Date,Quote Requests,Contact Inquiries,Total Leads';
    const rows = series.map((p) => `${p.dateKey},${p.quotes},${p.inquiries},${p.total}`);
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `baglongfan-activity-last-${rangeDays}-days.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const xTickInterval = rangeDays === 30 ? 4 : rangeDays === 14 ? 1 : 0;

  return (
    <section
      aria-label="Daily quote requests and contact inquiries analytics"
      className="bg-white border border-[#E3E6DF] rounded-xl overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="px-5 py-4 border-b border-[#EFEFEA] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#172027]">
              Daily Lead Volume ({rangeDays} Days)
            </h2>
            <span className="text-[11px] font-mono text-[#58625D] bg-[#F5F6F3] border border-[#E3E6DF] px-2 py-0.5 rounded">
              {summary.rangeStart} – {summary.rangeEnd}
            </span>
          </div>
          <p className="text-xs text-[#58625D] mt-0.5">
            Live daily breakdown of wholesale quote requests and contact form messages from your
            database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Range Selector */}
          <div
            role="group"
            aria-label="Analytics time range"
            className="inline-flex items-center bg-[#F5F6F3] border border-[#E3E6DF] rounded-lg p-0.5"
          >
            {([30, 14, 7] as RangeDays[]).map((days) => {
              const active = rangeDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#303C2B] text-white'
                      : 'text-[#58625D] hover:text-[#172027]'
                  }`}
                >
                  {days}D
                </button>
              );
            })}
          </div>

          {/* Chart Type Selector */}
          <div
            role="group"
            aria-label="Chart visualization type"
            className="inline-flex items-center bg-[#F5F6F3] border border-[#E3E6DF] rounded-lg p-0.5"
          >
            <button
              type="button"
              onClick={() => setChartKind('area')}
              title="Area trend chart"
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                chartKind === 'area'
                  ? 'bg-white text-[#172027] border border-[#DCE0D7]'
                  : 'text-[#58625D] hover:text-[#172027]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Area</span>
            </button>
            <button
              type="button"
              onClick={() => setChartKind('bar')}
              title="Daily bar chart"
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                chartKind === 'bar'
                  ? 'bg-white text-[#172027] border border-[#DCE0D7]'
                  : 'text-[#58625D] hover:text-[#172027]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Bars</span>
            </button>
          </div>

          {/* CSV Export */}
          <button
            type="button"
            onClick={handleExportCsv}
            title="Download daily activity CSV"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#303C2B] bg-[#F5F6F3] hover:bg-[#E8EBE4] border border-[#DDE0D8] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#EFEFEA] bg-[#FAFAF8] border-b border-[#EFEFEA]">
        <div className="px-5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
            <span className="w-2 h-2 rounded-full bg-[#303C2B]" />
            <span>Quotes ({rangeDays}D)</span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums text-[#172027] mt-0.5">
            {summary.quoteTotal}
          </p>
        </div>

        <div className="px-5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
            <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
            <span>Inquiries ({rangeDays}D)</span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums text-[#172027] mt-0.5">
            {summary.inquiryTotal}
          </p>
        </div>

        <div className="px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
            Combined / Daily Avg
          </p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#172027] mt-0.5">
            {summary.combined}
            <span className="text-xs font-normal text-[#58625D] ms-1.5">
              ({summary.dailyAvg.toFixed(1)}/day)
            </span>
          </p>
        </div>

        <div className="px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
            Peak Day
          </p>
          <p className="text-sm font-bold text-[#172027] mt-1.5 truncate">
            {summary.peakPoint ? (
              <>
                <span>{summary.peakPoint.shortLabel}</span>
                <span className="font-mono tabular-nums text-[#303C2B] ms-1.5">
                  ({summary.peakPoint.total})
                </span>
              </>
            ) : (
              <span className="text-[#727C77] font-normal">No activity yet</span>
            )}
          </p>
        </div>
      </div>

      {/* Recharts Canvas */}
      <div className="p-5">
        <div className="w-full h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            {chartKind === 'area' ? (
              <AreaChart data={series} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="baglongfanQuotesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#303C2B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#303C2B" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="baglongfanInquiriesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284C7" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0284C7" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ECEFE8" />
                <XAxis
                  dataKey="shortLabel"
                  interval={xTickInterval}
                  tick={{ fontSize: 11, fill: '#64706A' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E3E6DF' }}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, (dataMax: number) => Math.max(dataMax + 1, 4)]}
                  tick={{ fontSize: 11, fill: '#64706A' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ActivityTooltip />} />
                <Area
                  type="monotone"
                  dataKey="quotes"
                  name="Quote Requests"
                  stroke="#303C2B"
                  strokeWidth={2}
                  fill="url(#baglongfanQuotesFill)"
                  activeDot={{ r: 4, fill: '#303C2B', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="inquiries"
                  name="Contact Inquiries"
                  stroke="#0284C7"
                  strokeWidth={2}
                  fill="url(#baglongfanInquiriesFill)"
                  activeDot={{ r: 4, fill: '#0284C7', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            ) : (
              <BarChart data={series} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ECEFE8" />
                <XAxis
                  dataKey="shortLabel"
                  interval={xTickInterval}
                  tick={{ fontSize: 11, fill: '#64706A' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E3E6DF' }}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, (dataMax: number) => Math.max(dataMax + 1, 4)]}
                  tick={{ fontSize: 11, fill: '#64706A' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ActivityTooltip />} />
                <Bar
                  dataKey="quotes"
                  name="Quote Requests"
                  fill="#303C2B"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                />
                <Bar
                  dataKey="inquiries"
                  name="Contact Inquiries"
                  fill="#0284C7"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Legend & Live Status Footer */}
        <div className="mt-3 pt-3 border-t border-[#EFEFEA] flex flex-wrap items-center justify-between gap-2 text-xs text-[#58625D]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#172027]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#303C2B]" />
              <span>Quote Requests</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#172027]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0284C7]" />
              <span>Contact Inquiries</span>
            </span>
          </div>

          {summary.combined === 0 && (
            <p className="text-[11px] text-[#727C77]">
              No submissions recorded in the last {rangeDays} days yet — new quotes and contact
              messages plot here automatically.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
