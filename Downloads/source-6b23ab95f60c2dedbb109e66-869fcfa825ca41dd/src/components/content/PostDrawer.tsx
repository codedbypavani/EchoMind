import { Pencil, Trash2 } from 'lucide-react'
import { Dialog, SheetContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Post } from '@/data/demo'
import { useCampaignName, useWorkspace } from '@/state/workspace'
import { engagementOf, rateOf } from '@/lib/metrics'
import { fmtDate, fmtNumber, fmtPct } from '@/lib/format'

const SENTIMENT_TONE = { positive: 'accent', neutral: 'neutral', negative: 'error' } as const

export function PostDrawer({ post, onClose, onEdit, onDelete }: { post: Post | null; onClose: () => void; onEdit: (p: Post) => void; onDelete: (p: Post) => void }) {
  const { comments } = useWorkspace()
  const campaignName = useCampaignName()
  const postComments = post ? comments.filter((c) => c.postId === post.id) : []

  return (
    <Dialog open={post !== null} onOpenChange={(o) => !o && onClose()}>
      {post && (
        <SheetContent
          title={post.title}
          description={
            <span className="flex flex-wrap gap-1.5">
              <Badge>{post.platform}</Badge>
              <Badge>{post.format}</Badge>
              <Badge>{post.contentType}</Badge>
              <Badge tone={post.source === 'Demo dataset' ? 'warning' : 'outline'}>{post.source === 'Demo dataset' ? 'Synthetic' : post.source}</Badge>
            </span>
          }
        >
          <div className="space-y-5 px-5 py-4">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
              <dt className="text-ink-2">Published</dt>
              <dd className="text-ink">{fmtDate(post.publishedAt)}</dd>
              <dt className="text-ink-2">Campaign</dt>
              <dd className="text-ink">{campaignName(post.campaignId)}</dd>
              <dt className="text-ink-2">Data source</dt>
              <dd className="text-ink">{post.source}</dd>
            </dl>

            <div>
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-ink-3">Caption</p>
              <p className="whitespace-pre-wrap text-[13px] text-ink">{post.caption || <span className="text-ink-3">No caption recorded</span>}</p>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-3">Performance</p>
              <div className="grid grid-cols-3 overflow-hidden rounded-md border border-line">
                {[
                  ['Eng. rate', fmtPct(rateOf(post), 2)],
                  ['Engagement', fmtNumber(engagementOf(post))],
                  ['Reach', fmtNumber(post.reach)],
                  ['Likes', fmtNumber(post.likes)],
                  ['Comments', fmtNumber(post.comments)],
                  ['Shares', fmtNumber(post.shares)],
                  ['Saves', fmtNumber(post.saves)],
                  ['Impressions', fmtNumber(post.impressions)],
                  ['Save rate', fmtPct(post.reach ? post.saves / post.reach : 0, 2)],
                ].map(([k, v], i) => (
                  <div key={k} className={`px-3 py-2 ${i % 3 !== 2 ? 'border-r' : ''} ${i < 6 ? 'border-b' : ''} border-line`}>
                    <p className="text-[11px] text-ink-2">{k}</p>
                    <p className="tabular text-[13px] font-semibold text-ink">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-3">Audience comments ({postComments.length})</p>
              {postComments.length === 0 ? (
                <p className="text-xs text-ink-2">No comments imported for this post.</p>
              ) : (
                <ul className="divide-y divide-line rounded-md border border-line">
                  {postComments.map((c) => (
                    <li key={c.id} className="px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-ink">@{c.author}</span>
                        <Badge tone={SENTIMENT_TONE[c.sentiment]} className="capitalize">
                          {c.sentiment}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[13px] text-ink">{c.text}</p>
                      <p className="mt-0.5 text-[11px] text-ink-3">
                        {c.theme} · {fmtDate(c.postedAt, { month: 'short', day: 'numeric' })}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="sticky bottom-0 flex justify-between gap-2 border-t border-line bg-surface px-5 py-3">
            <Button variant="ghost" className="text-error hover:text-error" onClick={() => onDelete(post)}>
              <Trash2 /> Delete
            </Button>
            <Button onClick={() => onEdit(post)}>
              <Pencil /> Edit post
            </Button>
          </div>
        </SheetContent>
      )}
    </Dialog>
  )
}
