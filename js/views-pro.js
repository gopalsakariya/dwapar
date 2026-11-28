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
 * views-pro.js (Mahabharata Enterprise v1.0)
 * Renders Mahabharata Pro Study Hub (#/explore?tab=...):
 *  - 18-Day Kurukshetra War Tactical Tracker (Commanders, Vyuhas, Phase Filter & Direct Links)
 *  - Sacred Jewels of the Mahabharata (7 Self-Contained Scriptures)
 *  - Dharma & Niti Compass
 *  - 307-Character Encyclopedia (Faction + Sattva/Rajas/Tamas Triguna Filters)
 *  - Interactive Pandava vs Kaurava Faction Graph (Cytoscape.js)
 *  - SM-2 Flashcards, Structured Study Plans (+ Certificate PNG) & Shared Playlists
 */

import {
  getBookmarks,
  getCharacters,
  getDueSrsCards,
  getPlanProgress,
  getPrimaryExcerpt,
  getSection,
  getSrsCards,
  parseSectionId,
  toggleBookmark,
  togglePlanDay
} from './data-engine.js';

import { audioEngine, escapeHtml, truncateText } from './features-engine.js';

import {
  KURUKSHETRA_WAR_DAYS,
  MAHABHARATA_COMPASS_TOPICS,
  MAHABHARATA_JEWELS,
  READING_PLANS,
  buildCharacterGraphElements,
  decodeSharedCollection,
  encodeSharedCollection,
  enrollSectionInSrs,
  reviewSrsCard
} from './pro-engines.js';

import {
  getActiveLang,
  getLocalizedParvaName,
  observeAutoTranslations,
  t,
  translateContent
} from './i18n.js';

import {
  celebrateMilestone,
  downloadCompletionCertificate,
  triggerHaptic
} from './v3-native.js';

import {
  mountAstrasTab,
  mountAudioArchiveTab,
  mountChronologyTab,
  mountGenealogyTab,
  mountGeoMapTab,
  mountHarivamshaTab,
  mountQuizTab,
  openVyuhaModal
} from './mbh-addons.js';

export async function renderExploreHubView(container, queryParams, ctx) {
  const initialTab = queryParams.get('tab') || (queryParams.get('c') ? 'shared' : 'overview');
  let activeTab = initialTab;
  let activeCleanup = null;

  container.innerHTML = `
    <div class="container">
      <div class="section-head">
        <div>
          <h2>${escapeHtml(t('proHubHeading'))}</h2>
          <p>${escapeHtml(t('proHubSub'))}</p>
        </div>
      </div>

      <div class="toolbar-bar">
        <div class="chip-group" id="pro-hub-tabs">
          <button type="button" class="chip ${activeTab === 'overview' ? 'active' : ''}" data-hub-tab="overview"><i data-lucide="layout-grid" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'अन्वेषण केंद्र' : 'Explore Hub'}</span></button>
          <button type="button" class="chip ${activeTab === 'war' ? 'active' : ''}" data-hub-tab="war"><i data-lucide="swords" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabWar'))}</span></button>
          <button type="button" class="chip ${activeTab === 'jewels' ? 'active' : ''}" data-hub-tab="jewels"><i data-lucide="gem" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabJewels'))}</span></button>
          <button type="button" class="chip ${activeTab === 'characters' ? 'active' : ''}" data-hub-tab="characters"><i data-lucide="users" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabCharacters'))}</span></button>
          <button type="button" class="chip ${activeTab === 'graph' ? 'active' : ''}" data-hub-tab="graph"><i data-lucide="network" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabGraph'))}</span></button>
          <button type="button" class="chip ${activeTab === 'compass' ? 'active' : ''}" data-hub-tab="compass"><i data-lucide="compass" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabCompass'))}</span></button>
          <button type="button" class="chip ${activeTab === 'flashcards' ? 'active' : ''}" data-hub-tab="flashcards"><i data-lucide="layers" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabFlashcards'))}</span></button>
          <button type="button" class="chip ${activeTab === 'plans' ? 'active' : ''}" data-hub-tab="plans"><i data-lucide="calendar-check" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabPlans'))}</span></button>
          <button type="button" class="chip ${activeTab === 'map' ? 'active' : ''}" data-hub-tab="map"><i data-lucide="map" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'भारतवर्ष मानचित्र' : 'Geo-Map'}</span></button>
          <button type="button" class="chip ${activeTab === 'genealogy' ? 'active' : ''}" data-hub-tab="genealogy"><i data-lucide="git-fork" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'राजवंशावली' : 'Genealogy'}</span></button>
          <button type="button" class="chip ${activeTab === 'astras' ? 'active' : ''}" data-hub-tab="astras"><i data-lucide="zap" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'दिव्यास्त्र कोश' : 'Divyastras'}</span></button>
          <button type="button" class="chip ${activeTab === 'chronology' ? 'active' : ''}" data-hub-tab="chronology"><i data-lucide="clock" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'कालगणना' : 'Chronology'}</span></button>
          <button type="button" class="chip ${activeTab === 'harivamsha' ? 'active' : ''}" data-hub-tab="harivamsha"><i data-lucide="book-marked" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'हरिवंश पर्व' : 'Harivamsha'}</span></button>
          <button type="button" class="chip ${activeTab === 'quiz' ? 'active' : ''}" data-hub-tab="quiz"><i data-lucide="help-circle" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'यक्ष प्रश्नोत्तरी' : 'Quiz Arena'}</span></button>
          <button type="button" class="chip ${activeTab === 'audio' ? 'active' : ''}" data-hub-tab="audio"><i data-lucide="headphones" style="width:14px;height:14px;"></i><span>${getActiveLang() === 'hi' ? 'ऑडियो आर्काइव' : 'Audio Archive'}</span></button>
          ${queryParams.get('c') ? `<button type="button" class="chip ${activeTab === 'shared' ? 'active' : ''}" data-hub-tab="shared"><i data-lucide="share-2" style="width:14px;height:14px;"></i><span>${escapeHtml(t('tabShared'))}</span></button>` : ''}
        </div>
      </div>

      <div id="pro-hub-outlet"></div>
    </div>
  `;

  const outlet = container.querySelector('#pro-hub-outlet');

  async function mountTab(tabName) {
    if (typeof activeCleanup === 'function') { try { activeCleanup(); } catch { /* ignore */ } activeCleanup = null; }
    activeTab = tabName;
    container.querySelectorAll('#pro-hub-tabs .chip').forEach((c) => c.classList.toggle('active', c.dataset.hubTab === tabName));
    ctx.setActiveNav?.(tabName === 'war' ? 'war' : tabName === 'characters' ? 'characters' : 'explore');

    if (tabName === 'overview') activeCleanup = await mountOverviewTab(outlet, mountTab, ctx);
    else if (tabName === 'war') activeCleanup = await mountWarTrackerTab(outlet, ctx);
    else if (tabName === 'jewels') activeCleanup = await mountJewelsTab(outlet, ctx);
    else if (tabName === 'characters') activeCleanup = await mountCharactersTab(outlet, queryParams.get('q') || '', ctx);
    else if (tabName === 'graph') activeCleanup = await mountGraphTab(outlet, ctx);
    else if (tabName === 'compass') activeCleanup = await mountCompassTab(outlet, queryParams.get('topic') || MAHABHARATA_COMPASS_TOPICS[0].id, ctx);
    else if (tabName === 'flashcards') activeCleanup = await mountFlashcardsTab(outlet, ctx);
    else if (tabName === 'plans') activeCleanup = await mountPlansTab(outlet, ctx);
    else if (tabName === 'map') activeCleanup = await mountGeoMapTab(outlet, ctx);
    else if (tabName === 'genealogy') activeCleanup = await mountGenealogyTab(outlet, ctx);
    else if (tabName === 'astras') activeCleanup = await mountAstrasTab(outlet, ctx);
    else if (tabName === 'chronology') activeCleanup = await mountChronologyTab(outlet, ctx);
    else if (tabName === 'harivamsha') activeCleanup = await mountHarivamshaTab(outlet, ctx);
    else if (tabName === 'quiz') activeCleanup = await mountQuizTab(outlet, ctx);
    else if (tabName === 'audio') activeCleanup = await mountAudioArchiveTab(outlet, ctx);
    else if (tabName === 'shared') activeCleanup = await mountSharedTab(outlet, queryParams.get('c') || '', ctx);
    ctx.refreshIcons();
  }

  container.querySelector('#pro-hub-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-hub-tab]');
    if (!btn) return;
    triggerHaptic(8);
    const nextTab = btn.dataset.hubTab;
    const targetHash = nextTab === 'overview' ? '#/explore' : `#/explore?tab=${nextTab}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    mountTab(nextTab);
  });

  await mountTab(activeTab);
  return () => { if (typeof activeCleanup === 'function') activeCleanup(); audioEngine.stop(); };
}

/* ==========================================================================
   Tab 1: 18-Day Kurukshetra War Tactical Tracker
   ========================================================================== */
async function mountWarTrackerTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  let phaseFilter = 'all';
  let stopObs = () => {};

  outlet.innerHTML = `
    <div class="toolbar-bar">
      <div class="chip-group" id="war-phase-chips">
        <button type="button" class="chip active" data-phase="all">${escapeHtml(t('allLabel'))} (18 ${escapeHtml(t('daysLabel'))})</button>
        <button type="button" class="chip" data-phase="Bhishma Command">${escapeHtml(getLocalizedParvaName(6))} (1–10)</button>
        <button type="button" class="chip" data-phase="Drona Command">${escapeHtml(getLocalizedParvaName(7))} (11–15)</button>
        <button type="button" class="chip" data-phase="Karna Command">${escapeHtml(getLocalizedParvaName(8))} (16–17)</button>
        <button type="button" class="chip" data-phase="Shalya Command">${escapeHtml(getLocalizedParvaName(9))} (18)</button>
      </div>
    </div>
    <div class="war-timeline-grid" id="war-days-grid"></div>
  `;

  const gridEl = outlet.querySelector('#war-days-grid');

  function renderDays() {
    stopObs();
    const list = phaseFilter === 'all' ? KURUKSHETRA_WAR_DAYS : KURUKSHETRA_WAR_DAYS.filter((d) => d.phase === phaseFilter);
    const isHi = activeLang === 'hi';
    gridEl.innerHTML = list.map((d) => {
      const cmdTxt = isHi && d.commanders_hi ? d.commanders_hi : d.commanders;
      const vyuhaTxt = isHi && d.vyuha_hi ? d.vyuha_hi : d.vyuha;
      const evtTxt = isHi && d.events_hi ? d.events_hi : d.events;
      const needTr = !isHi && autoTrans && activeLang !== 'en';
      return `
      <article class="war-day-card">
        <div class="pref-row-between">
          <span class="badge badge-accent">${escapeHtml(t('dayPrefix'))} ${d.day} / 18</span>
          <span class="mono-badge">${escapeHtml(getLocalizedParvaName(d.parva))}</span>
        </div>
        <div class="pref-help" style="font-size:0.82rem;">
          <strong>${escapeHtml(t('warCommandersLabel'))}:</strong>
          <span ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="wcmd-${d.day}" data-orig-text="${escapeHtml(d.commanders)}"` : ''}>${escapeHtml(cmdTxt)}</span>
        </div>
        <div class="pref-help" style="font-size:0.82rem;color:var(--accent-hover);">
          <strong>${escapeHtml(t('warVyuhaLabel'))}:</strong>
          <span ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="wvyuha-${d.day}" data-orig-text="${escapeHtml(d.vyuha)}"` : ''}>${escapeHtml(vyuhaTxt)}</span>
        </div>
        <p class="pref-help" style="color:var(--text-secondary);line-height:1.6;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="wevt-${d.day}" data-orig-text="${escapeHtml(d.events)}"` : ''}>${escapeHtml(evtTxt)}</p>
        <div class="pref-row-between" style="margin-top:auto;padding-top:0.55rem;border-top:1px solid var(--border-subtle);flex-wrap:wrap;gap:0.4rem;">
          <button type="button" class="btn btn-secondary btn-sm" data-vyuha-open="${escapeHtml(d.vyuha)}">
            <i data-lucide="shapes"></i><span>${isHi ? 'व्यूह चित्र' : 'Vyuha SVG'}</span>
          </button>
          <a href="#/section/${d.parva}/${d.section}" class="btn btn-primary btn-sm">${escapeHtml(t('warOpenParva'))}</a>
        </div>
      </article>
    `;
    }).join('');
    stopObs = observeAutoTranslations(gridEl, activeLang, autoTrans);
  }

  renderDays();
  gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vyuha-open]');
    if (btn) { triggerHaptic(8); openVyuhaModal(btn.dataset.vyuhaOpen, ctx); }
  });
  outlet.querySelector('#war-phase-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-phase]');
    if (!btn) return;
    triggerHaptic(8);
    phaseFilter = btn.dataset.phase;
    outlet.querySelectorAll('#war-phase-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderDays();
  });

  return () => stopObs();
}

/* ==========================================================================
   Tab 2: Sacred Jewels of the Mahabharata Portal
   ========================================================================== */
async function mountJewelsTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;

  outlet.innerHTML = `
    <div class="character-grid">
      ${MAHABHARATA_JEWELS.map((j) => {
        const isHi = activeLang === 'hi';
        const jTitle = isHi && j.title_hi ? j.title_hi : j.title;
        const jDesc = isHi && j.desc_hi ? j.desc_hi : j.desc;
        const needTr = !isHi && autoTrans && activeLang !== 'en';
        return `
        <article class="character-card">
          <div class="pref-row-between">
            <span class="badge badge-accent">${escapeHtml(getLocalizedParvaName(j.parva))}</span>
            <span class="mono-badge">MBH ${j.parva}.${j.section}</span>
          </div>
          <strong style="font-size:1.12rem;color:var(--accent-hover);margin-top:0.2rem;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="jtitle-${j.id}" data-orig-text="${escapeHtml(j.title)}"` : ''}>${escapeHtml(jTitle)}</strong>
          <p class="pref-help" style="color:var(--text-secondary);line-height:1.65;" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="jdesc-${j.id}" data-orig-text="${escapeHtml(j.desc)}"` : ''}>${escapeHtml(jDesc)}</p>
          <div style="margin-top:auto;padding-top:0.65rem;">
            <a href="#/section/${j.parva}/${j.section}" class="btn btn-primary btn-sm full">${escapeHtml(t('jewelsOpenBtn'))}</a>
          </div>
        </article>
      `;
      }).join('')}
    </div>
  `;

  const stopObs = observeAutoTranslations(outlet, activeLang, autoTrans);
  return () => stopObs();
}

/* ==========================================================================
   Tab 3: 307-Character Encyclopedia (Faction + Triguna Filters)
   ========================================================================== */
async function mountCharactersTab(outlet, initialQuery, ctx) {
  const characters = await getCharacters();
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  let searchQ = initialQuery || '';
  let factionFilter = 'all';
  let gunaFilter = 'all';
  let stopObs = () => {};

  if (!characters.length) {
    outlet.innerHTML = `<div class="empty-state"><i data-lucide="users"></i><h3>Character Dataset Unavailable</h3><p>Ensure <code>data/characters.json</code> is present.</p></div>`;
    return null;
  }

  const pandavaCount = characters.filter((c) => c.faction === 'pandava').length;
  const kauravaCount = characters.filter((c) => c.faction === 'kaurava').length;
  const neutralCount = characters.filter((c) => c.faction === 'neutral').length;

  outlet.innerHTML = `
    <div class="toolbar-bar">
      <input type="search" id="char-search-input" class="text-input" style="max-width:340px;" value="${escapeHtml(searchQ)}" placeholder="${escapeHtml(t('charSearchPlaceholder'))}">
      <div class="chip-group" id="char-faction-chips">
        <button type="button" class="chip active" data-faction="all">${escapeHtml(t('allLabel'))} (${characters.length})</button>
        <button type="button" class="chip" data-faction="pandava">${escapeHtml(t('factionPandavaLabel'))} (${pandavaCount})</button>
        <button type="button" class="chip" data-faction="kaurava">${escapeHtml(t('factionKauravaLabel'))} (${kauravaCount})</button>
        <button type="button" class="chip" data-faction="neutral">${escapeHtml(t('factionNeutralLabel'))} (${neutralCount})</button>
      </div>
      <div class="chip-group" id="char-guna-chips">
        <button type="button" class="chip active" data-guna="all">${escapeHtml(t('gunaAllLabel'))}</button>
        <button type="button" class="chip" data-guna="sattva">${escapeHtml(t('gunaSattva'))}</button>
        <button type="button" class="chip" data-guna="rajas">${escapeHtml(t('gunaRajas'))}</button>
        <button type="button" class="chip" data-guna="tamas">${escapeHtml(t('gunaTamas'))}</button>
      </div>
    </div>
    <div class="character-grid" id="char-grid"></div>
  `;

  const gridEl = outlet.querySelector('#char-grid');

  function renderCards() {
    stopObs();
    const q = searchQ.trim().toLowerCase();
    const filtered = characters.filter((c) => {
      if (factionFilter !== 'all' && c.faction !== factionFilter) return false;
      if (gunaFilter !== 'all' && c.guna !== gunaFilter) return false;
      if (!q) return true;
      return `${c.name} ${c.sanskrit} ${c.title} ${c.kingdom} ${c.guna} ${c.weapons} ${c.dilemmas} ${c.events}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      gridEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>${escapeHtml(t('noMatchesTitle'))}</h3></div>`;
      return;
    }

    gridEl.innerHTML = filtered.slice(0, 120).map((c) => {
      const fClass = c.faction === 'pandava' ? 'faction-rama' : c.faction === 'kaurava' ? 'faction-ravana' : 'faction-neutral';
      const fLabel = c.faction === 'pandava' ? t('factionPandavaLabel') : c.faction === 'kaurava' ? t('factionKauravaLabel') : t('factionNeutralLabel');
      const gBadge = c.guna ? `<span class="badge guna-${c.guna}">${escapeHtml(t(`guna${c.guna[0].toUpperCase()}${c.guna.slice(1)}`))}</span>` : '';

      return `
        <article class="character-card">
          <div class="pref-row-between" style="gap:0.4rem;flex-wrap:wrap;">
            <div>
              ${(() => {
                const isHi = activeLang === 'hi';
                const pureDeva = String(c.sanskrit || '').replace(/\([^)]*\)/g, '').replace(/[A-Za-z/\-]+/g, '').replace(/\s+/g, ' ').trim();
                const displayName = isHi ? (pureDeva || c.name) : c.name;
                const needNameTr = isHi ? (!pureDeva && autoTrans) : (autoTrans && activeLang !== 'en');
                return `<strong style="font-size:1.04rem;${isHi ? 'font-family:var(--font-sanskrit);color:var(--accent-hover);' : ''}" ${needNameTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mcn-${c.id}" data-orig-text="${escapeHtml(c.name)}"` : ''}>${escapeHtml(displayName)}</strong>`;
              })()}
            </div>
            <div class="btn-row" style="gap:0.3rem;">
              <span class="badge ${fClass}">${escapeHtml(fLabel)}</span>
              ${gBadge}
            </div>
          </div>
          ${c.title ? `<p class="pref-help" style="color:var(--text-secondary);font-weight:500;" ${autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mct-${c.id}" data-orig-text="${escapeHtml(truncateText(c.title, 90))}"` : ''}>${escapeHtml(truncateText(c.title, 90))}</p>` : ''}
          <div class="pref-help" style="font-size:0.8rem;line-height:1.55;">
            ${c.kingdom ? `<div><strong>${escapeHtml(t('kingdomOriginLabel'))}:</strong> <span ${autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mck-${c.id}" data-orig-text="${escapeHtml(truncateText(c.kingdom, 70))}"` : ''}>${escapeHtml(truncateText(c.kingdom, 70))}</span></div>` : ''}
            ${c.weapons ? `<div><strong>${escapeHtml(t('weaponsAstrasLabel'))}:</strong> <span ${autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mcw-${c.id}" data-orig-text="${escapeHtml(truncateText(c.weapons, 75))}"` : ''}>${escapeHtml(truncateText(c.weapons, 75))}</span></div>` : ''}
            ${c.events ? `<div style="margin-top:0.25rem;" ${autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mce-${c.id}" data-orig-text="${escapeHtml(truncateText(c.events, 125))}"` : ''}>${escapeHtml(truncateText(c.events, 125))}</div>` : ''}
          </div>
          <div class="pref-row-between" style="margin-top:auto;padding-top:0.55rem;border-top:1px solid var(--border-subtle);">
            <a href="#/search?q=${encodeURIComponent(toSearchQuery(c.name, c.sanskrit))}" class="wiki-link-btn">${escapeHtml(t('findInText'))}</a>
            <button type="button" class="btn btn-secondary btn-sm" data-char-detail="${escapeHtml(c.id)}">${escapeHtml(t('detailsBio'))}</button>
          </div>
        </article>
      `;
    }).join('');

    stopObs = observeAutoTranslations(gridEl, activeLang, autoTrans);
  }

  renderCards();

  outlet.querySelector('#char-search-input')?.addEventListener('input', (e) => { searchQ = e.target.value; renderCards(); });
  outlet.querySelector('#char-faction-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-faction]');
    if (!btn) return;
    triggerHaptic(8);
    factionFilter = btn.dataset.faction;
    outlet.querySelectorAll('#char-faction-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderCards();
  });
  outlet.querySelector('#char-guna-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-guna]');
    if (!btn) return;
    triggerHaptic(8);
    gunaFilter = btn.dataset.guna;
    outlet.querySelectorAll('#char-guna-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderCards();
  });
  gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-char-detail]');
    if (!btn) return;
    const ch = characters.find((item) => item.id === btn.dataset.charDetail);
    if (ch) ctx.openCharacterDetails(ch);
  });

  return () => stopObs();
}

/* ==========================================================================
   Tab 4: Interactive Pandava vs Kaurava Faction Graph (Cytoscape.js)
   ========================================================================== */
async function mountGraphTab(outlet, ctx) {
  const characters = await getCharacters();

  outlet.innerHTML = `
    <section class="panel-card">
      <div class="pref-row-between" style="flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
        <div>
          <h3>${escapeHtml(t('tabGraph'))}</h3>
          <p class="pref-help">${escapeHtml(t('graphHelp'))}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="graph-fit-btn"><i data-lucide="maximize"></i><span>${escapeHtml(t('resetView'))}</span></button>
      </div>
      <div id="cy-graph" class="graph-canvas"></div>
      <div id="graph-inspector" style="margin-top:0.9rem;"></div>
    </section>
  `;

  if (typeof window.cytoscape !== 'function' || !characters.length) {
    outlet.querySelector('#cy-graph').innerHTML = `<div class="empty-state" style="height:100%;display:grid;place-items:center;"><h3>Graph Unavailable Offline</h3></div>`;
    return null;
  }

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#f59e0b';
  const secondary = styles.getPropertyValue('--secondary-accent').trim() || '#38bdf8';
  const surface = styles.getPropertyValue('--bg-elevated').trim() || '#121218';
  const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#f5f5f7';
  const borderStrong = styles.getPropertyValue('--border-strong').trim() || '#2e2e3d';

  const cy = window.cytoscape({
    container: outlet.querySelector('#cy-graph'),
    elements: buildCharacterGraphElements(characters, getActiveLang()),
    style: [
      { selector: 'node[kind="faction"]', style: { 'background-color': accent, 'color': '#000', 'label': 'data(label)', 'text-wrap': 'wrap', 'text-valign': 'center', 'text-halign': 'center', 'font-size': 11, 'font-weight': 700, 'width': 114, 'height': 58, 'shape': 'round-rectangle', 'border-width': 2, 'border-color': textPrimary } },
      { selector: 'node[faction="kaurava"][kind="faction"]', style: { 'background-color': '#ef4444', 'color': '#fff' } },
      { selector: 'node[faction="neutral"][kind="faction"]', style: { 'background-color': secondary, 'color': '#000' } },
      { selector: 'node[kind="character"]', style: { 'background-color': surface, 'color': accent, 'label': 'data(label)', 'text-valign': 'center', 'text-halign': 'center', 'font-size': 9.5, 'font-weight': 600, 'width': 78, 'height': 30, 'shape': 'round-rectangle', 'border-width': 1.5, 'border-color': accent } },
      { selector: 'node[faction="kaurava"][kind="character"]', style: { 'color': '#f87171', 'border-color': '#ef4444' } },
      { selector: 'node[faction="neutral"][kind="character"]', style: { 'color': secondary, 'border-color': secondary } },
      { selector: 'edge', style: { 'width': 1.4, 'line-color': borderStrong, 'curve-style': 'bezier', 'opacity': 0.7 } },
      { selector: 'edge[kind="faction-edge"]', style: { 'width': 2, 'line-style': 'dashed', 'line-color': accent, 'opacity': 0.45 } }
    ],
    layout: { name: 'cose', animate: true, padding: 28, nodeRepulsion: 10000, idealEdgeLength: 95 }
  });

  const inspector = outlet.querySelector('#graph-inspector');
  cy.on('tap', 'node', (evt) => {
    const data = evt.target.data();
    triggerHaptic(8);
    if (data.kind === 'character' && data.charId) {
      const ch = characters.find((c) => c.id === data.charId);
      if (ch) ctx.openCharacterDetails(ch);
    } else if (data.kind === 'faction') {
      const neighbors = evt.target.neighborhood('node[kind="character"]');
      inspector.innerHTML = `<div class="vault-box"><strong>${escapeHtml(data.label.replace('\n', ' '))} (${neighbors.length})</strong><div class="chip-group" style="margin-top:0.6rem;">${neighbors.map((n) => `<button type="button" class="chip active" data-graph-char="${escapeHtml(n.data('charId'))}">${escapeHtml(n.data('label'))}</button>`).join('')}</div></div>`;
    }
  });
  inspector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-graph-char]');
    const ch = btn && characters.find((c) => c.id === btn.dataset.graphChar);
    if (ch) ctx.openCharacterDetails(ch);
  });
  outlet.querySelector('#graph-fit-btn')?.addEventListener('click', () => cy.fit(undefined, 28));
  return () => cy.destroy();
}

/* ==========================================================================
   Tab 5: Dharma & Niti Compass
   ========================================================================== */
async function mountCompassTab(outlet, initialTopicId, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  let selectedId = MAHABHARATA_COMPASS_TOPICS.some((item) => item.id === initialTopicId) ? initialTopicId : MAHABHARATA_COMPASS_TOPICS[0].id;
  let stopListObs = () => {};

  outlet.innerHTML = `
    <div class="compass-grid" id="compass-topic-grid" style="margin-bottom:1.35rem;">
      ${MAHABHARATA_COMPASS_TOPICS.map((topic) => {
        const titleSrc = activeLang === 'hi' ? topic.hindi : topic.title;
        const titleLang = activeLang === 'hi' ? 'hi' : 'en';
        return `
          <button type="button" class="compass-card ${topic.id === selectedId ? 'active' : ''}" data-topic-id="${topic.id}">
            <div class="pref-row-between"><span class="badge badge-accent">${topic.sections.length} ${escapeHtml(t('sectionsLabel'))}</span><i data-lucide="arrow-up-right" style="width:16px;height:16px;color:var(--text-muted);"></i></div>
            <strong style="font-size:1rem;" ${autoTrans && titleLang !== activeLang ? `data-auto-translate="1" data-src-lang="${titleLang}" data-cache-key="mcomp-t-${topic.id}" data-orig-text="${escapeHtml(titleSrc)}"` : ''}>${escapeHtml(titleSrc)}</strong>
            <p class="pref-help" ${activeLang !== 'hi' && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mcomp-d-${topic.id}" data-orig-text="${escapeHtml(topic.desc)}"` : ''}>${escapeHtml(activeLang === 'hi' && topic.desc_hi ? topic.desc_hi : topic.desc)}</p>
          </button>
        `;
      }).join('')}
    </div>
    <div class="section-head" id="compass-active-head"></div>
    <div class="verse-list" id="compass-verse-list"></div>
  `;

  const stopGridObs = observeAutoTranslations(outlet.querySelector('#compass-topic-grid'), activeLang, autoTrans);
  const headEl = outlet.querySelector('#compass-active-head');
  const listEl = outlet.querySelector('#compass-verse-list');

  async function loadTopic(topicId) {
    stopListObs();
    const topic = MAHABHARATA_COMPASS_TOPICS.find((item) => item.id === topicId) || MAHABHARATA_COMPASS_TOPICS[0];
    outlet.querySelectorAll('.compass-card').forEach((card) => card.classList.toggle('active', card.dataset.topicId === topic.id));
    const titleSrc = activeLang === 'hi' ? topic.hindi : topic.title;

    headEl.innerHTML = `
      <div><h2>${escapeHtml(titleSrc)}</h2><p>${escapeHtml(activeLang === 'hi' && topic.desc_hi ? topic.desc_hi : topic.desc)}</p></div>
      <button type="button" class="btn btn-secondary btn-sm" id="compass-share-btn"><i data-lucide="qr-code"></i><span>${escapeHtml(t('btnShareQr'))}</span></button>
    `;
    headEl.querySelector('#compass-share-btn')?.addEventListener('click', () => ctx.openQrShare(titleSrc, encodeSharedCollection(titleSrc, topic.sections)));

    listEl.innerHTML = `<div class="skeleton-card" style="grid-column:1/-1;height:140px;"></div>`;
    const fetched = (await Promise.all(topic.sections.map(async (ref) => {
      const parsed = parseSectionId(ref);
      if (!parsed) return null;
      try { return await getSection(parsed.parva, parsed.section); } catch { return null; }
    }))).filter(Boolean);

    listEl.innerHTML = fetched.map((sec) => {
      const excerpt = getPrimaryExcerpt(sec, activeLang);
      const snippet = truncateText(excerpt.text, 240);
      return `
        <article class="verse-card">
          <div class="verse-card-head">
            <a href="#/section/${sec.parva}/${sec.section}" class="verse-ref">MBH ${sec.parva}.${sec.section}</a>
            <span class="badge">${escapeHtml(getLocalizedParvaName(sec.parva))}</span>
          </div>
          <p class="translation-text" ${autoTrans && excerpt.lang !== activeLang ? `data-auto-translate="1" data-src-lang="${escapeHtml(excerpt.lang)}" data-cache-key="mcomp-s-${sec.id}" data-orig-text="${escapeHtml(snippet)}"` : ''}>${escapeHtml(snippet)}</p>
          <div class="verse-card-actions">
            <a href="#/parva/${sec.parva}" class="pref-help">${escapeHtml(getLocalizedParvaName(sec.parva))}</a>
            <a href="#/section/${sec.parva}/${sec.section}" class="btn btn-primary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
          </div>
        </article>
      `;
    }).join('');

    stopListObs = observeAutoTranslations(listEl, activeLang, autoTrans);
    ctx.refreshIcons();
  }

  outlet.querySelector('#compass-topic-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-topic-id]');
    if (card) { triggerHaptic(8); loadTopic(card.dataset.topicId); }
  });
  await loadTopic(selectedId);
  return () => { stopGridObs(); stopListObs(); };
}

/* ==========================================================================
   Tab 6: SM-2 Flashcards
   ========================================================================== */
async function mountFlashcardsTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  let reviewed = 0;

  async function renderDeck() {
    const [allCards, dueCards, bookmarks] = await Promise.all([getSrsCards(), getDueSrsCards(), getBookmarks()]);
    if (!allCards.length) {
      outlet.innerHTML = `
        <div class="empty-state">
          <i data-lucide="layers"></i>
          <h3>${escapeHtml(t('tabFlashcards'))} (0)</h3>
          <div class="btn-row" style="justify-content:center;margin-top:1.15rem;">
            <button type="button" class="btn btn-primary" id="srs-seed-starter"><i data-lucide="sparkles"></i><span>${escapeHtml(t('seedIconicBtn'))}</span></button>
            ${bookmarks.length ? `<button type="button" class="btn btn-secondary" id="srs-import-bms"><i data-lucide="bookmark"></i><span>+ ${bookmarks.length} ${escapeHtml(t('tabBookmarks'))}</span></button>` : ''}
          </div>
        </div>
      `;
      outlet.querySelector('#srs-seed-starter')?.addEventListener('click', async () => {
        for (const [pp, ss] of [[1, 1], [2, 60], [3, 311], [5, 33], [6, 25], [7, 33], [12, 56], [13, 149]]) await enrollSectionInSrs(pp, ss);
        ctx.showToast('+8 Iconic Mahabharata SRS Cards added', 'success');
        renderDeck();
      });
      outlet.querySelector('#srs-import-bms')?.addEventListener('click', async () => {
        for (const bm of bookmarks) await enrollSectionInSrs(bm.parva, bm.section);
        renderDeck();
      });
      ctx.refreshIcons(); return;
    }

    if (!dueCards.length) {
      if (reviewed > 0) celebrateMilestone();
      const nextDue = [...allCards].sort((a, b) => a.dueAt - b.dueAt)[0];
      outlet.innerHTML = `<div class="empty-state"><i data-lucide="check-circle-2" style="color:var(--success);"></i><h3>${escapeHtml(t('allDueCleared'))} (${allCards.length})</h3><p>${new Date(nextDue.dueAt).toLocaleString()}</p></div>`;
      ctx.refreshIcons(); return;
    }

    const active = dueCards[0];
    const sec = await getSection(active.parva, active.section).catch(() => null);
    if (!sec) return;
    const excerpt = getPrimaryExcerpt(sec, activeLang);
    let text = truncateText(excerpt.text, 420);
    if (autoTrans && excerpt.lang !== activeLang) {
      const tr = await translateContent(text, excerpt.lang, activeLang, `srs-${sec.id}`).catch(() => null);
      if (tr?.text) text = tr.text;
    }

    outlet.innerHTML = `
      <div class="srs-card">
        <div class="pref-row-between" style="margin-bottom:1.1rem;">
          <span class="badge badge-accent">MBH ${active.parva}.${active.section} · ${escapeHtml(getLocalizedParvaName(active.parva))}</span>
          <span class="mono-badge">${dueCards.length} / ${allCards.length}</span>
        </div>
        <h3 style="margin-bottom:0.65rem;">${escapeHtml(getLocalizedParvaName(active.parva))} — ${escapeHtml(t('sectionLabel'))} ${active.section}</h3>
        ${sec.subparva ? `<p class="pref-help">${escapeHtml(sec.subparva)}</p>` : ''}
        <div id="srs-reveal-wrap" style="margin-top:1.35rem;"><button type="button" class="btn btn-primary" id="srs-show-answer"><i data-lucide="eye"></i><span>${escapeHtml(t('showMeaning'))}</span></button></div>
        <div id="srs-answer-wrap" class="srs-answer" hidden>
          <p class="translation-text">${escapeHtml(text)}</p>
          <div class="srs-rating-grid">
            <button type="button" class="btn btn-danger btn-sm" data-srs-q="1">${escapeHtml(t('rateAgain'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-srs-q="3">${escapeHtml(t('rateHard'))}</button>
            <button type="button" class="btn btn-primary btn-sm" data-srs-q="4">${escapeHtml(t('rateGood'))}</button>
            <button type="button" class="btn btn-success btn-sm" data-srs-q="5">${escapeHtml(t('rateEasy'))}</button>
          </div>
        </div>
      </div>
    `;

    outlet.querySelector('#srs-show-answer')?.addEventListener('click', () => {
      triggerHaptic(8);
      outlet.querySelector('#srs-reveal-wrap').hidden = true;
      outlet.querySelector('#srs-answer-wrap').hidden = false;
    });
    outlet.querySelectorAll('[data-srs-q]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        triggerHaptic(14);
        const upd = await reviewSrsCard(active.parva, active.section, Number(btn.dataset.srsQ));
        reviewed++;
        ctx.showToast(`MBH ${active.id} → ${upd.intervalDays}d`, 'success');
        renderDeck();
      });
    });
    ctx.refreshIcons();
  }
  await renderDeck();
  return null;
}

/* ==========================================================================
   Tab 7: Structured Mahabharata Study Plans + Certificate PNG
   ========================================================================== */
async function mountPlansTab(outlet, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  let selectedPlanId = READING_PLANS[0].id;
  let stopObs = () => {};

  async function renderPlans() {
    stopObs();
    const plan = READING_PLANS.find((p) => p.id === selectedPlanId) || READING_PLANS[0];
    const doneSet = new Set(await getPlanProgress(plan.id));
    const pct = Math.round((doneSet.size / plan.days.length) * 100);

    outlet.innerHTML = `
      <div class="compass-grid" style="margin-bottom:1.25rem;">
        ${READING_PLANS.map((p) => {
          const isHi = activeLang === 'hi';
          const needTr = !isHi && autoTrans && activeLang !== 'en';
          return `
          <button type="button" class="compass-card ${p.id === plan.id ? 'active' : ''}" data-plan-select="${p.id}">
            <span class="badge badge-accent">${p.days.length} ${escapeHtml(t('daysLabel'))}</span>
            <strong ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mplan-t-${p.id}" data-orig-text="${escapeHtml(p.title)}"` : ''}>${escapeHtml(isHi && p.title_hi ? p.title_hi : p.title)}</strong>
            <p class="pref-help" ${needTr ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mplan-d-${p.id}" data-orig-text="${escapeHtml(p.desc)}"` : ''}>${escapeHtml(isHi && p.desc_hi ? p.desc_hi : p.desc)}</p>
          </button>
        `;
        }).join('')}
      </div>

      <section class="panel-card">
        <div class="pref-row-between" style="flex-wrap:wrap;gap:0.65rem;margin-bottom:0.75rem;">
          <div>
            <h3 ${activeLang !== 'hi' && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mplan-t-${plan.id}" data-orig-text="${escapeHtml(plan.title)}"` : ''}>${escapeHtml(activeLang === 'hi' && plan.title_hi ? plan.title_hi : plan.title)}</h3>
            <p class="pref-help">${doneSet.size} / ${plan.days.length} ${escapeHtml(t('daysCompleted'))} (${pct}%)</p>
          </div>
          <div class="btn-row">
            <span class="mono-badge">${pct}%</span>
            ${pct === 100 ? `<button type="button" class="btn btn-primary btn-sm" id="plan-cert-btn"><i data-lucide="award"></i><span>${escapeHtml(t('certificatePng'))}</span></button>` : ''}
          </div>
        </div>
        <div class="progress-track" style="margin-bottom:1.15rem;"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div style="display:flex;flex-direction:column;gap:0.55rem;">
          ${plan.days.map((d) => {
            const checked = doneSet.has(d.day);
            return `
              <div class="plan-day-row">
                <label style="display:flex;align-items:center;gap:0.7rem;cursor:pointer;flex:1;">
                  <input type="checkbox" data-plan-day="${d.day}" ${checked ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent);">
                  <div>
                    <strong style="font-size:0.9rem;${checked ? 'text-decoration:line-through;opacity:0.65;' : ''}" ${activeLang !== 'hi' && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mplan-day-${plan.id}-${d.day}" data-orig-text="${escapeHtml(d.title)}"` : ''}>${escapeHtml(t('dayPrefix'))} ${d.day}: ${escapeHtml(activeLang === 'hi' && d.title_hi ? d.title_hi : d.title)}</strong>
                    <div class="pref-help">${escapeHtml(getLocalizedParvaName(d.parva))} · ${escapeHtml(t('sectionLabel'))} ${d.section}</div>
                  </div>
                </label>
                <a href="#/section/${d.parva}/${d.section}" class="btn btn-secondary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    stopObs = observeAutoTranslations(outlet, activeLang, autoTrans);
    outlet.querySelector('#plan-cert-btn')?.addEventListener('click', () => {
      downloadCompletionCertificate(plan.title);
      ctx.showToast('Completion Certificate PNG downloaded!', 'success');
    });
    outlet.querySelectorAll('[data-plan-select]').forEach((btn) => btn.addEventListener('click', () => { selectedPlanId = btn.dataset.planSelect; renderPlans(); }));
    outlet.querySelectorAll('[data-plan-day]').forEach((chk) => chk.addEventListener('change', async () => {
      triggerHaptic(12);
      const upd = await togglePlanDay(plan.id, Number(chk.dataset.planDay));
      if (upd.length === plan.days.length) celebrateMilestone();
      renderPlans();
    }));
    ctx.refreshIcons();
  }

  await renderPlans();
  return () => stopObs();
}

/* ==========================================================================
   Tab 8: Shared Playlist Viewer
   ========================================================================== */
async function mountSharedTab(outlet, encodedPayload, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const decoded = decodeSharedCollection(encodedPayload);
  if (!decoded || !decoded.sections.length) {
    outlet.innerHTML = `<div class="empty-state"><h3>${escapeHtml(t('tabShared'))}</h3><p>Invalid or empty shared collection link.</p></div>`;
    return null;
  }

  outlet.innerHTML = `
    <div class="section-head">
      <div><h2>${escapeHtml(decoded.title)}</h2><p>${decoded.sections.length} ${escapeHtml(t('sectionsLabel'))}</p></div>
      <button type="button" class="btn btn-primary btn-sm" id="shared-save-all"><i data-lucide="bookmark-plus"></i><span>+ ${escapeHtml(t('tabBookmarks'))}</span></button>
    </div>
    <div class="verse-list" id="shared-verse-list"><div class="skeleton-card" style="grid-column:1/-1;height:140px;"></div></div>
  `;

  const listEl = outlet.querySelector('#shared-verse-list');
  const loaded = (await Promise.all(decoded.sections.map(async (id) => {
    const parsed = parseSectionId(id);
    if (!parsed) return null;
    try { return await getSection(parsed.parva, parsed.section); } catch { return null; }
  }))).filter(Boolean);

  listEl.innerHTML = loaded.map((sec) => {
    const excerpt = getPrimaryExcerpt(sec, activeLang);
    const snippet = truncateText(excerpt.text, 220);
    return `
      <article class="verse-card">
        <div class="verse-card-head"><a href="#/section/${sec.parva}/${sec.section}" class="verse-ref">MBH ${sec.parva}.${sec.section}</a><span class="badge">${escapeHtml(getLocalizedParvaName(sec.parva))}</span></div>
        <p class="translation-text" ${autoTrans && excerpt.lang !== activeLang ? `data-auto-translate="1" data-src-lang="${escapeHtml(excerpt.lang)}" data-cache-key="shrd-${sec.id}" data-orig-text="${escapeHtml(snippet)}"` : ''}>${escapeHtml(snippet)}</p>
        <div class="verse-card-actions"><a href="#/section/${sec.parva}/${sec.section}" class="btn btn-primary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a></div>
      </article>
    `;
  }).join('');

  const stopObs = observeAutoTranslations(listEl, activeLang, autoTrans);
  outlet.querySelector('#shared-save-all')?.addEventListener('click', async () => {
    let added = 0;
    for (const sec of loaded) { if (await toggleBookmark(sec.parva, sec.section, decoded.title)) added++; }
    ctx.showToast(`+${added} saved to ${t('tabBookmarks')}`, 'success');
  });
  ctx.refreshIcons();
  return () => stopObs();
}

/* ==========================================================================
   Tab 0: Dedicated Explore Hub Overview (#/explore)
   ========================================================================== */
async function mountOverviewTab(outlet, switchTab, ctx) {
  const isHi = getActiveLang() === 'hi';
  const portals = [
    { tab: 'war', icon: 'swords', badge: isHi ? '18 दिवस + व्यूह SVG' : '18 Days + Vyuha SVG', title: isHi ? '18-दिवसीय कुरुक्षेत्र महायुद्ध' : '18-Day Kurukshetra War Tracker', desc: isHi ? 'प्रत्येक युद्ध दिवस के सेनापति, चक्रव्यूह आदि 7 व्यूह चित्र और सीधे अध्याय लिंक।' : 'Day-by-day commanders, 7 tactical Vyuha SVG diagrams, and direct battle chapters.' },
    { tab: 'jewels', icon: 'gem', badge: isHi ? '7 ग्रंथ रत्न' : '7 Scriptures', title: isHi ? 'महाभारत के सात रत्न' : 'Sacred Jewels of Mahabharata', desc: isHi ? 'भगवद्गीता, विदुर नीति, यक्ष प्रश्न, विष्णुसहस्रनाम, राजधर्म, सनत्सुजातीय और अनुगीता।' : 'Direct portals to Bhagavad Gita, Vidura Niti, Yaksha Prashna, Vishnu Sahasranama & more.' },
    { tab: 'map', icon: 'map', badge: isHi ? '20 स्थल · 3 मार्ग' : '20 Sites · 3 Routes', title: isHi ? 'भारतवर्ष एवं कुरुक्षेत्र मानचित्र' : 'Bharata-varsha Interactive Geo-Map', desc: isHi ? 'प्राचीन महाजनपद, 12-वर्षीय वनवास मार्ग, बलराम तीर्थयात्रा और दिग्विजय अभियान।' : 'Dark-mode map of ancient kingdoms, Pandava exile route, Balarama Yatra & Kurukshetra.' },
    { tab: 'genealogy', icon: 'git-fork', badge: isHi ? '3 राजवंश' : '3 Dynasties', title: isHi ? 'राजवंशावली वृक्ष' : 'Royal Genealogy Tree (Vamshavali)', desc: isHi ? 'चन्द्रवंश (कुरु-पाण्डव-कौरव), यदुवंश एवं पांचाल-मत्स्य की पीढ़ी-दर-पीढ़ी वंशावली।' : 'Generation-by-generation family trees for Chandravamsha, Yaduvamsha & Panchala.' },
    { tab: 'astras', icon: 'zap', badge: isHi ? '14 दिव्यास्त्र' : '14 Entries', title: isHi ? 'दिव्यास्त्र, धनुष एवं शंख कोश' : 'Divyastra, Bows & Conches Codex', desc: isHi ? 'ब्रह्मास्त्र, पाशुपतास्त्र, नारायणास्त्र, गाण्डीव, विजय धनुष और पाञ्चजन्य का विवरण।' : 'Searchable encyclopedia of celestial weapons, counters, bows, and war conches.' },
    { tab: 'characters', icon: 'users', badge: '307', title: isHi ? '307 पात्र कोश एवं त्रिगुण' : '307 Characters & Triguna Studio', desc: isHi ? 'पाण्डव, कौरव व तटस्थ पक्ष तथा सत्त्व-रजस्-तमस् गुण के अनुसार सभी 307 पात्र।' : 'Filter all 307 canonical figures by war faction and Sattva/Rajas/Tamas temperament.' },
    { tab: 'graph', icon: 'network', badge: isHi ? 'इंटरैक्टिव ग्राफ़' : 'Interactive Graph', title: isHi ? 'पाण्डव-कौरव संबंध मानचित्र' : 'Pandava vs Kaurava Faction Graph', desc: isHi ? 'प्रमुख योद्धाओं और ऋषियों का दृश्य संबंध जाल—किसी भी पात्र पर क्लिक कर जीवनी देखें।' : 'Zoomable Cytoscape alliance network linking major warriors, kings, and sages.' },
    { tab: 'chronology', icon: 'clock', badge: isHi ? 'कलि एवं विक्रम संवत्' : 'Kali & Vikram Era', title: isHi ? 'खगोलीय कालगणना' : 'Astronomical Chronology Explorer', desc: isHi ? 'ग्रहण लक्षण, भीष्म की 58 रात्रियों की उत्तरायण प्रतीक्षा और कलियुग आरम्भ काल।' : 'Textual sky observations, Bhishma’s 58-night Uttarayana wait & Kali Samvat epoch.' },
    { tab: 'harivamsha', icon: 'book-marked', badge: isHi ? '19वाँ खिल पर्व' : '19th Appendix', title: isHi ? 'श्रीहरिवंश महापुराण' : 'Harivamsha (Khila Parva)', desc: isHi ? 'हरिवंश पर्व, विष्णु पर्व और भविष्य पर्व—भगवान श्रीकृष्ण का संपूर्ण चरित्र।' : 'The traditional 3-book appendix completing the 100,000-verse Shatasahasri Samhita.' },
    { tab: 'compass', icon: 'compass', badge: isHi ? '5 जीवन पथ' : '5 Pathways', title: isHi ? 'धर्म एवं नीति दिग्दर्शिका' : 'Dharma & Niti Compass', desc: isHi ? 'राजधर्म, धर्मसंकट, शांति कूटनीति, वनवास धैर्य और मोक्षधर्म के चयनित अध्याय।' : 'Curated readings on statecraft, moral dilemmas, diplomacy, resilience & detachment.' },
    { tab: 'quiz', icon: 'help-circle', badge: isHi ? '12 प्रश्न' : '12 Questions', title: isHi ? 'यक्ष प्रश्नोत्तरी मंच' : 'Yaksha Prashna Quiz Arena', desc: isHi ? 'अपने महाभारत ज्ञान की परीक्षा लें—प्रत्येक उत्तर के साथ मूल अध्याय प्रमाण।' : 'Test your Mahabharata mastery with instant scripture citation verification.' },
    { tab: 'flashcards', icon: 'layers', badge: 'SM-2 SRS', title: isHi ? 'स्मरण फ़्लैशकार्ड' : 'Spaced Repetition Flashcards', desc: isHi ? 'प्रमुख अध्यायों और श्लोकों के दीर्घकालिक अभ्यास हेतु वैज्ञानिक पुनरावृत्ति।' : 'Review bookmarked and iconic sections using adaptive SM-2 spaced repetition.' },
    { tab: 'plans', icon: 'calendar-check', badge: isHi ? 'प्रमाण-पत्र PNG' : 'Certificate PNG', title: isHi ? 'अध्ययन योजनाएँ' : 'Structured Study Plans', desc: isHi ? '7-दिवसीय युद्ध क्रम, 7-दिवसीय रत्न क्रम और 18-दिवसीय अष्टादश पर्व स्वाध्याय।' : '7-day War & Jewels tracks plus the 18-Parva tour with downloadable Certificate PNG.' },
    { tab: 'audio', icon: 'headphones', badge: isHi ? 'निःशुल्क MP3' : 'Free MP3', title: isHi ? 'मानव-स्वर ऑडियो आर्काइव' : 'Human Audio Archive', desc: isHi ? 'इंटरनेट आर्काइव ऑडियोबुक और द्युगंगा मूल संस्कृत पारायण प्रकल्प।' : 'Stream public-domain human narration and Sanskrit chanting without repo bloat.' }
  ];

  outlet.innerHTML = `
    <div class="character-grid" id="explore-overview-grid">
      ${portals.map((p) => `
        <button type="button" class="character-card" data-open-hub="${p.tab}" style="text-align:left;cursor:pointer;">
          <div class="pref-row-between">
            <span class="badge badge-accent">${escapeHtml(p.badge)}</span>
            <i data-lucide="${p.icon}" style="width:18px;height:18px;color:var(--accent);"></i>
          </div>
          <strong style="font-size:1.02rem;color:var(--text-primary);margin-top:0.2rem;">${escapeHtml(p.title)}</strong>
          <p class="pref-help" style="color:var(--text-secondary);line-height:1.6;">${escapeHtml(p.desc)}</p>
          <span style="margin-top:auto;padding-top:0.45rem;font-size:0.82rem;font-weight:600;color:var(--accent);">${isHi ? 'खोलें →' : 'Open →'}</span>
        </button>
      `).join('')}
    </div>
  `;

  outlet.querySelector('#explore-overview-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-open-hub]');
    if (!card) return;
    triggerHaptic(8);
    const nextTab = card.dataset.openHub;
    ctx.navigate(`#/explore?tab=${nextTab}`);
  });

  ctx.refreshIcons();
  return null;
}
