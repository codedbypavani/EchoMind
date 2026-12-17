import { useId } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fmtCompact, fmtDate, fmtDelta, fmtNumber, fmtPct } from '@/lib/format'
import type { GroupRow, Summary, TrendPoint } from '@/lib/metrics'
import { change } from '@/lib/metrics'

/* ---------- KPI strip ---------- */

export function KpiStrip({ current, previous, className }: { current: Summary; previous?: Summary | null; className?: string }) {
  const items = [
    { label: 'Total posts', value: fmtNumber(current.posts), delta: change(current.posts, previous?.posts) },
    { label: 'Total engagement', value: fmtCompact(current.engagement), title: fmtNumber(current.engagement), delta: change(current.engagement, previous?.engagement) },
    { label: 'Engagement rate', value: fmtPct(current.rate, 2), delta: change(current.rate, previous?.rate) },
    { label: 'Total reach', value: fmtCompact(current.reach), title: fmtNumber(current.reach), delta: change(current.reach, previous?.reach) },
  ]
  return (
    <div className={cn('grid grid-cols-2 divide-line rounded-lg border border-line bg-surface lg:grid-cols-4 lg:divide-x', className)}>
      {items.map((it, i) => (
        <div key={it.label} className={cn('px-4 py-3', i < 2 && 'border-b border-line lg:border-b-0', i % 2 === 0 && 'border-r border-line lg:border-r-0')}>
          <p className="text-xs text-ink-2">{it.label}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="tabular text-xl font-semibold tracking-[-0.01em] text-ink" title={it.title}>
              {it.value}
            </span>
            {previous !== undefined && <Delta value={it.delta} />}
          </div>
        </div>
      ))}
    </div>
  )
}

function Delta({ value }: { value: number | null }) {
  const text = fmtDelta(value)
  if (text === null) return <span className="text-[11px] text-ink-3">No prior period</span>
  const up = (value ?? 0) > 0.0005
  const down = (value ?? 0) < -0.0005
  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus
  return (
    <span className={cn('tabular inline-flex items-center gap-0.5 text-[11px] font-medium', up ? 'text-success' : down ? 'text-error' : 'text-ink-2')} title="Change vs. previous period of equal length">
      <Icon className="size-3" aria-hidden />
      {text}
      <span className="sr-only"> versus previous period</span>
    </span>
  )
}

/* ---------- Weekly trend ---------- */

export type TrendMetric = 'engagement' | 'reach' | 'rate'
const METRIC_LABEL: Record<TrendMetric, string> = { engagement: 'Engagement', reach: 'Reach', rate: 'Engagement rate' }

export function TrendChart({ data, metric, height = 240 }: { data: TrendPoint[]; metric: TrendMetric; height?: number }) {
  const fmt = (v: number) => (metric === 'rate' ? fmtPct(v, 1) : fmtCompact(v))
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis
            dataKey="week"
            tickLine={false}
            axisLine={{ stroke: 'var(--line)' }}
            tickFormatter={(v: string) => fmtDate(v, { month: 'short', day: 'numeric' })}
            minTickGap={24}
          />
          <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={fmt} />
          <Tooltip
            cursor={{ stroke: 'var(--line-strong)', strokeWidth: 1 }}
            content={(p: TooltipContentProps) => <TrendTooltip {...p} metric={metric} />}
          />
          <Line
            type="monotone"
            dataKey={metric}
            stroke="var(--series-1)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: 'var(--surface)', strokeWidth: 2 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function TrendTooltip({ active, payload, metric }: TooltipContentProps & { metric: TrendMetric }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload as TrendPoint
  const value = p[metric]
  return (
    <div className="rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-[0_4px_16px_rgba(15,23,42,0.08)]">
      <p className="font-medium text-ink">Week of {fmtDate(p.week)}</p>
      <p className="mt-1 text-ink-2">
        {METRIC_LABEL[metric]}: <span className="tabular font-medium text-ink">{value === null ? 'No posts' : metric === 'rate' ? fmtPct(value, 2) : fmtNumber(value)}</span>
      </p>
      <p className="text-ink-2">
        Posts: <span className="tabular text-ink">{p.posts}</span>
      </p>
    </div>
  )
}

export function MetricToggle({ value, onChange }: { value: TrendMetric; onChange: (m: TrendMetric) => void }) {
  return (
    <div role="radiogroup" aria-label="Trend metric" className="inline-flex rounded-md border border-line p-0.5">
      {(Object.keys(METRIC_LABEL) as TrendMetric[]).map((m) => (
        <button
          key={m}
          role="radio"
          aria-checked={value === m}
          onClick={() => onChange(m)}
          className={cn('rounded px-2 py-0.5 text-xs', value === m ? 'bg-muted font-medium text-ink' : 'text-ink-2 hover:text-ink')}
        >
          {METRIC_LABEL[m]}
        </button>
      ))}
    </div>
  )
}

/* ---------- Bar list (label · bar · values), readable without colour ---------- */

export function BarList({ rows, caption }: { rows: GroupRow[]; caption: string }) {
  const id = useId()
  const max = Math.max(...rows.map((r) => r.rate), 0.0001)
  if (rows.length === 0) return <p className="px-4 py-6 text-center text-xs text-ink-2">No posts in this selection.</p>
  return (
    <table className="w-full text-[13px]" aria-describedby={id}>
      <caption id={id} className="sr-only">
        {caption}
      </caption>
      <thead>
        <tr className="text-left text-[11px] uppercase tracking-wide text-ink-3">
          <th className="px-4 pb-1.5 pt-3 font-medium">Name</th>
          <th className="w-[38%] pb-1.5 pt-3 font-medium">
            <span className="sr-only">Relative engagement rate</span>
          </th>
          <th className="px-2 pb-1.5 pt-3 text-right font-medium">Eng. rate</th>
          <th className="px-2 pb-1.5 pt-3 text-right font-medium">Posts</th>
          <th className="px-4 pb-1.5 pt-3 text-right font-medium">Reach</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="group" title={`${r.key}: ${fmtPct(r.rate, 2)} engagement rate across ${r.posts} posts`}>
            <td className="px-4 py-1.5 text-ink">{r.key}</td>
            <td className="py-1.5">
              <div className="h-2 w-full rounded-sm bg-muted">
                <div className="h-2 rounded-sm bg-[var(--series-1)] group-hover:opacity-85" style={{ width: `${(r.rate / max) * 100}%` }} />
              </div>
            </td>
            <td className="tabular px-2 py-1.5 text-right font-medium text-ink">{fmtPct(r.rate, 2)}</td>
            <td className="tabular px-2 py-1.5 text-right text-ink-2">{r.posts}</td>
            <td className="tabular px-4 py-1.5 text-right text-ink-2">{fmtCompact(r.reach)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/* ---------- Sentiment (diverging: blue positive · gray neutral · red negative) ---------- */

export function SentimentBar({ counts, total }: { counts: { positive: number; neutral: number; negative: number }; total: number }) {
  if (total === 0) return <p className="text-xs text-ink-2">No audience comments on posts in this selection.</p>
  const segs = [
    { key: 'Positive', n: counts.positive, color: 'var(--series-1)' },
    { key: 'Neutral', n: counts.neutral, color: 'var(--line-strong)' },
    { key: 'Negative', n: counts.negative, color: '#dc3c3d' },
  ]
  return (
    <div>
      <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-sm" role="img" aria-label={segs.map((s) => `${s.key} ${s.n}`).join(', ')}>
        {segs.map((s) => s.n > 0 && <div key={s.key} title={`${s.key}: ${s.n} (${fmtPct(s.n / total, 0)})`} style={{ width: `${(s.n / total) * 100}%`, background: s.color }} />)}
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {segs.map((s) => (
          <li key={s.key}>
            <span className="flex items-center gap-1.5 text-xs text-ink-2">
              <span className="inline-block size-2 rounded-sm" style={{ background: s.color }} aria-hidden />
              {s.key}
            </span>
            <span className="tabular text-[15px] font-semibold text-ink">{fmtPct(s.n / total, 0)}</span>
            <span className="tabular ml-1 text-xs text-ink-2">({s.n})</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
