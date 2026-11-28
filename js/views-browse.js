/**
 * views-browse.js (Mahabharata Enterprise v1.0)
 * Renders Core Browsing Views (100% Unified Localization):
 *  - Home Dashboard (#/) with Panchang, Onboarding, Passage of the Day, Continue/Random, Goal Ring & 18 Parvas Bento
 *  - Parva Section Directory (#/parva/:p) with Key Sections Spotlight, 1-Click Parva Offline Sync & Auto-Translated Cards
 *  - Global Search (#/search) with Voice Mic, 307-Character Matches & 18-Parva Concordance Bar Chart
 */

import {
  getCatalogIndex,
  getLastReadSection,
  getParvaMeta,
  getParvaProgressMap,
  getParvas,
  getPrimaryExcerpt,
  getRandomSectionRef,
  getSanskritAdhyaya,
  getSyncedParvasSet,
  getTodayStudyStats,
  getVaultStats,
  syncParvaOffline
} from './data-engine.js';

import {
  escapeHtml,
  highlightQuery,
  invalidateSearchIndex,
  loadPassageOfTheDay,
  searchScripture,
  truncateText
} from './features-engine.js';

import { transliterateSanskrit } from './pro-engines.js';

import {
  getActiveLang,
  getActiveLangMeta,
  getLocalizedParvaName,
  getLocalizedParvaSubtitle,
  observeAutoTranslations,
  t
} from './i18n.js';

import {
  KEY_SECTIONS_BY_PARVA,
  computeDailyPanchang,
  estimateSectionReadMinutes,
  isVoiceSearchSupported,
  startVoiceSearch,
  triggerHaptic
} from './v3-native.js';

/* ==========================================================================
   1. Home Dashboard View (#/)
   ========================================================================== */
export async function renderHomeView(container, ctx) {
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const dailyGoal = Number(ctx.prefs.dailyGoal) || 3;

  container.innerHTML = `
    <div class="container">
      <div class="boot-skeleton">
        <div class="skeleton-line lg"></div>
        <div class="skeleton-line md"></div>
        <div class="skeleton-grid">
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
        </div>
      </div>
    </div>
  `;

  try {
    const [catalog, stats, progressMap, syncedParvas, lastRead, todayStats, potd] = await Promise.all([
      getCatalogIndex(),
      getVaultStats(),
      getParvaProgressMap(),
      getSyncedParvasSet(),
      getLastReadSection().catch(() => null),
      getTodayStudyStats(dailyGoal).catch(() => ({ todayCount: 0, dailyGoal, goalPct: 0, streakDays: 0 })),
      loadPassageOfTheDay().catch(() => null)
    ]);

    const parvas = catalog.parvas || [];
    const panchangStr = computeDailyPanchang(new Date(), activeLang);

    const potdParvaName = potd ? getLocalizedParvaName(potd.parva) : '';
    const potdExcerpt = potd ? getPrimaryExcerpt(potd, activeLang) : null;
    const potdSanskrit = potd ? await getSanskritAdhyaya(potd.parva, potd.section).catch(() => null) : null;
    const potdSaLine = potdSanskrit?.sanskrit
      ? transliterateSanskrit(potdSanskrit.sanskrit.split('\n').slice(0, 2).join('\n'), ctx.prefs.script)
      : '';
    const potdSnippet = potdExcerpt ? truncateText(potdExcerpt.text, 240) : '';
    const potdNeedsTrans = Boolean(potd && potdExcerpt && autoTrans && potdExcerpt.lang !== activeLang);

    const ringRadius = 18;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - todayStats.goalPct / 100);

    container.innerHTML = `
      <div class="container">
        <div class="panchang-pill">
          <i data-lucide="calendar" style="width:14px;height:14px;color:var(--accent);"></i>
          <span>${escapeHtml(panchangStr)}</span>
        </div>

        ${
          !localStorage.getItem('mahabharata_onboarded_v1')
            ? `
              <section class="onboarding-card" id="welcome-onboarding-card">
                <div>
                  <strong style="font-size:0.98rem;">${escapeHtml(t('onboardTitle'))}</strong>
                  <p class="pref-help">${escapeHtml(t('onboardDesc'))}</p>
                </div>
                <div class="btn-row">
                  <button type="button" class="btn btn-primary btn-sm" id="onboard-war-btn">${escapeHtml(t('btnExploreWar'))}</button>
                  <button type="button" class="btn btn-secondary btn-sm" id="onboard-prefs-btn">${escapeHtml(t('btnLangTheme'))}</button>
                  <button type="button" class="btn btn-ghost btn-sm" id="onboard-dismiss-btn">${escapeHtml(t('btnGotIt'))}</button>
                </div>
              </section>
            `
            : ''
        }

        <section class="hero">
          <div class="hero-grid">
            <div>
              <span class="hero-eyebrow">${escapeHtml(t('heroEyebrow'))}</span>
              <h1>
                श्रीमन्महाभारतम्<br>
                <span>${escapeHtml(t('brandTitle'))}</span>
              </h1>
              <p class="hero-desc">${escapeHtml(t('heroDesc'))}</p>

              <div class="hero-cta">
                <a href="#/parva/1" class="btn btn-primary">
                  <i data-lucide="book-open"></i>
                  <span>${escapeHtml(t('btnStartReading'))}</span>
                </a>
                <a href="#/explore?tab=war" class="btn btn-secondary">
                  <i data-lucide="swords"></i>
                  <span>${escapeHtml(t('btnKurukshetra'))}</span>
                </a>
                <a href="#/explore?tab=jewels" class="btn btn-secondary">
                  <i data-lucide="gem"></i>
                  <span>${escapeHtml(t('btnJewelsQuick'))}</span>
                </a>
                <button type="button" class="btn btn-ghost" id="home-sync-btn">
                  <i data-lucide="download-cloud"></i>
                  <span>${stats.isComplete ? escapeHtml(t('btnVaultReady')) : `${escapeHtml(t('btnSyncOffline'))} (${stats.syncedParvasCount}/18)`}</span>
                </button>
              </div>

              <div class="kpi-strip">
                <div class="kpi-item"><span class="kpi-value">18</span><span class="kpi-label">${escapeHtml(t('kpiParvas'))}</span></div>
                <div class="kpi-item"><span class="kpi-value">${(catalog.total_sections || 1892).toLocaleString()}</span><span class="kpi-label">${escapeHtml(t('kpiSections'))}</span></div>
                <div class="kpi-item"><span class="kpi-value">${(catalog.total_sanskrit_adhyayas || 1995).toLocaleString()}</span><span class="kpi-label">${escapeHtml(t('kpiSanskrit'))}</span></div>
                <div class="kpi-item"><span class="kpi-value">${stats.readCount}</span><span class="kpi-label">${escapeHtml(t('kpiStudied'))}</span></div>
              </div>
            </div>

            <div class="votd-card" id="votd-card">
              ${
                potd
                  ? `
                    <div class="votd-head">
                      <span class="badge badge-accent">${escapeHtml(t('votdBadge'))}</span>
                      <span class="mono-badge">MBH ${potd.parva}.${potd.section}</span>
                    </div>
                    ${potdSaLine ? `<p class="sanskrit-text" style="font-size:1.05rem;">${escapeHtml(potdSaLine)}</p>` : ''}
                    <p
                      class="votd-meaning"
                      id="votd-meaning-text"
                      ${potdNeedsTrans ? `data-auto-translate="1" data-src-lang="${escapeHtml(potdExcerpt.lang)}" data-cache-key="potd-${potd.id}" data-orig-text="${escapeHtml(potdSnippet)}"` : ''}
                    >${escapeHtml(potdSnippet)}</p>
                    <div class="btn-row" data-trans-status style="margin-bottom:0.55rem;"></div>
                    <div class="pref-row-between" style="flex-wrap:wrap;gap:0.5rem;">
                      <span class="pref-help">${escapeHtml(potdParvaName)} · ${escapeHtml(t('sectionLabel'))} ${potd.section}</span>
                      <div class="btn-row" style="gap:0.45rem;">
                        <a href="#/section/${potd.parva}/${potd.section}" class="btn btn-primary btn-sm">
                          <span>${escapeHtml(t('btnStudySection'))}</span>
                          <i data-lucide="arrow-right"></i>
                        </a>
                        <button type="button" class="btn btn-ghost btn-sm" id="votd-poster-btn" title="${escapeHtml(t('btnPoster'))}">
                          <i data-lucide="image"></i>
                        </button>
                      </div>
                    </div>
                  `
                  : `<p class="pref-help">${escapeHtml(t('parvasSub'))}</p>`
              }
            </div>
          </div>
        </section>

        <div class="quick-strip">
          <div class="quick-card">
            <div>
              <div class="pref-label">${escapeHtml(t('continueReading'))}</div>
              <strong style="font-size:0.95rem;">
                ${lastRead ? `${escapeHtml(getLocalizedParvaName(lastRead.parva))} · ${escapeHtml(t('sectionLabel'))} ${lastRead.section}` : `${escapeHtml(getLocalizedParvaName(1))} · ${escapeHtml(t('sectionLabel'))} 1`}
              </strong>
              <p class="pref-help">${lastRead ? new Date(lastRead.readAt).toLocaleDateString() : escapeHtml(t('beginAdi'))}</p>
            </div>
            <div class="btn-row">
              <a href="${lastRead ? `#/section/${lastRead.parva}/${lastRead.section}` : '#/section/1/1'}" class="btn btn-primary btn-sm">
                <i data-lucide="play"></i>
                <span>${escapeHtml(t('btnResume'))}</span>
              </a>
              <button type="button" class="btn btn-secondary btn-sm" id="home-random-btn">
                <i data-lucide="shuffle"></i>
                <span>${escapeHtml(t('randomSection'))}</span>
              </button>
            </div>
          </div>

          <a href="#/analytics" class="quick-card" style="text-decoration:none;">
            <div style="display:flex;align-items:center;gap:0.85rem;">
              <div class="goal-ring-wrap">
                <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
                  <circle class="goal-ring-bg" cx="23" cy="23" r="${ringRadius}"></circle>
                  <circle class="goal-ring-fill" cx="23" cy="23" r="${ringRadius}" stroke-dasharray="${ringCircumference.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}"></circle>
                </svg>
                <span>${todayStats.todayCount}/${todayStats.dailyGoal}</span>
              </div>
              <div>
                <div class="pref-label">${escapeHtml(t('dailyGoalTitle'))}</div>
                <strong style="font-size:0.95rem;">${todayStats.streakDays}d ${escapeHtml(t('streakLabel'))}</strong>
                <p class="pref-help">${todayStats.goalPct}% ${escapeHtml(t('todayViewAnalytics'))}</p>
              </div>
            </div>
          </a>
        </div>

        <div class="section-head">
          <div>
            <h2>${escapeHtml(t('parvasHeading'))}</h2>
            <p>${escapeHtml(t('parvasSub'))}</p>
          </div>
          <div class="btn-row">
            <a href="#/explore?tab=characters" class="btn btn-secondary btn-sm">
              <i data-lucide="users"></i>
              <span>${escapeHtml(t('tabCharacters'))}</span>
            </a>
          </div>
        </div>

        <div class="chapter-grid" id="parva-grid">
          ${parvas
            .map((pObj) => {
              const p = Number(pObj.parva);
              const prog = progressMap.get(p) || { readCount: 0, total: pObj.sections_count, percent: 0 };
              const isSynced = syncedParvas.has(p);
              const displayTitle = getLocalizedParvaName(p, pObj);
              const localizedSub = getLocalizedParvaSubtitle(p, pObj);
              const subNeedsTrans = autoTrans && !['en', 'hi', 'gu'].includes(activeLang);

              return `
                <a href="#/parva/${p}" class="chapter-card">
                  <div class="chapter-card-top">
                    <span class="chapter-num">${escapeHtml(t('parvaLabel'))} ${p}</span>
                    <div class="btn-row" style="gap:0.35rem;">
                      ${isSynced ? `<span class="badge badge-accent">${escapeHtml(t('vaultLabel'))}</span>` : ''}
                      <span class="mono-badge">${pObj.sections_count} ${escapeHtml(t('sectionsLabel'))}</span>
                    </div>
                  </div>
                  <div class="chapter-name-sa">${escapeHtml(displayTitle)}</div>
                  <p
                    class="chapter-summary"
                    ${subNeedsTrans ? `data-auto-translate="1" data-src-lang="en" data-cache-key="parva-sub-${p}" data-orig-text="${escapeHtml(pObj.subtitle)}"` : ''}
                  >${escapeHtml(localizedSub)}</p>
                  <div class="chapter-foot">
                    <span>${prog.readCount} / ${pObj.sections_count} ${escapeHtml(t('studiedLabel'))}</span>
                    <span class="mini-progress"><span style="width:${prog.percent}%"></span></span>
                  </div>
                </a>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    const stopObs = observeAutoTranslations(container, activeLang, autoTrans);

    const dismissOnboarding = () => {
      localStorage.setItem('mahabharata_onboarded_v1', '1');
      container.querySelector('#welcome-onboarding-card')?.remove();
    };
    container.querySelector('#onboard-dismiss-btn')?.addEventListener('click', dismissOnboarding);
    container.querySelector('#onboard-prefs-btn')?.addEventListener('click', () => { dismissOnboarding(); ctx.openSettings(); });
    container.querySelector('#onboard-war-btn')?.addEventListener('click', () => { dismissOnboarding(); ctx.navigate('#/explore?tab=war'); });

    container.querySelector('#home-sync-btn')?.addEventListener('click', async () => {
      await ctx.triggerVaultSync();
      renderHomeView(container, ctx);
    });

    container.querySelector('#home-random-btn')?.addEventListener('click', async () => {
      triggerHaptic(10);
      const ref = await getRandomSectionRef();
      ctx.navigate(`#/section/${ref.parva}/${ref.section}`);
    });

    container.querySelector('#votd-poster-btn')?.addEventListener('click', () => {
      if (!potd) return;
      const displayed = container.querySelector('#votd-meaning-text')?.textContent?.trim() || '';
      ctx.openPosterStudio(potd, potdParvaName, potdSaLine, displayed);
    });

    ctx.refreshIcons();
    return () => stopObs();
  } catch (err) {
    container.innerHTML = `
      <div class="container">
        <div class="empty-state">
          <h3>Could not load Mahabharata catalog</h3>
          <p>${escapeHtml(err.message)}</p>
          <button type="button" class="btn btn-primary" style="margin-top:1rem;" id="retry-home">Retry</button>
        </div>
      </div>
    `;
    container.querySelector('#retry-home')?.addEventListener('click', () => renderHomeView(container, ctx));
  }
}

/* ==========================================================================
   2. Parva Section Directory View (#/parva/:p)
   ========================================================================== */
export async function renderParvaView(container, parvaNum, ctx) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;

  container.innerHTML = `
    <div class="container">
      <div class="boot-skeleton">
        <div class="skeleton-line lg"></div>
        <div class="skeleton-grid">
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
        </div>
      </div>
    </div>
  `;

  try {
    const [pMeta, syncedSet, progressMap] = await Promise.all([
      getParvaMeta(p),
      getSyncedParvasSet(),
      getParvaProgressMap()
    ]);

    const sections = pMeta.sections || [];
    let isSynced = syncedSet.has(p);
    const prog = progressMap.get(p) || { readCount: 0, total: sections.length, percent: 0 };
    const pDisplayTitle = getLocalizedParvaName(p, pMeta);
    const keySections = KEY_SECTIONS_BY_PARVA[p] || [];
    let disconnectObs = () => {};

    container.innerHTML = `
      <div class="container">
        <div class="stepper-bar">
          ${p > 1 ? `<a href="#/parva/${p - 1}" class="btn btn-secondary btn-sm"><i data-lucide="arrow-left"></i><span>${escapeHtml(t('parvaLabel'))} ${p - 1}</span></a>` : `<span class="btn btn-ghost btn-sm" style="opacity:0.4;pointer-events:none;">${escapeHtml(t('startLabel'))}</span>`}
          <div class="breadcrumb" style="margin:0;">
            <a href="#/">${escapeHtml(t('homeBreadcrumb'))}</a>
            <span>/</span>
            <strong>${escapeHtml(pDisplayTitle)}</strong>
          </div>
          ${p < 18 ? `<a href="#/parva/${p + 1}" class="btn btn-secondary btn-sm"><span>${escapeHtml(t('parvaLabel'))} ${p + 1}</span><i data-lucide="arrow-right"></i></a>` : `<span class="btn btn-ghost btn-sm" style="opacity:0.4;pointer-events:none;">${escapeHtml(t('endLabel'))}</span>`}
        </div>

        <section class="chapter-banner">
          <div class="pref-row-between" style="flex-wrap:wrap;gap:0.75rem;margin-bottom:0.65rem;">
            <div class="btn-row">
              <span class="badge badge-accent">${escapeHtml(t('parvaLabel'))} ${p}</span>
              <span class="mono-badge">${sections.length} ${escapeHtml(t('sectionsLabel'))}</span>
              ${pMeta.sanskrit_adhyayas ? `<span class="mono-badge">${pMeta.sanskrit_adhyayas} ${escapeHtml(t('adhyayaLabel'))}</span>` : ''}
              <span class="badge">${prog.readCount} ${escapeHtml(t('studiedLabel'))}</span>
            </div>
            <div class="btn-row">
              <a href="#/section/${p}/1" class="btn btn-primary btn-sm">
                <i data-lucide="book-open"></i>
                <span>${escapeHtml(t('btnStartSec1'))}</span>
              </a>
              <button type="button" class="btn btn-secondary btn-sm" id="parva-offline-btn">
                <i data-lucide="${isSynced ? 'check-circle-2' : 'download-cloud'}"></i>
                <span>${escapeHtml(isSynced ? t('btnSavedOffline') : t('btnDownloadParva'))}</span>
              </button>
            </div>
          </div>

          <h1 style="font-family:var(--font-sanskrit);font-size:clamp(1.6rem,4vw,2.25rem);color:var(--accent-hover);margin-bottom:0.25rem;">
            ${escapeHtml(pDisplayTitle)}
          </h1>
          <p
            class="pref-help"
            style="font-size:0.94rem;color:var(--text-secondary);"
            ${autoTrans && !['en', 'hi', 'gu'].includes(activeLang) ? `data-auto-translate="1" data-src-lang="en" data-cache-key="parva-sub-${p}" data-orig-text="${escapeHtml(pMeta.subtitle)}"` : ''}
          >${escapeHtml(getLocalizedParvaSubtitle(p, pMeta))}</p>

          ${
            keySections.length
              ? `
                <div class="key-verses-strip">
                  <span class="pref-label" style="margin-right:0.25rem;">${escapeHtml(t('keySectionsLabel'))}</span>
                  ${keySections
                    .map((ks) => {
                      const useHiKs = activeLang === 'hi' && ks.label_hi;
                      const lbl = useHiKs ? ks.label_hi : ks.label;
                      return `<a href="#/section/${p}/${ks.section}" class="chip active" ${!useHiKs && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="ks-${p}-${ks.section}" data-orig-text="${escapeHtml(ks.label)}"` : ''}>${escapeHtml(lbl)}</a>`;
                    })
                    .join('')}
                </div>
              `
              : ''
          }
        </section>

        <div class="toolbar-bar">
          <input type="search" id="sec-filter-input" class="text-input" style="max-width:440px;" placeholder="${escapeHtml(t('filterSecPlaceholder'))}">
          <span class="pref-help" id="sec-filter-count">${sections.length} / ${sections.length} ${escapeHtml(t('shownLabel'))}</span>
        </div>

        <div class="sarga-grid" id="sec-grid"></div>
      </div>
    `;

    const gridEl = container.querySelector('#sec-grid');
    const countEl = container.querySelector('#sec-filter-count');

    function renderList(filterQuery = '') {
      disconnectObs();
      const q = filterQuery.trim().toLowerCase();
      const filtered = !q
        ? sections
        : sections.filter((s) => `${s.section} ${s.roman || ''} ${s.subparva || ''} ${s.subparva_hi || ''} ${s.summary || ''} ${s.summary_hi || ''}`.toLowerCase().includes(q));

      countEl.textContent = `${filtered.length} / ${sections.length} ${t('shownLabel')}`;

      if (!filtered.length) {
        gridEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>${escapeHtml(t('noMatchesTitle'))}</h3><p>${escapeHtml(t('noMatchesSub'))}</p></div>`;
        return;
      }

      gridEl.innerHTML = filtered
        .map((s) => {
          const useHiSubp = activeLang === 'hi' && s.subparva_hi;
          const useHiSum = activeLang === 'hi' && s.summary_hi;
          const subpTxt = useHiSubp ? s.subparva_hi : s.subparva;
          const sumTxt = truncateText(useHiSum ? s.summary_hi : s.summary, 155);
          return `
          <a href="#/section/${p}/${s.section}" class="sarga-card">
            <div class="pref-row-between">
              <span class="verse-ref">${escapeHtml(t('sectionLabel'))} ${s.section}</span>
              <span class="mono-badge">~${estimateSectionReadMinutes(s.paragraphs)} ${escapeHtml(t('minRead'))}</span>
            </div>
            ${subpTxt ? `<div class="pref-help" style="font-weight:600;color:var(--accent-hover);" ${!useHiSubp && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="subp-${p}.${s.section}" data-orig-text="${escapeHtml(s.subparva)}"` : ''}>${escapeHtml(subpTxt)}</div>` : ''}
            <p
              class="sarga-summary"
              ${!useHiSum && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="secsum-${p}.${s.section}" data-orig-text="${escapeHtml(sumTxt)}"` : ''}
            >${escapeHtml(sumTxt)}</p>
            <div class="pref-row-between" style="margin-top:auto;padding-top:0.35rem;font-size:0.78rem;color:var(--text-muted);">
              <span>MBH ${p}.${s.section}</span>
              <span style="color:var(--accent);font-weight:600;">${escapeHtml(t('readArrow'))}</span>
            </div>
          </a>
        `;
        })
        .join('');

      disconnectObs = observeAutoTranslations(container, activeLang, autoTrans);
      ctx.refreshIcons();
    }

    renderList();

    container.querySelector('#sec-filter-input')?.addEventListener('input', (e) => renderList(e.target.value));

    container.querySelector('#parva-offline-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const lbl = btn?.querySelector('span');
      if (btn) btn.disabled = true;
      try {
        const res = await syncParvaOffline(p, ({ percent }) => { if (lbl) lbl.textContent = `${percent}%...`; });
        invalidateSearchIndex();
        isSynced = true;
        triggerHaptic(14);
        if (lbl) lbl.textContent = t('btnSavedOffline');
        ctx.showToast(`${pDisplayTitle} (${res.synced} ${t('sectionsLabel')}) ${t('btnSavedOffline')}!`, 'success');
        ctx.updateVaultBadge();
      } catch (err) {
        if (lbl) lbl.textContent = t('btnDownloadParva');
        ctx.showToast(`Sync failed: ${err.message}`, 'error');
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    ctx.refreshIcons();
    return () => disconnectObs();
  } catch (err) {
    container.innerHTML = `<div class="container"><div class="empty-state"><h3>Could not load Parva ${p}</h3><p>${escapeHtml(err.message)}</p><a href="#/" class="btn btn-primary" style="margin-top:1rem;">${escapeHtml(t('homeBreadcrumb'))}</a></div></div>`;
  }
}

/* ==========================================================================
   3. Global 18-Parva & 307-Character Search View (#/search)
   ========================================================================== */
export async function renderSearchView(container, queryParams, ctx) {
  const initialQuery = queryParams.get('q') || '';
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const [stats, parvas] = await Promise.all([getVaultStats(), getParvas()]);

  let currentQuery = initialQuery;
  let parvaFilter = 'all';
  let disconnectObs = () => {};

  container.innerHTML = `
    <div class="container">
      <section class="search-hero">
        <div class="pref-row-between" style="flex-wrap:wrap;gap:0.75rem;margin-bottom:0.85rem;">
          <div>
            <h2>${escapeHtml(t('searchHeading'))}</h2>
            <p class="pref-help">${escapeHtml(t('searchSub'))}</p>
          </div>
          <div class="btn-row">
            <span class="mono-badge">${stats.cachedSections.toLocaleString()} ${escapeHtml(t('indexedLabel'))}</span>
            ${!stats.isComplete ? `<button type="button" class="btn btn-primary btn-sm" id="search-sync-btn"><i data-lucide="download-cloud"></i><span>${escapeHtml(t('btnSyncOffline'))} (${stats.syncedParvasCount}/18)</span></button>` : ''}
          </div>
        </div>

        <div class="search-input-row">
          <input type="search" id="global-search-input" class="text-input" value="${escapeHtml(initialQuery)}" placeholder="${escapeHtml(t('searchPlaceholder'))}" autofocus>
          ${isVoiceSearchSupported() ? `<button type="button" class="icon-btn" id="search-voice-btn" aria-label="Voice Search"><i data-lucide="mic"></i></button>` : ''}
          <select id="search-parva-filter" class="select-input" style="max-width:220px;">
            <option value="all">${escapeHtml(t('allParvas'))}</option>
            ${parvas.map((pObj) => `<option value="${pObj.parva}">${pObj.parva}. ${escapeHtml(getLocalizedParvaName(pObj.parva, pObj))}</option>`).join('')}
          </select>
        </div>

        <div id="concordance-wrap" style="margin-top:0.95rem;" hidden>
          <div class="pref-row-between">
            <span class="pref-help">${escapeHtml(t('concordanceTitle'))}</span>
            <button type="button" class="wiki-link-btn" id="concordance-clear-btn" hidden>${escapeHtml(t('resetFilter'))}</button>
          </div>
          <div class="concordance-strip-18" id="concordance-bars"></div>
        </div>
      </section>

      <div id="search-character-matches" style="margin-bottom:1.15rem;" hidden></div>
      <div class="pref-row-between" style="margin-bottom:0.85rem;"><span class="pref-help" id="search-meta-line"></span></div>
      <div class="verse-list" id="search-results-grid"></div>
    </div>
  `;

  const inputEl = container.querySelector('#global-search-input');
  const parvaSelect = container.querySelector('#search-parva-filter');
  const voiceBtn = container.querySelector('#search-voice-btn');
  const metaLine = container.querySelector('#search-meta-line');
  const resultsGrid = container.querySelector('#search-results-grid');
  const charHost = container.querySelector('#search-character-matches');
  const concWrap = container.querySelector('#concordance-wrap');
  const concBars = container.querySelector('#concordance-bars');
  const concClear = container.querySelector('#concordance-clear-btn');

  async function runSearch() {
    disconnectObs();
    const { results, matchedCharacters, totalIndexed, totalMatched, parvaCounts } = await searchScripture(currentQuery, {
      parva: parvaFilter, limit: 60
    });

    if (matchedCharacters.length > 0) {
      charHost.hidden = false;
      charHost.innerHTML = `
        <div class="panel-card" style="padding:1rem;">
          <div class="pref-row-between" style="margin-bottom:0.6rem;">
            <strong style="font-size:0.92rem;">${escapeHtml(t('matchingChars'))} (${matchedCharacters.length})</strong>
            <a href="#/explore?tab=characters&q=${encodeURIComponent(currentQuery)}" class="wiki-link-btn">${escapeHtml(t('openChars'))}</a>
          </div>
          <div class="chip-group">
            ${matchedCharacters.map((c) => `<a href="#/explore?tab=characters&q=${encodeURIComponent(c.name)}" class="chip active">${escapeHtml(c.name)}${c.guna ? ` · ${escapeHtml(c.guna)}` : ''}</a>`).join('')}
          </div>
        </div>
      `;
    } else {
      charHost.hidden = true;
    }

    const maxCount = Math.max(0, ...(parvaCounts || []));
    if (currentQuery.trim() && maxCount > 0) {
      concWrap.hidden = false;
      concClear.hidden = parvaFilter === 'all';
      concBars.innerHTML = parvaCounts
        .map((cnt, idx) => {
          const pNum = idx + 1;
          const pct = Math.max(10, Math.round((cnt / maxCount) * 100));
          const active = String(parvaFilter) === String(pNum);
          return `<button type="button" class="concordance-bar ${active ? 'active' : ''}" data-conc-p="${pNum}" style="height:${cnt > 0 ? pct : 6}%;opacity:${cnt > 0 ? 1 : 0.25};" title="${escapeHtml(getLocalizedParvaName(pNum))}: ${cnt}"><span>${pNum}</span></button>`;
        })
        .join('');
    } else {
      concWrap.hidden = true;
    }

    metaLine.textContent = currentQuery.trim()
      ? `${totalMatched.toLocaleString()} ${t('matchesLabel')} · ${totalIndexed.toLocaleString()} ${t('indexedLabel')}`
      : `${results.length} / ${totalIndexed.toLocaleString()} ${t('indexedLabel')}`;

    if (!results.length) {
      resultsGrid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <i data-lucide="search-x"></i>
          <h3>${escapeHtml(t('noMatchesTitle'))}</h3>
          <p>${escapeHtml(t('noMatchesSub'))}</p>
        </div>
      `;
      ctx.refreshIcons();
      return;
    }

    resultsGrid.innerHTML = results
      .map(({ item }) => {
        const excerpt = getPrimaryExcerpt(item, activeLang);
        const snippet = truncateText(excerpt.text, 240);
        const needsTrans = !currentQuery.trim() && autoTrans && excerpt.lang !== activeLang;
        return `
          <article class="verse-card">
            <div class="verse-card-head">
              <a href="#/section/${item.parva}/${item.section}" class="verse-ref">MBH ${item.parva}.${item.section}</a>
              <span class="badge">${escapeHtml(getLocalizedParvaName(item.parva))}</span>
            </div>
            <p
              class="translation-text"
              ${needsTrans ? `data-auto-translate="1" data-src-lang="${escapeHtml(excerpt.lang)}" data-cache-key="srch-${item.id}" data-orig-text="${escapeHtml(snippet)}"` : ''}
            >${highlightQuery(snippet, currentQuery)}</p>
            <div class="verse-card-actions">
              <a href="#/parva/${item.parva}" class="pref-help">${escapeHtml(t('parvaLabel'))} ${item.parva}</a>
              <a href="#/section/${item.parva}/${item.section}" class="btn btn-secondary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
            </div>
          </article>
        `;
      })
      .join('');

    disconnectObs = observeAutoTranslations(resultsGrid, activeLang, autoTrans);
    ctx.refreshIcons();
  }

  let timer = null;
  inputEl?.addEventListener('input', (e) => { currentQuery = e.target.value; clearTimeout(timer); timer = setTimeout(runSearch, 140); });

  voiceBtn?.addEventListener('click', () => {
    startVoiceSearch(getActiveLangMeta()?.speech || 'en-IN', {
      onStart: () => { voiceBtn.classList.add('mic-listening'); ctx.showToast('Listening...', 'info'); },
      onResult: (tr) => { inputEl.value = tr; currentQuery = tr; runSearch(); },
      onError: (err) => ctx.showToast(String(err), 'error'),
      onEnd: () => voiceBtn.classList.remove('mic-listening')
    });
  });

  parvaSelect?.addEventListener('change', (e) => { parvaFilter = e.target.value; runSearch(); });
  concBars?.addEventListener('click', (e) => {
    const bar = e.target.closest('[data-conc-p]');
    if (!bar) return;
    triggerHaptic(8);
    parvaFilter = bar.dataset.concP;
    parvaSelect.value = parvaFilter;
    runSearch();
  });
  concClear?.addEventListener('click', () => { parvaFilter = 'all'; parvaSelect.value = 'all'; runSearch(); });
  container.querySelector('#search-sync-btn')?.addEventListener('click', async () => { await ctx.triggerVaultSync(); renderSearchView(container, queryParams, ctx); });

  await runSearch();
  ctx.refreshIcons();
  return () => disconnectObs();
}
