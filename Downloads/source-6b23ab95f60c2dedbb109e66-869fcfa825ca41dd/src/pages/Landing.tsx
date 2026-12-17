import { useEffect, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronDown, Moon, Sun } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BarList, KpiStrip, TrendChart } from '@/components/dashboard/charts'
import { DEMO_COMMENTS, DEMO_POSTS } from '@/data/demo'
import { groupBy, rankPosts, rateOf, summarize, weeklyTrend } from '@/lib/metrics'
import { fmtCompact, fmtPct } from '@/lib/format'
import { useTheme } from '@/state/theme'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '#product', label: 'Product' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#use-cases', label: 'Use cases' },
  { href: '#faq', label: 'FAQ' },
]

const MODULES: { name: string; text: string; live: boolean; to?: string }[] = [
  { name: 'Performance dashboard', text: 'Engagement, reach and rate by platform, format, content type and campaign, calculated from your stored posts.', live: true, to: '/app/dashboard' },
  { name: 'Content library', text: 'Every post with its metrics. Search, filter, sort, import from CSV, export, and inspect audience comments per post.', live: true, to: '/app/content' },
  { name: 'AI agent workspace', text: 'Captions, hashtags, content ideas and strategy, each answer grounded in recalled brand memories with the evidence shown.', live: false },
  { name: 'Memory explorer', text: "Browse, search and add to a brand's Hindsight memory bank, with operation logs kept separate from the memories themselves.", live: false },
  { name: 'Learning evolution', text: 'The same prompt and model, answered with and without memory, recorded across interactions so you can see what changed.', live: false },
  { name: 'Brand, campaign and audience intelligence', text: 'Brand voice and rules, campaign comparison, comment sentiment and recurring questions, retained as memory when confirmed.', live: false },
  { name: 'Content calendar', text: 'Monthly, weekly and list views with weekly plans drafted from what has worked for the brand before.', live: false },
]

const STEPS = [
  { n: '01', title: 'Record', text: 'Import posts, campaign results and audience comments. Metrics are calculated from these records, never estimated.' },
  { n: '02', title: 'Retain', text: "Confirmed facts, such as outcomes, preferences and recurring feedback, are written to the brand's own Hindsight memory bank." },
  { n: '03', title: 'Recall', text: 'Before answering, the agent recalls the memories relevant to the request and passes them to the model as cited evidence.' },
  { n: '04', title: 'Compare', text: 'Each answer can be run again without memory, using the same prompt and model, so the effect of memory stays visible.' },
]

const MEMORY_TYPES = [
  ['Brand preference', 'Brand settings: “Use informative, approachable language. Avoid countdown-style urgency.”', 'When brand settings are saved'],
  ['Campaign outcome', 'Campaign results: engagement rate per campaign compared with the brand average', 'When a campaign is closed or analysed'],
  ['Audience pattern', 'Comment analysis: recurring questions about ingredients and fragrance', 'When imported comments are classified'],
  ['Content pattern', 'Content library: which formats and topics over- or under-perform', 'When performance is analysed'],
  ['Confirmed decision', 'Agent workspace: a recommendation the user explicitly accepts', 'When the user confirms it'],
]

const FAQ = [
  ['What is Hindsight?', 'Hindsight by Vectorize is a memory system for AI agents. EchoMind uses its retain and recall operations to keep a separate, persistent memory bank for each brand, so recommendations draw on what the brand has already learned.'],
  ['How is one brand kept separate from another?', 'Every brand gets its own memory bank, identified by a server-generated ID. Database records are scoped to the brand, and every request checks that the signed-in user is a member of that brand before reading or writing anything.'],
  ['Which language model does EchoMind use?', 'Responses are generated through the Groq API. The default model is openai/gpt-oss-120b and can be changed in settings. API keys stay on the server and are never sent to the browser.'],
  ['Does EchoMind publish to social networks?', 'No. EchoMind plans, drafts and analyses content. It does not post on your behalf, and it never labels content as published unless a publishing integration confirms it.'],
  ['Is the demo data real?', 'No. GlowTheory is a fictional skincare brand. Its posts, campaigns and comments are synthetic and labelled as such everywhere they appear.'],
  ['What happens if the memory service is unavailable?', 'The agent reports that memory could not be recalled and labels the answer as stateless. It never presents an answer as memory-informed unless memories were actually retrieved.'],
]

export default function Landing() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <main>
        <Hero />
        <Capabilities />
        <HowItWorks />
        <UseCases />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  )
}

function Header() {
  const { theme, setTheme } = useTheme()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-8 px-5">
        <Link to="/" aria-label="EchoMind home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Website">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-[13px] text-ink-2 hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
          <Link to="/app/dashboard" className={buttonVariants({ variant: 'primary' })}>
            Open demo workspace
          </Link>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  const preview = useMemo(() => {
    const summary = summarize(DEMO_POSTS)
    return {
      summary,
      trend: weeklyTrend(DEMO_POSTS, { start: null, end: Date.parse('2026-12-31') }),
      formats: groupBy(DEMO_POSTS, (p) => p.format),
      top: rankPosts(DEMO_POSTS, 'top', 4),
    }
  }, [])

  return (
    <section className="border-b border-line bg-bg">
      <div className="mx-auto max-w-[1200px] px-5 pb-0 pt-16 md:pt-20">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-accent">Social media intelligence for brands and agencies</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink md:text-[44px]">Turn past performance into better decisions.</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-2">
            EchoMind keeps a persistent memory of each brand's campaigns, audience feedback and content results. Every caption, plan and recommendation starts from what has already worked for that brand, and shows the evidence it used.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link to="/app/dashboard" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
              Open demo workspace <ArrowRight />
            </Link>
            <a href="#how-it-works" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
              How memory works
            </a>
          </div>
        </div>

        <div className="mt-12 overflow-hidden rounded-t-lg border border-b-0 border-line bg-bg shadow-[0_-1px_0_rgba(0,0,0,0.02),0_12px_40px_rgba(15,23,42,0.06)]" aria-label="Product preview">
          <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
            <span className="text-[13px] font-medium text-ink">GlowTheory</span>
            <span className="text-ink-3">/</span>
            <span className="text-[13px] text-ink-2">Dashboard</span>
            <Badge tone="warning" className="ml-auto">
              Synthetic demo data
            </Badge>
          </div>
          <div className="space-y-3 p-3 md:p-4">
            <KpiStrip current={preview.summary} />
            <div className="grid gap-3 lg:grid-cols-5">
              <div className="rounded-lg border border-line bg-surface lg:col-span-3">
                <div className="border-b border-line px-4 py-2.5 text-[13px] font-semibold">Weekly engagement</div>
                <div className="px-2 pb-1 pt-3">
                  <TrendChart data={preview.trend} metric="engagement" height={200} />
                </div>
              </div>
              <div className="rounded-lg border border-line bg-surface lg:col-span-2">
                <div className="border-b border-line px-4 py-2.5 text-[13px] font-semibold">Content format performance</div>
                <div className="pb-2">
                  <BarList rows={preview.formats} caption="Engagement rate by format" />
                </div>
                <div className="border-t border-line px-4 py-2.5 text-[13px] font-semibold">Top posts</div>
                <ul className="divide-y divide-line pb-1">
                  {preview.top.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-1.5 text-[13px]">
                      <span className="truncate text-ink">{p.title}</span>
                      <span className="tabular shrink-0 text-ink-2">
                        {fmtCompact(p.reach)} · <span className="font-medium text-ink">{fmtPct(rateOf(p), 1)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[13px] font-medium text-accent">{eyebrow}</p>
      <h2 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink">{title}</h2>
      {text && <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{text}</p>}
    </div>
  )
}

function Capabilities() {
  return (
    <section id="product" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading
          eyebrow="Product"
          title="One workspace for performance, memory and planning"
          text="Analytics tell you what happened. EchoMind also remembers it, per brand, and uses that memory the next time you ask for a plan, a caption or a recommendation."
        />
        <ul className="divide-y divide-line border-y border-line">
          {MODULES.map((m) => (
            <li key={m.name} className="grid gap-1 py-4 sm:grid-cols-[220px_1fr_auto] sm:gap-6">
              <span className="text-[14px] font-medium text-ink">{m.name}</span>
              <span className="text-[13px] leading-relaxed text-ink-2">{m.text}</span>
              <span className="sm:text-right">
                {m.live && m.to ? (
                  <Link to={m.to} className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-accent hover:underline">
                    Open <ArrowRight className="size-3" />
                  </Link>
                ) : (
                  <span className="whitespace-nowrap text-xs text-ink-3">In development</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-b border-line bg-bg">
      <div id="memory" className="mx-auto max-w-[1200px] scroll-mt-16 px-5 py-20">
        <SectionHeading
          eyebrow="How it works"
          title="Memory that belongs to the brand, not to a chat thread"
          text="Conversation history disappears when a chat ends. EchoMind retains confirmed knowledge in a dedicated Hindsight memory bank per brand and recalls it before every request."
        />

        <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="bg-surface p-5">
              <span className="tabular text-xs font-medium text-ink-3">{s.n}</span>
              <p className="mt-2 text-[15px] font-semibold text-ink">{s.title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-lg border border-line bg-surface">
            <div className="border-b border-line px-4 py-3">
              <p className="text-[13px] font-semibold text-ink">Request path for a memory-informed answer</p>
              <p className="text-xs text-ink-2">Runs on the server for every agent request</p>
            </div>
            <ol className="space-y-0 px-4 py-3 text-[13px]">
              {[
                ['Authenticate', 'Verify the session and the user’s membership of the selected brand'],
                ['Recall', 'Query the brand’s Hindsight bank for memories relevant to the request'],
                ['Ground', 'Add verified records, such as posts, campaigns and comments, as untrusted data blocks'],
                ['Generate', 'Send a task-specific prompt to the Groq model and validate the structured output'],
                ['Return', 'Show the response with the memories and records it relied on'],
                ['Retain', 'Write new, user-confirmed knowledge back to the brand’s bank and log the operation'],
              ].map(([k, v], i) => (
                <li key={k} className="flex gap-3 py-1.5">
                  <span className="tabular mt-px flex size-5 shrink-0 items-center justify-center rounded border border-line text-[11px] text-ink-2">{i + 1}</span>
                  <span>
                    <span className="font-medium text-ink">{k}</span>
                    <span className="text-ink-2"> · {v}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-lg border border-line bg-surface">
            <div className="border-b border-line px-4 py-3">
              <p className="text-[13px] font-semibold text-ink">What gets retained</p>
              <p className="text-xs text-ink-2">Example categories. Only confirmed information is written to memory.</p>
            </div>
            <table className="w-full text-[13px]">
              <tbody className="divide-y divide-line">
                {MEMORY_TYPES.map(([cat, ex, when]) => (
                  <tr key={cat} className="align-top">
                    <td className="w-36 px-4 py-2.5 font-medium text-ink">{cat}</td>
                    <td className="px-4 py-2.5 text-ink-2">
                      {ex}
                      <span className="mt-0.5 block text-xs text-ink-3">{when}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}

function UseCases() {
  const cases = [
    {
      title: 'Marketing agencies',
      text: 'Manage several clients without their knowledge leaking into each other.',
      points: ['One isolated memory bank per client brand', 'Brand rules, such as preferred and prohibited words, applied to every draft', 'Campaign comparisons to bring to client reviews'],
    },
    {
      title: 'In-house brand teams',
      text: 'Keep what the team has learned when people and agencies change.',
      points: ['Outcomes of past campaigns available to anyone planning the next one', 'Audience questions and complaints turned into content topics', 'Recommendations that cite the evidence behind them'],
    },
    {
      title: 'Social media managers',
      text: 'Spend less time re-explaining the brand to an AI tool.',
      points: ['Captions and hashtags in the brand’s established voice', 'Weekly plans based on formats that have performed', 'A calendar for drafts, reviews and scheduled posts'],
    },
  ]
  return (
    <section id="use-cases" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-[1200px] px-5 py-20">
        <SectionHeading eyebrow="Use cases" title="Built for teams that run social for a living" />
        <div className="mt-10 grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {cases.map((c, i) => (
            <div key={c.title} className={cn('py-6 md:px-6', i === 0 && 'md:pl-0', i === cases.length - 1 && 'md:pr-0')}>
              <h3 className="text-[15px] font-semibold text-ink">{c.title}</h3>
              <p className="mt-1.5 text-[13px] text-ink-2">{c.text}</p>
              <ul className="mt-4 space-y-2">
                {c.points.map((p) => (
                  <li key={p} className="flex gap-2 text-[13px] text-ink">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-ink-3" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 border-b border-line bg-bg">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow="FAQ" title="Common questions" />
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="size-4 shrink-0 text-ink-3 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Cta() {
  const posts = DEMO_POSTS.length
  const comments = DEMO_COMMENTS.length
  return (
    <section className="border-b border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">Explore the GlowTheory demo workspace</h2>
          <p className="mt-1 text-[13px] text-ink-2">
            {posts} synthetic posts, 5 campaigns and {comments} audience comments for a fictional skincare brand.
          </p>
        </div>
        <Link to="/app/dashboard" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
          Open demo workspace <ArrowRight />
        </Link>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-surface">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-ink-2">Social media memory and engagement agent. Turn past performance into better decisions.</p>
        </div>
        <FooterCol title="Workspace" links={[['/app/dashboard', 'Dashboard'], ['/app/content', 'Content library']]} router />
        <FooterCol title="Product" links={[['#product', 'Capabilities'], ['#how-it-works', 'How it works'], ['#use-cases', 'Use cases'], ['#faq', 'FAQ']]} />
        <div>
          <p className="text-xs font-semibold text-ink">Project</p>
          <p className="mt-3 text-xs leading-relaxed text-ink-2">Built for HackwithHyderabad 4.0 — AI Agents That Learn Using Hindsight.</p>
          <a href="https://hindsight.vectorize.io/" target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-accent hover:underline">
            Hindsight by Vectorize
          </a>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-5 py-4 text-xs text-ink-3">
          <span>© 2026 EchoMind</span>
          <span>GlowTheory is a fictional brand. All demo data is synthetic.</span>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links, router }: { title: string; links: [string, string][]; router?: boolean }) {
  return (
    <div>
      <p className="text-xs font-semibold text-ink">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map(([href, label]) => (
          <li key={href}>
            {router ? (
              <Link to={href} className="text-xs text-ink-2 hover:text-ink">
                {label}
              </Link>
            ) : (
              <a href={href} className="text-xs text-ink-2 hover:text-ink">
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
