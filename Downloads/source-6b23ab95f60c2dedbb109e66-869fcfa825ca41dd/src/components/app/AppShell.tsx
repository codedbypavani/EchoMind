import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Database,
  FileText,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu as MenuIcon,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { Logo, LogoMark } from '@/components/Logo'
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger, Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/panel'
import { useToast } from '@/components/ui/toast'
import { useWorkspace } from '@/state/workspace'
import { useTheme } from '@/state/theme'
import { cn } from '@/lib/utils'
import { fmtDate } from '@/lib/format'


const LIVE_NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/content', label: 'Content Library', icon: FileText },
  { to: '/app/agent', label: 'AI Agent', icon: Bot },
  { to: '/app/memory', label: 'Memory Explorer', icon: Database },
  { to: '/app/learning', label: 'Learning Evolution', icon: GitCompareArrows },
]

const PLANNED_NAV = [
  { label: 'Brand Intelligence', icon: BookOpen },
  { label: 'Campaigns', icon: Megaphone },
  { label: 'Audience', icon: Users },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Settings', icon: Settings },
]

const TITLES: Record<string, string> = {
  '/app/dashboard': 'Dashboard',
  '/app/content': 'Content Library',
  '/app/agent': 'AI Agent',
  '/app/memory': 'Memory Explorer',
  '/app/learning': 'Learning Evolution',
}

const COLLAPSE_KEY = 'echomind.sidebar.collapsed'

export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { brand, edited, resetDemo } = useWorkspace()
  const toast = useToast()

  useEffect(() => localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'), [collapsed])
  useEffect(() => setMobileOpen(false), [location.pathname])

  const title = TITLES[location.pathname] ?? 'Workspace'

  return (
    <div className="flex min-h-screen bg-bg">
      {mobileOpen && <div className="fixed inset-0 z-30 bg-[#0b1220]/40 md:hidden" onClick={() => setMobileOpen(false)} aria-hidden />}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-surface transition-[width,transform] duration-150 md:sticky md:top-0 md:h-screen md:translate-x-0',
          collapsed ? 'md:w-14' : 'md:w-60',
          'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary"
      >
        <div className={cn('flex h-12 items-center border-b border-line', collapsed ? 'md:justify-center md:px-0' : 'px-3', 'px-3')}>
          <Link to="/" className={cn('flex items-center', collapsed && 'md:hidden')} aria-label="EchoMind website">
            <Logo />
          </Link>
          {collapsed && (
            <Link to="/" className="hidden md:block" aria-label="EchoMind website">
              <LogoMark />
            </Link>
          )}
          <button className="ml-auto rounded p-1 text-ink-3 hover:bg-muted md:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
            <X className="size-4" />
          </button>
        </div>

        <div className={cn('border-b border-line p-2', collapsed && 'md:hidden')}>
          <BrandSwitcher />
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-0.5">
            {LIVE_NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium',
                      isActive ? 'bg-accent-soft text-accent' : 'text-ink-2 hover:bg-muted hover:text-ink',
                      collapsed && 'md:justify-center md:px-0',
                    )
                  }
                >
                  <item.icon className="size-4 shrink-0" />
                  <span className={cn(collapsed && 'md:sr-only')}>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <p className={cn('mb-1 mt-5 px-2 text-[11px] font-medium uppercase tracking-wide text-ink-3', collapsed && 'md:sr-only')}>On the roadmap</p>
          <ul className="space-y-0.5">
            {PLANNED_NAV.map((item) => (
              <li key={item.label}>
                <span
                  aria-disabled="true"
                  title={`${item.label} — planned in the product roadmap`}
                  className={cn('flex h-8 cursor-not-allowed items-center gap-2.5 rounded-md px-2 text-[13px] text-ink-3', collapsed && 'md:justify-center md:px-0')}
                >
                  <item.icon className="size-4 shrink-0" />
                  <span className={cn('flex-1', collapsed && 'md:sr-only')}>{item.label}</span>
                  <span className={cn('text-[10px] uppercase tracking-wide', collapsed && 'md:hidden')}>Planned</span>
                </span>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden border-t border-line p-2 md:block">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className={cn('flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-[13px] text-ink-2 hover:bg-muted hover:text-ink', collapsed && 'justify-center px-0')}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            {!collapsed && 'Collapse'}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center gap-3 border-b border-line bg-surface px-3 md:px-5">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <MenuIcon />
          </Button>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[13px] sm:flex">
            <span className="text-ink-2">{brand.name}</span>
            <span className="text-ink-3">/</span>
            <span className="truncate font-medium text-ink">{title}</span>
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <GlobalSearch />
            <Notifications />
            <ProfileMenu />
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-warning-soft/60 px-3 py-1.5 text-xs text-ink-2 md:px-5">
          <Badge tone="warning">Synthetic data</Badge>
          <span>
            {brand.name} is a fictional brand. Every record in this workspace is demo data, and edits stay in this browser session until accounts and storage ship.
          </span>
          {edited && (
            <Button
              variant="link"
              size="sm"
              className="text-xs"
              onClick={() => {
                resetDemo()
                toast('Demo workspace restored')
              }}
            >
              <RotateCcw className="!size-3" /> Restore original demo data
            </Button>
          )}
        </div>

        <main className="min-w-0 flex-1 px-3 py-5 md:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function BrandSwitcher() {
  const { brand } = useWorkspace()
  return (
    <Menu>
      <MenuTrigger className="flex w-full items-center gap-2 rounded-md border border-line px-2 py-1.5 text-left hover:bg-muted">
        <span className="flex size-6 items-center justify-center rounded bg-muted text-[11px] font-semibold text-ink">GT</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-ink">{brand.name}</span>
          <span className="block truncate text-[11px] text-ink-2">{brand.industry} · Demo brand</span>
        </span>
        <ChevronsUpDown className="size-3.5 text-ink-3" />
      </MenuTrigger>
      <MenuContent align="start" className="w-56">
        <MenuLabel>Brands</MenuLabel>
        <MenuItem>
          <span className="flex size-5 items-center justify-center rounded bg-muted text-[10px] font-semibold">GT</span>
          <span className="flex-1">{brand.name}</span>
          <Check className="!text-accent" />
        </MenuItem>
        <MenuSeparator />
        <MenuItem disabled>
          <Plus /> Add brand
          <span className="ml-auto text-[10px] uppercase tracking-wide text-ink-3">Planned</span>
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

function GlobalSearch() {
  const { posts, campaigns } = useWorkspace()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    const c = campaigns
      .filter((x) => x.name.toLowerCase().includes(term))
      .slice(0, 3)
      .map((x) => ({ kind: 'Campaign' as const, id: x.id, label: x.name, meta: `${x.objective} · ${fmtDate(x.startDate, { month: 'short', day: 'numeric' })} – ${fmtDate(x.endDate, { month: 'short', day: 'numeric' })}` }))
    const p = posts
      .filter((x) => x.title.toLowerCase().includes(term) || x.caption.toLowerCase().includes(term))
      .slice(0, 6)
      .map((x) => ({ kind: 'Post' as const, id: x.id, label: x.title, meta: `${x.platform} · ${x.format} · ${fmtDate(x.publishedAt)}` }))
    return [...c, ...p]
  }, [q, posts, campaigns])

  const go = (r: (typeof results)[number] | undefined) => {
    if (r) navigate(r.kind === 'Post' ? `/app/content?post=${r.id}` : `/app/content?campaign=${r.id}`)
    else if (q.trim()) navigate(`/app/content?q=${encodeURIComponent(q.trim())}`)
    setOpen(false)
    setQ('')
    inputRef.current?.blur()
  }

  return (
    <Popover open={open && q.trim().length > 0} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              } else if (e.key === 'Enter') go(results[active])
              else if (e.key === 'Escape') {
                setOpen(false)
                inputRef.current?.blur()
              }
            }}
            placeholder="Search posts and campaigns"
            aria-label="Search posts and campaigns"
            role="combobox"
            aria-expanded={open && q.trim().length > 0}
            aria-controls="global-search-results"
            className="h-8 w-40 rounded-md border border-line bg-bg pl-8 pr-8 text-[13px] text-ink placeholder:text-ink-3 focus:w-64 focus:border-accent focus:bg-surface focus:outline-none sm:w-56 transition-[width]"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1 text-[10px] text-ink-3 sm:block">/</kbd>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="end"
        className="w-80 p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (e.target === inputRef.current) e.preventDefault()
        }}
      >
        <ul id="global-search-results" role="listbox">
          {results.length === 0 && <li className="px-2 py-3 text-center text-xs text-ink-2">No posts or campaigns match “{q}”.</li>}
          {results.map((r, i) => (
            <li key={r.kind + r.id} role="option" aria-selected={i === active}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={cn('flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left', i === active && 'bg-muted')}
              >
                <Badge tone={r.kind === 'Campaign' ? 'accent' : 'neutral'} className="mt-0.5">
                  {r.kind}
                </Badge>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-ink">{r.label}</span>
                  <span className="block truncate text-[11px] text-ink-2">{r.meta}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

function Notifications() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="border-b border-line px-3 py-2 text-[13px] font-semibold">Notifications</div>
        <EmptyState icon={<Bell />} title="You're all caught up">
          Import results, analysis jobs and memory operations will notify you here.
        </EmptyState>
      </PopoverContent>
    </Popover>
  )
}

function ProfileMenu() {
  const { theme, setTheme } = useTheme()
  const { resetDemo } = useWorkspace()
  const toast = useToast()
  const navigate = useNavigate()
  return (
    <Menu>
      <MenuTrigger className="flex items-center gap-2 rounded-md p-1 hover:bg-muted" aria-label="Account menu">
        <span className="flex size-6 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">DV</span>
      </MenuTrigger>
      <MenuContent className="w-56">
        <div className="px-2 py-1.5">
          <p className="text-[13px] font-medium text-ink">Demo viewer</p>
          <p className="text-xs text-ink-2">Exploring the GlowTheory workspace</p>
        </div>
        <MenuSeparator />
        <MenuItem onSelect={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun /> : <Moon />}
          {theme === 'dark' ? 'Light theme' : 'Dark theme'}
        </MenuItem>
        <MenuItem
          onSelect={() => {
            resetDemo()
            toast('Demo workspace restored')
          }}
        >
          <RotateCcw /> Restore demo data
        </MenuItem>
        <MenuSeparator />
        <MenuItem onSelect={() => navigate('/')}>
          <LogOut /> Exit to website
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
