import { z } from 'zod'
import { CONTENT_TYPES, FORMATS, PLATFORMS, type Campaign, type ContentFormat, type ContentType, type Platform, type Post } from '@/data/demo'

const count = (label: string) =>
  z
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(0, `${label} cannot be negative`)
    .max(1_000_000_000, `${label} is too large`)

// Strip control characters from free text so imported content cannot smuggle hidden markup.
const cleanText = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()

export const postSchema = z
  .object({
    title: z.string().transform(cleanText).pipe(z.string().min(1, 'Title is required').max(140, 'Keep the title under 140 characters')),
    caption: z.string().transform(cleanText).pipe(z.string().max(2200, 'Captions are limited to 2,200 characters')),
    platform: z.enum(PLATFORMS as [Platform, ...Platform[]], { error: 'Choose a platform' }),
    format: z.enum(FORMATS as [ContentFormat, ...ContentFormat[]], { error: 'Choose a format' }),
    contentType: z.enum(CONTENT_TYPES as [ContentType, ...ContentType[]], { error: 'Choose a content type' }),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date (YYYY-MM-DD)').refine((d) => !Number.isNaN(Date.parse(d)), 'Use a valid date'),
    campaignId: z.string(),
    likes: count('Likes'),
    comments: count('Comments'),
    shares: count('Shares'),
    saves: count('Saves'),
    reach: count('Reach'),
    impressions: count('Impressions'),
  })
  .refine((v) => v.impressions >= v.reach, { path: ['impressions'], message: 'Impressions are usually at least equal to reach' })

export type PostFormValues = z.input<typeof postSchema>
export type PostFormOutput = z.output<typeof postSchema>

export function toPost(v: PostFormOutput, source: Post['source']): Omit<Post, 'id'> {
  return { ...v, campaignId: v.campaignId || null, source }
}

/* ---------- CSV import mapping ---------- */

export const CSV_COLUMNS = [
  'title',
  'caption',
  'platform',
  'format',
  'content_type',
  'published_date',
  'campaign',
  'likes',
  'comments',
  'shares',
  'saves',
  'reach',
  'impressions',
] as const

const ALIASES: Record<string, (typeof CSV_COLUMNS)[number]> = {
  title: 'title',
  post_title: 'title',
  caption: 'caption',
  platform: 'platform',
  format: 'format',
  content_format: 'format',
  content_type: 'content_type',
  type: 'content_type',
  published_date: 'published_date',
  published_at: 'published_date',
  date: 'published_date',
  campaign: 'campaign',
  likes: 'likes',
  comments: 'comments',
  shares: 'shares',
  saves: 'saves',
  reach: 'reach',
  impressions: 'impressions',
}

function matchOption<T extends string>(raw: string, options: readonly T[]): T | string {
  const norm = raw.trim().toLowerCase().replace(/[\s_-]+/g, ' ')
  return options.find((o) => o.toLowerCase() === norm) ?? raw.trim()
}

const toNum = (raw: string | undefined) => {
  const s = (raw ?? '').replace(/[,\s]/g, '')
  return s === '' ? Number.NaN : Number(s)
}

export interface CsvRowResult {
  line: number
  ok: boolean
  post?: Omit<Post, 'id'>
  errors: string[]
  warnings: string[]
}

export function mapCsvRows(rows: string[][], campaigns: Campaign[]): { results: CsvRowResult[]; missing: string[] } {
  const [header, ...body] = rows
  const index = new Map<string, number>()
  header.forEach((h, i) => {
    const key = ALIASES[h.trim().toLowerCase().replace(/[\s-]+/g, '_')]
    if (key && !index.has(key)) index.set(key, i)
  })
  const required = ['title', 'platform', 'format', 'published_date', 'reach'] as const
  const missing = required.filter((c) => !index.has(c))
  if (missing.length) return { results: [], missing: [...missing] }

  const get = (r: string[], k: (typeof CSV_COLUMNS)[number]) => {
    const i = index.get(k)
    return i === undefined ? undefined : r[i]
  }
  const campaignByName = new Map(campaigns.map((c) => [c.name.toLowerCase(), c.id]))

  const results = body.map((r, i): CsvRowResult => {
    const warnings: string[] = []
    const campaignName = (get(r, 'campaign') ?? '').trim()
    const campaignId = campaignName ? (campaignByName.get(campaignName.toLowerCase()) ?? '') : ''
    if (campaignName && !campaignId) warnings.push(`Campaign “${campaignName}” not found; imported without a campaign`)
    const reach = toNum(get(r, 'reach'))
    const impressionsRaw = get(r, 'impressions')
    const impressions = impressionsRaw === undefined || impressionsRaw.trim() === '' ? reach : toNum(impressionsRaw)
    const opt = (k: 'likes' | 'comments' | 'shares' | 'saves') => {
      const v = get(r, k)
      return v === undefined || v.trim() === '' ? 0 : toNum(v)
    }
    const parsed = postSchema.safeParse({
      title: get(r, 'title') ?? '',
      caption: get(r, 'caption') ?? '',
      platform: matchOption(get(r, 'platform') ?? '', PLATFORMS),
      format: matchOption(get(r, 'format') ?? '', FORMATS),
      contentType: matchOption(get(r, 'content_type') || 'Educational', CONTENT_TYPES),
      publishedAt: (get(r, 'published_date') ?? '').trim(),
      campaignId,
      likes: opt('likes'),
      comments: opt('comments'),
      shares: opt('shares'),
      saves: opt('saves'),
      reach,
      impressions,
    })
    if (!parsed.success) {
      return { line: i + 2, ok: false, errors: parsed.error.issues.map((e) => e.message), warnings }
    }
    return { line: i + 2, ok: true, post: toPost(parsed.data, 'CSV import'), errors: [], warnings }
  })
  return { results, missing: [] }
}
