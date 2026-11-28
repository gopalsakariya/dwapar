const EN_TO_HI_SEARCH = {"Krishna": "कृष्ण", "Bhima": "भीम", "Yudhishthira": "युधिष्ठिर", "Arjuna": "अर्जुन", "Nakula": "नकुल", "Sahadeva": "सहदेव", "Draupadi": "द्रौपदी", "Karna": "कर्ण", "Bhishma": "भीष्म", "Duryodhana": "दुर्योधन", "Drona": "द्रोण", "Vidura": "विदुर", "Kunti": "कुन्ती", "Gandhari": "गान्धारी", "Dhritarashtra": "धृतराष्ट्र", "Pandu": "पाण्डु", "Shantanu": "शान्तनु", "Abhimanyu": "अभिमन्यु", "Ghatotkacha": "घटोत्कच", "Dhrishtadyumna": "धृष्टद्युम्न", "Shikhandi": "शिखण्डी", "Satyaki": "सात्यकि", "Drupada": "द्रुपद", "Virata": "विराट", "Dushasana": "दुःशासन", "Shakuni": "शकुनि", "Ashwatthama": "अश्वत्थामा", "Shalya": "शल्य", "Jayadratha": "जयद्रथ", "Balarama": "बलराम", "Janamejaya": "जनमेजय", "Parikshit": "परीक्षित", "Vaishampayana": "वैशम्पायन", "Yadu": "यदु", "Kuru": "कुरु"};
function toSearchQuery(enTerm, hiTerm = '') {
  if (getActiveLang() === 'hi') {
    if (hiTerm && /^[\u0900-\u097F\s]+$/.test(hiTerm.trim())) return hiTerm.trim().split(/\s+/)[0];
    const k = String(enTerm || '').trim().split(/\s+/)[0];
    return EN_TO_HI_SEARCH[k] || k;
  }
  return String(enTerm || '').trim();
}
/**
 * mbh-addons.js (Mahabharata Enterprise v2.0 Add-On Modules)
 * Self-contained Bilingual (Pure Hindi + English) modules running strictly alongside core code:
 *  - Interactive Bharata-varsha & Kurukshetra Geo-Map (Leaflet.js + Offline GeoJSON)
 *  - Royal Genealogy Tree (Vamshavali: Chandravamsha, Yaduvamsha, Panchala & Matsya)
 *  - Divyastra, Bows & Conches Codex
 *  - Interactive Tactical Vyuha SVG Visualizer Modal
 *  - Astronomical & Traditional Chronology Explorer (+ Live Kali/Vikram Samvat Calculator)
 *  - Harivamsha (Khila Parva — 19th Appendix) Portal
 *  - Yaksha Prashna & Mahabharata Quiz Arena
 *  - Free Real Human Audio Archive (Internet Archive MP3 Metadata API + Dyuganga)
 */

import { escapeHtml } from './features-engine.js';
import { getActiveLang, getLocalizedParvaName, observeAutoTranslations, t } from './i18n.js';
import { celebrateMilestone, triggerHaptic } from './v3-native.js';

const extraCache = new Map();

async function loadExtraJson(filename) {
  if (extraCache.has(filename)) return extraCache.get(filename);
  const res = await fetch(`./data/extras/${filename}`);
  if (!res.ok) throw new Error(`Could not load data/extras/${filename}`);
  const data = await res.json();
  extraCache.set(filename, data);
  return data;
}

/* ==========================================================================
   1. Interactive Bharata-varsha & Kurukshetra Geo-Map (Leaflet.js)
   ========================================================================== */
export async function mountGeoMapTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const geo = await loadExtraJson('geo.json');
  const places = geo.places || [];
  const routes = geo.routes || [];

  let typeFilter = 'all';
  let activeRouteId = 'exile';
  let mapInst = null;
  let markersLayer = null;
  let routeLayer = null;
  let stopObs = () => {};

  outlet.innerHTML = `
    <div class="toolbar-bar">
      <div class="chip-group" id="geo-type-chips">
        <button type="button" class="chip active" data-geo-type="all">${isHi ? 'सभी स्थल' : 'All Sites'} (${places.length})</button>
        <button type="button" class="chip" data-geo-type="battlefield">${isHi ? 'युद्ध क्षेत्र' : 'Battlefield'}</button>
        <button type="button" class="chip" data-geo-type="kingdom">${isHi ? 'महाजनपद / राज्य' : 'Kingdoms'}</button>
        <button type="button" class="chip" data-geo-type="exile">${isHi ? 'वनवास स्थल' : 'Exile Sites'}</button>
        <button type="button" class="chip" data-geo-type="tirtha">${isHi ? 'पावन तीर्थ' : 'Sacred Tirthas'}</button>
      </div>
      <div class="chip-group" id="geo-route-chips">
        ${routes.map((r) => `
          <button type="button" class="chip ${r.id === activeRouteId ? 'active' : ''}" data-geo-route="${r.id}">
            ${escapeHtml(isHi ? r.name_hi : r.name)}
          </button>
        `).join('')}
        <button type="button" class="chip" data-geo-route="none">${isHi ? 'मार्ग छिपाएँ' : 'Hide Route'}</button>
      </div>
    </div>

    <section class="panel-card" style="padding:0.85rem;margin-bottom:1.15rem;">
      <div id="mbh-leaflet-map" class="mbh-map-canvas"></div>
      <p class="pref-help" style="margin-top:0.55rem;">
        ${isHi ? 'किसी भी नगर, तीर्थ या रणभूमि पर क्लिक कर सीधे संबंधित पर्व और अध्याय पर जाएँ।' : 'Click any kingdom, tirtha, or battlefield pin to jump directly to its Parva & Adhyaya.'}
      </p>
    </section>

    <div class="character-grid" id="geo-cards-grid"></div>
  `;

  const mapEl = outlet.querySelector('#mbh-leaflet-map');
  const gridEl = outlet.querySelector('#geo-cards-grid');

  if (typeof window.L === 'object' && mapEl) {
    mapInst = window.L.map(mapEl, { zoomControl: true, scrollWheelZoom: false }).setView([27.8, 77.8], 5);
    const osmDark = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 16,
      className: 'mbh-osm-dark-tiles'
    });
    const esriPhysical = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri — Physical Terrain',
      maxZoom: 8
    });
    const esriDark = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 14
    });
    const esriSat = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri — Satellite',
      maxZoom: 16
    });

    osmDark.addTo(mapInst);
    window.L.control.layers({
      [isHi ? 'डार्क मानचित्र (OSM)' : 'Dark Map (OSM)']: osmDark,
      [isHi ? 'प्राचीन भूभाग (भौतिक)' : 'Ancient Terrain (Physical)']: esriPhysical,
      [isHi ? 'मिनिमल डार्क' : 'Minimal Dark']: esriDark,
      [isHi ? 'सैटेलाइट दृश्य' : 'Satellite View']: esriSat
    }, null, { position: 'topright' }).addTo(mapInst);
    markersLayer = window.L.layerGroup().addTo(mapInst);
    routeLayer = window.L.layerGroup().addTo(mapInst);
  } else if (mapEl) {
    mapEl.innerHTML = `<div class="empty-state" style="height:100%;display:grid;place-items:center;"><p>${isHi ? 'ऑफ़लाइन मोड — नीचे सभी ऐतिहासिक स्थलों की सूची उपलब्ध है।' : 'Offline mode — browse all sacred kingdoms & routes below.'}</p></div>`;
  }

  function drawMapAndCards() {
    stopObs();
    const filtered = typeFilter === 'all' ? places : places.filter((p) => p.type === typeFilter);
    const needTr = !isHi && autoTrans && activeLang !== 'en';

    if (mapInst && markersLayer && routeLayer) {
      markersLayer.clearLayers();
      routeLayer.clearLayers();

      const colorMap = { battlefield: '#ef4444', kingdom: '#f59e0b', exile: '#22c55e', tirtha: '#38bdf8' };

      for (const pl of filtered) {
        const title = isHi ? pl.name_hi : pl.name;
        const desc = isHi ? pl.desc_hi : pl.desc;
        const marker = window.L.circleMarker([pl.lat, pl.lng], {
          radius: pl.type === 'battlefield' ? 9 : 7,
          color: '#000',
          weight: 2,
          fillColor: colorMap[pl.type] || '#f59e0b',
          fillOpacity: 0.92
        });
        marker.bindPopup(`
          <div style="min-width:210px;color:#111;line-height:1.45;">
            <strong style="font-size:14px;">${escapeHtml(title)}</strong><br>
            <span style="font-size:12px;color:#444;">${escapeHtml(desc)}</span><br>
            <a href="#/section/${pl.parva}/${pl.section}?v=${pl.verse || 1}" style="display:inline-block;margin-top:6px;font-weight:700;color:#b45309;">
              ${isHi ? `श्लोक खोलें (${pl.parva}.${pl.section}.${pl.verse || 1})` : `Open Shloka (MBH ${pl.parva}.${pl.section}.${pl.verse || 1})`} →
            </a>
          </div>
        `);
        marker.addTo(markersLayer);
      }

      if (activeRouteId !== 'none') {
        const rt = routes.find((r) => r.id === activeRouteId);
        if (rt && Array.isArray(rt.coords)) {
          window.L.polyline(rt.coords, { color: rt.color || '#f59e0b', weight: 3, dashArray: '7 6', opacity: 0.9 }).addTo(routeLayer);
        }
      }
    }

    gridEl.innerHTML = filtered.map((pl) => `
      <article class="character-card">
        <div class="pref-row-between">
          <span class="badge badge-accent">${escapeHtml(getLocalizedParvaName(pl.parva))}</span>
          <span class="mono-badge">MBH ${pl.parva}.${pl.section}</span>
        </div>
        <strong style="font-size:1rem;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="geon-${pl.id}" data-orig-text="${escapeHtml(pl.name)}"` : ''}>${escapeHtml(isHi ? pl.name_hi : pl.name)}</strong>
        <p class="pref-help" style="color:var(--text-secondary);line-height:1.6;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="geod-${pl.id}" data-orig-text="${escapeHtml(pl.desc)}"` : ''}>${escapeHtml(isHi ? pl.desc_hi : pl.desc)}</p>
        <div class="pref-row-between" style="margin-top:auto;padding-top:0.55rem;border-top:1px solid var(--border-subtle);">
          <button type="button" class="wiki-link-btn" data-geo-fly="${pl.lat},${pl.lng}">${isHi ? 'मानचित्र पर देखें' : 'Focus on Map'}</button>
          <a href="#/section/${pl.parva}/${pl.section}?v=${pl.verse || 1}" class="btn btn-primary btn-sm">${isHi ? `श्लोक §${pl.verse || 1} →` : `Shloka §${pl.verse || 1} →`}</a>
        </div>
      </article>
    `).join('');

    stopObs = observeAutoTranslations(gridEl, activeLang, autoTrans);
  }

  drawMapAndCards();

  outlet.querySelector('#geo-type-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-geo-type]');
    if (!btn) return;
    triggerHaptic(8);
    typeFilter = btn.dataset.geoType;
    outlet.querySelectorAll('#geo-type-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    drawMapAndCards();
  });

  outlet.querySelector('#geo-route-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-geo-route]');
    if (!btn) return;
    triggerHaptic(8);
    activeRouteId = btn.dataset.geoRoute;
    outlet.querySelectorAll('#geo-route-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    drawMapAndCards();
  });

  gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-geo-fly]');
    if (!btn || !mapInst) return;
    const [lat, lng] = btn.dataset.geoFly.split(',').map(Number);
    mapInst.flyTo([lat, lng], 7, { duration: 0.75 });
    mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  return () => {
    stopObs();
    if (mapInst) { try { mapInst.remove(); } catch { /* ignore */ } mapInst = null; }
  };
}

/* ==========================================================================
   2. Royal Genealogy Tree (Vamshavali)
   ========================================================================== */
export async function mountGenealogyTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const data = await loadExtraJson('genealogy.json');
  const dynasties = data.dynasties || [];

  let activeDyn = dynasties[0]?.id || 'kuru';
  let stopObs = () => {};

  outlet.innerHTML = `
    <div class="toolbar-bar">
      <div class="chip-group" id="dynasty-chips">
        ${dynasties.map((d) => `
          <button type="button" class="chip ${d.id === activeDyn ? 'active' : ''}" data-dyn-id="${d.id}">
            ${escapeHtml(isHi ? d.name_hi : d.name)}
          </button>
        `).join('')}
      </div>
    </div>
    <div id="genealogy-stage"></div>
  `;

  const stage = outlet.querySelector('#genealogy-stage');

  function renderDynasty() {
    stopObs();
    const dyn = dynasties.find((d) => d.id === activeDyn) || dynasties[0];
    if (!dyn) return;
    const needTr = !isHi && autoTrans && activeLang !== 'en';

    stage.innerHTML = (dyn.generations || []).map((g) => `
      <section class="genealogy-gen">
        <div class="genealogy-gen-title">${escapeHtml(isHi ? g.gen_hi : g.gen)}</div>
        <div class="genealogy-row">
          ${(g.members || []).map((m) => {
            const fClass = m.faction === 'pandava' ? 'faction-rama' : m.faction === 'kaurava' ? 'faction-ravana' : 'faction-neutral';
            const fLbl = m.faction === 'pandava' ? t('factionPandavaLabel') : m.faction === 'kaurava' ? t('factionKauravaLabel') : t('factionNeutralLabel');
            const mName = isHi ? m.name_hi : m.name;
            const mRole = isHi ? m.role_hi : m.role;
            const mSpouse = isHi ? m.spouse_hi : m.spouse;
            return `
              <div class="genealogy-node">
                <div class="pref-row-between" style="gap:0.35rem;flex-wrap:wrap;">
                  <strong style="font-size:0.96rem;">${escapeHtml(mName)}</strong>
                  <span class="badge ${fClass}">${escapeHtml(fLbl)}</span>
                </div>
                <p class="pref-help" style="color:var(--text-secondary);" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="genr-${escapeHtml(m.name)}" data-orig-text="${escapeHtml(m.role)}"` : ''}>${escapeHtml(mRole)}</p>
                ${mSpouse ? `<p class="pref-help" style="font-size:0.78rem;"><strong>${isHi ? 'संबंध:' : 'Lineage / Union:'}</strong> ${escapeHtml(mSpouse)}</p>` : ''}
                <div style="margin-top:auto;padding-top:0.35rem;">
                  <a href="#/search?q=${encodeURIComponent(toSearchQuery(m.name, m.name_hi))}" class="wiki-link-btn">${escapeHtml(t('findInText'))} →</a>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `).join('');

    stopObs = observeAutoTranslations(stage, activeLang, autoTrans);
  }

  renderDynasty();

  outlet.querySelector('#dynasty-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dyn-id]');
    if (!btn) return;
    triggerHaptic(8);
    activeDyn = btn.dataset.dynId;
    outlet.querySelectorAll('#dynasty-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderDynasty();
  });

  return () => stopObs();
}

/* ==========================================================================
   3. Divyastra, Bows & Conches Codex
   ========================================================================== */
export async function mountAstrasTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const astras = await loadExtraJson('astras.json');

  let cat = 'all';
  let q = '';
  let stopObs = () => {};

  outlet.innerHTML = `
    <div class="toolbar-bar">
      <input type="search" id="astra-search" class="text-input" style="max-width:340px;" placeholder="${isHi ? 'ब्रह्मास्त्र, पाशुपतास्त्र, गाण्डीव, पाञ्चजन्य खोजें...' : 'Search Brahmastra, Pashupatastra, Gandiva, Panchajanya...'}">
      <div class="chip-group" id="astra-cat-chips">
        <button type="button" class="chip active" data-acat="all">${escapeHtml(t('allLabel'))} (${astras.length})</button>
        <button type="button" class="chip" data-acat="astra">${isHi ? 'दिव्यास्त्र' : 'Divyastras'}</button>
        <button type="button" class="chip" data-acat="bow">${isHi ? 'दिव्य धनुष' : 'Divine Bows'}</button>
        <button type="button" class="chip" data-acat="conch">${isHi ? 'पवित्र शंख' : 'Sacred Conches'}</button>
      </div>
    </div>
    <div class="character-grid" id="astra-grid"></div>
  `;

  const gridEl = outlet.querySelector('#astra-grid');

  function renderAstras() {
    stopObs();
    const ql = q.trim().toLowerCase();
    const list = astras.filter((a) => {
      if (cat !== 'all' && a.category !== cat) return false;
      if (!ql) return true;
      return `${a.name} ${a.name_hi} ${a.deity} ${a.deity_hi} ${a.wielders} ${a.wielders_hi} ${a.desc} ${a.desc_hi}`.toLowerCase().includes(ql);
    });
    const needTr = !isHi && autoTrans && activeLang !== 'en';

    gridEl.innerHTML = list.map((a) => `
      <article class="character-card">
        <div class="pref-row-between">
          <span class="badge badge-accent">${escapeHtml(isHi ? (a.category === 'astra' ? 'दिव्यास्त्र' : a.category === 'bow' ? 'धनुष' : 'शंख') : a.category.toUpperCase())}</span>
          <span class="mono-badge">MBH ${a.parva}.${a.section}</span>
        </div>
        <strong style="font-size:1.05rem;color:var(--accent-hover);">${escapeHtml(isHi ? a.name_hi : a.name)}</strong>
        <div class="pref-help" style="font-size:0.82rem;">
          <div><strong>${isHi ? 'अधिष्ठाता देव / स्रोत:' : 'Deity / Origin:'}</strong> ${escapeHtml(isHi ? a.deity_hi : a.deity)}</div>
          <div><strong>${isHi ? 'प्रमुख धारक:' : 'Wielders:'}</strong> ${escapeHtml(isHi ? a.wielders_hi : a.wielders)}</div>
          <div><strong>${isHi ? 'निवारण / विशेषता:' : 'Counter / Trait:'}</strong> ${escapeHtml(isHi ? a.counter_hi : a.counter)}</div>
        </div>
        <p class="pref-help" style="color:var(--text-secondary);line-height:1.6;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="ast-${a.id}" data-orig-text="${escapeHtml(a.desc)}"` : ''}>${escapeHtml(isHi ? a.desc_hi : a.desc)}</p>
        <div style="margin-top:auto;padding-top:0.55rem;border-top:1px solid var(--border-subtle);">
          <a href="#/section/${a.parva}/${a.section}" class="btn btn-primary btn-sm full">${isHi ? 'प्रसंग अध्याय पढ़ें →' : 'Read Battle Section →'}</a>
        </div>
      </article>
    `).join('');

    stopObs = observeAutoTranslations(gridEl, activeLang, autoTrans);
  }

  renderAstras();
  outlet.querySelector('#astra-search')?.addEventListener('input', (e) => { q = e.target.value; renderAstras(); });
  outlet.querySelector('#astra-cat-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-acat]');
    if (!btn) return;
    triggerHaptic(8);
    cat = btn.dataset.acat;
    outlet.querySelectorAll('#astra-cat-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderAstras();
  });

  return () => stopObs();
}

/* ==========================================================================
   4. Interactive Tactical Vyuha SVG Modal (Called from 18-Day War Tracker)
   ========================================================================== */
export async function openVyuhaModal(vyuhaHint = '', ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const vyuhas = await loadExtraJson('vyuhas.json');
  const lower = String(vyuhaHint || '').toLowerCase();

  let selected = vyuhas.find((v) => new RegExp(v.match, 'i').test(lower)) || vyuhas[0];

  const renderModalBody = (v) => `
    <div class="chip-group" id="vyuha-modal-chips" style="margin-bottom:0.85rem;">
      ${vyuhas.map((item) => `
        <button type="button" class="chip ${item.id === v.id ? 'active' : ''}" data-vyuha-pick="${item.id}">
          ${escapeHtml(isHi ? item.name_hi.split(' ')[0] : item.name.split(' ')[0])}
        </button>
      `).join('')}
    </div>
    <div class="vyuha-svg-stage">${v.svg}</div>
    <div class="vault-box">
      <div class="pref-row-between" style="margin-bottom:0.35rem;">
        <strong>${escapeHtml(isHi ? v.name_hi : v.name)}</strong>
        <span class="badge badge-accent">${escapeHtml(isHi ? v.days_hi : v.days)}</span>
      </div>
      <p style="font-size:0.9rem;line-height:1.65;color:var(--text-secondary);">${escapeHtml(isHi ? v.desc_hi : v.desc)}</p>
    </div>
  `;

  function showSelected(v) {
    ctx.openInfoModal(
      isHi ? 'महाभारत युद्ध व्यूह संरचना' : 'Tactical Vyuha Formation Visualizer',
      isHi ? v.name_hi : v.name,
      renderModalBody(v)
    );
    document.getElementById('vyuha-modal-chips')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vyuha-pick]');
      if (!btn) return;
      const next = vyuhas.find((x) => x.id === btn.dataset.vyuhaPick);
      if (next) showSelected(next);
    });
  }

  showSelected(selected);
}

/* ==========================================================================
   5. Astronomical & Traditional Chronology Explorer (+ Kali/Vikram Samvat)
   ========================================================================== */
export async function mountChronologyTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const items = await loadExtraJson('chronology.json');

  const nowYear = new Date().getFullYear();
  let kaliAnchorBce = 3102; // Traditional Aryabhata / Surya Siddhanta Kali Yuga onset (3102 BCE)
  let reverseOrder = true;  // Default: reverse calculation from Kali Yuga / End backward
  let stopObs = () => {};

  function formatBceYear(offsetFromKali) {
    // offsetFromKali: negative = before Kali Yuga (higher BCE), positive = after Kali Yuga (lower BCE)
    const bce = kaliAnchorBce - Number(offsetFromKali || 0);
    if (bce > 0) return isHi ? `${bce} ई.पू.` : `${bce} BCE`;
    const ce = Math.abs(bce) + 1;
    return isHi ? `${ce} ई.` : `${ce} CE`;
  }

  function renderChronology() {
    stopObs();
    const warBce = kaliAnchorBce + 36;
    const kaliSamvatNow = nowYear + kaliAnchorBce - 1;
    const vikramSamvatNow = nowYear + 57;
    const needTr = !isHi && autoTrans && activeLang !== 'en';
    const ordered = reverseOrder ? [...items].reverse() : [...items];

    outlet.innerHTML = `
      <div class="kpi-strip" style="margin-top:0;margin-bottom:1.1rem;padding:1.15rem;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);">
        <div class="kpi-item">
          <span class="kpi-value">${warBce} ${isHi ? 'ई.पू.' : 'BCE'}</span>
          <span class="kpi-label">${isHi ? 'कुरुक्षेत्र महायुद्ध वर्ष (कलि से 36 वर्ष पूर्व)' : 'Kurukshetra War Year (Kali − 36)'}</span>
        </div>
        <div class="kpi-item">
          <span class="kpi-value">${kaliAnchorBce} ${isHi ? 'ई.पू.' : 'BCE'}</span>
          <span class="kpi-label">${isHi ? 'कलियुग आरम्भ आधार (श्रीकृष्ण स्वधाम गमन)' : 'Kali Yuga Onset Anchor'}</span>
        </div>
        <div class="kpi-item">
          <span class="kpi-value">${kaliSamvatNow}</span>
          <span class="kpi-label">${isHi ? `वर्तमान कलि संवत् (${nowYear})` : `Current Kali Samvat (${nowYear})`}</span>
        </div>
        <div class="kpi-item">
          <span class="kpi-value">${vikramSamvatNow}</span>
          <span class="kpi-label">${isHi ? 'वर्तमान विक्रम संवत्' : 'Current Vikram Samvat'}</span>
        </div>
      </div>

      <section class="panel-card" style="padding:1rem 1.15rem;margin-bottom:1.2rem;">
        <div class="pref-row-between" style="flex-wrap:wrap;gap:0.75rem;">
          <div>
            <strong style="font-size:0.95rem;">${isHi ? 'विपरीत कालगणना एवं युग-आधार कैलकुलेटर' : 'Reverse Chronology & Epoch Calculator'}</strong>
            <p class="pref-help">${isHi ? 'कलियुग आरम्भ (या किसी अन्य ई.पू. वर्ष) को आधार मानकर पीछे की ओर संपूर्ण महाभारत वर्ष-क्रम की गणना करें।' : 'Calculate every Mahabharata milestone backward from Kali Yuga onset (or any custom BCE anchor).'}</p>
          </div>
          <div class="btn-row" style="flex-wrap:wrap;gap:0.5rem;">
            <label style="display:flex;align-items:center;gap:0.4rem;font-size:0.82rem;">
              <span>${isHi ? 'कलियुग आधार (ई.पू.):' : 'Kali Anchor (BCE):'}</span>
              <input type="number" id="chrono-anchor-input" class="text-input" value="${kaliAnchorBce}" min="1000" max="6000" style="width:96px;padding:0.3rem 0.5rem;">
            </label>
            <button type="button" class="btn btn-secondary btn-sm" id="chrono-apply-anchor">${isHi ? 'गणना करें' : 'Recalculate'}</button>
            <button type="button" class="btn btn-primary btn-sm" id="chrono-toggle-dir">
              <i data-lucide="arrow-up-down"></i>
              <span>${reverseOrder ? (isHi ? 'क्रम: अंत से प्रारंभ (विपरीत)' : 'Order: Reverse (End → Start)') : (isHi ? 'क्रम: प्रारंभ से अंत (सीधा)' : 'Order: Forward (Start → End)')}</span>
            </button>
          </div>
        </div>
      </section>

      <div class="chrono-timeline">
        ${ordered.map((it) => {
          const [p, s] = String(it.ref || '6.25').split('.');
          const bceLabel = formatBceYear(it.offset_kali);
          const warSign = it.offset_war === 0 ? 'T+0' : it.offset_war > 0 ? `T+${it.offset_war}` : `T${it.offset_war}`;
          const kaliSign = it.offset_kali === 0 ? 'K+0' : it.offset_kali > 0 ? `K+${it.offset_kali}` : `K${it.offset_kali}`;
          return `
            <article class="chrono-item">
              <div class="pref-row-between" style="flex-wrap:wrap;gap:0.45rem;margin-bottom:0.45rem;">
                <div class="btn-row" style="gap:0.35rem;flex-wrap:wrap;">
                  <span class="badge badge-accent">${escapeHtml(bceLabel)}</span>
                  <span class="badge">${escapeHtml(isHi ? it.phase_hi : it.phase)}</span>
                </div>
                <div class="btn-row" style="gap:0.35rem;flex-wrap:wrap;">
                  <span class="mono-badge">${escapeHtml(isHi ? `युद्ध ${warSign} वर्ष` : `War ${warSign} yr`)}</span>
                  <span class="mono-badge">${escapeHtml(isHi ? `कलि ${kaliSign} वर्ष` : `Kali ${kaliSign} yr`)}</span>
                </div>
              </div>
              <h3 style="font-size:1.06rem;margin-bottom:0.3rem;">${escapeHtml(isHi ? it.title_hi : it.title)}</h3>
              <p class="pref-help" style="font-size:0.8rem;color:var(--accent-hover);margin-bottom:0.4rem;">${escapeHtml(isHi ? it.span_hi : it.span)}</p>
              <p class="pref-help" style="color:var(--text-secondary);line-height:1.7;font-size:0.9rem;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="chr-${it.id}" data-orig-text="${escapeHtml(it.desc)}"` : ''}>${escapeHtml(isHi ? it.desc_hi : it.desc)}</p>
              <div style="margin-top:0.7rem;">
                <a href="#/section/${p}/${s}?v=1" class="btn btn-secondary btn-sm">MBH ${it.ref} · ${escapeHtml(t('btnStudyArrow'))}</a>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    stopObs = observeAutoTranslations(outlet, activeLang, autoTrans);
    ctx.refreshIcons();

    outlet.querySelector('#chrono-apply-anchor')?.addEventListener('click', () => {
      const val = Number(outlet.querySelector('#chrono-anchor-input')?.value);
      if (val >= 1000 && val <= 6000) {
        kaliAnchorBce = val;
        triggerHaptic(8);
        renderChronology();
      }
    });
    outlet.querySelector('#chrono-toggle-dir')?.addEventListener('click', () => {
      reverseOrder = !reverseOrder;
      triggerHaptic(8);
      renderChronology();
    });
  }

  renderChronology();
  return () => stopObs();
}

/* ==========================================================================
   6. Harivamsha (Khila Parva — 19th Appendix) Portal
   ========================================================================== */
export async function mountHarivamshaTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const parvas = await loadExtraJson('harivamsha.json');
  const needTr = !isHi && autoTrans && activeLang !== 'en';

  outlet.innerHTML = `
    <section class="panel-card" style="margin-bottom:1.15rem;">
      <span class="badge badge-accent">${isHi ? 'खिल पर्व · 19वाँ परिशिष्ट ग्रंथ' : 'KHILA PARVA · 19TH APPENDIX'}</span>
      <h3 style="margin-top:0.5rem;font-family:var(--font-sanskrit);font-size:1.45rem;color:var(--accent-hover);">
        ${isHi ? 'श्रीहरिवंश महापुराण (महाभारत खिल पर्व)' : 'Shrimad Harivamsha (Mahabharata Khila Parva)'}
      </h3>
      <p class="pref-help" style="color:var(--text-secondary);margin-top:0.35rem;line-height:1.65;">
        ${isHi
          ? 'परम्परा के अनुसार 18 पर्वों के साथ हरिवंश (हरिवंश पर्व, विष्णु पर्व और भविष्य पर्व) मिलकर महर्षि वेदव्यास की संपूर्ण शतसाहस्री संहिता (1,00,000 श्लोक) पूर्ण होती है।'
          : 'Traditionally appended as the Khila Parva alongside the 18 Parvas to complete Maharshi Vedavyasa’s Shatasahasri Samhita, chronicling the lineage and complete life of Shri Krishna.'}
      </p>
    </section>

    <div class="character-grid">
      ${parvas.map((hp) => `
        <article class="character-card">
          <div class="pref-row-between">
            <span class="badge badge-accent">${isHi ? `भाग ${hp.parva_num} / 3` : `Book ${hp.parva_num} / 3`}</span>
            ${isHi ? `${isHi ? `<span class="mono-badge">${escapeHtml(hp.sanskrit)}</span>` : ``}` : ``}
          </div>
          <strong style="font-size:1.08rem;">${escapeHtml(isHi ? hp.title_hi : hp.title)}</strong>
          <p class="pref-help" style="color:var(--text-secondary);line-height:1.65;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="hv-${hp.id}" data-orig-text="${escapeHtml(hp.desc)}"` : ''}>${escapeHtml(isHi ? hp.desc_hi : hp.desc)}</p>
          <div class="chip-group" style="margin-top:0.45rem;">
            ${(isHi ? hp.highlights_hi : hp.highlights).map((hl) => `<span class="badge">${escapeHtml(hl)}</span>`).join('')}
          </div>
          <div style="margin-top:auto;padding-top:0.65rem;border-top:1px solid var(--border-subtle);">
            <a href="#/search?q=${encodeURIComponent(toSearchQuery(hp.parva_num === 2 ? 'Krishna' : hp.parva_num === 1 ? 'Yadu' : 'Janamejaya'))}" class="btn btn-secondary btn-sm full">
              ${isHi ? 'महाभारत में संबंधित प्रसंग खोजें →' : 'Explore Connected References →'}
            </a>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  const stopObs = observeAutoTranslations(outlet, activeLang, autoTrans);
  return () => stopObs();
}

/* ==========================================================================
   7. Yaksha Prashna & Mahabharata Quiz Arena
   ========================================================================== */
export async function mountQuizTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const rawQuestions = await loadExtraJson('quiz.json');
  const BEST_KEY = 'mahabharata_quiz_best_v1';

  let questions = [...rawQuestions].sort(() => Math.random() - 0.5);
  let idx = 0;
  let score = 0;
  let answered = false;

  function renderQuestion() {
    const best = Number(localStorage.getItem(BEST_KEY) || 0);

    if (idx >= questions.length) {
      const pct = Math.round((score / questions.length) * 100);
      if (score > best) localStorage.setItem(BEST_KEY, String(score));
      if (pct >= 75) celebrateMilestone();
      outlet.innerHTML = `
        <div class="srs-card">
          <span class="badge badge-accent">${isHi ? 'प्रश्नोत्तरी पूर्ण!' : 'Quiz Complete!'}</span>
          <h2 style="margin:0.85rem 0 0.35rem;font-size:2rem;color:var(--accent-hover);">${score} / ${questions.length} (${pct}%)</h2>
          <p class="pref-help">${isHi ? `सर्वश्रेष्ठ स्कोर: ${Math.max(score, best)} / ${questions.length}` : `Personal Best: ${Math.max(score, best)} / ${questions.length}`}</p>
          <div class="btn-row" style="justify-content:center;margin-top:1.25rem;">
            <button type="button" class="btn btn-primary" id="quiz-restart-btn"><i data-lucide="rotate-ccw"></i><span>${isHi ? 'पुनः प्रारंभ करें' : 'Play Again'}</span></button>
          </div>
        </div>
      `;
      outlet.querySelector('#quiz-restart-btn')?.addEventListener('click', () => {
        questions = [...rawQuestions].sort(() => Math.random() - 0.5);
        idx = 0; score = 0; answered = false;
        renderQuestion();
      });
      ctx.refreshIcons();
      return;
    }

    const q = questions[idx];
    const qText = isHi ? q.q_hi : q.q;
    const opts = isHi ? q.opts_hi : q.opts;
    const [rp, rs] = String(q.ref || '3.311').split('.');

    outlet.innerHTML = `
      <div class="srs-card" style="text-align:left;">
        <div class="pref-row-between" style="margin-bottom:0.85rem;">
          <span class="badge badge-accent">${isHi ? `प्रश्न ${idx + 1} / ${questions.length}` : `Question ${idx + 1} / ${questions.length}`}</span>
          <span class="mono-badge">${isHi ? 'अंक' : 'Score'}: ${score} · ${isHi ? 'सर्वश्रेष्ठ' : 'Best'}: ${best}</span>
        </div>
        <h3 style="font-size:1.15rem;line-height:1.55;">${escapeHtml(qText)}</h3>
        <div class="quiz-opt-grid" id="quiz-opt-list">
          ${opts.map((opt, i) => `<button type="button" class="quiz-opt-btn" data-qopt="${i}">${String.fromCharCode(65 + i)}. ${escapeHtml(opt)}</button>`).join('')}
        </div>
        <div id="quiz-feedback" style="margin-top:1rem;" hidden>
          <div class="pref-row-between" style="flex-wrap:wrap;gap:0.65rem;">
            <a href="#/section/${rp}/${rs}" class="btn btn-secondary btn-sm">${isHi ? `शास्त्र प्रमाण देखें (MBH ${q.ref}) →` : `Verify in Text (MBH ${q.ref}) →`}</a>
            <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">${idx === questions.length - 1 ? (isHi ? 'परिणाम देखें' : 'See Result') : (isHi ? 'अगला प्रश्न →' : 'Next Question →')}</button>
          </div>
        </div>
      </div>
    `;

    outlet.querySelector('#quiz-opt-list')?.addEventListener('click', (e) => {
      if (answered) return;
      const btn = e.target.closest('[data-qopt]');
      if (!btn) return;
      answered = true;
      const picked = Number(btn.dataset.qopt);
      const isRight = picked === q.ans;
      if (isRight) { score++; triggerHaptic(12); }
      else triggerHaptic([25, 40, 25]);

      outlet.querySelectorAll('[data-qopt]').forEach((b) => {
        const i = Number(b.dataset.qopt);
        if (i === q.ans) b.classList.add('correct');
        else if (i === picked && !isRight) b.classList.add('wrong');
      });
      outlet.querySelector('#quiz-feedback').hidden = false;
    });

    outlet.querySelector('#quiz-next-btn')?.addEventListener('click', () => {
      idx++; answered = false; renderQuestion();
    });
  }

  renderQuestion();
  return null;
}

/* ==========================================================================
   8. Real Human Audio Archive (Internet Archive MP3 Metadata API + Dyuganga)
   ========================================================================== */
export async function mountAudioArchiveTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const isHi = activeLang === 'hi';
  const feeds = await loadExtraJson('audio.json');

  outlet.innerHTML = `
    <div class="character-grid" id="audio-feeds-grid">
      ${feeds.map((f) => `
        <article class="character-card">
          <div class="pref-row-between">
            <span class="badge badge-accent">${f.archive_id ? 'Internet Archive API' : 'CC-BY-SA Chanting'}</span>
          </div>
          <strong style="font-size:1.05rem;">${escapeHtml(isHi ? f.title_hi : f.title)}</strong>
          <p class="pref-help" style="color:var(--text-secondary);line-height:1.6;">${escapeHtml(isHi ? f.desc_hi : f.desc)}</p>
          <div id="tracks-${f.id}" style="margin-top:0.5rem;"></div>
          <div style="margin-top:auto;padding-top:0.6rem;border-top:1px solid var(--border-subtle);">
            ${
              f.archive_id
                ? `<button type="button" class="btn btn-primary btn-sm full" data-load-ia="${escapeHtml(f.archive_id)}" data-target-el="tracks-${f.id}">
                     <i data-lucide="headphones"></i><span>${isHi ? 'निःशुल्क MP3 ट्रैक लोड करें' : 'Load Free MP3 Tracks'}</span>
                   </button>`
                : `<a href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm full">
                     <i data-lucide="external-link"></i><span>${isHi ? 'द्युगंगा संस्कृत पारायण खोलें' : 'Open Dyuganga Sanskrit Audio'}</span>
                   </a>`
            }
          </div>
        </article>
      `).join('')}
    </div>
  `;

  outlet.querySelector('#audio-feeds-grid')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-load-ia]');
    if (!btn) return;
    const iaId = btn.dataset.loadIa;
    const host = outlet.querySelector(`#${btn.dataset.targetEl}`);
    btn.disabled = true;
    host.innerHTML = `<p class="pref-help">${isHi ? 'इंटरनेट आर्काइव से ऑडियो सूची लोड हो रही है...' : 'Fetching MP3 stream list from Internet Archive...'}</p>`;

    try {
      const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(iaId)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const meta = await res.json();
      const mp3s = (meta.files || []).filter((fl) => /\.mp3$/i.test(fl.name || '') && !/_64kb\.mp3$/i.test(fl.name || '')).slice(0, 12);

      if (!mp3s.length) {
        host.innerHTML = `<a href="https://archive.org/details/${encodeURIComponent(iaId)}" target="_blank" rel="noopener noreferrer" class="wiki-link-btn">${isHi ? 'आर्काइव पृष्ठ पर खोलें →' : 'Open on Internet Archive →'}</a>`;
        return;
      }

      host.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.55rem;max-height:280px;overflow-y:auto;padding-right:4px;">
          ${mp3s.map((fl) => {
            const label = (fl.title || fl.name).replace(/\.mp3$/i, '').replace(/[_-]+/g, ' ');
            const src = `https://archive.org/download/${encodeURIComponent(iaId)}/${encodeURIComponent(fl.name)}`;
            return `
              <div class="vault-box" style="padding:0.55rem 0.7rem;">
                <div class="pref-help" style="font-weight:600;color:var(--text-primary);margin-bottom:0.35rem;">${escapeHtml(label)}</div>
                <audio controls preload="none" src="${src}" style="width:100%;height:34px;"></audio>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } catch (err) {
      host.innerHTML = `<p class="pref-help">${escapeHtml(err.message)} · <a href="https://archive.org/details/${encodeURIComponent(iaId)}" target="_blank" rel="noopener noreferrer" class="wiki-link-btn">Open Archive.org</a></p>`;
    } finally {
      btn.disabled = false;
    }
  });

  ctx.refreshIcons();
  return null;
}