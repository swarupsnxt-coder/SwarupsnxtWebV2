# Redesign baseline (Phase R1)

The site before any visual change, for the before/after comparison in rule 13 (`CLAUDE.md`).

## Live site: PageSpeed Insights, home page, mobile

2026-12-28, `main` in production (without the security headers and chatbot change now in `redesign`):
**99 Performance / 96 Accessibility / 100 Best Practices / 100 SEO**. LCP 1.7 s, TBT 0 ms, CLS 0.029.
The accessibility points lost are for colour contrast.

## Local build: all 22 pages

Measured on the `redesign` build served by `wrangler pages dev`, one page at a time. Compare these only
with other local runs on the same machine, not with PageSpeed.

Performance is noisy: single runs of the same page differ by up to 10 points ("Perf runs"). The bold
pages are 1-3 points under the bar, which is within that noise. Before treating a drop as real, re-run
the page, and look at LCP, CLS and sizes, which are steadier.

Lighthouse 13.9.1, mobile, 2026-12-28. Bold = below 95 / 96 / 100 / 100. Sizes are KB transferred.

| Page | Perf | A11y | Best practices | SEO | Perf runs | LCP | CLS | JS | CSS | Images | Fonts | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | **92** | 96 | 100 | 100 | 91 / 92 / 95 | 2.54 s | 0.029 | 160 | 33 | 110 | 340 | 694 |
| `/bulk-whatsapp-rcs/` | 99 | 96 | 100 | 100 | 97 / 99 / 99 | 1.65 s | 0.001 | 159 | 33 | 44 | 339 | 598 |
| `/sms-otp/` | 98 | 96 | 100 | 100 | 96 / 98 / 98 | 1.65 s | 0.029 | 159 | 33 | 32 | 340 | 586 |
| `/ai-voice-agents/` | 99 | 96 | 100 | 100 | 93 / 99 / 99 | 1.65 s | 0.000 | 159 | 33 | 30 | 339 | 586 |
| `/ai-chatbots/` | 98 | 96 | 100 | 100 | 98 / 98 / 99 | 1.67 s | 0.001 | 159 | 33 | 36 | 340 | 591 |
| `/voice-blast/` | 96 | 96 | 100 | 100 | 94 / 96 / 99 | 1.65 s | 0.029 | 159 | 33 | 33 | 340 | 587 |
| `/social-media-bots/` | 99 | 96 | 100 | 100 | 98 / 99 / 99 | 1.66 s | 0.000 | 159 | 33 | 39 | 340 | 594 |
| `/saas-automation/` | 96 | 96 | 100 | 100 | 94 / 96 / 99 | 1.70 s | 0.001 | 159 | 33 | 33 | 340 | 587 |
| `/ai-contact-center/` | **94** | 96 | 100 | 100 | 93 / 94 / 97 | 1.68 s | 0.029 | 159 | 33 | 31 | 340 | 586 |
| `/omnichannel-bots/` | 95 | 96 | 100 | 100 | 95 / 95 / 99 | 1.65 s | 0.000 | 159 | 33 | 25 | 340 | 580 |
| `/industries/real-estate/` | 98 | 96 | 100 | 100 | 98 / 98 / 98 | 1.64 s | 0.000 | 159 | 33 | 98 | 340 | 651 |
| `/industries/healthcare/` | **94** | 96 | 100 | 100 | 93 / 94 / 97 | 1.69 s | 0.000 | 159 | 33 | 135 | 340 | 689 |
| `/industries/education/` | 95 | 96 | 100 | 100 | 91 / 95 / 98 | 1.67 s | 0.001 | 159 | 33 | 140 | 340 | 694 |
| `/industries/ecommerce/` | 98 | 96 | 100 | 100 | 96 / 98 / 99 | 1.66 s | 0.001 | 159 | 33 | 209 | 340 | 763 |
| `/industries/finance/` | 99 | 96 | 100 | 100 | 91 / 99 / 99 | 1.66 s | 0.001 | 159 | 33 | 98 | 340 | 651 |
| `/industries/automobile/` | 99 | 96 | 100 | 100 | 99 / 99 / 99 | 1.67 s | 0.000 | 159 | 33 | 125 | 340 | 678 |
| `/industries/hospitality/` | 95 | 96 | 100 | 100 | 94 / 95 / 96 | 1.69 s | 0.000 | 159 | 33 | 237 | 340 | 791 |
| `/guides/` | 97 | 96 | 100 | 100 | 97 / 97 / 99 | 1.67 s | 0.001 | 159 | 33 | 0 | 340 | 548 |
| `/guides/whatsapp-vs-rcs-vs-sms-vs-voice-blast/` | 96 | 96 | 100 | 100 | 90 / 96 / 99 | 1.64 s | 0.000 | 159 | 33 | 0 | 340 | 556 |
| `/guides/what-is-rcs-messaging/` | **92** | 96 | 100 | 100 | 89 / 92 / 99 | 1.64 s | 0.027 | 159 | 33 | 0 | 340 | 553 |
| `/guides/dlt-registration-for-business-sms-india/` | 98 | 96 | 100 | 100 | 94 / 98 / 99 | 1.65 s | 0.000 | 159 | 33 | 0 | 340 | 553 |
| `/guides/bulk-whatsapp-messaging-basics/` | 95 | 96 | 100 | 100 | 95 / 95 / 99 | 1.66 s | 0.001 | 159 | 33 | 0 | 340 | 554 |

## Screenshots

`baseline/<page>-<width>-<theme>.avif`: full page, reduced motion, at 360, 768 and 1280 px, light and dark.
Pages: home, product (`/bulk-whatsapp-rcs/`), industry (`/industries/healthcare/`), guide
(`/guides/what-is-rcs-messaging/`).
