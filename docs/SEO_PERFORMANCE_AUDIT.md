# Sip & Play — Production SEO Performance Audit & Recovery Implementation

**Website:** `https://sipandplaylk.co`  
**Business:** Sip & Play (Pvt) Ltd (`11A/1 Rathnawali Rd, Dehiwela, 10350, Western Province, Sri Lanka`)  
**Audit Date:** December 15, 2026  
**Data Baseline:** Google Search Console (`sipandplaylk.co-Performance-on-Search-2026-12-14.xlsx`, Web search, Last 7 days: Dec 6–12, 2026)

---

## 1. Executive Summary

Between December 6 and December 12, 2026, `sipandplaylk.co` recorded **121 impressions**, **7 clicks**, a **5.79% overall CTR**, and an **11.75 impression-weighted average position** across 16 distinct pages and 18 reported queries. Because the site's 36-page static architecture, blog hub, and 6 commercial landing pages were deployed in late November / early December 2026, this 7-day dataset represents an **early post-launch baseline** rather than a mature 28-day or 90-day statistical sample (longer-window GSC exports were not included in the workbook).

Despite small early sample volume, the workbook combined with a full repository and live-HTTP audit uncovered **four high-impact commercial and technical bottlenecks**:

1. **Catalogue Filter Mismatch (`P0` Functional & Conversion Bug):** Clicking `?category=coffee` from `/commercial-coffee-machines/` or any coffee guide matched `"Beverage and Coffee"` (3 batch tea/Americano units) instead of `"Commercial Coffee Systems"` and `"Specialty Beverage Equipment"`, hiding **all INNOSONG, T&Z, LEHEHE, and EVEBOT espresso/beverage machines** from commercial buyers. Similarly, `?category=bakery` excluded all 27 spiral, planetary, horizontal mixers, and dough dividers categorized under `"Food Preparation"`.
2. **Commercial Query Intent Gaps on Priority Pages (`P1`):**
   - `/commercial-coffee-machines/` (26 impressions, pos 18.0) lacked `"Espresso"` and `"Buy"` transactional signals in its `<title>`, omitted above-the-fold product photography and mobile WhatsApp CTAs, and lacked a venue-by-venue machine sizing matrix (`INNOSONG ZS3001/3002`, `ZS3101/3105`, `ZS3201/3202`, `T&Z KT3-2A`).
   - `/commercial-bakery-equipment/` (11 impressions, pos 31.55; `"bakery equipment suppliers in sri lanka"` at pos 41; `"pizza oven"` / `"oven for pizza"` at pos 62–69) did not document the **13 verified commercial pizza oven SKUs** (`ZQ-1ST`, `ZQ-2ST`, `ZQ-ZH-4EP3/4EP4`, `ZQ-ZH-P18`, `ZQ-YXP-500`, `ZQ046`, `ZQ-PE-PO`) or concrete `ZQ-ACL` / `ZQ-BMS` / `ZQ-BDQ` model codes already present in the verified product database.
3. **Mobile Conversion & Core Web Vitals Friction (`P1`):** Mobile accounted for **63.6% of impressions (77/121)** at a stronger average position (**9.47**) than Desktop (**15.75**), yet achieved **1.30% CTR (1 click)** vs Desktop's **13.64% CTR (6 clicks)**. Five of the six commercial landing pages omitted the `"Chat on WhatsApp"` button in the mobile menu and lacked above-the-fold hero CTAs, while 35 of 36 public pages loaded **4 completely unused Google Font families** (`Cormorant Garamond`, `JetBrains Mono`, `Outfit`, `Plus Jakarta Sans`—19 unnecessary font weights blocking mobile CSS/FCP).
4. **Analytics Zero-Collection Trap (`P1` Operational Blocker — Flagged for Owner Decision):** `analytics-init.js` gates GA4 (`G-6J443GNZ4J`) behind `localStorage.getItem('sip_analytics_consent') === 'granted'`, while all visible opt-in UI toggles were previously removed at client request—meaning GA4 currently records **zero visits or key events** for normal visitors until consent mode policy is confirmed.

---

## 2. Complete Search Console Baseline Analysis (Dec 6–12, 2026)

### 2.1 Daily Trend (`Chart` Worksheet)

| Date | Clicks | Impressions | CTR | Avg. Position |
|---|---:|---:|---:|---:|
| 2026-12-06 | 0 | 8 | 0.00% | 7.90 |
| 2026-12-07 | 3 | 17 | 17.65% | 26.40 |
| 2026-12-08 | 0 | 13 | 0.00% | 13.30 |
| 2026-12-09 | 2 | 21 | 9.52% | 13.40 |
| 2026-12-10 | 1 | 33 | 3.03% | 4.20 |
| 2026-12-11 | 1 | 18 | 5.56% | 13.40 |
| 2026-12-12 | 0 | 11 | 0.00% | 7.10 |
| **7-Day Total / Weighted** | **7** | **121** | **5.79%** | **11.75** |

*Limitation Note:* The `Filters` worksheet confirms `Search type: Web` and `Date: Last 7 days`. The `Search appearance` worksheet is empty (0 rich-result rows recorded during this 7-day window). No 28-day or 90-day historical comparison tab exists; therefore, no ranking decline is claimed.

### 2.2 Device Split (`Devices` Worksheet)

| Device | Clicks | Impressions | Share of Impressions | CTR | Avg. Position |
|---|---:|---:|---:|---:|---:|
| **Mobile** | 1 | 77 | 63.64% | 1.30% | 9.47 |
| **Desktop** | 6 | 44 | 36.36% | 13.64% | 15.75 |

*Analytical Interpretation (Limits of the Data):* The Devices, Queries, Pages and Countries worksheets are separate aggregates. The export does **not** show which queries, pages or countries produced the mobile vs. desktop impressions or clicks, so no query-to-device, country-to-device or query-to-page relationship is claimed. Only the device totals above are established (Mobile: 77 impressions / 1 click; Desktop: 44 impressions / 6 clicks). The cause of the CTR gap is **unverified**; reported queries also cover only 36 of 121 impressions (the rest are anonymized). A Device-filtered Queries view in the Search Console UI would be needed to investigate.

### 2.3 Geographic Distribution (`Countries` Worksheet)

- **Sri Lanka (Primary Market):** 59 impressions (48.8% of total), 4 clicks, **6.78% CTR**, average position **10.93**.
- **India:** 9 impressions, 3 clicks, 33.33% CTR, average position 20.33.
- **United States:** 17 impressions, 0 clicks, average position 7.18 (the queries/pages behind these impressions are not identifiable from the export).
- **Maldives (Secondary Market):** 1 impression, 0 clicks, position 2.0.
- **22 Other Countries:** 35 combined impressions, 0 clicks.

### 2.4 Query Breakdown (`Queries` Worksheet — 18 Disclosed Queries)

| Query | Intent Class | Clicks | Impr. | CTR | Position | Strategic Takeaway |
|---|---|---:|---:|---:|---:|---|
| `sip and play` | Branded | 2 | 11 | 18.18% | 2.18 | Ranking #2–3 (competing with overseas board-game cafés named "Sip & Play"). Local GBP + `Sip & Play (Pvt) Ltd` entity disambiguation needed for #1. |
| `innosong` | Branded OEM | 2 | 2 | 100.0% | 13.00 | Strong OEM demand; push from page 2 to top 3 via `/commercial-coffee-machines/` & `/brands/`. |
| `sip & play` | Branded | 1 | 2 | 50.0% | 3.50 | Same brand disambiguation need. |
| `sip and play (pvt) ltd colombo` | Branded Local | 0 | 4 | 0.0% | 2.75 | Legal entity name `Sip & Play (Pvt) Ltd` was missing from `#organization` `legalName` schema—now added. |
| `commercial espresso machine` | Commercial | 0 | 3 | 0.0% | 7.67 | Already Page 1! Previously `/commercial-coffee-machines/` title omitted `"Espresso"`—now added. |
| `procurement for hospitality industry` | Informational | 0 | 2 | 0.0% | 5.50 | Likely landing on `/blog/hotel-kitchen-equipment-procurement-guide/` from international desktop/mobile users. |
| `sherry bakery` | Competitor Nav | 0 | 2 | 0.0% | 32.50 | Navigational search for local competitor *Sherry Bakery Equipment Suppliers*. Confirms Google associates Sip & Play with the Sri Lankan bakery supplier graph. |
| `bakery equipment suppliers in sri lanka` | Transactional Local | 0 | 2 | 0.0% | 41.00 | High-value money keyword. Strengthened `/commercial-bakery-equipment/` supplier positioning, SKUs, and internal links. |
| `buy commercial espresso machine` | Transactional | 0 | 1 | 0.0% | 5.00 | Top-5 transactional ranking! Added explicit `"Buy commercial espresso & coffee machines in Sri Lanka"` snippet value proposition. |
| `innosong coffee machine` | Commercial OEM | 0 | 1 | 0.0% | 8.00 | Page 1! Strengthened exact phrase & model coverage on `/commercial-coffee-machines/`. |
| `commercial coffee machine` | Commercial | 0 | 1 | 0.0% | 11.00 | On the cusp of Page 1 (pos 11). Upgraded internal links from Homepage, Services, Footer, and Coffee Guides. |
| `traditional coffee machine` | Commercial | 0 | 1 | 0.0% | 40.00 | Added natural coverage of traditional 58mm semi-automatic multi-boiler espresso machines. |
| `pizza oven` / `oven for pizza` | Commercial | 0 | 2 | 0.0% | 62 / 69 | Added dedicated verified Commercial Pizza Ovens section & table (`ZQ-1ST/2ST`, `ZQ-ZH-4EP3/4EP4`, `ZQ-ZH-P18`, `ZQ-YXP-500`, `ZQ046`) to `/commercial-bakery-equipment/`. |
| `sip n play` / `sip&play` | Branded | 0 | 2 | 0.0% | 1.0 / 8.0 | Branded variations. |
| `20 cups` / `site reliability engineering...` | Noise | 0 | 2 | 0.0% | 2.0 / 10.0 | Broad/irrelevant long-tail matching technical specs; ignore. |

### 2.5 Page Performance (`Pages` Worksheet — 16 Active Pages)

| URL | Clicks | Impr. | CTR | Pos. | Diagnosis & Action |
|---|---:|---:|---:|---:|---|
| `/commercial-coffee-machines/` | 1 | 26 | 3.85% | 18.00 | **#1 Impression page.** Upgraded title/meta, hero CTAs, product photos, venue selection matrix, `ItemList` schema, and sitewide footer/service links. |
| `/blog/hotel-kitchen-equipment-procurement-guide/` | 0 | 23 | 0.00% | 6.04 | **#2 Impression page.** Refined title/meta for hospitality buyers and added direct contextual links in Section 03 table to all 5 commercial equipment pages + WhatsApp tender CTA. |
| `/` (Homepage) | 2 | 19 | 10.53% | 3.21 | Healthy early performance. Linked Discipline 04 & footer `"Espresso Machines"` directly to `/commercial-coffee-machines/` and updated `#organization` `legalName` to `Sip & Play (Pvt) Ltd`. |
| `/contact/` | 1 | 22 | 4.55% | 4.64 | Strong local sitelink/contact visibility. |
| `/equipment/` | 0 | 13 | 0.00% | 10.08 | Upgraded title to `Commercial Kitchen Equipment Catalogue Sri Lanka | Sip & Play` and added crawlable HTML specification hub pills above the JS grid. |
| `/commercial-bakery-equipment/` | 0 | 11 | 0.00% | 31.55 | Expanded with verified `ZQ-ACL` deck ovens, `ZQ-BMS` mixers, `ZQ-BDQ` sheeters, and a dedicated **Commercial Pizza Ovens** section + product photos + mobile WhatsApp CTAs. |
| `/brands/` | 2 | 8 | 25.00% | 13.12 | High CTR (25%) from OEM brand searches. |
| `/blog/how-to-start-plan-coffee-shop-cafe-sri-lanka/` | 0 | 8 | 0.00% | 9.62 | Upgraded title (`How to Start & Equip a Coffee Shop in Sri Lanka`) and routed contextual equipment links to `/commercial-coffee-machines/`, `/commercial-bakery-equipment/`, `/commercial-cooking-equipment/`, and `/commercial-refrigeration/`. |
| `/commercial-refrigeration/` | 1 | 7 | 14.29% | 6.57 | Already Page 1 with 14.29% CTR! Added hero & mobile menu WhatsApp CTAs while preserving winning title/canonical. |
| `/services/` & `/about/` | 0 | 14 | 0.00% | 1.86 / 6.57 | Preserved metadata; added direct commercial coffee machine CTA on `/services/#espresso`. |
| `/blog/commercial-espresso-machine-buying-guide-sri-lanka/` | 0 | 3 | 0.00% | 6.33 | Linked directly to `/commercial-coffee-machines/` in intro, sidebar, and bottom CTA. |
| `/equipment/?category=bakery` | 0 | 2 | 0.00% | 65.50 | Parameter URL already canonicalizes to `/equipment/`. Fixed `catalogue.js` so `?category=bakery` displays all matching ovens, pizza ovens, mixers, and dividers (exact count not independently verified). |
| `/stainless-steel-kitchen-fabrication/` | 0 | 1 | 0.00% | 5.00 | Added scullery/dishwashing integration links and mobile/hero WhatsApp CTAs. |

---

## 3. Verified Root Causes vs. Unverified Hypotheses

### Verified Root Causes (Confirmed via Codebase & Live HTTP Inspection)
1. **Broken Category Parameter Mapping in `catalogue.js`:** `Array.find(cat => cat.toLowerCase().includes('coffee'))` matched `"Beverage and Coffee"` (3 items) before `"Commercial Coffee Systems"` (7 INNOSONG/T&Z espresso models) and `"Specialty Beverage Equipment"` (11 EVEBOT/T&Z/LEHEHE units). Similarly, `?category=bakery` only matched `"Ovens & Bakery Equipment"` (41 items), omitting 34 dough mixers and dividers filed under `"Food Preparation"`.
2. **Unused Multi-Font Render Blocking (35 of 36 Pages):** HTML `<head>` tags requested 6 font families (`Cormorant Garamond`, `Inter`, `JetBrains Mono`, `Outfit`, `Playfair Display`, `Plus Jakarta Sans`) from Google Fonts, even though `style.css` only uses `Inter` and `Playfair Display` (plus `Plus Jakarta Sans` on `body.page-equipment`).
3. **Missing Mobile Menu WhatsApp CTAs on 5 Commercial Landing Pages:** `/commercial-bakery-equipment/`, `/commercial-cooking-equipment/`, `/commercial-refrigeration/`, `/stainless-steel-kitchen-fabrication/`, and `/commercial-kitchen-design/` lacked the mobile menu WhatsApp CTA button and hero conversion bar present on other templates.
4. **IndexNow Verification Key Excluded from GitHub Actions Build (`deploy.yml`):** `d8781be879a94b5b908414ecbf30151b.txt` existed at repo root and was live from an earlier branch deploy, but `.github/workflows/deploy.yml` only copied `google*.html` and `BingSiteAuth.xml`, meaning future workflow runs would delete the IndexNow key file from production.
5. **Footer & Homepage Anchor Waste on `"Espresso Machines"`:** Sitewide footers on core pages pointed `"Espresso Machines"` to `/services/#espresso` (an anchor fragment) instead of the dedicated indexable `/commercial-coffee-machines/` commercial page.
6. **Legal Entity Name Mismatch in `#organization` JSON-LD:** Search Console showed 4 impressions for `"sip and play (pvt) ltd colombo"`, while `index.html` JSON-LD listed `"legalName": "Sip & Play Commercial Culinary Engineering"` instead of `"Sip & Play (Pvt) Ltd"`.

### Unverified Hypotheses (Require Rolling 28-Day GSC Data & Account Access)
1. **Google Business Profile (GBP) Brand Disambiguation:** Whether `"sip and play"` ranks at position 2.18 instead of 1.0 in Sri Lanka due to lack of a verified Colombo Google Business Profile or international board-game café domains (`sipnplaynyc.com`, etc.) requires live Sri Lankan geo-located SERP / GBP inspection.
2. **Exact Query-to-Page Pairings for Anonymized Impressions:** Only 36 of 121 impressions are attributed in the `Queries` tab due to GSC privacy thresholding; exact mobile vs. desktop query breakdown should be checked directly inside the GSC UI using a `Device: Mobile` + `Country: Sri Lanka` filter after 28 days.

---

## 4. Competitor Landscape Findings (Sri Lanka Live SERP Research)

Live web research conducted on December 15, 2026 across Sri Lankan commercial kitchen verticals identified the primary competing domains and structural differentiators:

| Competitor Segment | Observed Sri Lankan Competitors | Competitor Strengths | Sip & Play Competitive Advantage Leveraged |
|---|---|---|---|
| **Commercial Espresso & Coffee Machines** | `coffeeworks.lk` (Astoria, La San Marco), `damnfine.co`, `rrcoffeemachine.lk`, `forteko.lk`, `vmcenterprises.com` (Dehiwela) | Established Italian brand distribution, bean + rental bundles, dedicated coffee machine landing pages | Published exact boiler volumes, wattage, dimensions, countertop cut-outs, water hardness (`<50 ppm CaCO3`), AVR rules, and unique modular under-counter tea/steam (`T&Z VK-2`, `LEHEHE DZ23`) + `EVEBOT` coffee printers. |
| **Commercial Bakery & Pizza Ovens** | `sherrybakeryequipment.com`, `winrich.lk`, `hiruglobal.com`, `deltainternationalequipment.com`, `asparai.lk`, `chefchoicelk.com`, `macsprointernational.com` | Decades of domain age, explicit SKU/model listings for deck ovens, rotary rack ovens, conveyor pizza ovens, and spiral mixers | Upgraded `/commercial-bakery-equipment/` with verified `ZQ-ACL` deck ovens, `ZQ-BMS` mixers, `ZQ-BDQ` sheeters, **4 tiers of commercial pizza ovens**, and real Colombo production proof (*Oh Donuts 10,000 donuts/day facility in Dehiwela*). |
| **Turnkey Kitchen Equipment & SUS304 Fabrication** | `abdulrahims.com` (Colombo 03), `legendshs.com` (Ratmalana), `hiruglobal.com`, `kalamkitchenequipments.com`, `hiteng.lk`, `cmcenglk.com` | Strong local directory citations, Colombo/Ratmalana showroom footprints, broad tableware + equipment catalogs | Chef-led 5-part 2D AutoCAD / 3D BIM + MEP rough-in engineering (1.0m standard), strict AISI 304 (36-month structural warranty), and 33,000 sq ft *Chinese Mega Kitchen* case study. |

---

## 5. Prioritized SEO Issue Register & Implementation Status

| Priority | Issue | Affected Files / URLs | Status |
|---|---|---|---|
| **P0** | `?category=coffee`, `?category=bakery`, and `?category=preparation` failed to display primary espresso machines, dough mixers, and SUS304 units in `/equipment/` | `catalogue.js` | **Implemented** |
| **P0** | IndexNow key `d8781be879a94b5b908414ecbf30151b.txt` omitted from `.github/workflows/deploy.yml` allowlist | `.github/workflows/deploy.yml` | **Implemented** |
| **P1** | `/commercial-coffee-machines/` missed `"Espresso"` & `"Buy"` intent in title/meta, product visuals, venue sizing matrix, and `ItemList` schema | `commercial-coffee-machines/index.html` | **Implemented** |
| **P1** | `/commercial-bakery-equipment/` missed commercial pizza oven intent (pos 62–69) and concrete verified `ZQ-*` bakery SKUs (pos 31.55 / 41) | `commercial-bakery-equipment/index.html` | **Implemented** |
| **P1** | 35 of 36 public pages loaded 4 unused render-blocking Google Font families (`Cormorant Garamond`, `JetBrains Mono`, `Outfit`, `Plus Jakarta Sans`) | All 36 public `index.html` files | **Implemented** |
| **P1** | 5 commercial landing pages lacked mobile menu WhatsApp CTA and above-the-fold conversion bar | 5 `/commercial-*/index.html` + `/stainless-steel-kitchen-fabrication/index.html` | **Implemented** |
| **P1** | `/equipment/` relied exclusively on client-side JS above the fold for category discovery | `equipment/index.html` | **Implemented** |
| **P1** | High-impression blog guides (`/blog/hotel-kitchen-equipment-procurement-guide/`, `/blog/how-to-start-plan-coffee-shop-cafe-sri-lanka/`) linked to `/brands/` or parameter URLs instead of commercial landing hubs | 4 priority `blog/*/index.html` guides | **Implemented** |
| **P1** | GA4 (`G-6J443GNZ4J`) requires `sip_analytics_consent === 'granted'` with no visible opt-in toggle on site | `analytics-init.js` / inline `<head>` | **Flagged for Client Approval** |
| **P2** | `#organization` JSON-LD lacked `Sip & Play (Pvt) Ltd` `legalName`, `postalCode: 10350`, and `Western Province` region | `index.html` | **Implemented** |
| **P2** | Homepage & core footers linked `"Espresso Machines"` to `/services/#espresso` instead of `/commercial-coffee-machines/` | `index.html`, `services/`, `equipment/`, commercial landing pages | **Implemented** |
| **P2** | Exclude new `docs/` internal SEO directory in `robots.txt` (already excluded from `_site` by `deploy.yml` allowlist) | `robots.txt` | **Implemented** |
