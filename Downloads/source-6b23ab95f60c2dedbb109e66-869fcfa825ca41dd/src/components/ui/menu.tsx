import type { ComponentProps, ReactNode } from 'react'
import * as M from '@radix-ui/react-dropdown-menu'
import * as P from '@radix-ui/react-popover'
import { cn } from '@/lib/utils'

export const Menu = M.Root
export const MenuTrigger = M.Trigger

const surface = 'z-50 rounded-lg border border-line bg-surface p-1 shadow-[0_6px_24px_rgba(15,23,42,0.10)]'

export function MenuContent({ className, align = 'end', ...props }: ComponentProps<typeof M.Content>) {
  return (
    <M.Portal>
      <M.Content align={align} sideOffset={6} className={cn(surface, 'min-w-44', className)} {...props} />
    </M.Portal>
  )
}

export function MenuItem({ className, danger, ...props }: ComponentProps<typeof M.Item> & { danger?: boolean }) {
  return (
    <M.Item
      className={cn(
        'flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-[13px] outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted [&_svg]:size-4 [&_svg]:text-ink-3',
        danger ? 'text-error [&_svg]:text-error' : 'text-ink',
        className,
      )}
      {...props}
    />
  )
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <M.Label className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-3">{children}</M.Label>
}

export const MenuSeparator = () => <M.Separator className="my-1 h-px bg-line" />

export const Popover = P.Root
export const PopoverTrigger = P.Trigger
export const PopoverAnchor = P.Anchor

export function PopoverContent({ className, align = 'end', ...props }: ComponentProps<typeof P.Content>) {
  return (
    <P.Portal>
      <P.Content align={align} sideOffset={6} className={cn(surface, className)} {...props} />
    </P.Portal>
  )
}
