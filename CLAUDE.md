# Project: Swarups NXT marketing website (swarupsnxt.com)

## What this is
Marketing site for Swarups NXT, positioned (Nov 2026) around high-volume omnichannel messaging plus
AI, for SMBs and enterprises of any industry, pan-India. Product priority: bulk WhatsApp & RCS,
enterprise SMS & OTP, AI voice agents, AI chatbots, voice blast, social media bots, SaaS
automation, AI contact center (CCaaS), omnichannel bots.
Originally generated with Google Gemini / AI Studio. Hosted on Cloudflare Pages, auto-deployed
from GitHub (main = production; other branches = preview deployments).

Phase-by-phase upgrade prompts live in `docs/PROMPTS.md`. Paste them one at a time; they are not
standing instructions. They predate the enquiry form: where they say "no contact form", this
file wins.

## Project facts
- Business WhatsApp: 917550007208
- Business email: hello@swarupsnxt.com
- Privacy grievance email: grievance@swarupsnxt.com (Privacy Policy contact)
- Support hours: 10:00 AM – 6:00 PM IST, Monday to Friday (`CONTACT.supportHours`)
- Business phone for calls: +91 7550007208
- Social profiles (LinkedIn, Instagram, Facebook, YouTube, Google Maps): `SOCIAL_PROFILES` in
  `constants.tsx` (footer icons + Organization `sameAs`), also listed in `public/llms.txt`.
- Book a demo: links to the on-page Contact section (`#contact`), which has an enquiry form
  (name, phone, optional email/company/product/message, consent) plus WhatsApp, Call and Email.
  "Book a demo" links carry `data-book-demo` and open the same form in a popup (`App.tsx`).
  Form leads go to Zoho CRM Free (India DC) via `functions/api/lead.ts`; setup: `SETUP-ZOHO.md`.
  No external booking tool; don't add one, or change the form fields, without asking.
- Business model: integration partner and reseller; platforms may be white-labelled under our
  or the client's brand. The Terms of Service cover this; keep site copy consistent with it.
- Languages (chatbot and voice demo): English (Indian) + all major Indian languages:
  Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia.
- Canonical domain: https://swarupsnxt.com (non-www)
- Company name: "Swarups NXT" (use everywhere, including legal/footer and structured data).
- Positioning: integration partner. We set up, customise and support leading AI platforms for
  each business. Do not claim proprietary/own-built AI technology.
- Integrations: none claimed. Show channels (phone, WhatsApp, website chat, Instagram, Facebook),
  not third-party tool logos, until the owner confirms a specific integration.
- Typical setup time: "a few weeks", depending on scope.
- Pricing model (no figures, ever): no fixed plans; custom quote by volume per channel: per message
  for WhatsApp/RCS and SMS, per seat for CCaaS (`PRICING_MODEL` in `constants.tsx`, `#pricing`).
- SMS: we help set up DLT sender IDs/templates, but registrations are the client's. Don't claim
  "DLT compliant", "DPDP compliant", data localisation or uptime percentages (hard rules 1 and 3);
  the client duties for DLT and WhatsApp opt-in are in the Terms.
- Product language coverage: "English and common Indian languages" (confirmed per product/channel).
- Human handover follows the workflow agreed with each client. Data handling and pilots depend
  on each use case (agreed before go-live). Don't promise specifics beyond this.

## Tech stack
- React 19 + TypeScript, built with Vite 6 (output: `dist/`)
- Tailwind CSS v3, compiled at build time (`tailwind.config.js`, `postcss.config.js`,
  global styles in `index.css`). Font Awesome and Google Fonts (Inter, Suez One) load from
  CDNs in `index.html`.
- Pre-rendered at build time: `npm run build` = client build + SSR build of
  `entry-server.tsx` + `scripts/prerender.mjs`, which injects the page HTML and schema.org
  JSON-LD into `dist/index.html`, and writes `dist/<path>/index.html` for every other route
  (`routes` in `entry-server.tsx`) with its own title, description, canonical URL and JSON-LD.
  It also generates `dist/sitemap.xml` from the same routes (there is no `public/sitemap.xml`).
  Keep components safe to render without `window`/`document`
  during render (use effects), and don't make markup depend on browser-only state (hydration).
- Page kinds (trailing slash = canonical); `routes.ts` `resolveRoute(path)` picks one for `App`:
  - Home `/`.
  - Product pages `/<productId>/`, one per product: content in `PRODUCT_PAGES` (`constants.tsx`),
    layout `components/ProductPage.tsx`. Each product has a coded sample mockup in
    `components/visuals/` (`ProductVisual`, keyed by product id; fictional "NXT ..." businesses,
    marked "Sample", no figures).
  - Industry pages `/industries/<id>/`: content in `INDUSTRIES`, layout `components/IndustryPage.tsx`.
  - Guides `/guides/` and `/guides/<slug>/`: content in `content/guides.ts`, layouts
    `components/GuidesIndex.tsx` / `GuidePage.tsx`. Regulatory or pricing facts in a guide must be
    checked against official sources (rule 11); update `dateModified` when a guide changes.
  Adding a page: add its content entry, add it to `routes` in `entry-server.tsx` if it's a new
  kind (and a sanity check in `scripts/prerender.mjs`), then list it in `public/llms.txt`.
- Security headers (CSP, frame blocking, HSTS, ...) for static pages live in `public/_headers`.
  Adding a third-party script, font, image host, embed or API? Add its origin to the CSP there
  first, or the browser blocks it. Functions set their own headers (`_headers` doesn't apply).
- SEO files in `public/`: `robots.txt`, `llms.txt`, `og-image-v3.png`, icons.
  The link-preview image (1200x630) is named in `index.html` (og/twitter tags) and
  `entry-server.tsx`. When it changes, give it a new filename (`og-image-v4.png`, ...) and update
  those references, so WhatsApp/Facebook/LinkedIn don't keep showing the cached old image.
  Post-launch steps: `POST-LAUNCH-SEO.md`.
- Cloudflare Pages Functions in `functions/api/` (`chat.ts`: website assistant on Workers AI via
  the `AI` binding, protected by Turnstile; `lead.ts`: enquiry form -> Zoho CRM, also
  Turnstile-protected). Shared code in `lib/` (`llm.ts`, `knowledge.ts`, `session.ts`,
  `turnstile.ts`, `zoho.ts`, `lead.ts` = form validation used by both client and server).
  Setup steps: `SETUP-AI.md`, `SETUP-ZOHO.md`.
- GitHub repo: swarupsnxt-coder/SwarupsnxtWebV2 (connected to Cloudflare Pages)

## Key files
- `App.tsx`: page composition, modal/theme state
- `components/`: one file per section or widget (Navbar, Hero, Integrations = channel grid,
  CampaignFlow = "How it works" + "Getting started", GoalChooser, Products, ChannelComparison,
  Industries, WhyUs, FAQ, Contact, PhoneDemo, VoiceStudio, NxtLab, Modals, ...)
- `constants.tsx`: contact details, products (+ groups), goals, channel comparison, industries,
  FAQ, product pages — used by the page AND the
  chatbot's knowledge (`lib/knowledge.ts`), so edit content there; `types.ts`: shared types
- `components/Contact.tsx`: `#contact` section (enquiry form + WhatsApp / Call / Email)
- `components/LeadForm.tsx`: the enquiry form (used in Contact and in `LeadFormModal`)
- `components/Modals.tsx`: Privacy Policy, Terms of Service, Book-a-demo popup
- `index.html`: meta/OG tags, Tailwind CDN config, global styles

## Commands
```bash
npm install
npm run dev      # local dev server
npm run build    # production build (must pass before finishing any task)
npm run check    # quality gate: typecheck + build + scripts/check-dist.mjs (before every commit)
npm run lighthouse -- <url> [/path/ ...] [--out=file.md]   # mobile scores, slow (about 40 s a page)
```
Pages Functions can be tested locally with `npx wrangler pages dev`.

## Coding conventions
- Small, reusable components in `components/`; new sections composed in `App.tsx`.
- Tailwind utility classes for styling; keep animations lightweight and consistent.
- Preserve the existing dark mode / theme behaviour.
- Keep changes focused; no unrelated modernisation.

## HARD RULES (never break these)
1. NEVER invent testimonials, client names, client logos, case studies, statistics, awards,
   certifications, partner badges, user counts, or percentages. The company has no published
   clients yet. If a section needs proof and none exists, use a different section type
   (how it works, use cases, FAQ, demo) instead. If existing code already contains fabricated
   proof (e.g. "500+ clients", fake testimonials, "98% accuracy"), flag it in your report.
2. NEVER show pricing, price ranges, or "starting at" figures anywhere. Explaining the pricing
   model without figures (per message, per seat, custom quote by volume) is allowed.
3. NEVER add regulatory/compliance claims (TRAI, DLT, Meta policy, GDPR, ISO, etc.). Stating the
   client's own duties (DLT registration, WhatsApp opt-in) in the Terms or in factual setup copy
   is allowed; claiming that we or the service are "compliant" is not.
4. DO NOT change brand colours, logo, brand fonts, company name, or founder/company details.
   You may fix typos in them only after asking.
5. NEVER put API keys, secrets, or tokens in frontend code, in `VITE_*`/`NEXT_PUBLIC_*`/
   `REACT_APP_*` env vars, in a Vite `define`, or in any committed file. Secrets live only in
   Cloudflare Pages environment variables / bindings, or in a local `.env` that is gitignored.
6. The site must never show a broken state. Every AI feature must have a graceful fallback
   that shows the contact options (WhatsApp, email, call, book a demo).
7. Every primary CTA leads to one of: Book a demo (→ `#contact`), WhatsApp chat, Call, Email.
8. `npm run build` must pass before you finish any task.
9. Make small, focused commits with clear messages. Do not commit to `main`; work on a branch
   (e.g. `site-upgrade`).
10. When uncertain about a business fact, ASK. Do not guess and do not fill with lorem ipsum.
11. Before using any third-party API, model name, or library version, check its current
    official docs. Model IDs and free-tier limits change; do not rely on memory.
12. Do NOT use Google Gemini, `@google/genai`, or AI Studio anywhere (frontend, functions,
    or scripts).

## Redesign rules (added Dec 2026)
13. Performance budget: the site currently scores 99 Performance / 96 Accessibility /
    100 Best Practices / 100 SEO on PageSpeed mobile. No change may drop any page below
    95 / 96 / 100 / 100 on mobile. Measure before and after every visual change.
14. Media: no GIFs and no self-hosted video. Video = YouTube only, always through a
    click-to-load facade (thumbnail first, player iframe from youtube-nocookie.com only
    after click). Never autoplay, never a background video. Motion = CSS/SVG first,
    Lottie or a small animation library only when CSS can't do it, loaded only where used.
    Everything respects prefers-reduced-motion.
15. Images: Unsplash/Pexels, owner-supplied, or AI-generated only. AVIF/WebP with explicit
    width/height; lazy below the fold. No stock photos presented as our team. No
    third-party logos.
16. Prerender safety: every new component must render on the server without window/document.
    After any change, `npm run build` must still produce full HTML for every route.
17. Quality gate: `npm run check` must pass before every commit. It runs the type check, the build
    and `scripts/check-dist.mjs` (one h1, title, description and canonical per page; image alt and
    size; no GIF, video or YouTube iframe; internal links and anchors resolve; no secret names).
    For rule 13, serve the full build (`npx wrangler@4 pages dev dist`, not `pages:dev`, which
    skips pre-rendering), run `npm run lighthouse` with nothing else busy, and compare with
    `docs/redesign/baseline.md`.
18. npm blocks package install scripts on this machine. When an install warns that
    scripts were blocked, list them and ask me. Never allow all scripts.
19. Use the `wrangler` CLI; do not migrate to the `cf` CLI unless I ask.
20. Start each phase in plan mode and wait for my approval. End each phase with: what
    changed, files touched, screenshots (360/768/1280, light and dark), Lighthouse
    before/after, TODOs for me.