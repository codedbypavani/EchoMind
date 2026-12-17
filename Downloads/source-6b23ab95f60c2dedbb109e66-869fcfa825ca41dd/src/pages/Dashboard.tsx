import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Database, Lightbulb } from 'lucide-react'
import { useWorkspace, useCampaignName } from '@/state/workspace'
import { PLATFORMS, type Post } from '@/data/demo'
import {
  DATE_RANGES,
  campaignSummaries,
  groupBy,
  inBounds,
  observations,
  rangeBounds,
  rankPosts,
  rateOf,
  sentimentBreakdown,
  summarize,
  topThemes,
  weeklyTrend,
} from '@/lib/metrics'
import { fmtCompact, fmtDate, fmtPct } from '@/lib/format'
import { Panel, PanelHeader, EmptyState } from '@/components/ui/panel'
import { Select } from '@/components/ui/field'
import { Badge } from '@/components/ui/badge'
import { BarList, KpiStrip, MetricToggle, SentimentBar, TrendChart, type TrendMetric } from '@/components/dashboard/charts'

export default function Dashboard() {
  const { posts, comments, campaigns, brand } = useWorkspace()
  const [rangeId, setRangeId] = useState('all')
  const [platform, setPlatform] = useState<string>('all')
  const [metric, setMetric] = useState<TrendMetric>('engagement')

  const range = DATE_RANGES.find((r) => r.id === rangeId) ?? DATE_RANGES[DATE_RANGES.length - 1]
  const { current: bounds, previous: prevBounds } = rangeBounds(range)

  const data = useMemo(() => {
    const byPlatform = platform === 'all' ? posts : posts.filter((p) => p.platform === platform)
    const inView = byPlatform.filter((p) => inBounds(p, bounds))
    const prev = prevBounds ? byPlatform.filter((p) => inBounds(p, prevBounds)) : null
    const ids = new Set(inView.map((p) => p.id))
    const commentsInView = comments.filter((c) => ids.has(c.postId))
    return {
      inView,
      summary: summarize(inView),
      previous: prev ? summarize(prev) : null,
      trend: weeklyTrend(inView, bounds),
      platforms: groupBy(inView, (p) => p.platform),
      formats: groupBy(inView, (p) => p.format),
      types: groupBy(inView, (p) => p.contentType),
      top: rankPosts(inView, 'top'),
      bottom: rankPosts(inView, 'bottom'),
      campaigns: campaignSummaries(inView, campaigns),
      sentiment: sentimentBreakdown(commentsInView),
      themes: topThemes(commentsInView),
      observations: observations(inView, comments, campaigns),
    }
    // bounds are derived from rangeId
  }, [posts, comments, campaigns, platform, rangeId])

  const empty = data.inView.length === 0

  return (
    <div className="mx-auto max-w-[1280px] space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-[-0.01em]">Dashboard</h1>
          <p className="text-[13px] text-ink-2">
            {brand.name} · {data.summary.posts} posts {platform !== 'all' ? `on ${platform} ` : ''}in {range.label.toLowerCase()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Date range" value={rangeId} onChange={(e) => setRangeId(e.target.value)} className="w-36">
            {DATE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </Select>
          <Select aria-label="Platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className="w-36">
            <option value="all">All platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <KpiStrip current={data.summary} previous={range.days === null ? undefined : data.previous} />

      {empty ? (
        <Panel>
          <EmptyState title="No posts in this range" action={<button className="text-[13px] text-accent hover:underline" onClick={() => setRangeId('all')}>Show all time</button>}>
            Nothing was published {platform !== 'all' ? `on ${platform} ` : ''}in {range.label.toLowerCase()}. Widen the date range or change the platform filter.
          </EmptyState>
        </Panel>
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-3">
            <Panel className="xl:col-span-2">
              <PanelHeader title="Engagement trend" description="Weekly totals; engagement = likes + comments + shares + saves" actions={<MetricToggle value={metric} onChange={setMetric} />} />
              <div className="px-2 pb-2 pt-3">
                <TrendChart data={data.trend} metric={metric} />
              </div>
            </Panel>
            <Panel>
              <PanelHeader title="Audience sentiment" description={`${data.sentiment.total} comments on posts in view`} actions={<Badge tone="warning">Synthetic labels</Badge>} />
              <div className="px-4 py-4">
                <SentimentBar counts={data.sentiment.counts} total={data.sentiment.total} />
                {data.themes.length > 0 && (
                  <>
                    <p className="mb-1.5 mt-5 text-[11px] font-medium uppercase tracking-wide text-ink-3">Recurring themes</p>
                    <ul className="divide-y divide-line">
                      {data.themes.map((t) => (
                        <li key={t.theme} className="flex items-center justify-between py-1.5 text-[13px]">
                          <span className="text-ink">{t.theme}</span>
                          <span className="tabular text-xs text-ink-2">
                            {t.count} comments{t.negative > 0 ? ` · ${t.negative} negative` : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </Panel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <PanelHeader title="Platform performance" description="Engagement rate = engagement ÷ reach" />
              <div className="pb-3">
                <BarList rows={data.platforms} caption="Engagement rate by platform" />
              </div>
            </Panel>
            <Panel>
              <PanelHeader title="Content format performance" description="Ranked by engagement rate" />
              <div className="pb-3">
                <BarList rows={data.formats} caption="Engagement rate by content format" />
              </div>
            </Panel>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <PostRankPanel title="Top-performing posts" description="Highest engagement rate in view" posts={data.top} />
            <PostRankPanel title="Underperforming posts" description="Lowest engagement rate in view" posts={data.bottom} />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Panel className="xl:col-span-2">
              <PanelHeader title="Campaign summaries" description="Posts in view, grouped by campaign" />
              <CampaignTable rows={data.campaigns} />
            </Panel>
            <Panel>
              <PanelHeader title="Content type" description="Educational vs. promotional and other types" />
              <div className="pb-3">
                <BarList rows={data.types} caption="Engagement rate by content type" />
              </div>
            </Panel>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Panel className="xl:col-span-2">
              <PanelHeader
                title="Recommendations"
                description="Rule-based comparisons computed from the records in view"
                actions={<Badge tone="outline">Calculated, not AI-generated</Badge>}
              />
              {data.observations.length === 0 ? (
                <EmptyState title="Not enough data for comparisons">Recommendations need at least four posts in view.</EmptyState>
              ) : (
                <ol className="divide-y divide-line">
                  {data.observations.map((o) => (
                    <li key={o.id} className="flex gap-3 px-4 py-3">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-ink">{o.title}</p>
                        <p className="mt-0.5 text-[13px] text-ink-2">{o.detail}</p>
                        <p className="tabular mt-1 text-xs text-ink-3">Evidence: {o.evidence}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
            <MemoryActivityPanel />
          </div>
        </>
      )}
    </div>
  )
}

function PostRankPanel({ title, description, posts }: { title: string; description: string; posts: Post[] }) {
  const navigate = useNavigate()
  return (
    <Panel>
      <PanelHeader title={title} description={description} actions={<Link to="/app/content" className="text-xs text-accent hover:underline">View all</Link>} />
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-ink-3">
            <th className="px-4 py-2 font-medium">Post</th>
            <th className="px-2 py-2 text-right font-medium">Reach</th>
            <th className="px-4 py-2 text-right font-medium">Eng. rate</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {posts.map((p) => (
            <tr key={p.id} className="cursor-pointer hover:bg-muted/60" onClick={() => navigate(`/app/content?post=${p.id}`)}>
              <td className="max-w-0 px-4 py-2">
                <Link to={`/app/content?post=${p.id}`} className="block truncate font-medium text-ink hover:text-accent" onClick={(e) => e.stopPropagation()}>
                  {p.title}
                </Link>
                <span className="block truncate text-xs text-ink-2">
                  {p.platform} · {p.format} · {fmtDate(p.publishedAt, { month: 'short', day: 'numeric' })}
                </span>
              </td>
              <td className="tabular px-2 py-2 text-right text-ink-2">{fmtCompact(p.reach)}</td>
              <td className="tabular px-4 py-2 text-right font-medium text-ink">{fmtPct(rateOf(p), 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  )
}

function CampaignTable({ rows }: { rows: ReturnType<typeof campaignSummaries> }) {
  const campaignName = useCampaignName()
  if (rows.length === 0) return <EmptyState title="No campaign posts in view">Posts in this selection are not attached to a campaign.</EmptyState>
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-[13px]">
        <thead>
          <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-ink-3">
            <th className="px-4 py-2 font-medium">Campaign</th>
            <th className="px-2 py-2 font-medium">Objective</th>
            <th className="px-2 py-2 text-right font-medium">Posts</th>
            <th className="px-2 py-2 text-right font-medium">Reach</th>
            <th className="px-2 py-2 text-right font-medium">Eng. rate</th>
            <th className="px-4 py-2 font-medium">Best post</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="px-4 py-2">
                <Link to={`/app/content?campaign=${r.campaign.id}`} className="font-medium text-ink hover:text-accent">
                  {campaignName(r.campaign.id)}
                </Link>
                <span className="block text-xs text-ink-2">
                  {fmtDate(r.campaign.startDate, { month: 'short', day: 'numeric' })} – {fmtDate(r.campaign.endDate, { month: 'short', day: 'numeric' })}
                </span>
              </td>
              <td className="px-2 py-2 text-ink-2">{r.campaign.objective}</td>
              <td className="tabular px-2 py-2 text-right text-ink-2">{r.posts}</td>
              <td className="tabular px-2 py-2 text-right text-ink-2">{fmtCompact(r.reach)}</td>
              <td className="tabular px-2 py-2 text-right font-medium text-ink">{fmtPct(r.rate, 2)}</td>
              <td className="max-w-[220px] truncate px-4 py-2 text-ink-2" title={r.bestPost?.title}>
                {r.bestPost?.title ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MemoryActivityPanel() {
  return (
    <Panel>
      <PanelHeader title="Recent memory activity" description="Retain and recall operations on this brand's Hindsight bank" actions={<Badge tone="neutral">Not connected</Badge>} />
      <EmptyState icon={<Database />} title="Hindsight is not connected to this workspace yet">
        Once the brand's memory bank is connected, every retain and recall operation appears here with its source and status. EchoMind never shows memory activity that did not happen.
      </EmptyState>
      <div className="border-t border-line px-4 py-2.5">
        <Link to="/#memory" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
          How EchoMind uses memory <ArrowRight className="size-3" />
        </Link>
      </div>
    </Panel>
  )
}
