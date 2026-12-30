/* ============================================================
   SIP & PLAY — COMMERCIAL CATALOGUE ENGINE
   Data source: catalog_products_normalized.js (622 OCR-derived records)
   via products-data.js shim → window.SIP_PRODUCTS

   Features:
   - Dynamic category tabs generated from real catalog data
   - Dynamic brand filter from real non-empty brand values
   - Dynamic power/utility filter from real data values
   - Filters with zero matching products are not displayed
   - 24-products-per-page pagination
   - Spec modal shows only non-empty fields (no invented fallback values)
   - "Add to Schedule" / "Request Quotation" flow preserved
   - WhatsApp / contact behavior preserved
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.SIP_PRODUCTS || !Array.isArray(window.SIP_PRODUCTS)) {
    console.error('[SIP] SIP_PRODUCTS dataset not loaded. Check script tag order in equipment.html.');
    return;
  }

  /* ----------------------------------------------------------
     IMAGE HELPER
     Returns genuine verified product image path.
     No placeholder SVGs or dummy images are assigned.
  ---------------------------------------------------------- */
  function getProductImage(product) {
    if (product && product.image && typeof product.image === 'string') {
      var img = product.image.trim();
      if (
        img &&
        img.indexOf('placeholder') === -1 &&
        img.indexOf('category-placeholder') === -1 &&
        img.indexOf('REPLACE-WITH') === -1
      ) {
        if (!img.startsWith('http') && !img.startsWith('/') && !img.startsWith('../')) {
          if (window.location.pathname.includes('/equipment') || window.location.pathname.includes('/portal')) {
            return '../' + img;
          }
        }
        return img;
      }
    }
    return '';
  }

  /* ----------------------------------------------------------
     LOAD BASE PRODUCTS + LOCAL ADMIN OVERRIDES
     Strictly filters for eligible products with genuine images.
  ---------------------------------------------------------- */
  const baseProducts   = Array.isArray(window.SIP_PRODUCTS) ? window.SIP_PRODUCTS : [];
  const customProducts = JSON.parse(localStorage.getItem('sip_custom_products') || '[]');
  const deletedIds     = JSON.parse(localStorage.getItem('sip_deleted_ids')     || '[]');
  const deletedIdSet   = new Set(deletedIds);

  // Only products with valid names and genuine verified images are allowed on the live website
  let allProducts = baseProducts.filter(p => {
    if (!p || deletedIdSet.has(p.id)) return false;
    var name = (p.name || '').trim();
    if (!name) return false;
    if (p.imageVerified !== true) return false;
    var img = getProductImage(p);
    return Boolean(img);
  });

  customProducts.forEach(c => {
    if (c && c.name && c.name.trim() && c.imageVerified !== false) {
      const img = getProductImage(c);
      if (img) {
        c.image = img;
        const idx = allProducts.findIndex(p => p.id === c.id);
        if (idx > -1) { allProducts[idx] = c; } else { allProducts.unshift(c); }
      }
    }
  });

  // Ensure all active products have genuine images resolved, deduplicated, and pre-indexed for O(1) search
  const seenCatalogSkus = new Set();
  const seenCatalogNameImgs = new Set();
  const productById = new Map();

  allProducts = allProducts.filter(p => {
    p.image = getProductImage(p);
    if (!p.image || !p.name || !p.name.trim()) return false;
    const rawSku = (p.sku || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const normName = (p.name || '').trim().toLowerCase();
    const nameImgKey = `${normName}:::${p.image}`;
    if (rawSku && seenCatalogSkus.has(rawSku)) return false;
    if (seenCatalogNameImgs.has(nameImgKey)) return false;
    if (rawSku) seenCatalogSkus.add(rawSku);
    seenCatalogNameImgs.add(nameImgKey);
    return true;
  });

  /* ----------------------------------------------------------
     SEARCH NORMALISATION & VERIFIED ALIAS HELPERS
     Normalises case, punctuation, hyphenation, singular/plural,
     and brand variants without substring false positives.
  ---------------------------------------------------------- */
  const SINGULAR_MAP = {
    machines: 'machine', brewers: 'brewer', extractors: 'extractor',
    ovens: 'oven', chillers: 'chiller', freezers: 'freezer',
    mixers: 'mixer', fryers: 'fryer', grinders: 'grinder',
    printers: 'printer', tables: 'table', sinks: 'sink',
    ranges: 'range', proofers: 'proofer', sheeters: 'sheeter',
    steamers: 'steamer', washers: 'washer', dishwashers: 'dishwasher',
    boilers: 'boiler', blenders: 'blender', kettles: 'kettle',
    griddles: 'griddle', toasters: 'toaster', makers: 'maker',
    cabinets: 'cabinet', counters: 'counter', hoods: 'hood',
    systems: 'system', units: 'unit', stations: 'station',
    espressos: 'espresso', coffees: 'coffee', teas: 'tea',
    pizzas: 'pizza', burners: 'burner', racks: 'rack'
  };

  function singularizeWord(w) {
    if (!w) return '';
    if (SINGULAR_MAP[w]) return SINGULAR_MAP[w];
    if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) {
      return w.slice(0, -1);
    }
    return w;
  }

  function normalizeSearchText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/t\s*(?:&|and)\s*z/g, 'tz')
      .replace(/[&/+]/g, ' ')
      .replace(/[-–—_.,:;()[\]"'’]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function compactToken(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function tokenizeNormalized(str) {
    const norm = normalizeSearchText(str);
    if (!norm) return [];
    return norm.split(' ').filter(Boolean).map(singularizeWord);
  }

  function extractSkuTokens(sku) {
    const tokens = new Set();
    const raw = String(sku || '').toLowerCase().trim();
    if (!raw) return tokens;
    const fullCompact = compactToken(raw);
    if (fullCompact) tokens.add(fullCompact);
    raw.split(/[\s/,()]+/).forEach(part => {
      const c = compactToken(part);
      if (c) tokens.add(c);
    });
    return tokens;
  }

  function indexProducts(productsList) {
    productById.clear();
    productsList.forEach((p, idx) => {
      const sub = (p.subCategory || '').trim().toLowerCase();
      const cat = (p.category || '').trim().toLowerCase();
      const brandRaw = (p.brand || '').trim().toLowerCase();
      const skuRaw = (p.sku || '').trim();

      const fullFields = [
        p.name, p.sku, p.brand, p.category, p.subCategory,
        p.origin, p.power, p.description, p.otherSpecifications
      ].filter(Boolean).join(' ');

      p._indexOrder = idx;
      p._haystack = fullFields.toLowerCase();
      p._nameNorm = normalizeSearchText(p.name);
      p._subCatNorm = normalizeSearchText(p.subCategory);
      p._catNorm = normalizeSearchText(p.category);
      p._brandNorm = normalizeSearchText(p.brand);
      p._brandCompact = compactToken(brandRaw.replace(/\band\b/g, ''));
      p._skuCompact = compactToken(skuRaw);
      p._skuTokens = extractSkuTokens(skuRaw);
      p._nameTokens = new Set(tokenizeNormalized(p.name));
      p._allTokens = new Set(tokenizeNormalized(fullFields));

      // Verified role flags derived strictly from product metadata
      p._isEspressoMachine = /espresso\s+machine/.test(sub);
      p._isAmericanoMachine = sub === 'drip & americano coffee brewers';
      p._isTeaExtractor = sub === 'under-counter tea brewers';
      p._isBroadTeaMachine = sub === 'under-counter tea brewers' || sub === 'commercial tea brewers';
      p._isSteamStation = sub === 'under-counter steam stations';
      p._isAccessoryOrPrinter =
        sub === 'consumables & accessories' ||
        sub === 'coffee art & food printers' ||
        sub === 'portable food printers';

      productById.set(String(p.id), p);
    });
  }

  indexProducts(allProducts);

  /* ----------------------------------------------------------
     OPTIONAL SUPABASE CLOUD SYNC (unchanged from original)
  ---------------------------------------------------------- */
  if (window.SipSupabase && window.SipSupabase.isConfigured()) {
    const client = window.SipSupabase.getClient();
    if (client) {
      try {
        const { data, error } = await client.from('products').select('*').order('id', { ascending: false });
        if (!error && data && data.length > 0) {
          allProducts = data
            .map(d => ({
              id:          d.id,
              sku:         d.sku,
              name:        (d.name || '').trim(),
              brand:       d.brand,
              category:    d.category,
              subCategory: d.sub_category || d.category,
              power:       d.power,
              powerKw:     d.power_kw,
              dimensions:  d.dimensions,
              origin:      d.origin,
              material:    d.material || '',
              description: d.description,
              image:       getProductImage(d),
              featured:    Boolean(d.featured)
            }))
            .filter(p => Boolean(p.name && p.image));
          indexProducts(allProducts);
        }
      } catch (err) {
        console.warn('[SIP] Supabase sync notice, using local cache:', err);
      }
    }
  }

  /* ----------------------------------------------------------
     STATE
  ---------------------------------------------------------- */
  let filteredProducts = [...allProducts];
  let currentPage     = 1;
  const itemsPerPage  = 24;

  let currentCategory = 'all';
  let currentBrand    = 'all';
  let currentPower    = 'all';
  let currentSort     = 'featured';
  let searchQuery     = '';

  /* ----------------------------------------------------------
     DOM REFERENCES
  ---------------------------------------------------------- */
  const searchInput      = document.getElementById('catSearch');
  const catGrid          = document.getElementById('catGrid');
  const catPagination    = document.getElementById('catPagination');
  const catResultCount   = document.getElementById('catResultCount');
  const catClearFilters  = document.getElementById('catClearFiltersBtn');
  const catSearchAssist  = document.getElementById('catSearchAssist');
  const catFiltersWrap   = document.getElementById('catFilters');
  const brandSelect      = document.getElementById('brandSelect');
  const powerSelect      = document.getElementById('powerSelect');
  const sortSelect       = document.getElementById('sortSelect');
  const specModal        = document.getElementById('specModal');
  const specModalBody    = document.getElementById('specModalBody');
  const specModalClose   = document.getElementById('specModalClose');

  // Schedule Cart & Drawer DOM References
  let projectSchedule          = JSON.parse(localStorage.getItem('sip_project_schedule') || '[]');
  const navScheduleBtn         = document.getElementById('navScheduleBtn');
  const navScheduleBadge       = document.getElementById('navScheduleBadge');
  const scheduleDrawer         = document.getElementById('scheduleDrawer');
  const scheduleDrawerBackdrop = document.getElementById('scheduleDrawerBackdrop');
  const scheduleDrawerClose    = document.getElementById('scheduleDrawerClose');
  const scheduleItemsList      = document.getElementById('scheduleItemsList');
  const scheduleTotalCount     = document.getElementById('scheduleTotalCount');
  const btnOpenCustomerModal   = document.getElementById('btnOpenCustomerModal');
  const btnClearSchedule       = document.getElementById('btnClearSchedule');

  // Customer Details Modal DOM References
  const customerModalBackdrop  = document.getElementById('customerModalBackdrop');
  const customerModalClose     = document.getElementById('customerModalClose');
  const customerRfqForm        = document.getElementById('customerRfqForm');
  const rfqClientName          = document.getElementById('rfqClientName');
  const rfqClientEmail         = document.getElementById('rfqClientEmail');
  const rfqClientPhone         = document.getElementById('rfqClientPhone');
  const rfqClientVenue         = document.getElementById('rfqClientVenue');
  const rfqClientLocation      = document.getElementById('rfqClientLocation');
  const rfqClientNotes         = document.getElementById('rfqClientNotes');
  const btnSubmitWhatsapp      = document.getElementById('btnSubmitWhatsapp');

  /* ----------------------------------------------------------
     DYNAMIC BRAND SELECT
     Only include non-empty brand values. Sort alphabetically.
  ---------------------------------------------------------- */
  if (brandSelect) {
    // Remove any options added by static HTML (except the first "All" option)
    while (brandSelect.options.length > 1) { brandSelect.remove(1); }

    const brands = Array.from(
      new Set(allProducts.map(p => (p.brand || '').trim()).filter(b => b !== ''))
    ).sort((a, b) => a.localeCompare(b));

    brands.forEach(b => {
      const count = allProducts.filter(p => p.brand === b).length;
      if (count === 0) return; // no zero-count entries
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = `${b} (${count})`;
      brandSelect.appendChild(opt);
    });
  }

  /* ----------------------------------------------------------
     DYNAMIC POWER / UTILITY SELECT
     Derive meaningful utility labels from real data values.
     We look for substrings in the resolved "power" field to
     group into labelled buckets. Only show buckets that match
     at least one product.
  ---------------------------------------------------------- */
  const UTILITY_BUCKETS = [
    { value: 'GAS',  label: 'Gas (Natural / LPG)',       test: v => /gas|GAS|lpg|LPG/i.test(v) },
    { value: '220V', label: '220V / 230V (Single Phase)', test: v => /22[0-9]V|23[0-9]V/i.test(v) },
    { value: '380V', label: '380V / 400V (3-Phase)',       test: v => /38[0-9]V|39[0-9]V|40[0-9]V/i.test(v) },
    { value: '110V', label: '110V / 120V',                 test: v => /11[0-9]V|12[0-9]V/i.test(v) }
  ];

  if (powerSelect) {
    // Remove hard-coded static options (keep only "All" at index 0)
    while (powerSelect.options.length > 1) { powerSelect.remove(1); }

    UTILITY_BUCKETS.forEach(bucket => {
      const count = allProducts.filter(p => bucket.test(p.power)).length;
      if (count === 0) return; // omit zero-count buckets
      const opt = document.createElement('option');
      opt.value = bucket.value;
      opt.textContent = `${bucket.label} (${count})`;
      powerSelect.appendChild(opt);
    });

    // Edge case: products with a non-empty power that doesn't match any bucket
    const otherCount = allProducts.filter(p => {
      if (!p.power) return false;
      return !UTILITY_BUCKETS.some(b => b.test(p.power));
    }).length;
    if (otherCount > 0) {
      const opt = document.createElement('option');
      opt.value = 'OTHER';
      opt.textContent = `Other specified utility (${otherCount})`;
      powerSelect.appendChild(opt);
    }
  }

  /* ----------------------------------------------------------
     CATEGORY GROUP ALIASES FOR ?category=xxx DEEP LINKS
     Ensures URL parameters like ?category=coffee or ?category=bakery
     surface all relevant units across related catalog categories & subCategories.
  ---------------------------------------------------------- */
  const CATEGORY_GROUP_MATCHERS = {
    '__group_coffee': {
      label: 'Coffee, Espresso & Beverage Systems',
      test: p => {
        const cat = (p.category || '').trim();
        return cat === 'Commercial Coffee Systems' || cat === 'Specialty Beverage Equipment' || cat === 'Beverage and Coffee' || cat === 'Bar & Beverage Equipment';
      }
    },
    '__group_bakery': {
      label: 'Bakery Ovens, Mixers & Proofers',
      test: p => {
        const cat = (p.category || '').trim();
        const sub = (p.subCategory || '').trim();
        return cat === 'Ovens & Bakery Equipment' ||
          sub === 'Spiral Dough Mixers' ||
          sub === 'Planetary Mixers' ||
          sub === 'Horizontal Dough Mixers' ||
          sub === 'Dough Dividers & Rounders' ||
          sub === 'Stand Mixers';
      }
    },
    '__group_preparation': {
      label: 'Food Preparation & Stainless Fabrication',
      test: p => {
        const cat = (p.category || '').trim();
        return cat === 'Food Preparation' || cat === 'Food Preparation Equipment' || cat === 'Stainless Fabrication' || cat === 'Stainless Steel Equipment';
      }
    },
    '__group_tea': {
      label: 'Commercial Tea Machines & Brewers',
      test: p => Boolean(p._isBroadTeaMachine)
    }
  };

  /* ----------------------------------------------------------
     DYNAMIC CATEGORY TABS
     Build from real category values. Never show a tab with 0
     matching products. "All Equipment" always comes first.
  ---------------------------------------------------------- */
  function renderCategoryButtons() {
    if (!catFiltersWrap) return;
    catFiltersWrap.innerHTML = '';

    // Derive unique categories from actual data
    const categoryCounts = {};
    allProducts.forEach(p => {
      const cat = (p.category || '').trim();
      if (!cat) return;
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const sortedCategories = Object.keys(categoryCounts).sort((a, b) => a.localeCompare(b));

    // Helper to create a pill button
    function makePill(id, label, count) {
      const btn = document.createElement('button');
      btn.className = `cat-pill ${id === currentCategory ? 'active' : ''}`;
      btn.dataset.category = id;
      btn.innerHTML = `${label} <span class="cat-pill__count">(${count})</span>`;
      return btn;
    }

    const frag = document.createDocumentFragment();
    // "All Equipment" pill first
    frag.appendChild(makePill('all', 'All Equipment', allProducts.length));

    // If a grouped URL parameter filter is active, render its active pill cleanly
    if (CATEGORY_GROUP_MATCHERS[currentCategory]) {
      const grp = CATEGORY_GROUP_MATCHERS[currentCategory];
      const grpCount = allProducts.filter(grp.test).length;
      if (grpCount > 0) {
        frag.appendChild(makePill(currentCategory, grp.label, grpCount));
      }
    }

    // One pill per real category (skip zero-count, already excluded by construction)
    sortedCategories.forEach(cat => {
      frag.appendChild(makePill(cat, cat, categoryCounts[cat]));
    });
    catFiltersWrap.appendChild(frag);
  }

  if (catFiltersWrap) {
    catFiltersWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-pill');
      if (!btn) return;
      catFiltersWrap.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      currentPage = 1;
      syncUrlState();
      applyFilters();
    });
  }

  function resetAllFilters(pushUrl) {
    currentCategory = 'all';
    currentBrand    = 'all';
    currentPower    = 'all';
    currentSort     = 'featured';
    searchQuery     = '';
    currentPage     = 1;
    if (searchInput) searchInput.value = '';
    if (brandSelect) brandSelect.value = 'all';
    if (powerSelect) powerSelect.value = 'all';
    if (sortSelect)  sortSelect.value  = 'featured';
    if (pushUrl !== false) syncUrlState();
    renderCategoryButtons();
    applyFilters();
  }

  if (catClearFilters) {
    catClearFilters.addEventListener('click', () => resetAllFilters(true));
  }

  /* ----------------------------------------------------------
     VERIFIED STATIC MODEL ROUTES
     Only models with dedicated evidence-backed static HTML pages.
  ---------------------------------------------------------- */
  const VERIFIED_MODEL_ROUTES = {
    'ZS3101': 'innosong-zs3101/',
    'ZS3105': 'innosong-zs3105/',
    'ZS3202': 'innosong-zs3202/',
    'KT3-2A': 'tz-kt3-2a/',
    'VK-1': 'tz-galaxy-vk-1/',
    'VK-2': 'tz-galaxy-vk-2/'
  };

  function getVerifiedModelUrl(product) {
    if (!product || !product.sku) return '';
    const skuKey = String(product.sku).trim().toUpperCase();
    const slug = VERIFIED_MODEL_ROUTES[skuKey];
    if (!slug) return '';
    return window.location.pathname.includes('/equipment') ? slug : `equipment/${slug}`;
  }

  /* ----------------------------------------------------------
     SEARCH INTENT & ALIAS SCORING ENGINE
     Compact, verified alias rules tied to real product types/models.
     Exact SKUs always rank first; accessories/printers never outrank
     machines; word boundaries prevent "tea" -> "steam"/"steel" bugs.
     Intent/geography qualifiers (price, cost, quote, buy, supplier,
     Sri Lanka) trigger a narrowly scoped fallback ONLY when an
     identifiable product term remains.
  ---------------------------------------------------------- */
  const INTENT_GEO_TOKENS = new Set([
    'price', 'cost', 'quotation', 'quote', 'buy', 'supplier', 'dealer',
    'distributor', 'sale', 'rate', 'lkr', 'sri', 'lanka', 'colombo',
    'in', 'for', 'of', 'the', 'a', 'an'
  ]);

  function stripIntentAndGeoQualifiers(rawQuery) {
    const tokens = tokenizeNormalized(rawQuery);
    const removed = [];
    const kept = [];
    tokens.forEach(tok => {
      if (INTENT_GEO_TOKENS.has(tok)) {
        removed.push(tok);
      } else {
        kept.push(tok);
      }
    });
    const hasPriceIntent = removed.some(t => t === 'price' || t === 'cost' || t === 'quote' || t === 'quotation' || t === 'rate' || t === 'lkr');
    const hasGeoIntent = removed.some(t => t === 'sri' || t === 'lanka' || t === 'colombo');
    const hasBuyIntent = removed.some(t => t === 'buy' || t === 'supplier' || t === 'dealer' || t === 'distributor' || t === 'sale');
    return {
      originalTokens: tokens,
      cleanedQuery: kept.join(' '),
      keptTokens: kept,
      removedTokens: removed,
      hadQualifiers: removed.length > 0,
      hasPriceIntent,
      hasGeoIntent,
      hasBuyIntent
    };
  }

  function scoreProductForExactQuery(p, rawQuery) {
    const qNorm = normalizeSearchText(rawQuery);
    if (!qNorm) return 1;
    const qCompact = compactToken(rawQuery);
    const qTokens = tokenizeNormalized(rawQuery);
    const qPhrase = qTokens.join(' ');
    const wantsMachine = qTokens.some(t => t === 'machine' || t === 'brewer' || t === 'extractor' || t === 'espresso');

    // 1. Exact SKU match (handles VK1 / VK-1 / VK-2 / ZS3202 / KT3-2A / ZQ-BUNN)
    if (qCompact.length >= 3 && (p._skuCompact === qCompact || p._skuTokens.has(qCompact))) {
      return 1200 + (p.featured ? 20 : 0);
    }

    // 2. Model-compatible accessory secondary match (e.g. U8-DECK explicitly lists VK-1 / VK-2)
    if (/^vk[12]$/.test(qCompact)) {
      const dashed = qCompact === 'vk1' ? 'vk-1' : 'vk-2';
      const skuRe = new RegExp(`(^|[^a-z0-9])${dashed}([^a-z0-9]|$)`, 'i');
      if (skuRe.test(p.description || '') || skuRe.test(p.otherSpecifications || '')) {
        return 350;
      }
      return 0; // Never let VK1/VK-1 fall back to unrelated SKUs like ZQAVK-120
    }

    // 3. Explicit T&Z brand variants ("T&Z", "T and Z", "TZ", "T&Z Galaxy", "Galaxy U8")
    if (/^(tz|tz galaxy|galaxy u8|t z)$/.test(qPhrase)) {
      if (p._brandCompact === 'tz') return 900 + (p.featured ? 40 : 0);
      return 0;
    }

    // 4. Verified Coffee Machine alias ("coffee machine", "coffee machines", "commercial coffee machine", etc.)
    if (/^(commercial |industrial |cafe |hotel |restaurant |barista |professional |traditional |semi automatic )?coffee (machine|maker|equipment)$/.test(qPhrase)) {
      if (p._isEspressoMachine) {
        return (p.featured ? 960 : 880);
      }
      if (p._isAmericanoMachine) {
        return 920;
      }
      return 0;
    }

    // 5. Verified Espresso Machine alias ("espresso", "espresso machine", "1 group espresso machine", "2 group espresso machine")
    if (/^(commercial |traditional |barista |professional |semi automatic |one group |1 group |two group |2 group |single group |double group )?espresso( machine)?$/.test(qPhrase)) {
      if (!p._isEspressoMachine) return 0;
      const wants1g = /\b(one|1|single)\s+group\b/.test(qPhrase);
      const wants2g = /\b(two|2|double)\s+group\b/.test(qPhrase);
      if (wants1g && !/1\s*group/.test(p._subCatNorm + ' ' + p._nameNorm)) return 0;
      if (wants2g && !/2\s*group/.test(p._subCatNorm + ' ' + p._nameNorm)) return 0;
      return (p.featured ? 960 : 880);
    }

    // 6. Verified Tea Machine / Tea Brewer / Tea Extractor aliases
    // Explicitly excludes LEHEHE milk steamers (_isSteamStation) and stainless steel / steam cabinets
    if (/^(commercial |under counter |fresh leaf |loose leaf |single head |dual head |cafe |hotel )?tea (machine|making machine|brewer|brewing machine|extractor|extractor machine)$/.test(qPhrase)) {
      if (p._isSteamStation) return 0;
      const wantsSingle = /\bsingle\b/.test(qPhrase);
      const wantsDual = /\bdual\b/.test(qPhrase);
      if (p._isTeaExtractor) {
        if (wantsSingle && p._skuCompact !== 'vk1') return 0;
        if (wantsDual && p._skuCompact !== 'vk2') return 0;
        return 980 + (p._skuCompact === 'vk1' ? 10 : 5);
      }
      if (p._isBroadTeaMachine && !wantsSingle && !wantsDual) {
        return qPhrase.includes('extractor') ? 760 : 900;
      }
      return 0;
    }

    // 7. Verified Commercial Ice Machine / Ice Maker alias (prioritize cube/flake ice makers ahead of ice cream units)
    if (/^(commercial |industrial |hotel |cafe |bar )?(ice cube |flake |cube )?ice (machine|maker)$/.test(qPhrase)) {
      const sub = (p.subCategory || '').toLowerCase();
      if (sub === 'commercial ice makers' || sub === 'flake & snowflake ice machines') return 960;
      if (sub === 'commercial refrigerated workstations' && /ice/i.test(p.name || '')) return 820;
      if (sub === 'ice block & brick machines' || sub === 'ice shavers & crushers') return 700;
      return 0;
    }

    // 8. Exact brand query (e.g. "INNOSONG", "EVEBOT", "LEHEHE", "ZHONG QUN")
    if (p._brandNorm && p._brandNorm === qNorm) {
      return 850 + (p.featured ? 30 : 0);
    }

    // 9. Tokenized whole-word / prefix match across product fields (prevents "tea" -> "steam"/"steel")
    const tokenMatchesField = (tokenSet, tok) => {
      if (tokenSet.has(tok)) return true;
      if (tok.length <= 4) return false;
      for (const word of tokenSet) {
        if (word.startsWith(tok)) return true;
      }
      return false;
    };

    const allMatched = qTokens.every(tok => {
      if (tok.length >= 3 && p._skuTokens.has(tok)) return true;
      return tokenMatchesField(p._allTokens, tok);
    });

    if (!allMatched) {
      if (qCompact.length >= 4 && !/\s/.test(rawQuery.trim())) {
        for (const st of p._skuTokens) {
          if (st.startsWith(qCompact)) return 750 + (p.featured ? 20 : 0);
        }
      }
      return 0;
    }

    let score = 200;
    if (qTokens.every(tok => tokenMatchesField(p._nameTokens, tok))) score += 260;
    if (p._nameNorm.includes(qPhrase)) score += 120;
    if (p._subCatNorm.includes(qPhrase)) score += 100;
    if (p._brandNorm && qTokens.includes(p._brandNorm)) score += 80;
    if (p.featured) score += 35;

    if (wantsMachine && p._isAccessoryOrPrinter) {
      score -= 220;
    }
    if (qTokens.includes('tea') && p._isSteamStation) {
      return 0;
    }
    return Math.max(score, 10);
  }

  function scoreProductForQuery(p, rawQuery) {
    return scoreProductForExactQuery(p, rawQuery);
  }

  /* ----------------------------------------------------------
     CATEGORY DISPLAY PRIORITY (for Featured sort)
     Ensures ?category=coffee leads with espresso & coffee brewers
     ahead of edible printers, Ice Machines leads with cube/flake
     ice makers, and Warewashing leads with clean verified models.
  ---------------------------------------------------------- */
  function getCategoryPriorityRank(p, activeCat) {
    const sub = (p.subCategory || '').toLowerCase();
    if (activeCat === '__group_coffee') {
      if (p._isEspressoMachine) return p.featured ? 100 : 90;
      if (p._isAmericanoMachine) return 80;
      if (p._isBroadTeaMachine) return 70;
      if (p._isSteamStation) return 60;
      if (sub === 'coffee art & food printers' || sub === 'portable food printers') return 40;
      if (sub === 'consumables & accessories') return 20;
      return 30;
    }
    if (activeCat === 'Ice Machines and Ice Storage') {
      if (sub === 'commercial ice makers') return 100;
      if (sub === 'flake & snowflake ice machines') return 90;
      if (sub === 'ice block & brick machines' || sub === 'ice shavers & crushers') return 60;
      return 30;
    }
    if (activeCat === 'Warewashing') {
      const hasBrand = Boolean((p.brand || '').trim());
      const isGarbled = /garbled/i.test(p.name || '') || !hasBrand;
      return isGarbled ? 10 : 100;
    }
    return p.featured ? 50 : 10;
  }

  /* ----------------------------------------------------------
     CONTEXTUAL SEARCH GUIDANCE PANEL (#catSearchAssist)
     Separate from product counts: explains intent/price fallbacks,
     offers department navigation for "kitchen equipment" /
     "commercial kitchen", coffee/tea comparison links, and clean
     category context for ?category=coffee.
  ---------------------------------------------------------- */
  function escapeAssistHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderSearchAssist(rawQuery, fallbackMeta) {
    if (!catSearchAssist) return;
    const effectiveQuery = (fallbackMeta && fallbackMeta.usedFallback && fallbackMeta.cleanedQuery)
      ? fallbackMeta.cleanedQuery
      : rawQuery;
    const qPhrase = tokenizeNormalized(effectiveQuery).join(' ');
    const origPhrase = tokenizeNormalized(rawQuery).join(' ');

    if (!origPhrase && currentCategory === '__group_coffee') {
      catSearchAssist.innerHTML = `
        <div class="cat-assist-box" role="region" aria-label="Coffee and beverage category guidance">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COFFEE, ESPRESSO &amp; BEVERAGE SYSTEMS</span>
            <p class="cat-assist-box__text">Showing commercial espresso and coffee brewers first, followed by tea brewers, milk steam towers, edible coffee printers, and bar gear. Comparing machine specs or station scope?</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../commercial-coffee-machines/" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare Commercial Coffee Machines →</a>
            <a href="../commercial-tea-machines/" class="badge">Commercial Tea Machines →</a>
            <a href="../blog/commercial-coffee-machine-quote-checklist-sri-lanka/" class="badge">Coffee Quote Checklist →</a>
            <a href="../contact/?service=coffee-machine#quote" class="badge">Request Coffee Quote</a>
          </div>
        </div>`;
      catSearchAssist.hidden = false;
      return;
    }

    if (!origPhrase) {
      catSearchAssist.hidden = true;
      catSearchAssist.innerHTML = '';
      return;
    }

    const isBarePriceOrGeo = fallbackMeta && fallbackMeta.hadQualifiers && fallbackMeta.keptTokens.length === 0;
    const isGrinderQuery = /\bgrinder\b/.test(origPhrase);
    const isKitchenEquipment = /\bkitchen equipment\b/.test(qPhrase) || qPhrase === 'kitchen';
    const isCommercialKitchen = /\bcommercial kitchen\b/.test(qPhrase) || /\bkitchen (design|layout|planning|setup)\b/.test(qPhrase);
    const isTeaQuery = /\btea (machine|brewer|extractor|making machine)\b/.test(qPhrase);
    const isCoffeeQuery = /\b(coffee|espresso) (machine|maker|equipment)\b/.test(qPhrase) || qPhrase === 'espresso';
    const isIceQuery = /\bice (machine|maker)\b/.test(qPhrase);

    let html = '';
    if (isBarePriceOrGeo) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Quotation pricing guidance">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COMMERCIAL QUOTATION &amp; PRICING</span>
            <p class="cat-assist-box__text">Commercial kitchen equipment prices in Sri Lanka are quoted per project because voltage, water treatment, installation scope, and order quantity vary. Search by equipment type or SKU (for example, <strong>espresso machine</strong>, <strong>deck oven</strong>, or <strong>ZS3202</strong>), or request an itemised quote directly.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../contact/#quote" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Request an Itemised Quote →</a>
            <a href="../blog/commercial-coffee-machine-quote-checklist-sri-lanka/" class="badge">Coffee Machine Quote Checklist</a>
            <button type="button" class="badge cat-assist-reset" data-assist-reset="true" style="cursor:pointer; background:var(--ink-pure); color:var(--paper-ivory); border-color:var(--ink-pure);">Browse All Equipment (${allProducts.length} Units)</button>
          </div>
        </div>`;
    } else if (isGrinderQuery && filteredProducts.length === 0) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Coffee grinder enquiry note">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COFFEE GRINDERS — CONFIRM AVAILABILITY</span>
            <p class="cat-assist-box__text">Standalone commercial coffee grinders are not currently published in our verified online catalogue while photography and local stock records are being confirmed. Ask our Colombo beverage team to confirm compatible grinder options alongside your espresso machine quote.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../contact/?service=coffee-station#quote" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Ask About Espresso + Grinder Scope →</a>
            <a href="../commercial-coffee-machines/" class="btn btn--outline" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare Coffee Machines</a>
          </div>
        </div>`;
    } else if (fallbackMeta && fallbackMeta.usedFallback) {
      const safeRaw = escapeAssistHtml(rawQuery);
      const safeBase = escapeAssistHtml(fallbackMeta.cleanedQuery);
      const extraLink = isCoffeeQuery
        ? `<a href="../blog/commercial-coffee-machine-quote-checklist-sri-lanka/" class="btn btn--outline" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Coffee Quote Checklist →</a><a href="../commercial-coffee-machines/" class="badge">Compare Coffee Machines</a>`
        : isTeaQuery
        ? `<a href="../commercial-tea-machines/" class="btn btn--outline" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare Commercial Tea Machines →</a><a href="../blog/tea-brewer-vs-premix-dispenser/" class="badge">Tea Brewer vs. Premix Guide</a>`
        : isIceQuery
        ? `<a href="../commercial-ice-machines/" class="btn btn--outline" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare Commercial Ice Machines →</a>`
        : '';
      const quoteHref = isTeaQuery
        ? '../contact/?service=tea-machine#quote'
        : isCoffeeQuery
        ? '../contact/?service=coffee-machine#quote'
        : '../contact/#quote';
      html = `
        <div class="cat-assist-box" role="region" aria-label="Matched equipment group and quotation guide">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">SHOWING VERIFIED MATCHES FOR &ldquo;${safeBase.toUpperCase()}&rdquo;</span>
            <p class="cat-assist-box__text">Showing verified catalogue units matching <strong>${safeBase}</strong> for your search <em>&ldquo;${safeRaw}&rdquo;</em>. Sip &amp; Play issues current LKR commercial quotations per order so utility setup, filtration, and delivery are scoped accurately—add units to your schedule or request an itemised quote below.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="${quoteHref}" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Request an Itemised Quote →</a>
            ${extraLink}
          </div>
        </div>`;
    } else if (isCommercialKitchen) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Commercial kitchen planning and department shortcuts">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COMMERCIAL KITCHEN PLANNING &amp; EQUIPMENT DEPARTMENTS</span>
            <p class="cat-assist-box__text">Planning a full restaurant, hotel, café, or cloud kitchen in Sri Lanka? Compare equipment departments below or request a 2D/3D kitchen layout consultation.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../commercial-kitchen-design/" class="btn btn--primary" style="padding:0.55rem 1rem; font-size:0.8rem;">Commercial Kitchen Design &amp; Fit-Out →</a>
            <a href="../contact/?service=kitchen-design#quote" class="btn btn--outline" style="padding:0.55rem 1rem; font-size:0.8rem;">Request a Kitchen Design Consultation</a>
            <a href="../commercial-cooking-equipment/" class="badge">Cooking Equipment</a>
            <a href="../commercial-refrigeration/" class="badge">Refrigeration</a>
            <a href="../commercial-ice-machines/" class="badge">Ice Machines</a>
            <a href="../commercial-bakery-equipment/" class="badge">Bakery &amp; Pizza Ovens</a>
            <a href="../stainless-steel-kitchen-fabrication/" class="badge">Stainless Steel Fabrication</a>
            <a href="../commercial-coffee-machines/" class="badge">Coffee Machines</a>
            <a href="../commercial-tea-machines/" class="badge">Tea Machines</a>
            <button type="button" class="badge cat-assist-reset" data-assist-reset="true" style="cursor:pointer; background:var(--ink-pure); color:var(--paper-ivory); border-color:var(--ink-pure);">Browse Full Catalogue (${allProducts.length} Units)</button>
          </div>
        </div>`;
    } else if (isKitchenEquipment) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Kitchen equipment department directory">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">KITCHEN EQUIPMENT DEPARTMENTS</span>
            <p class="cat-assist-box__text">Jump straight to a commercial kitchen department or clear this broad keyword to browse all verified equipment categories.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../commercial-cooking-equipment/" class="badge">Cooking Ranges &amp; Ovens →</a>
            <a href="../commercial-refrigeration/" class="badge">Refrigeration &amp; Chillers →</a>
            <a href="../commercial-ice-machines/" class="badge">Commercial Ice Machines →</a>
            <a href="../commercial-bakery-equipment/" class="badge">Bakery &amp; Pizza Ovens →</a>
            <a href="?category=preparation" class="badge">Food Preparation →</a>
            <a href="?category=warewashing" class="badge">Warewashing →</a>
            <a href="../stainless-steel-kitchen-fabrication/" class="badge">Stainless Steel Fabrication →</a>
            <a href="../commercial-coffee-machines/" class="badge">Coffee &amp; Espresso →</a>
            <a href="../commercial-tea-machines/" class="badge">Commercial Tea Machines →</a>
            <button type="button" class="badge cat-assist-reset" data-assist-reset="true" style="cursor:pointer; background:var(--ink-pure); color:var(--paper-ivory); border-color:var(--ink-pure);">View Full Catalogue (${allProducts.length} Units)</button>
          </div>
        </div>`;
    } else if (isTeaQuery) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Commercial tea machine comparison">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COMMERCIAL TEA BREWER COMPARISON</span>
            <p class="cat-assist-box__text">Comparing T&amp;Z Galaxy U8 VK-1 (single-head), VK-2 (dual-head), or countertop brewing for a café or hotel beverage bar? Review verified specs or ask our team to help you choose.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../commercial-tea-machines/" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare T&amp;Z VK-1 &amp; VK-2 Tea Machines →</a>
            <a href="../contact/?service=tea-machine#quote" class="btn btn--outline" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Help Me Choose a Tea Machine</a>
          </div>
        </div>`;
    } else if (isCoffeeQuery) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Commercial coffee machine comparison">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COMMERCIAL COFFEE &amp; ESPRESSO COMPARISON</span>
            <p class="cat-assist-box__text">Comparing 1-group and 2-group INNOSONG or T&amp;Z espresso machines for your café or hotel bar? Compare verified specs or use our coffee station quote checklist.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../commercial-coffee-machines/" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare Commercial Coffee Machines →</a>
            <a href="../blog/commercial-coffee-machine-quote-checklist-sri-lanka/" class="badge">Coffee Quote Checklist</a>
            <a href="../contact/?service=coffee-machine#quote" class="btn btn--outline" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Request Coffee Machine Quote</a>
          </div>
        </div>`;
    } else if (isIceQuery) {
      html = `
        <div class="cat-assist-box" role="region" aria-label="Commercial ice machine comparison">
          <div class="cat-assist-box__head">
            <span class="cat-assist-box__tag">COMMERCIAL ICE MACHINES &amp; SIZING</span>
            <p class="cat-assist-box__text">Compare commercial cube ice makers, flake ice machines, storage bins, and daily ice sizing considerations for cafés, bars, and hotel kitchens in Sri Lanka.</p>
          </div>
          <div class="cat-assist-box__links">
            <a href="../commercial-ice-machines/" class="btn btn--primary" style="padding:0.5rem 0.95rem; font-size:0.8rem;">Compare Commercial Ice Machines →</a>
            <a href="../commercial-refrigeration/" class="badge">Commercial Refrigeration</a>
          </div>
        </div>`;
    }

    if (!html) {
      catSearchAssist.hidden = true;
      catSearchAssist.innerHTML = '';
      return;
    }

    catSearchAssist.innerHTML = html;
    catSearchAssist.hidden = false;
    const resetEl = catSearchAssist.querySelector('[data-assist-reset="true"]');
    if (resetEl) {
      resetEl.addEventListener('click', () => resetAllFilters(true));
    }
  }

  /* ----------------------------------------------------------
     FILTER & SORT ENGINE
  ---------------------------------------------------------- */
  function applyFilters() {
    const q = searchQuery.trim();
    const scoreMap = new Map();
    const intentInfo = q ? stripIntentAndGeoQualifiers(q) : null;

    function runPass(queryString) {
      const localScores = new Map();
      const matched = allProducts.filter(p => {
        if (currentCategory !== 'all') {
          if (CATEGORY_GROUP_MATCHERS[currentCategory]) {
            if (!CATEGORY_GROUP_MATCHERS[currentCategory].test(p)) return false;
          } else if (p.category !== currentCategory) {
            return false;
          }
        }
        if (currentBrand !== 'all' && p.brand !== currentBrand) return false;
        if (currentPower !== 'all') {
          if (currentPower === 'OTHER') {
            if (!p.power) return false;
            if (UTILITY_BUCKETS.some(b => b.test(p.power))) return false;
          } else {
            const bucket = UTILITY_BUCKETS.find(b => b.value === currentPower);
            if (!bucket || !bucket.test(p.power)) return false;
          }
        }
        if (queryString) {
          const s = scoreProductForExactQuery(p, queryString);
          if (s <= 0) return false;
          localScores.set(p.id, s);
        }
        return true;
      });
      return { matched, localScores };
    }

    // 1. Always run exact query pass first
    let passResult = runPass(q);
    let fallbackMeta = intentInfo ? { ...intentInfo, usedFallback: false } : null;

    // 2. Narrowly scoped fallback ONLY when exact pass returns 0 AND identifiable product tokens remain
    if (q && passResult.matched.length === 0 && intentInfo && intentInfo.hadQualifiers && intentInfo.keptTokens.length > 0) {
      const fallbackPass = runPass(intentInfo.cleanedQuery);
      if (fallbackPass.matched.length > 0) {
        passResult = fallbackPass;
        fallbackMeta.usedFallback = true;
      }
    }

    filteredProducts = passResult.matched;
    passResult.localScores.forEach((v, k) => scoreMap.set(k, v));

    // Deduplicate by stable product ID (defensive guard)
    const seenIds = new Set();
    filteredProducts = filteredProducts.filter(p => {
      const k = String(p.id);
      if (seenIds.has(k)) return false;
      seenIds.add(k);
      return true;
    });

    // Sorting: rank by search relevance score when a query is active, or category priority under default Featured sort
    if (currentSort === 'featured') {
      if (q) {
        filteredProducts.sort((a, b) => {
          const diff = (scoreMap.get(b.id) || 0) - (scoreMap.get(a.id) || 0);
          if (diff !== 0) return diff;
          const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
          if (featDiff !== 0) return featDiff;
          return (a._indexOrder || 0) - (b._indexOrder || 0);
        });
      } else {
        filteredProducts.sort((a, b) => {
          const catDiff = getCategoryPriorityRank(b, currentCategory) - getCategoryPriorityRank(a, currentCategory);
          if (catDiff !== 0) return catDiff;
          const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
          if (featDiff !== 0) return featDiff;
          return (a._indexOrder || 0) - (b._indexOrder || 0);
        });
      }
    } else if (currentSort === 'name-asc') {
      filteredProducts.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (currentSort === 'brand-asc') {
      filteredProducts.sort((a, b) => (a.brand || '').localeCompare(b.brand || ''));
    }

    if (catClearFilters) {
      const hasActive = currentCategory !== 'all' || currentBrand !== 'all' || currentPower !== 'all' || Boolean(q);
      catClearFilters.hidden = !hasActive;
    }

    renderSearchAssist(q, fallbackMeta);
    renderGrid(fallbackMeta);
    renderPagination();
    updateResultCount(fallbackMeta);
  }

  /* ----------------------------------------------------------
     PRODUCT GRID
     Spec rows are only rendered when the value is non-empty.
  ---------------------------------------------------------- */
  function specRow(label, value) {
    if (!value || typeof value !== 'string' || value.trim() === '') return '';
    const cleanVal = value.trim()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    return `
      <div class="cat-card__spec-item">
        <span class="cat-card__spec-label">${label}</span>
        <span class="cat-card__spec-val" title="${cleanVal}">${cleanVal}</span>
      </div>`;
  }

  function renderGrid(fallbackMeta) {
    if (!catGrid) return;
    catGrid.innerHTML = '';

    if (filteredProducts.length === 0) {
      const isPriceOnly = fallbackMeta && fallbackMeta.hadQualifiers && fallbackMeta.keptTokens.length === 0;
      const emptyTitle = isPriceOnly
        ? 'ENTER A MACHINE TYPE OR MODEL TO COMPARE & QUOTE'
        : 'NO MATCHING UNITS IN VERIFIED CATALOGUE';
      const emptyDesc = isPriceOnly
        ? 'Commercial LKR pricing is quoted per model and site utility scope. Search for an equipment type (such as coffee machine, tea brewer, or ice maker) or request a direct quotation.'
        : 'No published catalogue record matches your exact filter combination. Reset filters or ask our Colombo team to check sourcing availability for a specific machine.';
      catGrid.innerHTML = `
        <div class="cat-empty">
          <span class="cat-empty__icon">∅</span>
          <h3 class="cat-empty__title">${emptyTitle}</h3>
          <p class="cat-empty__desc">${emptyDesc}</p>
          <div style="display:flex; flex-wrap:wrap; gap:0.75rem; justify-content:center; margin-top:1.5rem;">
            <button class="btn btn--outline" id="resetFiltersBtn" type="button">Reset All Filters</button>
            <a class="btn btn--primary" href="../contact/#quote">Ask Our Procurement Desk →</a>
          </div>
        </div>
      `;
      const resetBtn = document.getElementById('resetFiltersBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => resetAllFilters(true));
      }
      return;
    }

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex   = Math.min(startIndex + itemsPerPage, filteredProducts.length);
    const pageItems  = filteredProducts.slice(startIndex, endIndex);
    const scheduledIds = new Set(projectSchedule.map(item => item.id));
    const fragment = document.createDocumentFragment();

    // Escape HTML helper to prevent XSS in DOM attributes and text injection
    function escHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    pageItems.forEach((p, idx) => {
      const isScheduled = scheduledIds.has(p.id);
      const card = document.createElement('article');
      card.className = 'cat-card';
      card.dataset.id = p.id;
      const imgSrc = escHtml(p.image || getProductImage(p));
      const detailUrl = getVerifiedModelUrl(p);

      // Derive clean display labels (replace code-only headings when subCategory is verified)
      const brandDisplay = escHtml((p.brand || '').trim());
      const subCatDisplay = escHtml((p.subCategory || p.category || '').trim());
      let resolvedName = (p.displayName || p.name || '').trim() || `SKU ${p.sku}`;
      if (/^[A-Z0-9\-]+$/i.test(resolvedName) && p.subCategory && p.category) {
        resolvedName = `${p.subCategory} ${p.category} (${p.sku})`;
      }
      const displayName = escHtml(resolvedName);
      const safeSku = escHtml(p.sku);
      const loadingAttr = idx < 3 ? 'eager' : 'lazy';

      const titleMarkup = detailUrl
        ? `<h3 class="cat-card__title" title="${displayName}"><a href="${escHtml(detailUrl)}" style="color:inherit; text-decoration:none;">${displayName}</a></h3>`
        : `<h3 class="cat-card__title" data-action="spec" title="${displayName}">${displayName}</h3>`;

      card.innerHTML = `
        <div class="cat-card__img-wrap" data-action="spec" title="Click to view specifications">
          <img class="cat-card__img" src="${imgSrc}" alt="${displayName}" width="400" height="300" loading="${loadingAttr}" decoding="async" onerror="this.onerror=null; this.style.display='none';" />
          <span class="cat-card__sku">${safeSku}</span>
          ${p.confidence === 'low' ? '<span class="cat-card__tag cat-card__tag--review">REVIEW</span>' : ''}
          ${p.featured ? '<span class="cat-card__tag cat-card__tag--featured">FEATURED</span>' : ''}
        </div>
        <div class="cat-card__body">
          <div class="cat-card__content">
            <div class="cat-card__meta">
              <span class="cat-card__brand">${brandDisplay}</span>
              ${subCatDisplay ? `<span class="cat-card__meta-dot">•</span><span class="cat-card__cat">${subCatDisplay}</span>` : ''}
            </div>
            ${titleMarkup}

            <div class="cat-card__specs">
              ${specRow('POWER', p.power)}
              ${specRow('DIMENSIONS', p.dimensions)}
              ${specRow('CAPACITY', p.capacity)}
              ${specRow('ORIGIN', p.origin)}
            </div>
            ${detailUrl ? `<div style="margin-bottom:0.85rem;"><a href="${escHtml(detailUrl)}" style="font-family:var(--font-mono); font-size:0.72rem; letter-spacing:0.08em; text-transform:uppercase; color:var(--accent-brand); text-decoration:underline;">View full details →</a></div>` : ''}
          </div>

          <div class="cat-card__actions">
            <button class="cat-card__btn-spec" data-action="spec" data-id="${escHtml(p.id)}" type="button">Specs ↗</button>
            <button class="cat-card__btn-add ${isScheduled ? 'added' : ''}" data-action="schedule" data-id="${escHtml(p.id)}" type="button">
              ${isScheduled ? '✓ Scheduled' : '+ Schedule'}
            </button>
          </div>
        </div>
      `;

      fragment.appendChild(card);
    });

    catGrid.appendChild(fragment);
  }

  // Single delegated event listener on catGrid instead of 96 per-render listeners
  if (catGrid) {
    catGrid.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const card = actionEl.closest('.cat-card');
      if (!card) return;
      const prodId = card.dataset.id;
      const product = productById.get(String(prodId));
      if (!product) return;

      const action = actionEl.dataset.action;
      if (action === 'spec') {
        openSpecModal(product);
      } else if (action === 'schedule') {
        e.stopPropagation();
        toggleScheduleItem(product, actionEl);
      }
    });
  }

  /* ----------------------------------------------------------
     PAGINATION (unchanged logic, updated comment)
  ---------------------------------------------------------- */
  function renderPagination() {
    if (!catPagination) return;
    catPagination.innerHTML = '';

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (totalPages <= 1) return;

    const prevBtn = document.createElement('button');
    prevBtn.className = `cat-page-btn ${currentPage === 1 ? 'disabled' : ''}`;
    prevBtn.innerHTML = '← Prev';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) { currentPage--; renderGrid(); renderPagination(); updateResultCount(); scrollToCatalogue(); }
    });
    catPagination.appendChild(prevBtn);

    let pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages = [1, 2, 3, 4, 5, '...', totalPages];
      } else if (currentPage >= totalPages - 3) {
        pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
      } else {
        pages = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
      }
    }

    pages.forEach(pg => {
      if (pg === '...') {
        const dot = document.createElement('span');
        dot.className = 'cat-page-ellipsis';
        dot.textContent = '...';
        catPagination.appendChild(dot);
      } else {
        const numBtn = document.createElement('button');
        numBtn.className = `cat-page-btn ${pg === currentPage ? 'active' : ''}`;
        numBtn.textContent = pg;
        numBtn.addEventListener('click', () => {
          currentPage = pg;
          renderGrid(); renderPagination(); updateResultCount(); scrollToCatalogue();
        });
        catPagination.appendChild(numBtn);
      }
    });

    const nextBtn = document.createElement('button');
    nextBtn.className = `cat-page-btn ${currentPage === totalPages ? 'disabled' : ''}`;
    nextBtn.innerHTML = 'Next →';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) { currentPage++; renderGrid(); renderPagination(); updateResultCount(); scrollToCatalogue(); }
    });
    catPagination.appendChild(nextBtn);
  }

  function updateResultCount(fallbackMeta) {
    if (!catResultCount) return;
    const total = filteredProducts.length;
    const start = total === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
    const end   = Math.min(currentPage * itemsPerPage, total);
    const groupLabel = CATEGORY_GROUP_MATCHERS[currentCategory]
      ? ` in ${CATEGORY_GROUP_MATCHERS[currentCategory].label}`
      : (currentCategory !== 'all' ? ` in ${currentCategory}` : '');
    const queryLabel = (fallbackMeta && fallbackMeta.usedFallback && fallbackMeta.cleanedQuery)
      ? ` matching "${fallbackMeta.cleanedQuery}"`
      : '';
    catResultCount.textContent = `Showing ${start}–${end} of ${total} commercial units${groupLabel}${queryLabel}`;

    const scopeNote = document.getElementById('catScopeNote');
    if (scopeNote) {
      if (total === 0) {
        scopeNote.textContent = 'Commercial quotations scoped per verified model & site utilities';
      } else if (currentCategory === '__group_coffee' || currentCategory === '__group_tea') {
        scopeNote.textContent = 'Verified model specs • Confirm water softening & AVR at quotation';
      } else if (currentCategory === 'Refrigeration and Cold Storage' || currentCategory === 'Ice Machines and Ice Storage') {
        scopeNote.textContent = 'Confirm ambient rating, drainage & voltage per model sheet';
      } else {
        scopeNote.textContent = 'Specifications shown per verified model sheet • Confirm utilities on quote';
      }
    }
  }

  function scrollToCatalogue() {
    const el = document.getElementById('catalogueView');
    if (el) { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }
  }

  /* ----------------------------------------------------------
     SPECIFICATION MODAL
     Only rows with a real, non-empty value are rendered.
     No invented fallback values for certifications, warranty,
     utility inlets, operational ratings, or construction.
  ---------------------------------------------------------- */
  function modalRow(label, value, mono) {
    if (!value || String(value).trim() === '') return '';
    const cls = mono ? ' font-mono' : '';
    return `
      <div class="modal-spec-row">
        <span class="modal-spec-th">${label}</span>
        <span class="modal-spec-td${cls}">${value}</span>
      </div>`;
  }

  function openSpecModal(product) {
    if (!specModal || !specModalBody) return;

    const p           = product || {};
    const sku         = (p.sku         || '').trim();
    const brand       = (p.brand       || '').trim();
    const category    = (p.category    || '').trim();
    const name        = (p.name        || '').trim() || `SKU ${sku}`;
    const description = (p.description || '').trim();
    const image       = getProductImage(p);
    const isScheduled = projectSchedule.some(i => i.id === p.id);

    // Only non-empty spec rows are included
    const specRows = [
      modalRow('MODEL / SKU',       sku,         true),
      modalRow('ORIGINAL OCR TOKEN',(p.ocrSku && p.ocrSku !== sku) ? p.ocrSku : '', false),
      modalRow('MANUFACTURER',      brand +      (p.origin ? ` — ${p.origin}` : ''), false),
      modalRow('PRODUCT NAME',      name,        false),
      modalRow('CATEGORY',          category,    false),
      modalRow('SUB-CATEGORY',      p.subCategory, false),
      modalRow('POWER / ELECTRICAL',p.power,     true),
      modalRow('VOLTAGE',           p.voltage,   true),
      modalRow('POWER (kW)',        p.powerKw,   true),
      modalRow('DIMENSIONS',        p.dimensions, true),
      modalRow('CAPACITY',          p.capacity,  false),
      modalRow('CONSTRUCTION',      p.material,  false),
      modalRow('ORIGIN',            p.origin,    false),
      modalRow('SOURCE PAGE',       p.sourcePage != null ? `Page ${p.sourcePage}` : '', true),
      modalRow('CONFIDENCE',        p.confidence, false),
      modalRow('IMAGE STATUS',      p.imageStatus || '', false),
      modalRow('IMAGE SOURCE',      p.imageSource || '', false),
      modalRow('IMAGE VERIFIED',    p.imageVerified ? (p.imageStatus === 'manufacturer-verified' ? 'Yes (Manufacturer Verified)' : 'Yes (Verified Authentic Photography)') : 'Pending Genuine Photography', false)
    ].join('');

    // otherSpecifications is shown separately if non-empty
    const otherSpecs = (p.otherSpecifications || '').trim();

    const detailUrl = getVerifiedModelUrl(p);
    let lastModalTrigger = document.activeElement;
    specModal._lastTrigger = lastModalTrigger;

    specModalBody.innerHTML = `
      <div class="modal-spec-layout">
        <div class="modal-spec-header">
          <div class="modal-spec-tags">
            ${brand ? `<span class="modal-spec-tag">${brand}</span>` : ''}
            ${category ? `<span class="modal-spec-tag accent">${category}</span>` : ''}
          </div>
          <h2 class="modal-spec-title">${name}</h2>
          ${description ? `<p class="modal-spec-desc">${description}</p>` : ''}
        </div>

        <div class="modal-spec-grid">
          <div class="modal-spec-media">
            <img src="${image}" alt="${name}" class="modal-spec-img" decoding="async" onerror="this.onerror=null; this.style.display='none';" />
            ${sku ? `<div class="modal-spec-badge">SKU: ${sku}</div>` : ''}
          </div>

          <div class="modal-spec-details">
            <h4 class="modal-spec-subtitle">SPECIFICATION SHEET</h4>
            <div class="modal-spec-table">
              ${specRows || '<div class="modal-spec-row"><span class="modal-spec-th">STATUS</span><span class="modal-spec-td">Awaiting source-page verification (see Catalog count report)</span></div>'}
            </div>
            ${otherSpecs ? `
            <div style="margin-top:1.5rem; padding-top:1rem; border-top:1px solid var(--border-dark);">
              <h5 style="font-family:var(--font-mono); font-size:0.7rem; letter-spacing:0.12em; text-transform:uppercase; color:var(--stone-light); margin-bottom:0.75rem;">${p.imageStatus === 'manufacturer-verified' ? 'FACTORY SPECIFICATIONS &amp; ENGINEERING HIGHLIGHTS' : 'OCR CONTEXT / ADDITIONAL NOTES'}</h5>
              <p style="font-family:var(--font-mono); font-size:0.75rem; color:var(--stone-light); line-height:1.5; word-break:break-word;">${otherSpecs}</p>
            </div>` : ''}
          </div>
        </div>

        <div class="modal-spec-ctas">
          <a class="btn btn--primary" href="${(window.location.pathname.includes('/equipment') || window.location.pathname.includes('/portal')) ? '../contact/' : 'contact/'}?item=${encodeURIComponent(sku || name)}#quote">
            Request Quotation for this Unit <span class="arrow">→</span>
          </a>
          ${detailUrl ? `<a class="btn btn--outline" href="${detailUrl}">Open Full Model Page →</a>` : ''}
          <button class="btn btn--outline" id="modalAddScheduleBtn" type="button">
            ${isScheduled ? '✓ In Project Schedule' : '+ Add to Schedule'}
          </button>
        </div>
      </div>
    `;

    const modalAddBtn = document.getElementById('modalAddScheduleBtn');
    if (modalAddBtn && product) {
      modalAddBtn.addEventListener('click', () => {
        toggleScheduleItem(product);
        const nowScheduled = projectSchedule.some(i => i.id === product.id);
        modalAddBtn.textContent = nowScheduled ? '✓ In Project Schedule' : '+ Add to Schedule';
        syncCardScheduleState(product.id);
      });
    }

    specModal.classList.add('active');
    specModal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Track GA4 equipment_view event (Non-PII)
    if (window.SipAnalytics) {
      window.SipAnalytics.track('equipment_view', {
        page_type: 'equipment_catalogue',
        content_category: 'equipment_specification',
        equipment_category: category || p.subCategory || 'commercial_equipment',
        equipment_name: sku ? `${name} (${sku})` : name,
        brand_name: brand || 'Commercial OEM',
        cta_location: 'equipment_spec_modal'
      });
    }
  }

  function closeSpecModal() {
    if (!specModal) return;
    specModal.classList.remove('active');
    specModal.classList.remove('open');
    document.body.style.overflow = '';
    if (specModal._lastTrigger && typeof specModal._lastTrigger.focus === 'function') {
      specModal._lastTrigger.focus();
      specModal._lastTrigger = null;
    }
  }

  if (specModalClose) { specModalClose.addEventListener('click', closeSpecModal); }
  if (specModal) { specModal.addEventListener('click', e => { if (e.target === specModal) closeSpecModal(); }); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSpecModal(); });

  /* ----------------------------------------------------------
     PROJECT SCHEDULE CART & DRAWER SYSTEM
  ---------------------------------------------------------- */
  function openScheduleDrawer() {
    if (scheduleDrawer) scheduleDrawer.classList.add('open');
    if (scheduleDrawerBackdrop) scheduleDrawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeScheduleDrawer() {
    if (scheduleDrawer) scheduleDrawer.classList.remove('open');
    if (scheduleDrawerBackdrop) scheduleDrawerBackdrop.classList.remove('active');
    if (!customerModalBackdrop || !customerModalBackdrop.classList.contains('active')) {
      document.body.style.overflow = '';
    }
  }

  function openCustomerModal() {
    if (!projectSchedule || projectSchedule.length === 0) {
      alert('Your equipment schedule is currently empty. Please add items to request a quote.');
      return;
    }
    if (customerModalBackdrop) customerModalBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (rfqClientName) {
      setTimeout(() => rfqClientName.focus(), 150);
    }
  }

  function closeCustomerModal() {
    if (customerModalBackdrop) customerModalBackdrop.classList.remove('active');
    if (!scheduleDrawer || !scheduleDrawer.classList.contains('open')) {
      document.body.style.overflow = '';
    }
  }

  function syncCardScheduleState(productId) {
    if (!catGrid) return;
    if (productId !== undefined) {
      const isScheduled = projectSchedule.some(i => String(i.id) === String(productId));
      const btn = catGrid.querySelector(`.cat-card__btn-add[data-id="${CSS.escape(String(productId))}"]`);
      if (btn) {
        btn.classList.toggle('added', isScheduled);
        btn.textContent = isScheduled ? '✓ Scheduled' : '+ Schedule';
      }
    } else {
      const scheduledIds = new Set(projectSchedule.map(i => String(i.id)));
      catGrid.querySelectorAll('.cat-card__btn-add').forEach(btn => {
        const isScheduled = scheduledIds.has(String(btn.dataset.id));
        btn.classList.toggle('added', isScheduled);
        btn.textContent = isScheduled ? '✓ Scheduled' : '+ Schedule';
      });
    }
  }

  function updateItemQuantity(productId, delta) {
    const item = projectSchedule.find(i => i.id === productId);
    if (!item) return;
    item.quantity = (item.quantity || 1) + delta;
    if (item.quantity <= 0) {
      projectSchedule = projectSchedule.filter(i => i.id !== productId);
    }
    localStorage.setItem('sip_project_schedule', JSON.stringify(projectSchedule));
    updateScheduleUI();
    syncCardScheduleState(productId);
  }

  function toggleScheduleItem(product, btnElement) {
    const index = projectSchedule.findIndex(i => i.id === product.id);
    if (index > -1) {
      projectSchedule.splice(index, 1);
      if (btnElement) {
        btnElement.classList.remove('added');
        btnElement.textContent = '+ Schedule';
        btnElement.style.background = '';
        btnElement.style.color = '';
      }
    } else {
      const scheduleProduct = { ...product, quantity: product.quantity || 1 };
      projectSchedule.push(scheduleProduct);
      if (btnElement) {
        btnElement.classList.add('added');
        btnElement.textContent = '✓ Scheduled';
        btnElement.style.background = '';
        btnElement.style.color = '';
      }
      if (navScheduleBadge) {
        navScheduleBadge.classList.add('pulse');
        setTimeout(() => navScheduleBadge.classList.remove('pulse'), 350);
      }
    }
    localStorage.setItem('sip_project_schedule', JSON.stringify(projectSchedule));
    updateScheduleUI();
  }

  function updateScheduleUI() {
    const totalUnits = projectSchedule.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    if (navScheduleBadge) {
      navScheduleBadge.textContent = totalUnits;
    }
    if (scheduleTotalCount) {
      scheduleTotalCount.textContent = `${totalUnits} ${totalUnits === 1 ? 'unit' : 'units'} (${projectSchedule.length} model${projectSchedule.length === 1 ? '' : 's'})`;
    }
    renderScheduleDrawerItems();
  }

  function renderScheduleDrawerItems() {
    if (!scheduleItemsList) return;
    scheduleItemsList.innerHTML = '';

    if (projectSchedule.length === 0) {
      scheduleItemsList.innerHTML = `
        <div class="schedule-empty">
          <p style="margin:0 0 0.5rem 0; font-weight:600; color:var(--paper-ivory);">Your Project Schedule is Empty</p>
          <p style="margin:0; font-size:0.75rem; color:var(--stone-light);">Click <strong>"+ Add to Schedule"</strong> on any commercial kitchen equipment item to create a quote specification list.</p>
        </div>
      `;
      return;
    }

    projectSchedule.forEach(item => {
      const qty = Number(item.quantity) || 1;
      const imgSrc = getProductImage(item);
      const displayName = item.displayName || (item.name || '').trim() || `SKU ${item.sku}`;
      const meta = [item.brand, item.power, item.dimensions].filter(Boolean).slice(0, 2).join(' • ');

      const el = document.createElement('div');
      el.className = 'schedule-item';
      el.innerHTML = `
        <img class="schedule-item__thumb" src="${imgSrc}" alt="${displayName}" onerror="this.onerror=null; this.style.opacity='0.2';" />
        <div class="schedule-item__info">
          <span class="schedule-item__sku">${item.sku || 'COMMERCIAL SPEC'}</span>
          <h4 class="schedule-item__name">${displayName}</h4>
          ${meta ? `<span class="schedule-item__meta">${meta}</span>` : ''}
          <div class="schedule-item__qty-row">
            <button class="schedule-qty-btn" data-action="dec" type="button" aria-label="Decrease quantity">−</button>
            <span class="schedule-qty-val">${qty}</span>
            <button class="schedule-qty-btn" data-action="inc" type="button" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="schedule-item__remove" type="button" title="Remove Item" aria-label="Remove item">✕</button>
      `;

      el.querySelector('[data-action="dec"]').addEventListener('click', () => updateItemQuantity(item.id, -1));
      el.querySelector('[data-action="inc"]').addEventListener('click', () => updateItemQuantity(item.id, 1));
      el.querySelector('.schedule-item__remove').addEventListener('click', () => {
        projectSchedule = projectSchedule.filter(i => i.id !== item.id);
        localStorage.setItem('sip_project_schedule', JSON.stringify(projectSchedule));
        updateScheduleUI();
        syncCardScheduleState(item.id);
      });

      scheduleItemsList.appendChild(el);
    });
  }

  // Schedule Drawer Listeners
  if (navScheduleBtn)         { navScheduleBtn.addEventListener('click', openScheduleDrawer); }
  if (scheduleDrawerClose)    { scheduleDrawerClose.addEventListener('click', closeScheduleDrawer); }
  if (scheduleDrawerBackdrop) { scheduleDrawerBackdrop.addEventListener('click', closeScheduleDrawer); }

  if (btnClearSchedule) {
    btnClearSchedule.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your entire equipment schedule?')) {
        projectSchedule = [];
        localStorage.removeItem('sip_project_schedule');
        updateScheduleUI();
        syncCardScheduleState();
      }
    });
  }

  // Genuine Equipment Schedule CSV File Download -> fires catalogue_download ONLY after actual file generation
  const btnDownloadScheduleCsv = document.getElementById('btnDownloadScheduleCsv');
  if (btnDownloadScheduleCsv) {
    btnDownloadScheduleCsv.addEventListener('click', () => {
      if (!projectSchedule || projectSchedule.length === 0) {
        alert('Your equipment schedule is currently empty. Add items before downloading a specification schedule.');
        return;
      }
      const csvEscape = (val) => `"${String(val == null ? '' : val).replace(/"/g, '""')}"`;
      const headers = ['SKU', 'Product Name', 'Brand', 'Category', 'Power / Electrical', 'Dimensions', 'Quantity'];
      const rows = projectSchedule.map(item => [
        csvEscape(item.sku || ''),
        csvEscape(item.displayName || item.name || ''),
        csvEscape(item.brand || ''),
        csvEscape(item.category || ''),
        csvEscape(item.power || ''),
        csvEscape(item.dimensions || ''),
        csvEscape(Number(item.quantity) || 1)
      ].join(','));
      const csvContent = [headers.map(csvEscape).join(','), ...rows].join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.setAttribute('download', 'sip-and-play-equipment-schedule.csv');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      const totalUnits = projectSchedule.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
      const primaryCat = (projectSchedule[0] && projectSchedule[0].category) || 'multi_category';
      if (window.SipAnalytics) {
        window.SipAnalytics.track('catalogue_download', {
          page_type: 'equipment_catalogue',
          content_category: 'equipment_schedule_csv',
          equipment_category: primaryCat,
          cta_location: 'equipment_schedule_drawer',
          link_type: 'csv_schedule_download',
          scheduled_models_count: projectSchedule.length,
          scheduled_units_count: totalUnits
        });
      }
    });
  }

  // Customer RFQ Modal Listeners
  if (btnOpenCustomerModal)   { btnOpenCustomerModal.addEventListener('click', openCustomerModal); }
  if (customerModalClose)     { customerModalClose.addEventListener('click', closeCustomerModal); }
  if (customerModalBackdrop)  {
    customerModalBackdrop.addEventListener('click', e => {
      if (e.target === customerModalBackdrop) closeCustomerModal();
    });
  }

  // Global ESC key listener to close active modals/drawers
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (customerModalBackdrop && customerModalBackdrop.classList.contains('active')) {
        closeCustomerModal();
      } else if (scheduleDrawer && scheduleDrawer.classList.contains('open')) {
        closeScheduleDrawer();
      }
    }
  });

  // Customer Form Submission -> WhatsApp Dispatch with Customer Details FIRST
  if (customerRfqForm) {
    let lastScheduleSubmitTs = 0;
    customerRfqForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!projectSchedule || projectSchedule.length === 0) {
        alert('Your equipment schedule is currently empty. Please add items to request a quote.');
        return;
      }

      if (typeof customerRfqForm.checkValidity === 'function' && !customerRfqForm.checkValidity()) {
        return;
      }

      const rawName = (rfqClientName && rfqClientName.value.trim()) || '';
      const rawEmail = (rfqClientEmail && rfqClientEmail.value.trim()) || '';
      const rawPhone = (rfqClientPhone && rfqClientPhone.value.trim()) || '';

      // Prevent failed or empty submissions from counting
      if (!rawName || !rawEmail || !rawPhone) {
        return;
      }

      const clientName = rawName;
      const clientEmail = rawEmail;
      const clientPhone = rawPhone;
      const clientVenue = (rfqClientVenue && rfqClientVenue.value.trim()) || 'Not Specified';
      const clientLocation = (rfqClientLocation && rfqClientLocation.value.trim()) || 'Not Specified';
      const clientNotes = (rfqClientNotes && rfqClientNotes.value.trim()) || 'None';

      const totalUnits = projectSchedule.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
      const primaryCat = (projectSchedule[0] && projectSchedule[0].category) || 'multi_category';
      const primaryBrand = (projectSchedule[0] && projectSchedule[0].brand) || 'multi_brand';

      // Check if an HTTP backend endpoint is configured on customerRfqForm for confirmed server lead capture
      const endpoint = (customerRfqForm.getAttribute('data-endpoint') || customerRfqForm.getAttribute('action') || '').trim();
      let backendConfirmed = false;
      if (endpoint.startsWith('https://') && !endpoint.includes('placeholder')) {
        try {
          const resp = await fetch(endpoint, {
            method: 'POST',
            body: new FormData(customerRfqForm),
            headers: { 'Accept': 'application/json' }
          });
          backendConfirmed = resp.ok;
        } catch (err) {
          backendConfirmed = false;
        }
      }

      const nowTs = Date.now();
      if (nowTs - lastScheduleSubmitTs > 3000 && window.SipAnalytics) {
        lastScheduleSubmitTs = nowTs;
        if (backendConfirmed) {
          // Confirmed server-side lead response received -> fire generate_lead
          window.SipAnalytics.track('generate_lead', {
            page_type: 'equipment_catalogue',
            content_category: 'equipment_schedule_rfq',
            equipment_category: primaryCat,
            brand_name: primaryBrand,
            cta_location: 'equipment_schedule_modal',
            contact_method: 'confirmed_schedule_post',
            scheduled_models_count: projectSchedule.length,
            scheduled_units_count: totalUnits
          });
        } else {
          // WhatsApp redirect without a confirmed backend submission response -> track as inquiry intent
          window.SipAnalytics.track('quote_request_click', {
            page_type: 'equipment_catalogue',
            content_category: 'equipment_schedule_rfq',
            equipment_category: primaryCat,
            brand_name: primaryBrand,
            cta_location: 'equipment_schedule_modal',
            contact_method: 'schedule_form_whatsapp_handoff',
            link_type: 'inquiry_intent',
            scheduled_models_count: projectSchedule.length,
            scheduled_units_count: totalUnits
          });
        }
      }

      // Structure WhatsApp message starting with customer details
      let msg = `*COMMERCIAL EQUIPMENT SCHEDULE & QUOTE REQUEST*\n`;
      msg += `*Sip & Play Kitchen Systems (Pvt) Ltd*\n`;
      msg += `────────────────────────────\n`;
      msg += `👤 *CUSTOMER & PROJECT DETAILS:*\n`;
      msg += `• *Full Name:* ${clientName}\n`;
      msg += `• *Email / Gmail:* ${clientEmail}\n`;
      msg += `• *Phone / WhatsApp:* ${clientPhone}\n`;
      msg += `• *Venue / Establishment:* ${clientVenue}\n`;
      msg += `• *Project Location:* ${clientLocation}\n`;
      if (clientNotes && clientNotes !== 'None') {
        msg += `• *Client Notes:* ${clientNotes}\n`;
      }
      msg += `────────────────────────────\n`;
      msg += `📋 *SCHEDULED EQUIPMENT (${totalUnits} total unit${totalUnits > 1 ? 's' : ''} / ${projectSchedule.length} model${projectSchedule.length > 1 ? 's' : ''}):*\n\n`;

      projectSchedule.forEach((item, index) => {
        const qty = Number(item.quantity) || 1;
        const name = (item.displayName || item.name || '').trim() || `SKU ${item.sku}`;
        msg += `${index + 1}. *${name}*\n`;
        msg += `   • *Quantity:* ${qty} unit${qty > 1 ? 's' : ''}\n`;
        if (item.sku) msg += `   • *Model / SKU:* ${item.sku}\n`;
        if (item.brand) msg += `   • *Brand:* ${item.brand}\n`;
        if (item.power) msg += `   • *Power / Spec:* ${item.power}\n`;
        if (item.dimensions) msg += `   • *Dimensions:* ${item.dimensions}\n`;
        msg += `\n`;
      });

      msg += `────────────────────────────\n`;
      msg += `Please provide a formal commercial quotation including current availability, pricing, warranty terms, and delivery lead time.`;

      const whatsappUrl = `https://wa.me/94702700500?text=${encodeURIComponent(msg)}`;

      if (btnSubmitWhatsapp) {
        btnSubmitWhatsapp.innerHTML = '✓ Redirecting to WhatsApp...';
        btnSubmitWhatsapp.style.background = '#15803d';
        btnSubmitWhatsapp.disabled = true;
      }

      window.open(whatsappUrl, '_blank');

      setTimeout(() => {
        if (btnSubmitWhatsapp) {
          btnSubmitWhatsapp.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Send Quotation Request via WhatsApp
          `;
          btnSubmitWhatsapp.style.background = '';
          btnSubmitWhatsapp.disabled = false;
        }
        closeCustomerModal();
      }, 1500);
    });
  }

  /* ----------------------------------------------------------
     SEARCH INPUT (debounced)
  ---------------------------------------------------------- */
  if (searchInput) {
    let timeout;
    let analyticsSearchTimeout;
    let lastTrackedSearch = '';
    searchInput.addEventListener('input', () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        searchQuery = searchInput.value;
        currentPage = 1;
        syncUrlState();
        applyFilters();
      }, 150);

      clearTimeout(analyticsSearchTimeout);
      analyticsSearchTimeout = setTimeout(() => {
        const cleanQ = (searchInput.value || '').trim();
        if (cleanQ.length >= 2 && cleanQ.toLowerCase() !== lastTrackedSearch && window.SipAnalytics) {
          lastTrackedSearch = cleanQ.toLowerCase();
          const matchedTopic = typeof window.SipAnalytics.classifySearchTopic === 'function'
            ? window.SipAnalytics.classifySearchTopic(cleanQ)
            : 'catalog_keyword_query';
          window.SipAnalytics.track('site_search', {
            page_type: 'equipment_catalogue',
            content_category: matchedTopic,
            equipment_category: currentCategory || 'all',
            brand_name: currentBrand || 'all',
            cta_location: 'catalogue_search_input',
            results_count: filteredProducts.length
          });
        }
      }, 1000);
    });

    // Update placeholder to show actual count
    searchInput.placeholder = `Search ${allProducts.length} products…`;
  }

  /* ----------------------------------------------------------
     SELECT FILTER LISTENERS
  ---------------------------------------------------------- */
  if (brandSelect) {
    brandSelect.addEventListener('change', () => {
      currentBrand = brandSelect.value;
      currentPage  = 1;
      syncUrlState();
      applyFilters();
      if (currentBrand && currentBrand !== 'all' && window.SipAnalytics) {
        window.SipAnalytics.track('brand_view', {
          page_type: 'equipment_catalogue',
          content_category: 'catalogue_brand_filter',
          brand_name: currentBrand,
          cta_location: 'catalogue_brand_dropdown'
        });
      }
    });
  }

  if (powerSelect) {
    powerSelect.addEventListener('change', () => {
      currentPower = powerSelect.value;
      currentPage  = 1;
      syncUrlState();
      applyFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentSort = sortSelect.value;
      applyFilters();
    });
  }

  /* ----------------------------------------------------------
     URL PARAM & HISTORY SYNC (?category=, ?brand=, ?q=, ?power=)
     Supports deep links, filter combinations, and browser Back.
  ---------------------------------------------------------- */
  function syncUrlState() {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    const params = new URLSearchParams();
    if (currentCategory && currentCategory !== 'all') {
      const catAlias =
        currentCategory === '__group_coffee' ? 'coffee' :
        currentCategory === '__group_bakery' ? 'bakery' :
        currentCategory === '__group_preparation' ? 'preparation' :
        currentCategory === '__group_tea' ? 'tea' : currentCategory;
      params.set('category', catAlias);
    }
    if (currentBrand && currentBrand !== 'all') params.set('brand', currentBrand);
    if (currentPower && currentPower !== 'all') params.set('power', currentPower);
    if (searchQuery && searchQuery.trim()) params.set('q', searchQuery.trim());
    const qs = params.toString();
    const nextUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    window.history.replaceState(null, '', nextUrl);
  }

  function applyUrlParamsFromLocation() {
    const urlParams = new URLSearchParams(window.location.search);
    const urlCat = (urlParams.get('category') || '').trim().toLowerCase();
    currentCategory = 'all';
    if (urlCat) {
      if (urlCat === 'coffee' || urlCat === 'espresso' || urlCat === 'beverage') {
        currentCategory = '__group_coffee';
      } else if (urlCat === 'tea' || urlCat === 'tea-machine' || urlCat === 'tea-brewer') {
        currentCategory = '__group_tea';
      } else if (urlCat === 'bakery' || urlCat === 'oven' || urlCat === 'ovens') {
        currentCategory = '__group_bakery';
      } else if (urlCat === 'preparation' || urlCat === 'prep' || urlCat === 'stainless') {
        currentCategory = '__group_preparation';
      } else if (urlCat === 'ice' || urlCat === 'ice-machines' || urlCat === 'ice-maker') {
        currentCategory = 'Ice Machines and Ice Storage';
      } else {
        const match = allProducts
          .map(p => p.category)
          .find(cat => cat && cat.toLowerCase().includes(urlCat));
        if (match) { currentCategory = match; }
      }
    }

    const urlBrand = (urlParams.get('brand') || '').trim().toLowerCase();
    currentBrand = 'all';
    if (urlBrand) {
      const normUrlBrand = normalizeSearchText(urlBrand);
      const matchBrand = allProducts
        .map(p => p.brand)
        .find(b => b && (b.toLowerCase().includes(urlBrand) || normalizeSearchText(b) === normUrlBrand));
      if (matchBrand) {
        currentBrand = matchBrand;
      }
    }
    if (brandSelect) brandSelect.value = currentBrand;

    const urlPower = (urlParams.get('power') || '').trim().toUpperCase();
    currentPower = (urlPower && (UTILITY_BUCKETS.some(b => b.value === urlPower) || urlPower === 'OTHER')) ? urlPower : 'all';
    if (powerSelect) powerSelect.value = currentPower;

    const urlQ = (urlParams.get('q') || '').trim();
    searchQuery = urlQ;
    if (searchInput) searchInput.value = urlQ;

    return { urlBrand, urlCat, urlQ };
  }

  const initialUrlState = applyUrlParamsFromLocation();

  window.addEventListener('popstate', () => {
    applyUrlParamsFromLocation();
    currentPage = 1;
    renderCategoryButtons();
    applyFilters();
  });

  // Hero "Build an equipment list" button opens the existing Schedule drawer
  const buildListBtn = document.getElementById('btnBuildEquipmentList');
  if (buildListBtn) {
    buildListBtn.addEventListener('click', () => {
      if (projectSchedule.length > 0) {
        openScheduleDrawer();
      } else {
        scrollToCatalogue();
        if (searchInput) searchInput.focus();
      }
    });
  }

  /* ----------------------------------------------------------
     INITIAL BOOT
  ---------------------------------------------------------- */
  renderCategoryButtons();
  applyFilters();
  updateScheduleUI();

  if (initialUrlState.urlBrand || initialUrlState.urlCat || initialUrlState.urlQ) {
    setTimeout(() => {
      const catalogueView = document.getElementById('catalogueView');
      if (catalogueView) { catalogueView.scrollIntoView({ behavior: 'smooth' }); }
    }, 150);
  }

  // Handle venue starter presets on /equipment/
  document.querySelectorAll('[data-venue-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-venue-preset');
      currentBrand = 'all';
      currentPower = 'all';
      if (brandSelect) brandSelect.value = 'all';
      if (powerSelect) powerSelect.value = 'all';
      if (preset === 'cafe') {
        currentCategory = '__group_coffee';
        searchQuery = '';
      } else if (preset === 'bakery') {
        currentCategory = '__group_bakery';
        searchQuery = '';
      } else if (preset === 'restaurant') {
        currentCategory = 'Cooking Equipment';
        searchQuery = '';
      } else if (preset === 'hotel') {
        currentCategory = 'Refrigeration and Cold Storage';
        searchQuery = '';
      } else if (preset === 'tea') {
        currentCategory = '__group_tea';
        searchQuery = '';
      }
      if (searchInput) searchInput.value = searchQuery;
      currentPage = 1;
      syncUrlState();
      renderCategoryButtons();
      applyFilters();
      scrollToCatalogue();
    });
  });

  // Handle "View [Brand] Inventory →" buttons from the authorized brands section
  document.querySelectorAll('[data-brand-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      const brand = btn.dataset.brandFilter;
      if (brandSelect) { brandSelect.value = brand; brandSelect.dispatchEvent(new Event('change')); }
      const catalogueView = document.getElementById('catalogueView');
      if (catalogueView) { catalogueView.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
});
