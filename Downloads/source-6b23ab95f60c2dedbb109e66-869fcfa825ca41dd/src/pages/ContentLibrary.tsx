import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Eye, FileUp, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useCampaignName, useWorkspace } from '@/state/workspace'
import { FORMATS, PLATFORMS, type Post } from '@/data/demo'
import { engagementOf, rateOf } from '@/lib/metrics'
import { fmtDate, fmtNumber, fmtPct } from '@/lib/format'
import { downloadText, toCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/field'
import { Badge } from '@/components/ui/badge'
import { Panel, EmptyState } from '@/components/ui/panel'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { PostFormDialog } from '@/components/content/PostFormDialog'
import { CsvImportDialog } from '@/components/content/CsvImportDialog'
import { PostDrawer } from '@/components/content/PostDrawer'

type SortKey = 'title' | 'platform' | 'format' | 'publishedAt' | 'campaign' | 'likes' | 'comments' | 'shares' | 'saves' | 'reach' | 'impressions' | 'rate' | 'source'

const COLUMNS: { key: SortKey; label: string; numeric?: boolean; className?: string }[] = [
  { key: 'title', label: 'Post', className: 'min-w-[280px]' },
  { key: 'platform', label: 'Platform' },
  { key: 'format', label: 'Format' },
  { key: 'publishedAt', label: 'Published' },
  { key: 'campaign', label: 'Campaign' },
  { key: 'likes', label: 'Likes', numeric: true },
  { key: 'comments', label: 'Comments', numeric: true },
  { key: 'shares', label: 'Shares', numeric: true },
  { key: 'saves', label: 'Saves', numeric: true },
  { key: 'reach', label: 'Reach', numeric: true },
  { key: 'impressions', label: 'Impr.', numeric: true },
  { key: 'rate', label: 'Eng. rate', numeric: true },
  { key: 'source', label: 'Source' },
]

const PAGE_SIZES = [10, 25, 50]
const pairs = (xs: readonly string[]) => xs.map((x) => [x, x] as [string, string])

export default function ContentLibrary() {
  const { posts, campaigns, deletePosts } = useWorkspace()
  const campaignName = useCampaignName()
  const toast = useToast()
  const [params, setParams] = useSearchParams()

  const [q, setQ] = useState(params.get('q') ?? '')
  const [platform, setPlatform] = useState('all')
  const [format, setFormat] = useState('all')
  const [campaign, setCampaign] = useState(params.get('campaign') ?? 'all')
  const [source, setSource] = useState('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'publishedAt', dir: 'desc' })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string[] | null>(null)

  // Deep links from global search and the dashboard (?q=, ?campaign=, ?post=)
  const paramQ = params.get('q')
  const paramCampaign = params.get('campaign')
  useEffect(() => {
    if (paramQ !== null) setQ(paramQ)
    if (paramCampaign !== null) setCampaign(paramCampaign)
    if (paramQ !== null || paramCampaign !== null) setPage(0)
  }, [paramQ, paramCampaign])

  const openPostId = params.get('post')
  const openPost = openPostId ? (posts.find((p) => p.id === openPostId) ?? null) : null
  const setOpenPost = (id: string | null) => {
    const next = new URLSearchParams(params)
    if (id) next.set('post', id)
    else next.delete('post')
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    const rows = posts.filter(
      (p) =>
        (platform === 'all' || p.platform === platform) &&
        (format === 'all' || p.format === format) &&
        (campaign === 'all' || (campaign === 'none' ? p.campaignId === null : p.campaignId === campaign)) &&
        (source === 'all' || p.source === source) &&
        (!term || p.title.toLowerCase().includes(term) || p.caption.toLowerCase().includes(term)),
    )
    const val = (p: Post): string | number => {
      switch (sort.key) {
        case 'rate':
          return rateOf(p)
        case 'campaign':
          return campaignName(p.campaignId)
        default:
          return p[sort.key]
      }
    }
    const mul = sort.dir === 'asc' ? 1 : -1
    return rows.sort((a, b) => {
      const va = val(a)
      const vb = val(b)
      return (typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb))) * mul
    })
  }, [posts, q, platform, format, campaign, source, sort, campaignName])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount - 1)
  const rows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize)
  const allOnPageSelected = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const filtersActive = q || platform !== 'all' || format !== 'all' || campaign !== 'all' || source !== 'all'

  // Drop selections for posts that no longer exist
  useEffect(() => {
    setSelected((prev) => {
      const ids = new Set(posts.map((p) => p.id))
      const next = new Set([...prev].filter((id) => ids.has(id)))
      return next.size === prev.size ? prev : next
    })
  }, [posts])

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: COLUMNS.find((c) => c.key === key)?.numeric || key === 'publishedAt' ? 'desc' : 'asc' }))

  const toggleRow = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev)
      rows.forEach((r) => (allOnPageSelected ? next.delete(r.id) : next.add(r.id)))
      return next
    })

  const exportCsv = (items: Post[], name: string) => {
    const header = ['id', 'title', 'caption', 'platform', 'format', 'content_type', 'published_date', 'campaign', 'likes', 'comments', 'shares', 'saves', 'reach', 'impressions', 'engagement', 'engagement_rate', 'data_source']
    const body = items.map((p) => [
      p.id,
      p.title,
      p.caption,
      p.platform,
      p.format,
      p.contentType,
      p.publishedAt,
      p.campaignId ? campaignName(p.campaignId) : '',
      p.likes,
      p.comments,
      p.shares,
      p.saves,
      p.reach,
      p.impressions,
      engagementOf(p),
      rateOf(p).toFixed(4),
      p.source,
    ])
    downloadText(name, toCsv(header, body))
    toast(`Exported ${items.length} post${items.length === 1 ? '' : 's'}`)
  }

  const clearFilters = () => {
    setQ('')
    setPlatform('all')
    setFormat('all')
    setCampaign('all')
    setSource('all')
    setPage(0)
    if (params.has('q') || params.has('campaign')) setParams({}, { replace: true })
  }

  const openEdit = (p: Post | null) => {
    setEditing(p)
    setFormOpen(true)
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-[-0.01em]">Content Library</h1>
          <p className="text-[13px] text-ink-2">{posts.length} posts with performance metrics. Select a row to see details and audience comments.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => exportCsv(filtered, 'echomind-posts.csv')} disabled={filtered.length === 0}>
            <Download /> Export CSV
          </Button>
          <Button onClick={() => setImportOpen(true)}>
            <FileUp /> Import CSV
          </Button>
          <Button variant="primary" onClick={() => openEdit(null)}>
            <Plus /> Add post
          </Button>
        </div>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2.5">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setPage(0)
              }}
              placeholder="Search titles and captions"
              aria-label="Search titles and captions"
              className="h-8 w-full rounded-md border border-line bg-surface pl-8 pr-2.5 text-[13px] placeholder:text-ink-3 focus:border-accent focus:outline-none"
            />
          </div>
          <FilterSelect label="Platform" value={platform} onChange={(v) => (setPlatform(v), setPage(0))} options={pairs(PLATFORMS)} />
          <FilterSelect label="Format" value={format} onChange={(v) => (setFormat(v), setPage(0))} options={pairs(FORMATS)} />
          <FilterSelect
            label="Campaign"
            value={campaign}
            onChange={(v) => (setCampaign(v), setPage(0))}
            options={[...campaigns.map((c) => [c.id, c.name] as [string, string]), ['none', 'No campaign']]}
            className="w-44"
          />
          <FilterSelect label="Source" value={source} onChange={(v) => (setSource(v), setPage(0))} options={pairs(['Demo dataset', 'CSV import', 'Manual entry'])} />
          {filtersActive && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X /> Clear
            </Button>
          )}
          <span className="tabular ml-auto text-xs text-ink-2">{filtered.length} results</span>
        </div>

        {selected.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-accent-soft px-3 py-2 text-[13px]">
            <span className="font-medium text-ink">{selected.size} selected</span>
            <Button size="sm" onClick={() => exportCsv(posts.filter((p) => selected.has(p.id)), 'echomind-posts-selected.csv')}>
              <Download /> Export selected
            </Button>
            <Button size="sm" className="text-error" onClick={() => setConfirmDelete([...selected])}>
              <Trash2 /> Delete selected
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear selection
            </Button>
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Search />}
            title={posts.length === 0 ? 'No posts yet' : 'No posts match these filters'}
            action={posts.length === 0 ? <Button variant="primary" onClick={() => openEdit(null)}><Plus /> Add post</Button> : <Button onClick={clearFilters}>Clear filters</Button>}
          >
            {posts.length === 0 ? 'Add posts manually or import a CSV export from your social platforms.' : 'Try a different search term or remove a filter.'}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1320px] text-[13px]">
              <thead>
                <tr className="border-b border-line bg-muted/50 text-left text-[11px] uppercase tracking-wide text-ink-3">
                  <th className="w-10 px-3 py-2">
                    <input type="checkbox" className="size-3.5 accent-[var(--accent)]" checked={allOnPageSelected} onChange={togglePage} aria-label="Select all posts on this page" />
                  </th>
                  {COLUMNS.map((c) => (
                    <th key={c.key} className={cn('px-2 py-2 font-medium', c.numeric && 'text-right', c.className)} aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button onClick={() => toggleSort(c.key)} className={cn('inline-flex items-center gap-1 uppercase hover:text-ink', sort.key === c.key && 'text-ink', c.numeric && 'flex-row-reverse')}>
                        {c.label}
                        {sort.key === c.key ? sort.dir === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-40" />}
                      </button>
                    </th>
                  ))}
                  <th className="w-10 px-2 py-2">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((p) => (
                  <tr key={p.id} className={cn('hover:bg-muted/50', selected.has(p.id) && 'bg-accent-soft/50')}>
                    <td className="px-3 py-2">
                      <input type="checkbox" className="size-3.5 accent-[var(--accent)]" checked={selected.has(p.id)} onChange={() => toggleRow(p.id)} aria-label={`Select ${p.title}`} />
                    </td>
                    <td className="max-w-[360px] px-2 py-2">
                      <button onClick={() => setOpenPost(p.id)} className="block max-w-full truncate text-left font-medium text-ink hover:text-accent">
                        {p.title}
                      </button>
                      <span className="block truncate text-xs text-ink-2">{p.caption}</span>
                    </td>
                    <td className="px-2 py-2 text-ink">{p.platform}</td>
                    <td className="px-2 py-2 text-ink">{p.format}</td>
                    <td className="tabular whitespace-nowrap px-2 py-2 text-ink-2">{fmtDate(p.publishedAt)}</td>
                    <td className="max-w-[160px] truncate px-2 py-2 text-ink-2">{campaignName(p.campaignId)}</td>
                    {(['likes', 'comments', 'shares', 'saves', 'reach', 'impressions'] as const).map((k) => (
                      <td key={k} className="tabular px-2 py-2 text-right text-ink-2">
                        {fmtNumber(p[k])}
                      </td>
                    ))}
                    <td className="tabular px-2 py-2 text-right font-medium text-ink">{fmtPct(rateOf(p), 2)}</td>
                    <td className="px-2 py-2">
                      <Badge tone={p.source === 'Demo dataset' ? 'warning' : 'outline'}>{p.source === 'Demo dataset' ? 'Demo · synthetic' : p.source}</Badge>
                    </td>
                    <td className="px-2 py-2">
                      <Menu>
                        <MenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${p.title}`}>
                            <MoreHorizontal />
                          </Button>
                        </MenuTrigger>
                        <MenuContent>
                          <MenuItem onSelect={() => setOpenPost(p.id)}>
                            <Eye /> View details
                          </MenuItem>
                          <MenuItem onSelect={() => openEdit(p)}>
                            <Pencil /> Edit
                          </MenuItem>
                          <MenuSeparator />
                          <MenuItem danger onSelect={() => setConfirmDelete([p.id])}>
                            <Trash2 /> Delete
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-ink-2">
            <div className="flex items-center gap-2">
              <span>Rows per page</span>
              <Select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(0)
                }}
                className="w-20"
              >
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="tabular">
                {safePage * pageSize + 1}–{Math.min(filtered.length, (safePage + 1) * pageSize)} of {filtered.length}
              </span>
              <Button size="icon-sm" onClick={() => setPage(safePage - 1)} disabled={safePage === 0} aria-label="Previous page">
                <ChevronLeft />
              </Button>
              <Button size="icon-sm" onClick={() => setPage(safePage + 1)} disabled={safePage >= pageCount - 1} aria-label="Next page">
                <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </Panel>

      <PostDrawer
        post={openPost}
        onClose={() => setOpenPost(null)}
        onEdit={(p) => openEdit(p)}
        onDelete={(p) => setConfirmDelete([p.id])}
      />
      <PostFormDialog open={formOpen} onOpenChange={setFormOpen} post={editing} />
      <CsvImportDialog open={importOpen} onOpenChange={setImportOpen} />

      <Dialog open={confirmDelete !== null} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent title={`Delete ${confirmDelete?.length === 1 ? 'post' : `${confirmDelete?.length ?? 0} posts`}?`} description="Deleted posts are removed from the library and from every dashboard calculation.">
          <DialogFooter>
            <Button onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                const ids = confirmDelete ?? []
                deletePosts(ids)
                if (openPostId && ids.includes(openPostId)) setOpenPost(null)
                toast(`${ids.length} post${ids.length === 1 ? '' : 's'} deleted`)
                setConfirmDelete(null)
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FilterSelect({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; className?: string }) {
  return (
    <Select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={cn('w-36', className)}>
      <option value="all">All {label.toLowerCase()}s</option>
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </Select>
  )
}
