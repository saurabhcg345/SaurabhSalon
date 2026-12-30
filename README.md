# Saurabh Salon V1.0

A static unisex salon portfolio demonstration for Ravet, Pune. Style. Confidence. Elegance.

![Chrome desktop preview](docs/home.jpg)

## Run locally

From this directory run `python -m http.server 8126 --bind 127.0.0.1` and open [the preview](http://127.0.0.1:8126/). Use HTTP because modules fetch local JSON. No application build, payment provider, tracking, backend or external runtime resources are needed. JavaScript is required.

## Explore

The 12 HTML entries share an accessible shell and use their data-page indices in the order defined by `assets/js/config.js`. Home and About introduce the artists and experience. Services and five studio pages provide searchable, shareable filtered menus. Gallery includes a keyboard and swipe lightbox and six conceptual comparisons. Packages compares up to three bundles and estimates membership returns. Budget estimator prints or saves a PDF through the browser. Appointment validates preferences locally and prepares an editable email draft.

- Edit brand, page names, paths, email, hours and time zone in config.js. Keep the HTML titles and indices aligned. The logo and favicon share assets/images/logo.svg. The palette and breakpoints live in assets/css/style.css.
- assets/data contains 60 services across five equal categories, four package tiers per category, three plans and six stylist profiles. Keep IDs stable and update package totals, inclusion names and durations when editing services. See [image credits](IMAGE_CREDITS.md) for photo reuse.
- components.js builds shared UI, services.js manages filters and comparisons, gallery.js handles images, enquiry.js validates drafts and main.js connects pages and browser state. pricing.js loads records, normalizes stored IDs and calculates totals.
- This is a fictional demonstration. People, reviews, business details, schedules and INR prices are illustrative. Use invented contact details. The reserved .example recipient cannot receive mail. No booking, availability lookup, purchase, delivery or financial savings are promised.

## Calculation rules

Each individual line is quantity times base price plus the chosen extra per unit. Quantity limits come from max. A package counts once at its listed price. Savings are the difference from its constituent services and are already reflected. Any intersection of service IDs prevents another selection. Combined minutes include selected extras and ignore possible parallel work.

Discount eligible individual base amounts only. Add the full plan fee only when the new membership box is checked. Format INR using en-IN to two decimal places. The separate membership calculator multiplies eligible monthly spend by term months and number of terms, subtracts one fee per term from gross savings and allows losses. Break-even spend is total fees divided by the fractional discount rate, rounded up to the next paisa.

Selections, membership choice and favourites use the origin-local key `saurabh.salon.v1` and synchronize across tabs. Disabled browser storage limits persistence. Appointment details remain in the page and prepared mail link. Opening that link hands the draft to the configured mail application. Long mail links can exceed client limits. Times use Asia/Kolkata, opening inclusive and closing exclusive. Choose the studio team for mixed categories.

## QA

Use Python with Pillow, Node.js and installed Chrome or Edge. In PowerShell, for a fresh test environment run

```powershell
python -m pip install playwright Pillow --target .qa
npm.cmd install --prefix .qa --no-audit --no-fund --ignore-scripts axe-core
python tests/test_website.py
```

The suite serves a temporary loopback subdirectory, checks data, browser interactions and layouts, runs axe on the first browser and captures docs/home.jpg. Missing optional Playwright engines are reported separately. See [audit](AUDIT.md) for results and scope.

## GitHub Pages

**Release status • 30 December 2026.** Local technical checks passed for the demonstration. The consolidated run recorded 61 passed groups, zero failures and two unavailable engines. See [audit](AUDIT.md) for coverage. Public release remains on hold pending approval and rights review. The [source comparison](IMAGE_CREDITS.md) supports the origin record without establishing publication clearance.

The publication set consists of 12 HTML entries and 74 files under assets. Exclude test fixtures, documentation, local environments and session files from the served site. Do not use the local development server as a public server.

After visual approval, publish the 12 root HTML files and the complete assets directory at the root of a repository named SaurabhSalon. Keep relative paths, filename case and directory structure. Exclude .qa, credentials and reports. Choose the publishing branch and root folder in Settings → Pages. Check the resulting /SaurabhSalon/ address and deep links over HTTPS. No rewrite rule or build step is required. Review imagery rights, contact details and all fictional content before adapting this demonstration for a client.
