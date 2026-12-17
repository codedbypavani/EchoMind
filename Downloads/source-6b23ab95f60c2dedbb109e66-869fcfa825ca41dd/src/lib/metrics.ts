import type { AudienceComment, Campaign, Post, Sentiment } from '@/data/demo'

/** Every figure in the UI is computed here from stored post and comment records. */

export const engagementOf = (p: Post) => p.likes + p.comments + p.shares + p.saves
export const rateOf = (p: Post) => (p.reach > 0 ? engagementOf(p) / p.reach : 0)

export interface DateRangeOption {
  id: string
  label: string
  days: number | null
}

export const DATE_RANGES: DateRangeOption[] = [
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
  { id: '180d', label: 'Last 6 months', days: 182 },
  { id: 'all', label: 'All time', days: null },
]

const DAY = 86_400_000

function todayUtc() {
  const now = new Date()
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
}

const ts = (iso: string) => Date.parse(iso + 'T00:00:00Z')

export interface Bounds {
  start: number | null
  end: number
}

export function rangeBounds(range: DateRangeOption): { current: Bounds; previous: Bounds | null } {
  const end = todayUtc() + DAY // inclusive of today
  if (range.days === null) return { current: { start: null, end }, previous: null }
  const start = end - range.days * DAY
  return { current: { start, end }, previous: { start: start - range.days * DAY, end: start } }
}

export function inBounds(p: Post, b: Bounds) {
  const t = ts(p.publishedAt)
  return (b.start === null || t >= b.start) && t < b.end
}

export interface Summary {
  posts: number
  engagement: number
  reach: number
  impressions: number
  rate: number
}

export function summarize(posts: Post[]): Summary {
  let engagement = 0
  let reach = 0
  let impressions = 0
  for (const p of posts) {
    engagement += engagementOf(p)
    reach += p.reach
    impressions += p.impressions
  }
  return { posts: posts.length, engagement, reach, impressions, rate: reach > 0 ? engagement / reach : 0 }
}

export function change(current: number, previous: number | undefined): number | null {
  if (previous === undefined || previous === 0) return null
  return (current - previous) / previous
}

export interface TrendPoint {
  week: string // ISO date of the Monday starting the week
  posts: number
  engagement: number
  reach: number
  rate: number | null
}

function mondayOf(t: number) {
  const d = new Date(t)
  const dow = (d.getUTCDay() + 6) % 7
  return t - dow * DAY
}

/** Weekly buckets across the selected range; weeks without posts are kept as zero (rate: null). */
export function weeklyTrend(posts: Post[], bounds: Bounds): TrendPoint[] {
  if (posts.length === 0) return []
  const times = posts.map((p) => ts(p.publishedAt))
  const first = mondayOf(bounds.start ?? Math.min(...times))
  const last = mondayOf(bounds.start !== null ? bounds.end - DAY : Math.max(...times))
  const buckets = new Map<number, TrendPoint>()
  for (let t = first; t <= last; t += 7 * DAY) {
    buckets.set(t, { week: new Date(t).toISOString().slice(0, 10), posts: 0, engagement: 0, reach: 0, rate: null })
  }
  for (const p of posts) {
    const b = buckets.get(mondayOf(ts(p.publishedAt)))
    if (!b) continue
    b.posts += 1
    b.engagement += engagementOf(p)
    b.reach += p.reach
  }
  for (const b of buckets.values()) b.rate = b.reach > 0 ? b.engagement / b.reach : null
  return [...buckets.values()]
}

export interface GroupRow {
  key: string
  posts: number
  engagement: number
  reach: number
  rate: number
}

export function groupBy(posts: Post[], keyOf: (p: Post) => string): GroupRow[] {
  const map = new Map<string, Post[]>()
  for (const p of posts) {
    const k = keyOf(p)
    map.set(k, [...(map.get(k) ?? []), p])
  }
  return [...map.entries()]
    .map(([key, ps]) => {
      const s = summarize(ps)
      return { key, posts: s.posts, engagement: s.engagement, reach: s.reach, rate: s.rate }
    })
    .sort((a, b) => b.rate - a.rate)
}

export interface CampaignSummary extends GroupRow {
  campaign: Campaign
  bestPost: Post | null
}

export function campaignSummaries(posts: Post[], campaigns: Campaign[]): CampaignSummary[] {
  return campaigns
    .map((c) => {
      const ps = posts.filter((p) => p.campaignId === c.id)
      const s = summarize(ps)
      const bestPost = ps.length ? ps.reduce((a, b) => (rateOf(b) > rateOf(a) ? b : a)) : null
      return { key: c.id, campaign: c, posts: s.posts, engagement: s.engagement, reach: s.reach, rate: s.rate, bestPost }
    })
    .filter((c) => c.posts > 0)
    .sort((a, b) => b.rate - a.rate)
}

export function rankPosts(posts: Post[], dir: 'top' | 'bottom', n = 5) {
  const sorted = [...posts].sort((a, b) => rateOf(b) - rateOf(a))
  return dir === 'top' ? sorted.slice(0, n) : sorted.slice(-n).reverse()
}

export function sentimentBreakdown(comments: AudienceComment[]) {
  const counts: Record<Sentiment, number> = { positive: 0, neutral: 0, negative: 0 }
  for (const c of comments) counts[c.sentiment] += 1
  const total = comments.length
  return { counts, total }
}

export function topThemes(comments: AudienceComment[], n = 5) {
  const map = new Map<string, { theme: string; count: number; negative: number }>()
  for (const c of comments) {
    const row = map.get(c.theme) ?? { theme: c.theme, count: 0, negative: 0 }
    row.count += 1
    if (c.sentiment === 'negative') row.negative += 1
    map.set(c.theme, row)
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, n)
}

export interface Observation {
  id: string
  title: string
  detail: string
  evidence: string
}

/**
 * Rule-based observations computed from the records in view. These are deterministic
 * comparisons, not LLM output; the AI agent milestone adds memory-informed recommendations.
 */
export function observations(posts: Post[], comments: AudienceComment[], campaigns: Campaign[]): Observation[] {
  const out: Observation[] = []
  if (posts.length < 4) return out

  const byType = groupBy(posts, (p) => p.contentType)
  const edu = byType.find((r) => r.key === 'Educational')
  const promo = byType.find((r) => r.key === 'Promotional')
  if (edu && promo && edu.posts >= 2 && promo.posts >= 2 && promo.rate > 0) {
    const ratio = edu.rate / promo.rate
    out.push({
      id: 'type',
      title: ratio >= 1 ? 'Shift promotional slots toward educational content' : 'Promotional content is outperforming educational',
      detail:
        ratio >= 1
          ? `Educational posts engage at ${(ratio).toFixed(1)}× the rate of promotional posts. Pair offers with an educational angle rather than countdown-style captions.`
          : `Promotional posts engage at ${(1 / ratio).toFixed(1)}× the rate of educational posts in this range.`,
      evidence: `Educational ${(edu.rate * 100).toFixed(1)}% across ${edu.posts} posts · Promotional ${(promo.rate * 100).toFixed(1)}% across ${promo.posts} posts`,
    })
  }

  const byFormat = groupBy(posts, (p) => p.format).filter((r) => r.posts >= 2)
  if (byFormat.length >= 2) {
    const best = byFormat[0]
    const worst = byFormat[byFormat.length - 1]
    out.push({
      id: 'format',
      title: `Prioritise ${best.key.toLowerCase()} formats`,
      detail: `${best.key} posts have the highest engagement rate of any format with at least two posts; ${worst.key.toLowerCase()} posts have the lowest.`,
      evidence: `${best.key} ${(best.rate * 100).toFixed(1)}% (${best.posts} posts) · ${worst.key} ${(worst.rate * 100).toFixed(1)}% (${worst.posts} posts)`,
    })
  }

  const postIds = new Set(posts.map((p) => p.id))
  const inView = comments.filter((c) => postIds.has(c.postId))
  const questions = inView.filter((c) => /question/i.test(c.theme))
  if (questions.length >= 3) {
    const ingredient = questions.filter((c) => /ingredient/i.test(c.theme)).length
    const fragrance = questions.filter((c) => /fragrance/i.test(c.theme)).length
    out.push({
      id: 'questions',
      title: 'Answer recurring ingredient and fragrance questions in content',
      detail: `${questions.length} of ${inView.length} audience comments in view are questions. Ingredient and fragrance questions are the most common; consider an FAQ carousel or pinned reel.`,
      evidence: `${ingredient} ingredient questions · ${fragrance} fragrance questions (synthetic labels)`,
    })
  }

  const camp = campaignSummaries(posts, campaigns)
  if (camp.length >= 2) {
    const best = camp[0]
    const worst = camp[camp.length - 1]
    out.push({
      id: 'campaign',
      title: `Reuse the structure of ${best.campaign.name}`,
      detail: `${best.campaign.name} has the strongest engagement rate of the campaigns in view; ${worst.campaign.name} has the weakest.`,
      evidence: `${best.campaign.name} ${(best.rate * 100).toFixed(1)}% · ${worst.campaign.name} ${(worst.rate * 100).toFixed(1)}%`,
    })
  }
  return out
}
