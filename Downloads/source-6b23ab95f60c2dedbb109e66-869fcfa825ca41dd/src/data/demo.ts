/**
 * GlowTheory demo workspace — SYNTHETIC DATA.
 *
 * GlowTheory is a fictional skincare brand. Every post, campaign, metric and comment in
 * this file is invented for demonstration and is labelled as synthetic in the UI.
 * This module is the single source of stubbed data for the product surface; a later
 * milestone replaces it with records loaded from the database (see PLAN.md).
 */

export type Platform = 'Instagram' | 'TikTok' | 'LinkedIn' | 'Facebook'
export type ContentFormat = 'Reel' | 'Carousel' | 'Static' | 'Short video'
export type ContentType = 'Educational' | 'Promotional' | 'Product' | 'Community'
export type DataSource = 'Demo dataset' | 'CSV import' | 'Manual entry'
export type Sentiment = 'positive' | 'neutral' | 'negative'

export const PLATFORMS: Platform[] = ['Instagram', 'TikTok', 'LinkedIn', 'Facebook']
export const FORMATS: ContentFormat[] = ['Reel', 'Carousel', 'Static', 'Short video']
export const CONTENT_TYPES: ContentType[] = ['Educational', 'Promotional', 'Product', 'Community']

export interface Brand {
  id: string
  name: string
  industry: string
  website: string
  description: string
  synthetic: boolean
}

export interface Campaign {
  id: string
  name: string
  objective: string
  startDate: string
  endDate: string
}

export interface Post {
  id: string
  title: string
  caption: string
  platform: Platform
  format: ContentFormat
  contentType: ContentType
  publishedAt: string // ISO date (yyyy-mm-dd)
  campaignId: string | null
  likes: number
  comments: number
  shares: number
  saves: number
  reach: number
  impressions: number
  source: DataSource
}

export interface AudienceComment {
  id: string
  postId: string
  author: string
  text: string
  postedAt: string
  /** Label shipped with the synthetic dataset. LLM classification replaces it later. */
  sentiment: Sentiment
  theme: string
}

export const DEMO_BRAND: Brand = {
  id: 'brand_glowtheory_demo',
  name: 'GlowTheory',
  industry: 'Skincare',
  website: 'glowtheory.example',
  description:
    'Science-led skincare for sensitive skin. Fictional brand used for the EchoMind demo workspace.',
  synthetic: true,
}

export const DEMO_CAMPAIGNS: Campaign[] = [
  { id: 'cmp_barrier', name: 'Barrier Basics', objective: 'Awareness', startDate: '2026-07-01', endDate: '2026-07-31' },
  { id: 'cmp_summer', name: 'Summer Glow Sale', objective: 'Conversions', startDate: '2026-08-01', endDate: '2026-08-20' },
  { id: 'cmp_decoded', name: 'Ingredient Decoded', objective: 'Education', startDate: '2026-09-01', endDate: '2026-10-08' },
  { id: 'cmp_fragfree', name: 'Fragrance-Free Launch', objective: 'Product launch', startDate: '2026-10-09', endDate: '2026-11-02' },
  { id: 'cmp_holiday', name: 'Holiday Gift Sets', objective: 'Conversions', startDate: '2026-11-10', endDate: '2026-12-08' },
]

type Seed = [
  date: string,
  title: string,
  caption: string,
  platform: Platform,
  format: ContentFormat,
  type: ContentType,
  campaignId: string | null,
  reach: number,
  rate: number,
]

// Reach and an engagement rate per post; interaction counts are split from those
// below so that every metric stays internally consistent.
const SEEDS: Seed[] = [
  ['2026-07-02', 'What your skin barrier actually does', 'Your barrier is the layer that keeps water in and irritants out. Here is how it works and why it gets compromised.', 'Instagram', 'Reel', 'Educational', 'cmp_barrier', 48200, 0.071],
  ['2026-07-06', 'Barrier repair routine in 3 steps', 'Cleanse gently, replenish lipids, protect. Swipe for the routine our formulators use themselves.', 'Instagram', 'Carousel', 'Educational', 'cmp_barrier', 31500, 0.064],
  ['2026-07-10', 'Ceramide Cream — now in 50ml', 'Our Ceramide Cream is now available in a 50ml size. Same formula, easier to travel with.', 'Instagram', 'Static', 'Product', 'cmp_barrier', 18400, 0.027],
  ['2026-07-15', 'Over-exfoliation: 5 warning signs', 'Tightness, stinging, shine without oil. Five signs you are exfoliating more than your skin can handle.', 'TikTok', 'Short video', 'Educational', 'cmp_barrier', 62300, 0.058],
  ['2026-07-19', 'Dermatologist Q&A recap', 'We asked a consulting dermatologist the questions you sent us most often. Here are the answers.', 'LinkedIn', 'Carousel', 'Educational', null, 9200, 0.041],
  ['2026-07-24', 'Barrier Basics: your questions answered', 'Can oily skin have a damaged barrier? Do you need a separate barrier serum? We answer your top questions.', 'Instagram', 'Reel', 'Educational', 'cmp_barrier', 39800, 0.066],
  ['2026-08-01', 'Summer Glow Sale — 30% off everything', 'SALE IS LIVE!!! 30% off EVERYTHING. Stock up now before it is gone!', 'Instagram', 'Static', 'Promotional', 'cmp_summer', 22100, 0.019],
  ['2026-08-03', 'Last chance: prices drop tonight', 'You will regret missing this. Prices drop tonight only. Tap the link NOW.', 'Instagram', 'Reel', 'Promotional', 'cmp_summer', 27400, 0.022],
  ['2026-08-06', "Don't miss out — sale ends Sunday", 'Everyone is buying. Do not be the one who misses out. Sale ends Sunday.', 'Facebook', 'Static', 'Promotional', 'cmp_summer', 14800, 0.012],
  ['2026-08-09', 'SPF reapplication, explained', 'How often should you reapply sunscreen, and how do you do it over makeup? A practical guide.', 'Instagram', 'Reel', 'Educational', null, 51200, 0.069],
  ['2026-08-12', 'Bundle & save: summer kit', 'Cleanser, serum and SPF in one kit, priced below the individual products.', 'Instagram', 'Carousel', 'Promotional', 'cmp_summer', 19600, 0.024],
  ['2026-08-18', 'Flash deal: buy 2 get 1', 'FLASH DEAL. Buy 2, get 1 free. 48 hours only. Go go go!', 'TikTok', 'Short video', 'Promotional', 'cmp_summer', 33900, 0.017],
  ['2026-08-25', 'Behind the lab: how we test', 'A look inside stability and patch testing before any GlowTheory product ships.', 'Instagram', 'Reel', 'Community', null, 28700, 0.048],
  ['2026-09-02', 'Niacinamide: what 5% really means', 'Is more niacinamide better? What the concentration on the label means for your skin.', 'Instagram', 'Reel', 'Educational', 'cmp_decoded', 58900, 0.082],
  ['2026-09-07', 'Ingredient Decoded: hyaluronic acid', 'Molecular weight, humectancy and why hyaluronic acid can feel tight in dry climates.', 'Instagram', 'Carousel', 'Educational', 'cmp_decoded', 42600, 0.074],
  ['2026-09-12', 'Can you mix retinol and vitamin C?', 'The short answer, the long answer, and a routine that keeps both without irritation.', 'TikTok', 'Short video', 'Educational', 'cmp_decoded', 71400, 0.063],
  ['2026-09-18', 'Reading an INCI list in 60 seconds', 'Ingredient lists are ordered by concentration until 1%. Here is how to read one quickly.', 'Instagram', 'Reel', 'Educational', 'cmp_decoded', 54800, 0.079],
  ['2026-09-23', 'Azelaic acid myths', 'It is not only for acne. Four common misconceptions about azelaic acid.', 'Instagram', 'Carousel', 'Educational', 'cmp_decoded', 36200, 0.068],
  ['2026-09-29', 'Formulation notes for professionals', 'How we balance pH and preservative systems in fragrance-free formulas. Notes for estheticians.', 'LinkedIn', 'Static', 'Educational', 'cmp_decoded', 8600, 0.036],
  ['2026-10-04', 'Peptides vs. retinoids', 'Both support firmness, through different mechanisms. Which one suits your routine?', 'Instagram', 'Reel', 'Educational', 'cmp_decoded', 49700, 0.077],
  ['2026-10-10', 'Why we went fragrance-free', 'You asked about fragrance in almost every comment thread. Here is why our range is now fragrance-free.', 'Instagram', 'Carousel', 'Product', 'cmp_fragfree', 40100, 0.061],
  ['2026-10-14', 'Fragrance-Free Gel Cleanser is here', 'A low-foam gel cleanser with no added fragrance or essential oils. Full ingredient list in the carousel.', 'Instagram', 'Static', 'Product', 'cmp_fragfree', 24300, 0.031],
  ['2026-10-18', 'Sensitive skin: what fragrance does', 'Why fragrance is one of the most common triggers for sensitive skin, and how to spot it on a label.', 'Instagram', 'Reel', 'Educational', 'cmp_fragfree', 52600, 0.073],
  ['2026-10-24', 'Shop the launch — limited stock!', 'LIMITED STOCK. Get the new cleanser before it sells out!!!', 'Facebook', 'Static', 'Promotional', 'cmp_fragfree', 12900, 0.014],
  ['2026-10-30', 'Patch testing, step by step', 'How to patch test a new product properly: where, how long, and what counts as a reaction.', 'TikTok', 'Short video', 'Educational', 'cmp_fragfree', 44800, 0.057],
  ['2026-11-05', 'Customer routines: real skin, no filter', 'Five customers share their morning routines and what changed for their skin.', 'Instagram', 'Carousel', 'Community', null, 30200, 0.052],
  ['2026-11-12', 'Holiday Gift Sets are live', 'Three gift sets built around skin concerns, each in recyclable packaging.', 'Instagram', 'Static', 'Promotional', 'cmp_holiday', 21800, 0.021],
  ['2026-11-18', 'Gift guide: by skin concern', 'Dry, sensitive or breakout-prone? Match the gift set to the person, with ingredient notes for each.', 'Instagram', 'Carousel', 'Educational', 'cmp_holiday', 33500, 0.059],
  ['2026-11-24', 'Black Friday: biggest sale ever', 'BIGGEST SALE EVER!!! Everything must go. Shop now!!!', 'Instagram', 'Reel', 'Promotional', 'cmp_holiday', 29800, 0.02],
  ['2026-11-28', 'Hurry — 40% off ends at midnight', 'HURRY. 40% off ends at midnight. Do not wait!', 'TikTok', 'Short video', 'Promotional', 'cmp_holiday', 26100, 0.015],
  ['2026-12-04', "Winter dryness: what's in your moisturiser", 'Occlusives, emollients and humectants: what each does and what your winter moisturiser needs.', 'Instagram', 'Reel', 'Educational', 'cmp_holiday', 47300, 0.075],
  ['2026-12-10', 'Ceramides in winter skincare', 'Why ceramides matter more when the air is dry, and how to layer them with what you already use.', 'Instagram', 'Carousel', 'Educational', null, 35900, 0.067],
  ['2026-12-12', 'Team picks: our year in skincare', 'Our formulation and support teams share the products and questions that defined their year.', 'LinkedIn', 'Carousel', 'Community', null, 7900, 0.039],
]

// Format-specific split of interactions. Carousels attract saves, short video attracts shares.
const SPLIT: Record<ContentFormat, { likes: number; comments: number; shares: number; saves: number; impressions: number }> = {
  Reel: { likes: 0.68, comments: 0.08, shares: 0.11, saves: 0.13, impressions: 1.42 },
  Carousel: { likes: 0.58, comments: 0.07, shares: 0.08, saves: 0.27, impressions: 1.61 },
  Static: { likes: 0.79, comments: 0.09, shares: 0.04, saves: 0.08, impressions: 1.28 },
  'Short video': { likes: 0.7, comments: 0.07, shares: 0.17, saves: 0.06, impressions: 1.55 },
}

export const DEMO_POSTS: Post[] = SEEDS.map((s, i) => {
  const [date, title, caption, platform, format, contentType, campaignId, reach, rate] = s
  const total = Math.round(reach * rate)
  const sp = SPLIT[format]
  const comments = Math.round(total * sp.comments)
  const shares = Math.round(total * sp.shares)
  const saves = Math.round(total * sp.saves)
  const likes = total - comments - shares - saves
  return {
    id: `post_${String(i + 1).padStart(3, '0')}`,
    title,
    caption,
    platform,
    format,
    contentType,
    publishedAt: date,
    campaignId,
    likes,
    comments,
    shares,
    saves,
    reach,
    impressions: Math.round(reach * sp.impressions),
    source: 'Demo dataset',
  }
})

type CommentSeed = [postIndex: number, author: string, text: string, sentiment: Sentiment, theme: string]

const COMMENT_SEEDS: CommentSeed[] = [
  [1, 'mira.skinnotes', 'Finally someone explains this without trying to sell me ten products.', 'positive', 'Educational value'],
  [1, 'dev_patel_22', 'Does the Ceramide Cream have any fragrance in it?', 'neutral', 'Fragrance question'],
  [1, 'skin_by_lena', 'Saved. This is the clearest barrier explanation I have seen.', 'positive', 'Educational value'],
  [2, 'arjun.k', 'What concentration of ceramides is in step two?', 'neutral', 'Ingredient question'],
  [2, 'nadia_routine', 'Tried this for two weeks and my cheeks stopped stinging.', 'positive', 'Product results'],
  [3, 'tess.writes', 'Please make a fragrance-free version, the scent is too strong for me.', 'negative', 'Fragrance complaint'],
  [3, 'omar_h', 'Is the 50ml size cheaper per ml?', 'neutral', 'Pricing question'],
  [4, 'priya.glow', 'Number three is me. Stopping my acid toner now.', 'positive', 'Educational value'],
  [4, 'calm_skin_club', 'Can you do one on over-using retinol too?', 'neutral', 'Content request'],
  [4, 'jun.lee', 'This is so useful, sending to my sister.', 'positive', 'Educational value'],
  [5, 'esthetician_ro', 'Great summary. Would love the sources for the second slide.', 'positive', 'Educational value'],
  [6, 'sana_m', 'Can oily skin use the barrier cream in summer?', 'neutral', 'Ingredient question'],
  [6, 'kavya.routines', 'Love that you answered actual questions from comments.', 'positive', 'Educational value'],
  [7, 'ben_t', 'All caps and exclamation marks... feels like spam.', 'negative', 'Promotional tone'],
  [7, 'rhea.s', 'Is the sale on the fragrance-free items too?', 'neutral', 'Pricing question'],
  [8, 'lauren.k', 'The pressure tactics are a turn-off. I prefer your educational posts.', 'negative', 'Promotional tone'],
  [8, 'mo.ali', 'Unfollowing if every post is a countdown.', 'negative', 'Promotional tone'],
  [9, 'grace_h', 'This does not sound like you.', 'negative', 'Promotional tone'],
  [9, 'nora.p', 'Shipping took 12 days last time, will it be faster during the sale?', 'negative', 'Shipping complaint'],
  [10, 'aditi.spf', 'The tip about reapplying over makeup changed my routine.', 'positive', 'Educational value'],
  [10, 'chris_w', 'What is the filter in your SPF? Mineral or chemical?', 'neutral', 'Ingredient question'],
  [10, 'yara.skin', 'More of this please. Practical and calm.', 'positive', 'Educational value'],
  [11, 'eli.m', 'Is the serum in the kit the same as the full-size one?', 'neutral', 'Ingredient question'],
  [12, 'hana.r', 'Go go go? Please stop yelling at me.', 'negative', 'Promotional tone'],
  [12, 'tom.b', 'Does the deal apply to the cleanser?', 'neutral', 'Pricing question'],
  [13, 'skeptic.sam', 'Really appreciate seeing the testing process.', 'positive', 'Transparency'],
  [13, 'lab_rat_lu', 'Do you test on animals at any stage?', 'neutral', 'Ethics question'],
  [14, 'meera.n', 'I always wondered if 10% was better. Thank you for this.', 'positive', 'Educational value'],
  [14, 'jacob.s', 'Is your niacinamide serum fragrance-free?', 'neutral', 'Fragrance question'],
  [14, 'ivy.glow', 'This is why I follow you. No hype, just facts.', 'positive', 'Educational value'],
  [14, 'zainab.k', 'Could you do azelaic acid next?', 'neutral', 'Content request'],
  [15, 'ritu.d', 'The dry-climate tip explains so much about my skin.', 'positive', 'Educational value'],
  [15, 'leo.f', 'What molecular weights do you use in your serum?', 'neutral', 'Ingredient question'],
  [16, 'ana.v', 'Finally a straight answer on this.', 'positive', 'Educational value'],
  [16, 'k.morgan', 'Which vitamin C derivative do you recommend for sensitive skin?', 'neutral', 'Ingredient question'],
  [16, 'samir.t', 'Would love a printable routine for this.', 'neutral', 'Content request'],
  [17, 'leila.reads', 'I just read the back of my moisturiser and learned so much.', 'positive', 'Educational value'],
  [17, 'max.p', 'Where does fragrance usually sit on the list?', 'neutral', 'Fragrance question'],
  [17, 'ola.n', 'Please make this a series!', 'positive', 'Content request'],
  [18, 'divya.s', 'I had no idea azelaic acid helps with redness.', 'positive', 'Educational value'],
  [19, 'clinic_rk', 'Useful notes. Would you share preservative choices in detail?', 'positive', 'Educational value'],
  [20, 'tara.b', 'Can I use peptides and retinol together?', 'neutral', 'Ingredient question'],
  [20, 'nik.o', 'Clear and calm explanation, thank you.', 'positive', 'Educational value'],
  [21, 'tess.writes', 'You listened! Thank you for going fragrance-free.', 'positive', 'Fragrance praise'],
  [21, 'hira.m', 'Will the old scented versions be discontinued?', 'neutral', 'Product question'],
  [21, 'sensitive.sid', 'This is the reason I will buy from you again.', 'positive', 'Fragrance praise'],
  [22, 'paula.r', 'Is there any essential oil in it? Some brands hide it.', 'neutral', 'Fragrance question'],
  [22, 'gaurav.s', 'Price is higher than I expected for a cleanser.', 'negative', 'Pricing complaint'],
  [23, 'amy.c', 'I never connected fragrance to my redness. Mind blown.', 'positive', 'Educational value'],
  [23, 'farah.j', 'Can you list other common irritants too?', 'neutral', 'Content request'],
  [24, 'olu.a', 'Limited stock posts feel manipulative.', 'negative', 'Promotional tone'],
  [24, 'deepa.n', 'Order arrived damaged, still waiting for a reply from support.', 'negative', 'Support complaint'],
  [25, 'jess.l', 'I had been patch testing on my wrist, good to know the jawline is better.', 'positive', 'Educational value'],
  [26, 'r.iyer', 'Love seeing real skin. More of this.', 'positive', 'Community'],
  [26, 'sofia.m', 'What moisturiser is the second person using?', 'neutral', 'Product question'],
  [27, 'mark.e', 'Do the gift sets come with full ingredient lists?', 'neutral', 'Ingredient question'],
  [27, 'beth.o', 'Would buy if there was a smaller travel set.', 'neutral', 'Product request'],
  [28, 'ishaan.v', 'The by-concern breakdown made shopping for my mum easy.', 'positive', 'Educational value'],
  [28, 'clara.n', 'Are the gift sets fragrance-free as well?', 'neutral', 'Fragrance question'],
  [29, 'harper.q', 'Biggest sale ever? You said that in August.', 'negative', 'Promotional tone'],
  [29, 'rohan.d', 'Is shipping included during the sale?', 'neutral', 'Shipping question'],
  [30, 'emi.t', 'Feels pushy. Not the GlowTheory I follow.', 'negative', 'Promotional tone'],
  [30, 'adam.g', 'Website crashed at checkout twice.', 'negative', 'Checkout complaint'],
  [31, 'noor.s', 'The occlusive vs humectant explanation finally clicked.', 'positive', 'Educational value'],
  [31, 'vik.r', 'What percentage of ceramides is in your winter cream?', 'neutral', 'Ingredient question'],
  [31, 'lisa.b', 'This is the content I come here for.', 'positive', 'Educational value'],
  [32, 'aarav.m', 'Can I layer ceramides over vitamin C in the morning?', 'neutral', 'Ingredient question'],
  [32, 'june.k', 'Would love a winter routine for very dry skin.', 'neutral', 'Content request'],
  [33, 'pm.selena', 'Nice to see the team behind the products.', 'positive', 'Community'],
]

export const DEMO_COMMENTS: AudienceComment[] = COMMENT_SEEDS.map(([postIndex, author, text, sentiment, theme], i) => {
  const post = DEMO_POSTS[postIndex - 1]
  const d = new Date(post.publishedAt + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + (i % 3))
  return {
    id: `cmt_${String(i + 1).padStart(3, '0')}`,
    postId: post.id,
    author,
    text,
    postedAt: d.toISOString().slice(0, 10),
    sentiment,
    theme,
  }
})
