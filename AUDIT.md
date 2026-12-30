# Saurabh Salon V1.0 • Recovery and QA

30 December 2026 · Local Windows workspace · Final prepublication review

## Recovery

The previous session attachment supplied the original master brief. The recovered checkpoint contained 12 HTML entries with valid indices, the config, logo, four datasets, 61 WebPs, ignore rules and local QA dependencies. The HTML referenced missing style.css and main.js. No completed shared UI, consolidated tests or final documentation were present. No truncated WebPs or unrecoverable JSON records were found. A UTF-8 BOM in services.json prevented strict parsing and was removed without changing service data. The existing port 8097 served another project and was left alone. No surviving salon server was identified. The history cannot establish the exit status of every prior process.

Completed the missing CSS, page rendering, filters, comparison, estimate, storage, gallery, draft preparation, tests and documentation in place. The original imagery and HTML shells were reused. The directory had no Git metadata. No commit, push or deployment was made.

## Final audit findings

The baseline run passed 58 groups, failed zero and skipped two engines. Further review found a half-paise rounding error in the savings calculator. At ₹0.70 monthly for three months at 5%, gross savings now round to ₹0.11. The calculation uses integer paise. The estimate calculation now also normalizes its input directly.

An unrelated favourites update previously reset a typed budget and discarded a prepared draft. The form now distinguishes estimate changes from favourites changes, retains custom budgets until the plan is cleared and refreshes stored selections on browser history restoration. The IST comparison uses explicit date and 24-hour clock fields. Regression checks include the current minute, future times and the opening and closing boundaries.

The expanded suite checked 6,400 ordered item pairs per browser, including identical selections, both package/service orders and intersecting packages. An independent calculation checked totals, discounts, package savings and duration for each of the 240 item/plan combinations at maximum quantity with applicable extras and the plan fee. These are assertions within groups.

Publication scope is 12 HTML files plus 74 asset files. Text checks covered common credential formats, literal Indian mobile numbers, email addresses and external URLs. The only detected runtime email was the demo address. No matching exposed secrets or personal contact details were identified. The WebPs had no detected EXIF or XMP. The test suite contains synthetic contact fixtures outside the runtime set. Pattern checks cannot rule out every possible secret or identify people by appearance. Personal draft text remains accessible in the current tab and may pass to a mail client if opened.

## Consolidated results

Ran `python tests/test_website.py` after the fixes. During the earlier recovery phase, the original 56-pass run had two empty-result filter failures. Adding the zero count resolved them before this audit.

| Final grouped checks | Passed | Failed | Skipped |
|---|---:|---:|---:|
| HTML, JS, data, pricing relationships, images and runtime exposure | 7 | 0 | 0 |
| Chrome 159.0.8154.113 | 21 | 0 | 0 |
| Edge 159.0.4402.78 | 21 | 0 | 0 |
| axe-core 4.14.1 in Chrome | 12 | 0 | 0 |
| Playwright Firefox and WebKit binaries unavailable | 0 | 0 | 2 |
| Total | 61 | 0 | 2 |

Each browser ran 12 page groups and nine functional or integrity groups. Individual assertions and repeated viewport sizes are included within these groups. Each skipped engine is one skip.

- All 12 pages loaded in both browsers under a local /SaurabhSalon/ prefix. At 320, 375, 425, 768, 1024, 1440 and 1920 CSS pixels, navigation was visible and document width stayed within the viewport. Reviewed Chrome homepage captures at 320, 820 and desktop widths. This does not establish every possible layout, zoom level or device condition.
- The 60 unique services divide equally among Hair Studio, Skin & Beauty, Nail Studio, Men’s Grooming and Bridal Studio. All 20 packages have service references, individual totals, minutes and savings checked against services. Three memberships and six fictional profiles cover the studios.
- Browser scenarios exercised URL normalization, filters, sorting, pagination, detail dialogs, invalid storage, cross-tab selections and favourites, quantities, extras, package overlaps and three-way comparison. Independent checks covered membership fees, losses, break-even and estimate totals including an ineligible service and package exclusions. Print invocation and PDF output were tested in Chromium.
- Verified appointment preselection, required fields, email, mobile, date and time constraints in India with a different browser timezone, stylist compatibility and encoded draft content. No actual mail was sent. No live calendar, billing or server exists.
- All six range controls responded to keyboard, pointer and emulated taps. Lightbox tests covered navigation, synthetic swipe, focus wrap, Escape and focus return. Axe reported no violations on the 12 default page states at both 320 and 1440 pixels in Chrome. Automated checks do not certify WCAG conformance. Screen readers, physical touch hardware and all dynamic dialog states still merit manual review.
- No console errors or unsuccessful HTTP responses were recorded by the final browser checks. The 61 distinct decoded WebPs total 1,215,494 bytes. The 1774 × 887 hero loads eagerly. Other images are mostly 303–352 pixels per side and may look soft when enlarged. Lazy loading and reserved image proportions limit initial work. Page content waits for JavaScript and four JSON requests. No network throttling or field performance measurements were performed.
- Runtime files use relative local resources. Catalogue parameters are normalized, stored selections are validated against known IDs, and personal input enters the draft through text nodes and URL encoding. LocalStorage contains planning data only. Static JSON and configuration are trusted project inputs. No tracker, production credentials or private keys were identified. Preview over loopback only, since a root development server also exposes local tooling to local clients.

## Release assessment

The static demo passed local GitHub Pages subdirectory simulation. The [local preview](http://127.0.0.1:8126/) is for inspection. All 61 photographs were traced to five local generated originals as detailed in [credits](IMAGE_CREDITS.md). Public release remains on hold pending owner approval and image rights review. Hosted HTTPS and external mail client behaviour remain unverified. See [setup](README.md). No commit, push or deployment was performed.
