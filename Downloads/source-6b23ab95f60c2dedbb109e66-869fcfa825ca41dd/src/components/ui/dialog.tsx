import type { ReactNode } from 'react'
import * as D from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export const Dialog = D.Root
export const DialogTrigger = D.Trigger
export const DialogClose = D.Close

function Overlay() {
  return <D.Overlay className="fixed inset-0 z-40 bg-[#0b1220]/40" />
}

export function DialogContent({ title, description, children, className }: { title: string; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <D.Portal>
      <Overlay />
      <D.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100vw-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-line bg-surface shadow-[0_8px_30px_rgba(15,23,42,0.12)]',
          className,
        )}
      >
        <div className="flex items-start justify-between border-b border-line px-5 py-4">
          <div>
            <D.Title className="text-sm font-semibold text-ink">{title}</D.Title>
            {description ? <D.Description className="mt-0.5 text-xs text-ink-2">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          </div>
          <D.Close className="rounded p-1 text-ink-3 hover:bg-muted hover:text-ink" aria-label="Close">
            <X className="size-4" />
          </D.Close>
        </div>
        {children}
      </D.Content>
    </D.Portal>
  )
}

export function SheetContent({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return (
    <D.Portal>
      <Overlay />
      <D.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-[0_8px_30px_rgba(15,23,42,0.12)]">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <D.Title className="text-sm font-semibold text-ink">{title}</D.Title>
            {description ? <D.Description asChild><div className="mt-1 text-xs text-ink-2">{description}</div></D.Description> : <D.Description className="sr-only">Details</D.Description>}
          </div>
          <D.Close className="rounded p-1 text-ink-3 hover:bg-muted hover:text-ink" aria-label="Close">
            <X className="size-4" />
          </D.Close>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </D.Content>
    </D.Portal>
  )
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{children}</div>
}
