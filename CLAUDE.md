# Audacious Project

## gstack

Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.

Available skills: /office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review,
/design-consultation, /review, /ship, /land-and-deploy, /canary, /benchmark, /browse,
/qa, /qa-only, /design-review, /setup-browser-cookies, /setup-deploy, /retro,
/investigate, /document-release, /codex, /cso, /autoplan, /careful, /freeze, /guard,
/unfreeze, /gstack-upgrade.

If gstack skills aren't working, run: cd .claude/skills/gstack && ./setup

## Project

This is the most audacious thing yet to be built.

## Deploy Configuration (configured by /setup-deploy)
- Platform: Vercel
- Production URL: https://answer-engine.vercel.app (configure after first deploy)
- Deploy workflow: Auto-deploy on push to main via Vercel Git integration
- Deploy status command: HTTP health check
- Merge method: squash
- Project type: web app (Next.js static export)
- Post-deploy health check: https://answer-engine.vercel.app

### Custom deploy hooks
- Pre-merge: npm run build
- Deploy trigger: Automatic on push to main
- Deploy status: Poll production URL
- Health check: Check 200 response from homepage
