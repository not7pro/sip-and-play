# Sip & Play — 30 / 60 / 90-Day Organic SEO & Commercial Growth Roadmap

**Website:** `https://sipandplaylk.co`  
**Business:** Sip & Play (Pvt) Ltd — Dehiwela, Colombo, Sri Lanka  
**Baseline Date:** December 15, 2026 (7-Day GSC Baseline: 121 impressions, 7 clicks, 5.79% CTR, 59 Sri Lanka impressions)

---

## 1. Immediate Post-Deployment Owner Actions (Week 1)

### 1.1 Priority URL Inspection in Google Search Console
Once the current commit is pushed and GitHub Actions finishes deploying `_site`, inspect and request re-crawling in Google Search Console (**only** for these materially upgraded pages—do not re-submit unchanged URLs):

1. `https://sipandplaylk.co/commercial-coffee-machines/` *(Priority 1 — upgraded title/meta, product photos, venue sizing table, ItemList schema)*
2. `https://sipandplaylk.co/commercial-bakery-equipment/` *(Priority 2 — added verified ZQ bakery SKUs + full Commercial Pizza Ovens section & FAQ schema)*
3. `https://sipandplaylk.co/equipment/` *(Added crawlable HTML category hub pills + fixed `?category=coffee|bakery|preparation` JS filtering)*
4. `https://sipandplaylk.co/` *(Updated `Sip & Play (Pvt) Ltd` legalName + 10350 Dehiwela PostalAddress schema + direct coffee landing page links)*
5. `https://sipandplaylk.co/blog/hotel-kitchen-equipment-procurement-guide/` *(Upgraded title/meta + contextual commercial category links in F&B Zone table)*
6. `https://sipandplaylk.co/blog/how-to-start-plan-coffee-shop-cafe-sri-lanka/` *(Upgraded title/meta + commercial landing page links)*

*(Note: URL inspection requests prompt Googlebot to recrawl updated HTML sooner, but do not guarantee immediate ranking or snippet changes.)*

### 1.2 Confirm GA4 (`G-6J443GNZ4J`) Default Collection Policy
- **Current Blocker:** Earlier privacy configurations gated `gtag.js` behind `localStorage.getItem('sip_analytics_consent') === 'granted'`, and all visible opt-in buttons were later removed at client request. As a result, GA4 currently collects **0 sessions and 0 conversion events** (`whatsapp_click`, `phone_click`, `quote_request_click`, `generate_lead`) from normal visitors.
- **Required Owner Decision:** Confirm with client management whether under Sri Lanka's PDPA and the site's Privacy Policy (`/privacy/`), anonymized first-party GA4 telemetry (`anonymize_ip: true`, `allow_google_signals: false`, `ad_storage: 'denied'`) should load by default unless opted out on `/privacy/`. Once approved, updating `analytics-init.js` takes 5 lines of code.
- **GA4 Admin Setup:** Link **Google Search Console** to GA4 (`Admin → Product links → Search Console links`) and mark `generate_lead`, `quote_request_click`, `whatsapp_click`, and `phone_click` as **Key Events**.

### 1.3 Confirm Live Contact Form Backend Endpoint (Optional)
- Currently `#contactForm` on `/contact/` and `#customerRfqForm` on `/equipment/` hand off structured project inquiries directly to WhatsApp (`+94 702 700 500`) and accurately track them as `quote_request_click` (inquiry intent) rather than `generate_lead`. If you connect a verified Formspree / Supabase Edge Function HTTPS endpoint to `action="..."`, `script.js` will automatically submit via AJAX and fire `generate_lead` upon HTTP `200 OK`.

---

## 2. Days 1–30: Local Sri Lankan Entity & Manufacturer Authority (Highest Off-Page ROI)

On-page technical architecture and Core Web Vitals are heavily optimized. Moving from positions 8–41 into the **Top 3 in Sri Lanka** against 15-to-150-year-old local domains (`abdulrahims.com`, `winrich.lk`, `chefchoicelk.com`, `sherrybakeryequipment.com`, `coffeeworks.lk`, `asparai.lk`) requires verifiable local entity and manufacturer signals:

1. **Google Business Profile (GBP) Verification & Optimization:**
   - Claim and verify **Sip & Play (Pvt) Ltd** at `11A/1 Rathnawali Rd, Dehiwela, 10350` (`+94 702 700 500`, `https://sipandplaylk.co/`, Mon–Sat 10:00 AM – 7:00 PM).
   - Primary Category: **Restaurant Supply Store**; Additional Categories: **Kitchen Supply Store**, **Commercial Refrigerator Supplier**, **Coffee Machine Supplier**.
   - Upload 15+ real photographs of the Dehiwela showroom/office, `INNOSONG` & `T&Z` espresso machines, `EVEBOT` printers, SUS304 fabrication, and *The Chinese Mega Kitchen* / *Oh Donuts* site progress.
   - Add Products in GBP linking directly to `/commercial-coffee-machines/`, `/commercial-bakery-equipment/`, `/commercial-refrigeration/`, `/commercial-cooking-equipment/`, and `/stainless-steel-kitchen-fabrication/`.
2. **Authorized Manufacturer Distributor Links (4 High-Authority OEM Backlinks):**
   - Request official *"Where to Buy / Authorized Sri Lanka & Maldives Partner"* links from **EVEBOT**, **INNOSONG**, **Dazheng Coffee Group (T&Z / LEHEHE)** pointing to `https://sipandplaylk.co/brands/` and `https://sipandplaylk.co/commercial-coffee-machines/`.
3. **Bing Webmaster Tools & IndexNow Activation:**
   - Import the verified Google Search Console property into [Bing Webmaster Tools](https://www.bing.com/webmasters) (powers Bing, ChatGPT Search, Copilot, and DuckDuckGo). The existing IndexNow key (`https://sipandplaylk.co/d8781be879a94b5b908414ecbf30151b.txt`) is now preserved in `.github/workflows/deploy.yml`.

---

## 3. Days 31–60: Commercial Depth, Real Project Media & Sri Lankan Citations

1. **Consistent Sri Lankan B2B Citations (Exact NAP):**
   - Register `Sip & Play (Pvt) Ltd`, `11A/1 Rathnawali Rd, Dehiwela`, `+94 702 700 500`, `https://sipandplaylk.co/` across SLT Rainbow Pages, Ceylon Chamber of Commerce / hospitality supplier directories, Sri Lanka Hoteliers Association vendor lists, and an official LinkedIn Company Page (once created, add to `sameAs` in `index.html`).
2. **Evaluate Standalone Commercial Landing Pages Based on 28-Day GSC Data:**
   - Review 28-day GSC impression growth on:
     - **Commercial Pizza Ovens:** If `pizza oven` / `conveyor pizza oven Sri Lanka` impressions grow on `/commercial-bakery-equipment/#sec-pizza`, launch a dedicated `/commercial-pizza-ovens/` page featuring `ZQ-1ST/2ST`, `ZQ-ZH-4EP3/4EP4`, `ZQ-ZH-P18`, `ZQ-YXP-500`, `ZQ046`, and `ZQ-G1500L2PZ` prep tables.
     - **Commercial Dishwashing & Warewashing:** If scullery queries grow on `/blog/commercial-dishwashing-warewashing-area-design/`, launch `/commercial-dishwashing-equipment/` once garbled OCR SKUs in the `Warewashing` dataset (`za4HIOHT-450`, `ZoonT-c4s0`) are cleaned and photographed.
3. **Flagship Static Product Spec Pages (Top 8–12 OEM Models):**
   - Because `/equipment/` renders product specs in a JS modal (`#specModal`), create static, crawlable HTML product pages with `Product` JSON-LD (only using verified specs—never fabricated prices or ratings) for the highest-demand branded machines:
     - `INNOSONG ZS3202` (2-Group Multi-Boiler) & `INNOSONG ZS3105` (1-Group Saturated)
     - `T&Z KT3-2A` (Flagship 2-Group T3) & `T&Z VK-2` (Under-Counter Tea Extractor)
     - `EVEBOT EB-FC1` & `EVEBOT EB-Pro`
     - `LEHEHE DZ23-2Y`
4. **Photograph Pending Grinder SKUs (`INNOSONG ZS9001`, `ZS9002`, `ZS9003`):**
   - `brands_products_data.js` already holds complete verified specs for 3 commercial on-demand espresso grinders currently commented out pending genuine product photos. Capturing or obtaining factory photos for `ZS9001–9003` unlocks the high-intent `"commercial coffee grinder Sri Lanka"` cluster.

---

## 4. Days 61–90: Editorial Expansion & Case Study Conversion Authority

1. **Prioritized Editorial Backlog (Evidence-Backed Content Gaps):**
   - *Commercial Pizza Oven Buying Guide for Sri Lanka: Stone Deck vs. Conveyor vs. Wood-Fired* (supports bakery/pizza oven conversions).
   - * Sri Lanka Café & Bakery Electrical Guide: Single-Phase 230V vs. 3-Phase 400V CEB Load Planning* (solves a top buyer objection during machine selection).
   - *Hotel Banquet & MICE Kitchen Cook-Chill Engineering Guide (Combi Ovens + Blast Chillers)* (converts `/blog/hotel-kitchen-equipment-procurement-guide/` readers).
2. **Completed Project Case Study Upgrades & Client Cross-Links:**
   - As *The Mustard Gourmet* (Central Colombo), *Oh Donuts Facility* (Dehiwela), and *The Chinese Mega Kitchen* (33,000 sq ft) reach operational handover, publish real commissioning photos, chef/owner quotes (with written client permission), and request project-partner links from client websites.

---

## 5. Rolling 28-Day Performance Measurement Framework

Evaluate progress every 28 days in Google Search Console (filtered to **Web**, comparing **Last 28 days vs. Previous 28 days**, and segmented by **Country: Sri Lanka** and **Device: Mobile vs. Desktop**):

| KPI Category | Metric to Track | Source | Healthy 30–90 Day Trajectory Indicator |
|---|---|---|---|
| **Visibility** | Total & Non-Branded Organic Impressions | GSC Queries / Performance | Sustained 28-day impression expansion across coffee, bakery, pizza, refrigeration, cooking, and fabrication clusters |
| **Local Relevance** | Sri Lanka Impressions & Click Share | GSC Countries (`Sri Lanka`) | Sri Lanka share rising above 60%+ of total impressions and driving majority of commercial landing-page clicks |
| **Commercial Rankings** | Page-level positions for `/commercial-coffee-machines/`, `/commercial-bakery-equipment/`, `/commercial-refrigeration/`, `/commercial-cooking-equipment/`, `/equipment/` | GSC Pages + Sri Lanka filter | `/commercial-coffee-machines/` moving from pos ~18 into Top 10; `/commercial-bakery-equipment/` moving from pos ~31.5 into Top 15 |
| **Snippet Efficiency** | Mobile CTR & Desktop CTR on Commercial Pages | GSC Devices + Pages | Closing the mobile CTR gap (from 1.30% baseline) on commercial queries inside positions 1–10 |
| **Business Outcomes** | `quote_request_click`, `whatsapp_click`, `phone_click` (Intent) & `generate_lead` (Confirmed Form Leads) | GA4 (once default consent policy is confirmed) + WhatsApp Business logs | Measurable monthly growth in qualified equipment BOQ requests and WhatsApp consultations originating from organic landing pages |
| **Technical Health** | Indexed Pages (36/36 target) & Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`) | GSC Page Indexing & CrUX / PageSpeed Insights | 36/36 canonical pages indexed, 0 unintended exclusions, 0 broken assets |


---

## 6. GA4 Consent Options (Documentation Only — Behavior Unchanged)

GA4 consent behavior has **not** been modified. Current state: `analytics-init.js` loads `gtag.js` only if `localStorage.sip_analytics_consent === 'granted'`; no visible opt-in control exists, so normal visitors are not measured.

| Option | How it works | Limitations |
|---|---|---|
| A. Keep strict opt-in (current) | No GA4 network requests until consent | Requires a visible consent control; without one, ~0 measurement |
| B. Opt-in via control on `/privacy/` only | Consent control placed on the privacy page | Very low opt-in rates; partial data |
| C. Default-on, anonymized, opt-out | GA4 loads with `anonymize_ip`, `allow_google_signals:false`, ad storage denied; opt-out on `/privacy/` | Needs client/legal sign-off under Sri Lanka PDPA and any EU/UK visitors; still sets analytics cookies |
| D. Consent Mode (advanced) with banner | Cookieless pings before consent; modeled data after | Still sends requests pre-consent; needs banner and legal review |
| E. Server-log / Search Console only | No client analytics | No conversion/event measurement |

Requires explicit client authorization before any change.
