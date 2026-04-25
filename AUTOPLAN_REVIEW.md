# SparkCompare Autoplan Review
**Date:** 2026-04-14  
**Branch:** gstack-improvements  
**Goal:** Make money at scale from affiliate product comparisons

## Phase 1: CEO Review (Strategy & Scope)

### Product Premise Analysis

**What SparkCompare Does:**
- SEO-first affiliate product comparison platform
- Targets US buyers searching "best X under $Y 2026"
- Monetized via Amazon Associates (4-10% commission) and ShareASale
- Admin dashboard for creating comparison pages from keywords + ASINs
- Click tracking and analytics for optimization

**Target Market:**
- High-intent buyers at decision point
- SEO traffic from long-tail keywords
- Recurring revenue from evergreen product categories

**Monetization Model:**
- Amazon Associates: Up to 10% on qualifying purchases
- ShareASale: Merchant-specific commissions
- Scales with content volume (more comparisons = more traffic = more revenue)

### Scope Decisions (Auto-Decided)

| Decision | Choice | Principle | Rationale |
|----------|--------|-----------|-----------|
| Mode Selection | SCOPE EXPANSION | P1 (Completeness) | User wants to "make money at scale" - need aggressive expansion |
| Admin Dashboard | Keep core, expand automation | P2 (Boil Lake) | Critical for scaling content production |
| SEO Features | Full implementation | P1 (Completeness) | SEO is the acquisition channel |
| Affiliate Tracking | Full click attribution | P1 (Completeness) | Required to optimize monetization |
| Price Automation | Include in scope | P1 (Completeness) | Keeps content fresh, improves SEO |
| Multi-language | Defer to v2 | P3 (Pragmatic) | Focus on US market first for speed-to-revenue |
| Mobile App | Defer to v2 | P3 (Pragmatic) | Web-first for SEO traffic |

### Strategic Recommendations

**To maximize revenue:**
1. **Content Velocity:** Target 50+ comparisons in first month
2. **Keyword Strategy:** Focus on "best [product] under [price]" patterns (high buyer intent)
3. **Category Expansion:** Start with electronics (high commission), expand to home/kitchen
4. **Email Capture:** Add newsletter for retargeting (increases LTV)
5. **A/B Testing:** Test different CTA placements for click-through optimization

**Competitive Advantage:**
- Real-time pricing via Amazon API
- Clean, fast UI (better UX than legacy comparison sites)
- Programmatic content generation at scale

### NOT in Scope (Deferred)

| Item | Reason | Priority for v2 |
|------|--------|-----------------|
| User reviews/ratings | Complex moderation, legal risk | Medium |
| Price alert emails | Requires email infrastructure | High |
| Mobile native apps | Web-first strategy | Low |
| AI-generated content | Risk of Google penalty | Low |
| Social features | No clear monetization | Low |
| Multi-currency | US-first launch | Medium |

### Dream State Delta

**Current:** Basic comparison platform with manual admin workflows
**This Plan:** Automated content pipeline, real-time pricing, click tracking
**12-Month Ideal:** 500+ comparison pages, $10K+ MRR from affiliate commissions, automated price monitoring, email retargeting system

---

## Phase 2: Design Review (UI/UX)

### Design Dimensions Scored

| Dimension | Score | Issues | Fix |
|-----------|-------|--------|-----|
| Information Hierarchy | 7/10 | CTA placement not optimized for clicks | Move primary CTA above fold |
| Visual Consistency | 8/10 | Good use of shadcn/ui | - |
| Interaction States | 6/10 | Loading states not specified | Add skeleton loaders |
| Accessibility | 5/10 | Missing ARIA labels, focus states | Add full a11y support |
| Mobile Experience | 7/10 | Sticky CTA good, table needs horizontal scroll | Optimize comparison table |
| Trust Signals | 6/10 | Disclosure present but could be more prominent | Move above fold |
| Conversion Optimization | 6/10 | Affiliate CTAs need A/B testing framework | Add click tracking + analytics |

### Design Auto-Decisions

| Decision | Choice | Principle |
|----------|--------|-----------|
| CTA Color | High-contrast orange/red | P5 (Explicit) - Increases CTR |
| Table Layout | Sticky first column | P1 (Completeness) - Better mobile UX |
| Disclosure Position | Above comparison table | P5 (Explicit) - Compliance + trust |
| Loading States | Skeleton screens | P1 (Completeness) - Perceived performance |
| Empty States | Curated fallback content | P1 (Completeness) - No dead ends |

---

## Phase 3: Engineering Review

### Architecture Assessment

**Tech Stack:**
- Next.js 16 (App Router) - Good for SEO/SSR
- TypeScript - Type safety
- Tailwind CSS - Rapid styling
- Supabase PostgreSQL - Database + Auth
- Upstash Redis - Caching
- Vercel - Hosting/Edge

**Strengths:**
- SEO-first architecture with static generation
- Clean separation of concerns
- Proper TypeScript types
- Caching strategy in place

**Concerns:**
- No automated testing framework
- Missing error boundaries
- No rate limiting on API routes
- No backup strategy for Supabase

### Security Review

| Component | Risk | Mitigation |
|-----------|------|------------|
| Affiliate click API | Abuse/fake clicks | Rate limiting + IP tracking |
| Admin dashboard | Unauthorized access | Row-level security + auth |
| Amazon API keys | Exposure | Environment variables + rotation |
| User data (clicks) | GDPR/privacy | Anonymize IPs, disclosure |

### Test Coverage Gap Analysis

**Missing Tests:**
- Unit tests for affiliate link generation
- Integration tests for API routes
- E2E tests for critical user flows
- Load testing for database queries

**Auto-Decision:** Add Vitest + Playwright testing framework (P1 - Completeness)

### Performance Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Large comparison pages | Slow TTFB | ISR + caching |
| Database N+1 queries | Slow API | Batch queries |
| Unoptimized images | LCP issues | Next.js Image + WebP |
| No CDN | Global latency | Vercel Edge |

---

## Decision Audit Trail

| # | Phase | Decision | Principle | Rationale |
|---|-------|----------|-----------|------------|
| 1 | CEO | SCOPE EXPANSION | P1 | Maximize revenue potential |
| 2 | CEO | Defer mobile app | P3 | Web-first for SEO |
| 3 | CEO | Include automation | P2 | In blast radius |
| 4 | Design | Orange CTAs | P5 | Conversion optimization |
| 5 | Design | Add skeletons | P1 | UX completeness |
| 6 | Eng | Add testing | P1 | Coverage required |
| 7 | Eng | Rate limit APIs | P2 | Security completeness |
| 8 | Eng | Keep existing stack | P4 | No DRY violations |

---

## Implementation Priority (Revenue-Focused)

### Week 1: Launch Blockers
- [ ] Fix any build errors
- [ ] Add error boundaries
- [ ] Verify affiliate link generation
- [ ] Test click tracking end-to-end

### Week 2-3: Content Velocity
- [ ] Create 20+ comparison pages
- [ ] Optimize SEO metadata
- [ ] Submit sitemap to Google

### Week 4: Monetization Optimization
- [ ] A/B test CTA placements
- [ ] Add email capture
- [ ] Set up analytics dashboard

### Month 2: Scale
- [ ] Target 100+ comparisons
- [ ] Add price automation
- [ ] Expand to new categories

---

## Final Verdict

**Status:** APPROVED for implementation with scope expansion

**Confidence:** 8/10 - Strong monetization model, proven affiliate playbook

**Expected Outcome:** With 100 comparison pages and 10K monthly visitors, expect $500-2000/month in affiliate commissions within 3 months.

**Next Steps:**
1. Run `/qa` to test and fix bugs
2. Run `/ship` to create PR and deploy
3. Set up Supabase + seed data
4. Start content production
