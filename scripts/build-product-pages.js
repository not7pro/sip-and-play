#!/usr/bin/env node
/**
 * Sip & Play — Deterministic Verified Product Pilot Generator
 *
 * Reads verified manufacturer records strictly from brands_products_data.js
 * and emits standalone static HTML pages under /equipment/<slug>/index.html.
 *
 * Safeguards:
 * - Never invents prices, offers, ratings, reviews, warranties, or stock states
 * - Fails fast on missing records or duplicate public slugs
 * - Escapes all interpolated strings
 * - Deterministic output (a second run leaves the working tree byte-identical)
 *
 * NOTE: scripts/ is intentionally excluded from _site in .github/workflows/deploy.yml.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const BRANDS_DATA_PATH = path.join(ROOT, 'brands_products_data.js');

function escHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadBrandProducts() {
  const code = fs.readFileSync(BRANDS_DATA_PATH, 'utf8');
  const sandbox = { window: {}, console };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  const list = sandbox.window.BRAND_PRODUCTS;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('BRAND_PRODUCTS could not be loaded from brands_products_data.js');
  }
  return list;
}

const PILOT_CONFIGS = [
  {
    sku: 'ZS3101',
    slug: 'innosong-zs3101',
    title: 'INNOSONG ZS3101 1-Group Espresso Machine | Sip & Play',
    metaDesc: 'Verified specs for the INNOSONG ZS3101 1-group dual-boiler commercial espresso machine (2400W, 361x440x376mm). Compare models and request a Sri Lankan quote.',
    h1: 'INNOSONG ZS3101 <em>1-group espresso machine</em>',
    eyebrow: 'COMMERCIAL COFFEE SYSTEMS — 1-GROUP DUAL BOILER',
    opening: 'Evaluating a compact one-group commercial espresso machine for a restaurant, boutique bar, or lower-volume café? Review the documented ZS3101 dimensions, dual-boiler setup, and site utility checks below before requesting an itemised quotation.',
    parentHub: { href: '../../commercial-coffee-machines/', label: 'Commercial Coffee Machines' },
    brandAnchor: '../../brands/#innosong',
    quoteHref: '../../contact/?item=ZS3101#quote',
    selectionReason: 'The ZS3101 pairs independent 0.55L coffee and 1.0L steam boilers with a 58mm commercial group in a 361 mm wide footprint, allowing flexible operation via either its removable 2.5L water reservoir or a direct plumbed supply.',
    useCaseAndTradeOff: [
      '<strong>Best suited for:</strong> Fine-dining restaurants, dessert bars, boutique cafés, and hotel suites serving steady single-barista espresso and milk drink orders.',
      '<strong>Key trade-off:</strong> As a 1-group platform (2400W), one shot pulls at a time. Venues expecting simultaneous back-to-back milk coffee tickets during morning rushes should compare the 2-group INNOSONG ZS3202 or T&amp;Z KT3-2A.',
      '<strong>Pump variants noted in factory data:</strong> Confirm whether you are quoting the vibration pump configuration (ZS3101) or the 9-bar rotary vane configuration (ZS3101A) on your quotation.'
    ],
    verifyBeforeOrdering: [
      'Confirm pump variant (ZS3101 vibration vs. ZS3101A rotary) and direct-plumb vs. 2.5L tank setup.',
      'Verify counter depth (440 mm footprint plus rear clearance for hoses/power cord) and single-phase 220V / 50Hz supply capacity for 2400W load.',
      'Confirm separate station requirements with our team: commercial grinder, water softening/filtration for local hardness, voltage stabilizer (AVR), delivery, commissioning, and applicable warranty/service scope.'
    ],
    alternatives: ['ZS3105', 'ZS3202'],
    relatedGuides: [
      { href: '../../blog/commercial-coffee-machine-quote-checklist-sri-lanka/', label: 'Commercial Coffee Machine Quote Checklist (Sri Lanka)' },
      { href: '../../blog/one-group-vs-two-group-commercial-espresso-machines/', label: '1-Group vs. 2-Group Commercial Espresso Machines' },
      { href: '../../blog/commercial-espresso-machine-buying-guide-sri-lanka/', label: 'Commercial Espresso Machine Buying Guide' }
    ]
  },
  {
    sku: 'ZS3105',
    slug: 'innosong-zs3105',
    title: 'INNOSONG ZS3105 1-Group Saturated Espresso Machine | Sip & Play',
    metaDesc: 'Verified specs for the INNOSONG ZS3105 1-group saturated commercial espresso machine (2400W, 330x485x390mm). Compare with ZS3101 and request a Sri Lankan quote.',
    h1: 'INNOSONG ZS3105 <em>1-group espresso machine</em>',
    eyebrow: 'COMMERCIAL COFFEE SYSTEMS — 1-GROUP SATURATED GROUP',
    opening: 'Looking for a narrow-front 1-group commercial espresso machine with a saturated brew group and top grouphead pressure gauge? Use the verified ZS3105 dimensions and checklists below to check counter fit and compare nearby models.',
    parentHub: { href: '../../commercial-coffee-machines/', label: 'Commercial Coffee Machines' },
    brandAnchor: '../../brands/#innosong',
    quoteHref: '../../contact/?item=ZS3105#quote',
    selectionReason: 'At 330 mm wide, the ZS3105 offers a saturated 0.55L brew boiler, 1.0L steam boiler, top grouphead pressure gauge, and lever steam engagement in a narrow counter frontage suited to tight specialty bars.',
    useCaseAndTradeOff: [
      '<strong>Best suited for:</strong> Compact specialty coffee bars, boutique eateries, and single-barista counters where width (330 mm) is tighter than depth (485 mm) and direct grouphead pressure visibility is preferred.',
      '<strong>Key trade-off:</strong> Like all 1-group machines (2400W), throughput is bounded by a single brew head. Compare with the 2-group ZS3202 if two staff need to extract espresso concurrently.',
      '<strong>Pump variants noted in factory data:</strong> Confirm whether your quotation specifies the rotary pump variant (ZS3105A) or vibration pump variant (ZS3105).'
    ],
    verifyBeforeOrdering: [
      'Confirm rotary (ZS3105A) vs. vibration (ZS3105) pump specification and water connection requirements.',
      'Check counter depth (485 mm body depth plus rear utility clearance) and dedicated 220V / 50Hz electrical circuit for 2400W draw.',
      'Confirm grinder pairing, water softener/filter cartridge setup, voltage protection (AVR), delivery, setup, and warranty/service terms in your written quote.'
    ],
    alternatives: ['ZS3101', 'ZS3202'],
    relatedGuides: [
      { href: '../../blog/commercial-coffee-machine-quote-checklist-sri-lanka/', label: 'Commercial Coffee Machine Quote Checklist (Sri Lanka)' },
      { href: '../../blog/one-group-vs-two-group-commercial-espresso-machines/', label: '1-Group vs. 2-Group Commercial Espresso Machines' },
      { href: '../../blog/how-to-start-plan-coffee-shop-cafe-sri-lanka/', label: 'How to Plan & Equip a Coffee Shop in Sri Lanka' }
    ]
  },
  {
    sku: 'ZS3202',
    slug: 'innosong-zs3202',
    title: 'INNOSONG ZS3202 2-Group Espresso Machine | Sip & Play',
    metaDesc: 'Verified specs for the INNOSONG ZS3202 2-group multi-boiler commercial espresso machine (4200W, 9.5L steam, 714x516x463mm). Compare and request a quote.',
    h1: 'INNOSONG ZS3202 <em>2-group espresso machine</em>',
    eyebrow: 'COMMERCIAL COFFEE SYSTEMS — 2-GROUP MULTI-BOILER',
    opening: 'Comparing two-group machines for your café or hotel bar? Use the verified ZS3202 dimensions, boiler capacities, and site checklist below to confirm counter fit, then compare it against the other models on your shortlist.',
    parentHub: { href: '../../commercial-coffee-machines/', label: 'Commercial Coffee Machines' },
    brandAnchor: '../../brands/#innosong',
    quoteHref: '../../contact/?item=ZS3202#quote',
    selectionReason: 'The ZS3202 combines dual 0.55L saturated coffee boilers with a 9.5L steam boiler, commercial 9-bar rotary pump, dual HD LCD shot timers, and dual 4-hole cool-touch steam wands with walnut lever actuation in a 714 mm width.',
    useCaseAndTradeOff: [
      '<strong>Best suited for:</strong> Busy cafés, bakery bistros, and hotel lounges running simultaneous espresso extraction and continuous milk texturing across two groups.',
      '<strong>Key trade-off:</strong> Requires a dedicated 4200W single-phase electrical supply, direct plumbed filtered water, drainage, and structural counter support for 55 kg dry weight. If counter width or electrical load is restricted, compare the 2400W 1-group ZS3101 or ZS3105. For heavier copper-boiler capacity (12L steam), compare the 6200W T&amp;Z KT3-2A.'
    ],
    verifyBeforeOrdering: [
      'Confirm electrical circuit sizing and voltage stabilizer (AVR) rating with a qualified electrician for the 4200W (220V / 50Hz) load.',
      'Check benchtop dimensions (714 × 516 × 463 mm), counter load capacity (55 kg dry weight plus operating water weight), direct potable water supply, and drainage routing.',
      'Verify complete station inclusions on the quote: commercial grinder, water softening/filtration, installation fittings, delivery, commissioning, barista handover, and warranty/service terms.'
    ],
    alternatives: ['ZS3101', 'KT3-2A'],
    relatedGuides: [
      { href: '../../blog/commercial-coffee-machine-quote-checklist-sri-lanka/', label: 'Commercial Coffee Machine Quote Checklist (Sri Lanka)' },
      { href: '../../blog/one-group-vs-two-group-commercial-espresso-machines/', label: '1-Group vs. 2-Group Commercial Espresso Machines' },
      { href: '../../blog/commercial-espresso-machine-buying-guide-sri-lanka/', label: 'Commercial Espresso Machine Buying Guide' }
    ]
  },
  {
    sku: 'KT3-2A',
    slug: 'tz-kt3-2a',
    title: 'T&Z KT3-2A 2-Group Multi-Boiler Espresso Machine | Sip & Play',
    metaDesc: 'Verified specs for the T&Z KT3-2A 2-group multi-boiler espresso machine (6200W, 12L copper steam boiler, 920x700x500mm). Request a Sri Lankan quote.',
    h1: 'T&amp;Z KT3-2A <em>2-group espresso machine</em>',
    eyebrow: 'COMMERCIAL COFFEE SYSTEMS — FLAGSHIP MULTI-BOILER T3',
    opening: 'Scoping a heavy-duty two-group multi-boiler platform for high-volume specialty coffee or hotel beverage service? Review the documented T&Z KT3-2A copper boiler capacities, footprint, and utility requirements below before requesting a quotation.',
    parentHub: { href: '../../commercial-coffee-machines/', label: 'Commercial Coffee Machines' },
    brandAnchor: '../../brands/#tz',
    quoteHref: '../../contact/?item=KT3-2A#quote',
    selectionReason: 'The KT3-2A features a 12L copper steam boiler (3500W), dual 1.0L copper brew boilers (1000W each), brass brew-head heaters (500W each), 0.1s micro-adjustable pre-infusion, and dual 5.0-inch touchscreens in a 6mm aluminum alloy chassis.',
    useCaseAndTradeOff: [
      '<strong>Best suited for:</strong> High-volume cafés, flagship specialty coffee bars, hotels, and banquet lounges needing large steam recovery (12L copper boiler) and independent multi-boiler thermal control.',
      '<strong>Key trade-off:</strong> Larger counter footprint (920 × 700 × 500 mm including levers), 76 kg dry weight, and 6200W electrical draw require careful bar planning and dedicated circuit wiring. Venues with tighter space or lower electrical capacity should compare the 4200W INNOSONG ZS3202.'
    ],
    verifyBeforeOrdering: [
      'Confirm electrical supply and breaker/AVR specification with a licensed electrician for the 6200W (220V / 50~60Hz) load.',
      'Confirm bar counter depth and structural strength for the 920 × 700 × 500 mm footprint (including levers) and 76 kg dry weight, plus water inlet, drainage, and finish choice.',
      'Confirm quotation scope line by line: water softening/filtration, grinders, delivery, site commissioning, training, spare parts, and warranty/service terms.'
    ],
    alternatives: ['ZS3202', 'ZS3105'],
    relatedGuides: [
      { href: '../../blog/commercial-coffee-machine-quote-checklist-sri-lanka/', label: 'Commercial Coffee Machine Quote Checklist (Sri Lanka)' },
      { href: '../../blog/commercial-espresso-machine-buying-guide-sri-lanka/', label: 'Commercial Espresso Machine Buying Guide' },
      { href: '../../blog/hotel-kitchen-equipment-procurement-guide/', label: 'Hotel & Resort Kitchen Equipment Procurement Guide' }
    ]
  },
  {
    sku: 'VK-1',
    slug: 'tz-galaxy-vk-1',
    title: 'T&Z Galaxy U8 VK-1 Single-Head Tea Machine | Sip & Play',
    metaDesc: 'Verified specs for the T&Z Galaxy U8 VK-1 single-head commercial tea extraction machine (3500W, 1.0L extraction + 6.6L heat exchange boiler). Request a quote.',
    h1: 'T&amp;Z Galaxy U8 VK-1 <em>single-head tea machine</em>',
    eyebrow: 'COMMERCIAL TEA BREWING — SINGLE-HEAD EXTRACTOR',
    opening: 'Evaluating a commercial fresh-leaf tea extraction machine for a staffed café or beverage bar? Review the documented T&Z Galaxy U8 VK-1 boiler capacities, 6-stage pulse controls, and verification checklist below before requesting a quote.',
    parentHub: { href: '../../commercial-tea-machines/', label: 'Commercial Tea Machines' },
    brandAnchor: '../../brands/#tz',
    quoteHref: '../../contact/?brand=T%26Z%20Galaxy%20U8%20VK-1#quote',
    neutralMounting: true,
    selectionReason: 'The VK-1 pairs a 1.0L stainless extraction boiler and 6.6L heat-exchange boiler with 6-stage segmented pulse brewing (1g precision, up to 6 programmable formulas on a 2.8-inch color touchscreen) for made-to-order fresh loose-leaf tea.',
    useCaseAndTradeOff: [
      '<strong>Best suited for:</strong> Staffed cafés, specialty tea bars, and restaurant beverage counters brewing fresh loose-leaf tea orders one head at a time.',
      '<strong>Key trade-off:</strong> Built for staffed fresh-leaf extraction, not unattended self-service premix vending or tea-factory processing. If peak service requires brewing two tea orders simultaneously or integrated side steam wands, compare the dual-head VK-2.'
    ],
    verifyBeforeOrdering: [
      'Confirm exact local mounting configuration (countertop vs. recessed/under-counter layout), local model plate, and dated manufacturer installation drawing with our technical team before fabricating any millwork.',
      'Confirm 220V / 50~60Hz electrical circuit capacity for 3500W draw, inline voltage stabilizer (AVR), water softening/filtration, and drainage access.',
      'Test your actual tea leaf varieties and recipes in a demonstration where possible, and confirm included accessories, commissioning, training, and warranty/service terms on the written quotation.'
    ],
    alternatives: ['VK-2', 'KT3-2A'],
    relatedGuides: [
      { href: '../../blog/tea-brewer-vs-premix-dispenser/', label: 'Tea Brewer or Premix Dispenser? Café & Hotel Guide' },
      { href: '../../blog/under-counter-tea-espresso-steam-systems-explained/', label: 'Commercial Tea, Espresso & Steam Systems Explained' },
      { href: '../../blog/how-to-start-plan-coffee-shop-cafe-sri-lanka/', label: 'How to Plan & Equip a Coffee Shop in Sri Lanka' }
    ]
  },
  {
    sku: 'VK-2',
    slug: 'tz-galaxy-vk-2',
    title: 'T&Z Galaxy U8 VK-2 Dual-Head Tea Machine | Sip & Play',
    metaDesc: 'Verified specs for the T&Z Galaxy U8 VK-2 dual-head commercial tea extraction machine (6200W, dual 1.0L extraction + 11.0L steam boiler). Request a quote.',
    h1: 'T&amp;Z Galaxy U8 VK-2 <em>dual-head tea machine</em>',
    eyebrow: 'COMMERCIAL TEA BREWING — DUAL-HEAD EXTRACTOR',
    opening: 'Comparing dual-head fresh-leaf tea extraction systems for a high-demand café, specialty tea bar, or hotel lounge? Use the documented T&Z Galaxy U8 VK-2 boiler specs, electrical load, and pre-order checklist below.',
    parentHub: { href: '../../commercial-tea-machines/', label: 'Commercial Tea Machines' },
    brandAnchor: '../../brands/#tz',
    quoteHref: '../../contact/?brand=T%26Z%20Galaxy%20U8%20VK-2#quote',
    neutralMounting: true,
    selectionReason: 'The VK-2 provides dual independent 1.0L stainless extraction boilers, an 11.0L steam boiler, dual 2.8-inch touchscreens with 6-stage segmented pulse extraction (1g precision), dual side steam wands, and a central hot water faucet.',
    useCaseAndTradeOff: [
      '<strong>Best suited for:</strong> Staffed specialty tea bars, busy cafés, and hotel beverage lounges where baristas need to brew two loose-leaf orders concurrently (for example, black tea and green/oolong profiles) alongside steam and hot water access.',
      '<strong>Key trade-off:</strong> Requires 6200W electrical capacity and wider bar space than the single-head VK-1. Like the VK-1, it is a staffed fresh-leaf beverage extractor—not an unattended premix dispenser or industrial tea-processing machine.'
    ],
    verifyBeforeOrdering: [
      'Confirm exact local mounting configuration (countertop vs. recessed/under-counter layout), local model plate, and dated manufacturer installation drawing with our technical team before preparing millwork.',
      'Confirm dedicated 220V / 50~60Hz electrical supply and AVR sizing with a licensed electrician for the 6200W load, plus filtered potable water supply and drainage.',
      'Verify beverage recipe fit (leaf cut, brew time, milk-tea workflow) and confirm included drip deck/accessories, commissioning, and warranty/service scope on the written quote.'
    ],
    alternatives: ['VK-1', 'KT3-2A'],
    relatedGuides: [
      { href: '../../blog/tea-brewer-vs-premix-dispenser/', label: 'Tea Brewer or Premix Dispenser? Café & Hotel Guide' },
      { href: '../../blog/under-counter-tea-espresso-steam-systems-explained/', label: 'Commercial Tea, Espresso & Steam Systems Explained' },
      { href: '../../blog/how-to-start-plan-coffee-shop-cafe-sri-lanka/', label: 'How to Plan & Equip a Coffee Shop in Sri Lanka' }
    ]
  }
];

function stripCutoutFromDimensions(dimStr) {
  return String(dimStr || '').replace(/\s*\(Cut-out:[^)]*\)/i, '').trim();
}

function buildPageHtml(cfg, product, bySku) {
  const canonical = `https://sipandplaylk.co/equipment/${cfg.slug}/`;
  const imgRel = '../../' + product.image.replace(/^\//, '');
  const img600Rel = imgRel.replace(/\.webp$/i, '-600w.webp');
  const img600Disk = path.join(ROOT, decodeURIComponent(product.image.replace(/^\//, '').replace(/\.webp$/i, '-600w.webp')));
  const imgSrcsetAttr = fs.existsSync(img600Disk)
    ? ` srcset="${escHtml(img600Rel)} 600w, ${escHtml(imgRel)} 1200w" sizes="(max-width: 768px) 100vw, 480px"`
    : '';
  const imgAbs = 'https://sipandplaylk.co/' + product.image.replace(/^\//, '');
  const dimsDisplay = cfg.neutralMounting ? stripCutoutFromDimensions(product.dimensions) : product.dimensions;
  const displayName = cfg.neutralMounting
    ? product.name.replace(/\bUnder-Counter\s+/i, '')
    : product.name;
  const materialDisplay = cfg.neutralMounting
    ? product.material.replace(/Countertop Tower/gi, 'Extraction Tower').replace(/Countertop Towers/gi, 'Extraction Towers')
    : product.material;

  const specRows = [
    ['Model / SKU', product.sku],
    ['Brand', product.brand],
    ['Equipment Class', cfg.neutralMounting ? 'Commercial Tea Extraction Machine' : product.subCategory],
    ['Electrical Power', product.power],
    ['Dimensions (W × D × H)', dimsDisplay],
    ['Boiler / Tank Capacity', product.capacity],
    ['Construction', materialDisplay],
    ['Country of Manufacture', product.origin]
  ].filter(([, v]) => v && String(v).trim() !== '');

  // Safe JSON payload for client-side "Add to equipment list" using existing sip_project_schedule localStorage format
  const scheduleItemJson = JSON.stringify({
    id: product.id,
    sku: product.sku,
    name: displayName,
    brand: product.brand,
    category: product.category,
    subCategory: product.subCategory,
    power: product.power,
    dimensions: dimsDisplay,
    capacity: product.capacity,
    origin: product.origin,
    image: product.image,
    quantity: 1
  }).replace(/</g, '\\u003c');

  // Alternative comparison rows
  const altRows = [cfg.sku, ...cfg.alternatives]
    .map(sku => {
      const p = bySku.get(sku);
      const c = PILOT_CONFIGS.find(x => x.sku === sku);
      if (!p || !c) return '';
      const isCurrent = sku === cfg.sku;
      const d = c.neutralMounting ? stripCutoutFromDimensions(p.dimensions) : p.dimensions;
      const label = isCurrent
        ? `<strong>${escHtml(p.brand)} ${escHtml(p.sku)} (This model)</strong>`
        : `<a href="../${escHtml(c.slug)}/" style="font-weight:600; text-decoration:underline;">${escHtml(p.brand)} ${escHtml(p.sku)} →</a>`;
      return `
                      <tr>
                        <th scope="row">${label}</th>
                        <td>${escHtml(c.neutralMounting ? 'Commercial Tea Extractor' : p.subCategory)}</td>
                        <td>${escHtml(p.power)}</td>
                        <td>${escHtml(d)}</td>
                        <td>${escHtml(p.capacity)}</td>
                      </tr>`;
    })
    .join('');

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${canonical}#product`,
        'name': displayName,
        'sku': product.sku,
        'brand': { '@type': 'Brand', 'name': product.brand },
        'category': product.category,
        'image': imgAbs,
        'description': cfg.metaDesc,
        'url': canonical,
        'additionalProperty': specRows.map(([name, value]) => ({
          '@type': 'PropertyValue',
          'name': name,
          'value': value
        }))
      },
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        'url': canonical,
        'name': cfg.title,
        'description': cfg.metaDesc,
        'inLanguage': 'en',
        'isPartOf': { '@id': 'https://sipandplaylk.co/#website' },
        'publisher': { '@id': 'https://sipandplaylk.co/#organization' },
        'mainEntity': { '@id': `${canonical}#product` }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://sipandplaylk.co/' },
          { '@type': 'ListItem', 'position': 2, 'name': 'Equipment Catalogue', 'item': 'https://sipandplaylk.co/equipment/' },
          { '@type': 'ListItem', 'position': 3, 'name': cfg.parentHub.label, 'item': `https://sipandplaylk.co/${cfg.parentHub.href.replace('../../', '')}` },
          { '@type': 'ListItem', 'position': 4, 'name': `${product.brand} ${product.sku}`, 'item': canonical }
        ]
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${escHtml(cfg.metaDesc)}" />
  <meta name="robots" content="index, follow" />
  <title>${escHtml(cfg.title)}</title>
  <link rel="canonical" href="${escHtml(canonical)}" />
  <link rel="icon" type="image/png" href="/images/favicon/favicon-192.png" />
  <link rel="apple-touch-icon" href="/images/favicon/favicon-192.png" />
  <link rel="stylesheet" href="../../style.css" />
  <link rel="preload" as="font" type="font/woff2" href="/fonts/inter-normal-latin.woff2" crossorigin />
  <link rel="preload" as="font" type="font/woff2" href="/fonts/playfair-display-normal-latin.woff2" crossorigin />

  <meta property="og:site_name" content="Sip &amp; Play" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${escHtml(cfg.title)}" />
  <meta property="og:description" content="${escHtml(cfg.metaDesc)}" />
  <meta property="og:image" content="${escHtml(imgAbs)}" />
  <meta property="og:image:alt" content="${escHtml(displayName)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escHtml(cfg.title)}" />
  <meta name="twitter:description" content="${escHtml(cfg.metaDesc)}" />
  <meta name="twitter:image" content="${escHtml(imgAbs)}" />

  <script type="application/ld+json">
${JSON.stringify(schemaGraph, null, 2)}
  </script>
  <script src="../../analytics-init.js" defer></script>
</head>

<body class="theme-paper">
  <a href="#mainContent" class="skip-link">Skip to main content</a>
  <div id="scrollProgress"></div>

  <header class="site-header" id="siteHeader">
    <div class="container header-inner">
      <a class="logo" href="../../">Sip <span class="amp">&amp;</span> Play</a>
      <nav class="nav-desktop" aria-label="Primary Navigation">
        <a class="nav-link" href="../../">Home</a>
        <a class="nav-link" href="../../about/">About</a>
        <a class="nav-link" href="../../services/">Services</a>
        <a class="nav-link" href="../../projects/">Projects</a>
        <a class="nav-link active" href="../../equipment/">Equipment</a>
        <a class="nav-link" href="../../brands/">Brands</a>
        <a class="nav-link" href="../../contact/">Contact</a>
      </nav>
      <div class="header-actions">
        <a class="btn-premium btn-premium--primary" href="${escHtml(cfg.quoteHref)}">Request a Quote <span class="arrow-icon">→</span></a>
        <button class="menu-toggle" id="menuToggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="mobMenu">
          <span class="bar"></span><span class="bar"></span><span class="bar"></span>
        </button>
      </div>
    </div>
  </header>

  <div class="mob-menu" id="mobMenu">
    <div class="mob-menu-inner container">
      <nav class="mob-nav-links" aria-label="Mobile Navigation">
        <a class="mob-nav__link" href="../../">Home</a>
        <a class="mob-nav__link" href="../../about/">About</a>
        <a class="mob-nav__link" href="../../services/">Services</a>
        <a class="mob-nav__link" href="../../projects/">Projects</a>
        <a class="mob-nav__link active" href="../../equipment/">Equipment</a>
        <a class="mob-nav__link" href="../../brands/">Brands</a>
        <a class="mob-nav__link" href="../../contact/">Contact</a>
      </nav>
      <div class="mob-menu-footer">
        <a class="btn-premium btn-premium--primary" style="width: 100%; margin-bottom: 1rem;" href="${escHtml(cfg.quoteHref)}">Request a ${escHtml(product.sku)} Quote <span class="arrow-icon">→</span></a>
        <a class="btn-premium btn-premium--secondary" style="width: 100%; border-color: #25D366; color: #25D366;"
          href="https://wa.me/94702700500?text=${encodeURIComponent(`Hi Sip & Play, I would like specifications and a Sri Lankan quotation for ${product.brand} ${product.sku}.`)}"
          target="_blank" rel="noopener">Chat on WhatsApp</a>
      </div>
    </div>
  </div>

  <main id="mainContent" data-model-sku="${escHtml(product.sku)}" data-model-brand="${escHtml(product.brand)}" data-model-category="${escHtml(product.category)}">
    <section class="legal-header theme-charcoal">
      <div class="container">
        <nav class="article-breadcrumb" aria-label="Breadcrumb">
          <a href="../../">Home</a>
          <span class="sep">/</span>
          <a href="../../equipment/">Equipment</a>
          <span class="sep">/</span>
          <a href="${escHtml(cfg.parentHub.href)}">${escHtml(cfg.parentHub.label)}</a>
          <span class="sep">/</span>
          <span>${escHtml(product.brand)} ${escHtml(product.sku)}</span>
        </nav>
        <span class="section-tag">${escHtml(cfg.eyebrow)}</span>
        <h1 class="editorial" style="font-size:var(--t-hero); line-height:1.06; max-width:980px; margin-bottom:var(--sp-6);">
          ${cfg.h1}
        </h1>
        <p style="font-size:var(--t-xl); line-height:1.7; max-width:820px; font-weight:300; margin-bottom:var(--sp-6);">
          ${escHtml(cfg.opening)}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:0.85rem; align-items:center;">
          <a href="${escHtml(cfg.quoteHref)}" class="btn-premium btn-premium--primary">Request a ${escHtml(product.sku)} quote <span class="arrow-icon">→</span></a>
          <button type="button" id="modelAddScheduleBtn" class="btn-premium btn-premium--secondary" style="border-color:rgba(212,163,115,0.55); color:var(--accent-brand);">+ Add to equipment list</button>
          <a href="${escHtml(cfg.parentHub.href)}" class="btn-premium btn-premium--secondary" style="border-color:rgba(255,255,255,0.3); color:#fff;">Compare in ${escHtml(cfg.parentHub.label)}</a>
        </div>
        <p id="modelScheduleStatus" aria-live="polite" style="font-family:var(--font-mono); font-size:0.76rem; color:var(--accent-brand); margin-top:0.85rem; min-height:1.2em;"></p>
      </div>
    </section>

    <section class="section-pad theme-paper">
      <div class="container">
        <div class="grid-12" style="align-items:start; gap:2rem; margin-bottom:var(--sp-12);">
          <div class="col-5">
            <div class="arch-panel" style="padding:1.25rem; background:#14171d; border-color:var(--border-dark);">
              <div class="img-frame img-frame--4-3" style="background:#14171d; border:none;">
                <img src="${escHtml(imgRel)}"${imgSrcsetAttr} alt="${escHtml(displayName)}" width="800" height="600" fetchpriority="high" decoding="async" style="object-fit:contain; padding:0.75rem; filter:none;" />
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; padding-top:0.85rem; margin-top:0.85rem; border-top:1px solid var(--border-dark); font-family:var(--font-mono); font-size:0.72rem; color:var(--stone-light);">
                <span>SKU: ${escHtml(product.sku)}</span>
                <span>Brand: ${escHtml(product.brand)}</span>
              </div>
            </div>
          </div>

          <div class="col-7">
            <span class="section-tag">01 / DOCUMENTED SPECIFICATIONS</span>
            <h2 class="legal-section-title" style="margin-bottom:0.85rem;">Verified Manufacturer Details for ${escHtml(product.brand)} ${escHtml(product.sku)}</h2>
            <p style="font-size:0.98rem; line-height:1.7; margin-bottom:1.25rem;">
              ${escHtml(cfg.selectionReason)}
            </p>
            <div class="legal-table-container" style="margin-top:0;">
              <table class="legal-table">
                <caption style="text-align:left; font-family:var(--font-mono); font-size:0.7rem; letter-spacing:0.08em; text-transform:uppercase; padding:0.65rem 1rem; color:var(--stone-dark);">
                  Documented fields from Sip &amp; Play manufacturer dataset (confirm final local shipment sheet on quotation)
                </caption>
                <tbody>
${specRows.map(([k, v]) => `                  <tr><th scope="row" style="width:36%;">${escHtml(k)}</th><td>${escHtml(v)}</td></tr>`).join('\n')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="grid-12" style="gap:2rem; margin-bottom:var(--sp-12);">
          <div class="col-6">
            <div class="arch-panel" style="height:100%;">
              <span class="legal-section-tag">02 / USE CASE &amp; TRADE-OFFS</span>
              <h2 class="legal-section-title">When ${escHtml(product.sku)} Fits — and When to Step Up or Down</h2>
              <ul class="article-checklist" style="margin-bottom:0;">
${cfg.useCaseAndTradeOff.map(item => `                <li>${item}</li>`).join('\n')}
              </ul>
            </div>
          </div>
          <div class="col-6">
            <div class="arch-panel" style="height:100%;">
              <span class="legal-section-tag">03 / PRE-ORDER CHECKLIST</span>
              <h2 class="legal-section-title">What to Verify Before Ordering</h2>
              <ul class="article-checklist" style="margin-bottom:0;">
${cfg.verifyBeforeOrdering.map(item => `                <li>${escHtml(item)}</li>`).join('\n')}
              </ul>
            </div>
          </div>
        </div>

        <div style="margin-bottom:var(--sp-12);">
          <span class="legal-section-tag">04 / NEAREST ALTERNATIVES</span>
          <h2 class="legal-section-title">Compare ${escHtml(product.sku)} Side by Side</h2>
          <div class="legal-table-container">
            <table class="legal-table">
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Equipment Class</th>
                  <th scope="col">Power</th>
                  <th scope="col">Dimensions</th>
                  <th scope="col">Boiler / Capacity</th>
                </tr>
              </thead>
              <tbody>${altRows}
              </tbody>
            </table>
          </div>
        </div>

        <div class="arch-panel" style="margin-bottom:var(--sp-12);">
          <span class="legal-section-tag">05 / RELATED PLANNING GUIDES &amp; HUBS</span>
          <h2 class="legal-section-title">Continue Planning Your Beverage Bar</h2>
          <ul style="list-style:none; padding:0; margin:0; display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:0.85rem;">
            <li><a href="${escHtml(cfg.parentHub.href)}" style="font-weight:600; text-decoration:underline;">← Back to ${escHtml(cfg.parentHub.label)}</a></li>
            <li><a href="${escHtml(cfg.brandAnchor)}" style="font-weight:600; text-decoration:underline;">View ${escHtml(product.brand)} Brand Overview →</a></li>
            <li><a href="../../equipment/" style="font-weight:600; text-decoration:underline;">Browse Full Equipment Catalogue →</a></li>
${cfg.relatedGuides.map(g => `            <li><a href="${escHtml(g.href)}" style="font-weight:600; text-decoration:underline;">${escHtml(g.label)} →</a></li>`).join('\n')}
          </ul>
        </div>

        <div class="article-cta-box">
          <h3>Request a ${escHtml(product.brand)} ${escHtml(product.sku)} Quotation</h3>
          <p>
            Current LKR pricing, local stock lead time, filtration/AVR requirements, and installation scope are confirmed per site. Request a written quotation for ${escHtml(product.sku)} or add it to your multi-item equipment schedule.
          </p>
          <div class="cta-actions">
            <a href="${escHtml(cfg.quoteHref)}" class="btn-premium btn-premium--primary">Request a ${escHtml(product.sku)} quote <span class="arrow-icon">→</span></a>
            <a href="../../equipment/" class="btn-premium btn-premium--secondary" style="border-color:rgba(255,255,255,0.3); color:#fff;">Open Equipment Schedule Catalogue</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer theme-charcoal">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4 class="footer-brand">Sip <span class="amp">&amp;</span> Play</h4>
          <p class="footer-desc">Designing, supplying, and building high-performance commercial kitchens for hotels,
            resorts, and industrial operations across Sri Lanka, Maldives, and Thailand.</p>
        </div>
        <div class="footer-col">
          <h5 class="footer-title">Company</h5>
          <a href="../../about/">About Us</a>
          <a href="../../services/">Services</a>
          <a href="../../projects/">Projects</a>
          <a href="../../blog/">Blogs</a>
          <a href="../../contact/">Contact</a>
          <a href="../../terms/">Terms &amp; Conditions</a>
          <a href="../../privacy/">Privacy Policy</a>
        </div>
        <div class="footer-col">
          <h5 class="footer-title">Equipment</h5>
          <a href="../../commercial-coffee-machines/">Coffee &amp; Espresso</a>
          <a href="../../commercial-tea-machines/">Commercial Tea Machines</a>
          <a href="../../commercial-cooking-equipment/">Cooking Equipment</a>
          <a href="../../commercial-refrigeration/">Refrigeration</a>
          <a href="../../commercial-ice-machines/">Commercial Ice Machines</a>
          <a href="../../commercial-bakery-equipment/">Bakery Equipment</a>
          <a href="../../stainless-steel-kitchen-fabrication/">Stainless Fabrication</a>
          <a href="../../equipment/">Full Catalogue</a>
        </div>
        <div class="footer-col">
          <h5 class="footer-title">Services</h5>
          <a href="../../commercial-kitchen-design/">Commercial Kitchen Design</a>
          <a href="../../services/#workflow">Workflow Optimization</a>
          <a href="../../services/#interiors">Restaurant Interiors</a>
          <a href="../../brands/">Authorized Brands</a>
        </div>
        <div class="footer-col">
          <h5 class="footer-title">Contact</h5>
          <a href="tel:+94702700500">Phone: +94 702 700 500</a>
          <a href="https://wa.me/94702700500">WhatsApp: +94 702 700 500</a>
          <a href="mailto:info@sipandplay.lk">Email: info@sipandplay.lk</a>
          <p>11A/1 Rathnawali Rd, Dehiwela</p>
          <div class="social-links">
            <a href="https://www.instagram.com/sipandplay.co/" target="_blank" rel="noopener">Instagram</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 Sip &amp; Play. All rights reserved. &bull; <a href="../../terms/" class="footer-legal-link">Terms &amp; Conditions</a> &bull; <a href="../../privacy/" class="footer-legal-link">Privacy Policy</a></p>
        <p class="footer-agency">Designed and Developed by <a href="https://universalcode.site/" target="_blank" rel="noopener sponsored nofollow" class="footer-agency-link">UCODE</a></p>
      </div>
    </div>
  </footer>

  <script src="../../script.js" defer></script>
  <script>
    (function () {
      var MODEL_ITEM = ${scheduleItemJson};
      var KEY = 'sip_project_schedule';
      var btn = document.getElementById('modelAddScheduleBtn');
      var statusEl = document.getElementById('modelScheduleStatus');
      if (!btn) return;

      function readSchedule() {
        try {
          var parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
          return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
      }

      function syncBtn() {
        var list = readSchedule();
        var exists = list.some(function (i) { return String(i.id) === String(MODEL_ITEM.id); });
        btn.textContent = exists ? '✓ In equipment list (view on Catalogue)' : '+ Add to equipment list';
        if (exists && statusEl) {
          statusEl.innerHTML = 'Saved in your equipment schedule (' + list.length + ' model' + (list.length === 1 ? '' : 's') + '). <a href="../../equipment/" style="color:inherit; text-decoration:underline;">Review schedule on Catalogue →</a>';
        }
      }

      syncBtn();

      btn.addEventListener('click', function () {
        var list = readSchedule();
        var exists = list.some(function (i) { return String(i.id) === String(MODEL_ITEM.id); });
        if (exists) {
          window.location.href = '../../equipment/';
          return;
        }
        list.push(Object.assign({}, MODEL_ITEM, { quantity: 1 }));
        try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
        syncBtn();
        if (window.SipAnalytics) {
          window.SipAnalytics.track('quote_request_click', {
            page_type: 'equipment_model_detail',
            content_category: 'model_schedule_add',
            equipment_category: MODEL_ITEM.category,
            equipment_name: MODEL_ITEM.sku,
            brand_name: MODEL_ITEM.brand,
            cta_location: 'hero_section',
            link_type: 'add_to_schedule'
          });
        }
      });
    })();
  </script>
</body>

</html>
`;
}

function main() {
  const products = loadBrandProducts();
  const bySku = new Map();
  products.forEach(p => {
    if (p && p.sku) bySku.set(String(p.sku).trim().toUpperCase(), p);
  });

  const seenSlugs = new Set();
  const written = [];

  for (const cfg of PILOT_CONFIGS) {
    if (seenSlugs.has(cfg.slug)) {
      throw new Error(`Duplicate model slug detected: ${cfg.slug}`);
    }
    seenSlugs.add(cfg.slug);

    const product = bySku.get(cfg.sku.toUpperCase());
    if (!product) {
      throw new Error(`Missing verified brand product record for SKU: ${cfg.sku}`);
    }

    const imgFile = path.join(ROOT, decodeURIComponent(product.image.replace(/^\//, '')));
    if (!fs.existsSync(imgFile)) {
      throw new Error(`Missing verified image file for ${cfg.sku}: ${imgFile}`);
    }

    const outDir = path.join(ROOT, 'equipment', cfg.slug);
    fs.mkdirSync(outDir, { recursive: true });
    const outFile = path.join(outDir, 'index.html');
    const html = buildPageHtml(cfg, product, bySku);
    const prev = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
    if (prev !== html) {
      fs.writeFileSync(outFile, html, 'utf8');
      written.push({ slug: cfg.slug, status: 'written' });
    } else {
      written.push({ slug: cfg.slug, status: 'unchanged' });
    }
  }

  console.log('Verified Product Pilot Build:', JSON.stringify(written));
}

main();
