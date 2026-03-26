# Real Data Strategy for Answer Engine

## The Core Problem
You need fresh, accurate product data at scale — pricing, features, pros/cons — without manual research for every page.

## Recommended Architecture: 3-Layer Pipeline

### Layer 1: Source Aggregation (Automated)
```
Keywords → Multi-Source Fetch → Raw Data Cache
```

**Sources (in priority order):**

1. **G2/Capterra Scraping** (Primary)
   - Product names, ratings, review counts
   - Feature lists (structured data)
   - Pricing tiers (when displayed)
   - Pros/cons from reviews (sentiment analysis)

2. **Official Product Sites** (Secondary)
   - Pricing pages (scraped)
   - Feature lists
   - Use cases/positioning

3. **AI Enrichment** (Gap-filling)
   - Claude generates pros/cons from feature lists
   - "Best for" categorization
   - Competitive positioning
   - **This is NOT fake data** — it's structured synthesis of real research

### Layer 2: Data Enrichment & Validation
```
Raw Data → AI Structuring → Human Review Queue → Published JSON
```

**Quality gates:**
- Minimum 3 sources per product (for confidence)
- Pricing must be from official site (not estimates)
- Feature claims must be verifiable
- Confidence score threshold (auto-publish vs. human review)

### Layer 3: Publishing & SEO
```
Validated Data → JSON Generation → Next.js SSG → Sitemap Update
```

## Implementation Priority

### Phase 1: MVP (This Week)
- Manual research → JSON for top 100 keywords
- AI assistant to structure your notes into the JSON format
- This gives you **real, high-quality seed content**

### Phase 2: Semi-Automated (Next Week)
- Build G2/Capterra scrapers for top categories
- AI enrichment for pros/cons you didn't capture
- You review before publish (30min/day for 10 pages)

### Phase 3: Full Automation (Month 2)
- Auto-scrape weekly for price updates
- AI detects new products in categories
- Auto-generate new comparison pages
- Human review queue for new products only

## SEO Content Strategy

### What Google Wants (And You Can Automate)

1. **Freshness** — Update pricing quarterly
2. **Depth** — 50+ comparison points per category
3. **Structured Data** — Schema.org Product markup (already in your code)
4. **Internal Linking** — Auto-link related comparisons (already implemented)
5. **Unique Angles** — "Best for [specific use case]" pages

### Content Differentiation (Not Just "Best X")

Instead of generic "Best CRM Software":
- "Best CRM for Real Estate Agents" (niche-specific)
- "Best Free CRM for Startups" (price-constraint)
- "Best CRM with Built-in Email Marketing" (feature-combo)

**This is your moat** — big sites won't create 500 niche-specific pages.

## Revenue Model Alignment

### Affiliate Integration Points

1. **Primary CTAs** — "Visit Site" buttons → affiliate links
2. **Comparison Table** — "Get Best Price" → affiliate link
3. **Final Verdict** — "Our Pick" → highest-converting affiliate
4. **Related Pages** — Cross-sell complementary tools

### Data Quality = Conversion Rate

- **Accurate pricing** → trust → clicks
- **Honest pros/cons** → credibility → return visits
- **Specific use case matching** → relevance → conversions

## Technical Implementation

### File Structure
```
/data
  /raw        # Scraped raw data (gitignored)
  /reviewed   # Human-reviewed content
  /published  # Live site data (what Next.js reads)
/scripts
  /scrape     # G2, Capterra scrapers
  /enrich     # AI enrichment pipeline
  /publish    # Move reviewed → published
```

### Daily Workflow (After Automation)
```
1. Scrapers run overnight → /data/raw
2. AI enrichment → confidence scoring
3. High-confidence items → auto-publish
4. Low-confidence items → your review queue
5. Build → Deploy → Index in Google
```

## Competitive Advantage

**Why this beats G2/Capterra directly:**
1. **Speed** — SSG loads in 39ms vs. their 3-5s
2. **Focus** — No signup walls, no pay-to-play
3. **Niche depth** — 500 specific pages vs. their 50 general ones
4. **SEO-first** — Built for search intent, not browse

**Why this beats Wirecutter/review sites:**
1. **Scale** — 1000s of pages vs. their 100s
2. **Freshness** — Auto-updated pricing vs. manual reviews
3. **Specificity** — Software tools vs. physical products

## Next Steps

1. **Pick 10 keywords** in a category you know well
2. **Manually research** → fill JSON files
3. **Ship those 10 pages** → get indexed by Google
4. **Build scraper** for that category
5. **Scale** to 100 → 1000 pages

The data is the product. Start with quality, automate the scale.
