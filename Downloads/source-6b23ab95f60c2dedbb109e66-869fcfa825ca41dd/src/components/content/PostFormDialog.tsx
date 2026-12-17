import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { FieldError, Input, Label, Select, Textarea } from '@/components/ui/field'
import { CONTENT_TYPES, FORMATS, PLATFORMS, type Post } from '@/data/demo'
import { postSchema, toPost, type PostFormOutput, type PostFormValues } from '@/lib/post-schema'
import { useWorkspace } from '@/state/workspace'
import { useToast } from '@/components/ui/toast'

const METRICS = ['likes', 'comments', 'shares', 'saves', 'reach', 'impressions'] as const

function defaults(post?: Post | null): PostFormValues {
  return {
    title: post?.title ?? '',
    caption: post?.caption ?? '',
    platform: post?.platform ?? 'Instagram',
    format: post?.format ?? 'Reel',
    contentType: post?.contentType ?? 'Educational',
    publishedAt: post?.publishedAt ?? new Date().toISOString().slice(0, 10),
    campaignId: post?.campaignId ?? '',
    likes: post?.likes ?? 0,
    comments: post?.comments ?? 0,
    shares: post?.shares ?? 0,
    saves: post?.saves ?? 0,
    reach: post?.reach ?? 0,
    impressions: post?.impressions ?? 0,
  }
}

export function PostFormDialog({ open, onOpenChange, post }: { open: boolean; onOpenChange: (o: boolean) => void; post?: Post | null }) {
  const { campaigns, addPosts, updatePost } = useWorkspace()
  const toast = useToast()
  const editing = Boolean(post)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PostFormValues, unknown, PostFormOutput>({ resolver: zodResolver(postSchema), defaultValues: defaults(post) })

  useEffect(() => {
    if (open) reset(defaults(post))
  }, [open, post, reset])

  const onSubmit = (values: PostFormOutput) => {
    if (post) {
      updatePost(post.id, toPost(values, post.source))
      toast('Post updated')
    } else {
      addPosts([toPost(values, 'Manual entry')])
      toast('Post added to the library')
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={editing ? 'Edit post' : 'Add post'} description="Record a published post and its performance metrics." className="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="title">Post title</Label>
              <Input id="title" aria-invalid={!!errors.title} {...register('title')} />
              <FieldError message={errors.title?.message} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="caption">Caption</Label>
              <Textarea id="caption" rows={3} aria-invalid={!!errors.caption} {...register('caption')} />
              <FieldError message={errors.caption?.message} />
            </div>
            <div>
              <Label htmlFor="platform">Platform</Label>
              <Select id="platform" {...register('platform')}>
                {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
              </Select>
              <FieldError message={errors.platform?.message} />
            </div>
            <div>
              <Label htmlFor="format">Content format</Label>
              <Select id="format" {...register('format')}>
                {FORMATS.map((p) => <option key={p}>{p}</option>)}
              </Select>
              <FieldError message={errors.format?.message} />
            </div>
            <div>
              <Label htmlFor="contentType">Content type</Label>
              <Select id="contentType" {...register('contentType')}>
                {CONTENT_TYPES.map((p) => <option key={p}>{p}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="publishedAt">Published date</Label>
              <Input id="publishedAt" type="date" aria-invalid={!!errors.publishedAt} {...register('publishedAt')} />
              <FieldError message={errors.publishedAt?.message} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="campaignId">Campaign</Label>
              <Select id="campaignId" {...register('campaignId')}>
                <option value="">No campaign</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <fieldset className="border-t border-line px-5 py-4">
            <legend className="sr-only">Performance metrics</legend>
            <p className="mb-3 text-xs font-medium text-ink">Performance metrics</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {METRICS.map((m) => (
                <div key={m}>
                  <Label htmlFor={m} className="capitalize">
                    {m}
                  </Label>
                  <Input id={m} type="number" min={0} step={1} inputMode="numeric" className="tabular" aria-invalid={!!errors[m]} {...register(m, { valueAsNumber: true })} />
                  <FieldError message={errors[m]?.message} />
                </div>
              ))}
            </div>
          </fieldset>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {editing ? 'Save changes' : 'Add post'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
