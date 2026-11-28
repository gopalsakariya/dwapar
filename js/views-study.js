/**
 * views-study.js (Mahabharata Enterprise v1.2 — Gita Press Shloka-Above + Meaning-Below Studio)
 * Renders Section Study Studio (#/section/:p/:s), Personal Open Library (#/library),
 * and 18-Parva Analytics & 365-Day Heatmap (#/analytics).
 */

import {
  addHighlight,
  deleteHighlight,
  getAllCachedSections,
  getAllHighlights,
  getAllNotes,
  getBookmarks,
  getByokApiKey,
  getHighlightsForSection,
  getLocalDateKey,
  getNote,
  getParvaMeta,
  getParvaProgressMap,
  getParvas,
  getPrimaryExcerpt,
  getReadingHistory,
  getSanskritAdhyaya,
  getSavedGiscusRepo,
  getSection,
  getSectionVerseBookmarkSet,
  removeBookmarkById,
  getSrsCard,
  getStudyHeatmapData,
  getSyncedParvasSet,
  getTodayStudyStats,
  getVaultStats,
  isBookmarked,
  recordSectionRead,
  saveNote,
  toggleBookmark
} from './data-engine.js';

import {
  audioEngine,
  escapeHtml,
  getAdjacentSections,
  truncateText
} from './features-engine.js';

import {
  TARGET_LANGUAGES,
  askMahabharataScholar,
  encodeSharedCollection,
  enrollSectionInSrs,
  exportAnkiFlashcardsCsv,
  exportObsidianMarkdownZip,
  translateSectionOnDemand,
  transliterateSanskrit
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
  estimateSectionReadMinutes,
  getRelatedSectionRefs,
  mountGiscusWidget,
  openUnicodePrintBooklet,
  renderSafeMarkdown,
  triggerHaptic
} from './v3-native.js';

function renderInteractiveSanskritHtml(devanagariText = '', targetScript = 'devanagari', maxLines = 0) {
  let lines = String(devanagariText || '').split('\n');
  if (maxLines > 0 && lines.length > maxLines) lines = lines.slice(0, maxLines);

  return lines
    .map((line) =>
      line
        .split(/(\s+)/)
        .map((token) => {
          if (!token || /^\s+$/.test(token)) return token;
          const display = transliterateSanskrit(token, targetScript);
          if (/^[|।॥\d०-९.\-()]+$/.test(token)) return escapeHtml(display);
          return `<button type="button" class="slok-word-btn" data-word-dev="${escapeHtml(token)}" title="${escapeHtml(t('tapWordHint'))}">${escapeHtml(display)}</button>`;
        })
        .join('')
    )
    .join('\n');
}

/* ==========================================================================
   1. Section Study Studio View (#/section/:p/:s) — Gita Press Book Layout
   ========================================================================== */
export async function renderSectionView(container, parvaNum, sectionNum, ctx) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const s = Math.max(1, Number(sectionNum) || 1);
  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;

  container.innerHTML = `
    <div class="container">
      <div class="boot-skeleton">
        <div class="skeleton-line lg"></div>
        <div class="skeleton-card" style="height:240px;margin-bottom:1rem;"></div>
        <div class="skeleton-card" style="height:220px;"></div>
      </div>
    </div>
  `;

  try {
    const [
      secObj,
      pMeta,
      fallbackSanskrit,
      adjacent,
      savedBookmark,
      verseBookmarkSet,
      savedNote,
      existingSrs,
      savedByok,
      secHighlights,
      giscusRepo
    ] = await Promise.all([
      getSection(p, s),
      getParvaMeta(p),
      getSanskritAdhyaya(p, s).catch(() => null),
      getAdjacentSections(p, s),
      isBookmarked(p, s),
      getSectionVerseBookmarkSet(p, s),
      getNote(p, s),
      getSrsCard(p, s),
      getByokApiKey(),
      getHighlightsForSection(p, s),
      getSavedGiscusRepo()
    ]);

    const dailyGoal = Number(ctx.prefs.dailyGoal) || 3;
    const beforeStats = await getTodayStudyStats(dailyGoal).catch(() => ({ todayCount: 0, dailyGoal }));
    await recordSectionRead(p, secObj.section);
    const afterStats = await getTodayStudyStats(dailyGoal).catch(() => ({ todayCount: 0, dailyGoal }));
    if (beforeStats.todayCount < dailyGoal && afterStats.todayCount >= dailyGoal) {
      celebrateMilestone();
      ctx.showToast(`Daily study goal reached (${afterStats.todayCount}/${dailyGoal})!`, 'success');
    }

    ctx.updateVaultBadge();

    const { prev, next } = adjacent;
    const totalSections = pMeta.sections_count || secObj.section;
    const pDisplayName = getLocalizedParvaName(p, pMeta);

    const alignedVerses = Array.isArray(secObj.verses) ? secObj.verses : [];
    const hasGitaPressVerses = alignedVerses.length > 0;
    const primaryExcerpt = getPrimaryExcerpt(secObj, activeLang);

    // Aligned opening Sanskrit shloka for Hero card & Zen/Poster (matches chapter 100%)
    const alignedSanskritList = alignedVerses.map((v) => v.s).filter(Boolean);
    const saPreview = alignedSanskritList.length > 0
      ? alignedSanskritList.slice(0, 2).join('\n')
      : (fallbackSanskrit?.sanskrit ? fallbackSanskrit.sanskrit.split('\n').slice(0, 4).join('\n') : '');
    const fullSanskritText = alignedSanskritList.length > 0
      ? alignedSanskritList.join('\n\n')
      : (fallbackSanskrit?.sanskrit || '');

    const useNativeSubp = activeLang === 'hi' && Boolean(secObj.subparva_hi);
    const displaySubparva = useNativeSubp ? secObj.subparva_hi : secObj.subparva;
    const readMinutes = hasGitaPressVerses
      ? Math.max(2, Math.round(alignedVerses.length * 0.35))
      : estimateSectionReadMinutes(secObj.paragraphs.length);

    audioEngine.setNavigationHandlers({
      onPrev: prev ? () => ctx.navigate(`#/section/${prev.parva}/${prev.section}`) : null,
      onNext: next ? () => ctx.navigate(`#/section/${next.parva}/${next.section}`) : null
    });

    let bookmarked = savedBookmark;
    let inSrs = Boolean(existingSrs);
    let notePreviewMode = false;
    let currentHighlights = secHighlights;
    let viewMode = hasGitaPressVerses ? 'gitapress' : 'prose';
    let memorizeBlur = false;
    const jumpVerseMatch = window.location.hash.match(/[?&]v=(\d+)/);
    const jumpVerseNum = jumpVerseMatch ? Number(jumpVerseMatch[1]) : 0;
    let focusMode = false;
    let teleTimer = null;
    let teleSpeed = 1.0;
    let disconnectObs = () => {};

    function stopTeleprompter() {
      if (teleTimer) { clearInterval(teleTimer); teleTimer = null; }
      const btn = container.querySelector('#tele-toggle-btn');
      if (btn) btn.textContent = t('btnStart');
    }

    function buildReaderContentHtml() {
      if ((viewMode === 'gitapress' || viewMode === 'bilingual') && hasGitaPressVerses) {
        const blocks = alignedVerses
          .map((v, idx) => {
            const vNum = idx + 1;
            const hasSa = Boolean(v.s && v.s.trim());
            const isHi = activeLang === 'hi';
            const isEn = activeLang === 'en';
            const meaningText = isHi ? (v.h || v.e || '') : (v.e || v.h || '');
            const srcLang = isHi ? (v.h ? 'hi' : 'en') : (v.e ? 'en' : 'hi');
            const needsTrans = Boolean(meaningText && autoTrans && srcLang !== activeLang);
            const jumpCls = jumpVerseNum === vNum ? ' verse-highlight-jump' : '';
            const blurStyle = memorizeBlur ? 'filter:blur(6px);cursor:pointer;user-select:none;' : '';

            if (!hasSa) {
              if (!meaningText) return '';
              return `
                <div class="gp-prose-note" id="v-${vNum}">
                  <div class="btn-row" data-trans-status style="margin-bottom:0.3rem;gap:0.45rem;"></div>
                  <p ${needsTrans ? `data-auto-translate="1" data-src-lang="${srcLang}" data-cache-key="gpv-${secObj.id}-${idx}" data-orig-text="${escapeHtml(meaningText)}"` : ''}>${escapeHtml(meaningText)}</p>
                </div>
              `;
            }

            return `
              <div class="gp-verse-block${jumpCls}" id="v-${vNum}" data-v-idx="${idx}">
                <div class="gp-verse-head">
                  <span class="mono-badge">§ ${p}.${secObj.section}.${vNum}</span>
                  <div class="gp-verse-actions">
                    <button type="button" class="wiki-link-btn ${verseBookmarkSet.has(vNum) ? 'active' : ''}" data-v-bm="${idx}" style="${verseBookmarkSet.has(vNum) ? 'color:var(--accent);font-weight:700;' : ''}" title="${escapeHtml(t('btnBookmark'))}">${verseBookmarkSet.has(vNum) ? `★ ${escapeHtml(t('btnBookmarked'))}` : `☆ ${escapeHtml(t('btnBookmark'))}`}</button>
                    <button type="button" class="wiki-link-btn" data-v-link="${vNum}" title="Copy direct shloka link">#${vNum}</button>
                    <button type="button" class="wiki-link-btn" data-v-copy="${idx}">${escapeHtml(t('btnCopy'))}</button>
                    <button type="button" class="wiki-link-btn" data-v-poster="${idx}">${escapeHtml(t('btnPoster'))}</button>
                  </div>
                </div>
                ${
                  ctx.prefs.showSanskrit
                    ? `<div class="gp-verse-sa">${renderInteractiveSanskritHtml(v.s, ctx.prefs.script)}</div>`
                    : ''
                }
                ${
                  viewMode === 'bilingual'
                    ? `
                      <div class="bilingual-split">
                        <div class="bilingual-col">
                          <div class="bilingual-col-tag">शुद्ध हिन्दी (Gita Press)</div>
                          <p class="gp-verse-meaning" data-v-blur-target style="${blurStyle}">${escapeHtml(v.h || '—')}</p>
                        </div>
                        <div class="bilingual-col">
                          <div class="bilingual-col-tag">English (Aligned)</div>
                          <p class="gp-verse-meaning" data-v-blur-target style="${blurStyle}">${escapeHtml(v.e || '—')}</p>
                        </div>
                      </div>
                    `
                    : meaningText
                      ? `
                        <div class="btn-row" data-trans-status style="margin-bottom:0.35rem;gap:0.45rem;"></div>
                        <p
                          class="gp-verse-meaning"
                          data-v-blur-target
                          style="${blurStyle}"
                          ${needsTrans ? `data-auto-translate="1" data-src-lang="${srcLang}" data-cache-key="gpv-${secObj.id}-${idx}" data-orig-text="${escapeHtml(meaningText)}"` : ''}
                        >${escapeHtml(meaningText)}</p>
                      `
                      : ''
                }
              </div>
            `;
          })
          .filter(Boolean)
          .join('');

        return `<div class="gp-verse-list">${blocks}</div>`;
      }

      // Continuous Prose View
      const useNativeHindi = activeLang === 'hi' && Array.isArray(secObj.paragraphs_hi) && secObj.paragraphs_hi.length > 0;
      const displayParagraphs = useNativeHindi ? secObj.paragraphs_hi : (secObj.paragraphs || []);
      return `
        <div class="section-prose">
          ${displayParagraphs
            .map(
              (para, idx) => `
                <div class="commentary-block" style="margin-bottom:0.9rem;">
                  <div class="btn-row" data-trans-status style="margin-bottom:0.35rem;gap:0.45rem;"></div>
                  <p
                    ${!useNativeHindi && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="secp-${secObj.id}-${idx}" data-orig-text="${escapeHtml(para)}"` : ''}
                  >${escapeHtml(para)}</p>
                </div>
              `
            )
            .join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="container">
        <div class="stepper-bar">
          ${
            prev
              ? `<a href="#/section/${prev.parva}/${prev.section}" class="btn btn-secondary btn-sm" id="nav-prev-verse"><i data-lucide="arrow-left"></i><span>MBH ${prev.parva}.${prev.section}</span></a>`
              : `<span class="btn btn-ghost btn-sm" style="opacity:0.4;pointer-events:none;">${escapeHtml(t('startLabel'))}</span>`
          }

          <div class="breadcrumb" style="margin:0;">
            <a href="#/">${escapeHtml(t('homeBreadcrumb'))}</a>
            <span>/</span>
            <a href="#/parva/${p}">${escapeHtml(pDisplayName)}</a>
            <span>/</span>
            <strong>${escapeHtml(t('sectionLabel'))} ${secObj.section}</strong>
          </div>

          ${
            next
              ? `<a href="#/section/${next.parva}/${next.section}" class="btn btn-secondary btn-sm" id="nav-next-verse"><span>MBH ${next.parva}.${next.section}</span><i data-lucide="arrow-right"></i></a>`
              : `<span class="btn btn-ghost btn-sm" style="opacity:0.4;pointer-events:none;">${escapeHtml(t('endLabel'))}</span>`
          }
        </div>

        <div class="study-layout">
          <div>
            <!-- Section Hero Card -->
            <section class="shloka-hero" id="section-swipe-surface">
              <div class="btn-row" style="justify-content:center;">
                <span class="badge badge-accent">${escapeHtml(pDisplayName)} · ${escapeHtml(t('sectionLabel'))} ${secObj.section}</span>
                ${displaySubparva ? `<span class="badge" ${!useNativeSubp && autoTrans && activeLang !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="subp-${secObj.id}" data-orig-text="${escapeHtml(secObj.subparva)}"` : ''}>${escapeHtml(displaySubparva)}</span>` : ''}
                ${hasGitaPressVerses && activeLang === 'hi' ? `<span class="badge badge-accent">मूल संस्कृत + शुद्ध हिन्दी</span>` : ''}
                <span class="mono-badge">~${readMinutes} ${escapeHtml(t('minRead'))}</span>
              </div>

              ${
                ctx.prefs.showSanskrit && saPreview
                  ? `<div class="sanskrit-text" id="hero-sanskrit-box" style="margin-top:0.85rem;">${renderInteractiveSanskritHtml(saPreview, ctx.prefs.script, 6)}</div>
                     <p class="pref-help" style="margin-top:-0.35rem;margin-bottom:0.75rem;">${escapeHtml(t('tapWordHint'))}</p>`
                  : `<h1 style="font-size:clamp(1.35rem,3.6vw,1.9rem);margin:0.85rem 0 0.5rem;">${escapeHtml(pDisplayName)} — ${escapeHtml(t('sectionLabel'))} ${secObj.section}</h1>`
              }

              ${
                ctx.prefs.showSheet && Array.isArray(secObj.sheet?.tags) && secObj.sheet.tags.length
                  ? `<div class="chip-group" style="justify-content:center;margin-top:0.65rem;">${secObj.sheet.tags.map((tag) => `<span class="badge badge-accent">#${escapeHtml(tag)}</span>`).join('')}</div>`
                  : ''
              }

              <!-- Audio Dock -->
              <div class="audio-dock">
                <button type="button" class="btn btn-primary btn-sm" id="audio-play-both"><i data-lucide="play"></i><span>${escapeHtml(t('btnReciteBoth'))}</span></button>
                ${saPreview ? `<button type="button" class="btn btn-secondary btn-sm" id="audio-play-slok"><i data-lucide="volume-2"></i><span>${escapeHtml(t('btnSanskritAudio'))}</span></button>` : ''}
                <button type="button" class="btn btn-ghost btn-sm ${audioEngine.loop ? 'active' : ''}" id="audio-loop-btn"><i data-lucide="repeat"></i><span>${escapeHtml(t('btnLoop'))}</span></button>
                <button type="button" class="btn btn-ghost btn-sm" id="audio-stop-btn" disabled><i data-lucide="square"></i><span>${escapeHtml(t('btnStop'))}</span></button>
                <select id="audio-rate-select" class="select-input" style="width:auto;min-height:36px;padding:0.32rem 0.6rem;font-size:0.8rem;" aria-label="Playback Speed">
                  <option value="0.75">0.75x</option>
                  <option value="0.95" selected>1.0x</option>
                  <option value="1.15">1.15x</option>
                  <option value="1.4">1.4x</option>
                </select>
              </div>

              <!-- Quick Study Actions -->
              <div class="btn-row" style="justify-content:center;margin-top:0.95rem;">
                <button type="button" class="btn btn-ghost btn-sm ${bookmarked ? 'active' : ''}" id="study-bookmark-btn">
                  <i data-lucide="bookmark"></i><span>${escapeHtml(bookmarked ? t('btnBookmarked') : t('btnBookmark'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm ${inSrs ? 'active' : ''}" id="study-srs-btn">
                  <i data-lucide="layers"></i><span>${escapeHtml(inSrs ? t('btnInFlashcards') : t('btnAddFlashcard'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm" id="study-focus-btn">
                  <i data-lucide="book-open-text"></i><span>${escapeHtml(t('parayanaMode'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm" id="study-zen-btn">
                  <i data-lucide="maximize-2"></i><span>${escapeHtml(t('btnZenMode'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm" id="study-poster-btn">
                  <i data-lucide="image"></i><span>${escapeHtml(t('btnPoster'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm" id="study-copy-btn">
                  <i data-lucide="copy"></i><span>${escapeHtml(t('btnCopy'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm" id="study-share-btn">
                  <i data-lucide="share-2"></i><span>${escapeHtml(t('btnShare'))}</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm desktop-only" id="study-pdf-btn">
                  <i data-lucide="file-text"></i><span>${escapeHtml(t('btnPdfBooklet'))}</span>
                </button>
              </div>
            </section>

            <!-- Collapsible Pure Sanskrit-Only Parayana Box -->
            ${
              ctx.prefs.showSanskrit && fullSanskritText
                ? `
                  <details class="advanced-accordion" style="margin-bottom:1.1rem;">
                    <summary>
                      <span>${escapeHtml(t('sanskritPanelTitle'))} (${alignedSanskritList.length || fullSanskritText.split('\n').length} ${activeLang === 'hi' ? 'श्लोक' : 'verses'})</span>
                      <i data-lucide="chevron-down" style="width:16px;height:16px;"></i>
                    </summary>
                    <div class="advanced-accordion-body">
                      <p class="pref-help" style="margin-bottom:0.65rem;">${escapeHtml(t('sanskritPanelSub'))}</p>
                      <div class="sanskrit-text" id="full-sanskrit-box" style="text-align:left;font-size:clamp(1.02rem,2.6vw,1.24rem);line-height:1.95;">${renderInteractiveSanskritHtml(fullSanskritText, ctx.prefs.script)}</div>
                    </div>
                  </details>
                `
                : ''
            }

            <!-- Mode Toggle (Shloka + Meaning vs Prose) & Multi-Color Highlight Bar -->
            <div class="toolbar-bar">
              <div class="chip-group" id="reader-mode-chips">
                ${
                  hasGitaPressVerses
                    ? `
                      <button type="button" class="chip active" data-reader-mode="gitapress">
                        ${activeLang === 'hi' ? 'श्लोक + अर्थ (गीताप्रेस शैली)' : 'Shloka + Meaning (Book Style)'}
                      </button>
                      <button type="button" class="chip" data-reader-mode="bilingual">
                        ${activeLang === 'hi' ? 'द्विभाषी (संस्कृत + हिन्दी + EN)' : 'Split Bilingual (SA + HI + EN)'}
                      </button>
                      <button type="button" class="chip" data-reader-mode="prose">
                        ${activeLang === 'hi' ? 'निरंतर पाठ' : 'Continuous Prose'}
                      </button>
                      <button type="button" class="chip" id="memorize-blur-chip">
                        ${activeLang === 'hi' ? 'कण्ठस्थ अभ्यास' : 'Memorize Blur'}
                      </button>
                    `
                    : `<strong>${escapeHtml(t('translationExposition'))}</strong>`
                }
              </div>
              <div class="hl-toolbar">
                <span class="pref-help" style="font-size:0.72rem;">${escapeHtml(t('highlightLabel'))}</span>
                <button type="button" class="hl-dot gold" data-save-hl="gold" aria-label="Save Gold Highlight"></button>
                <button type="button" class="hl-dot blue" data-save-hl="blue" aria-label="Save Blue Highlight"></button>
                <button type="button" class="hl-dot green" data-save-hl="green" aria-label="Save Green Highlight"></button>
              </div>
            </div>

            <!-- Main Reading Card: Gita Press Shloka Above + Meaning Below -->
            <article class="commentary-card" id="section-prose-card">
              <div id="section-prose-body">${buildReaderContentHtml()}</div>

              ${
                ctx.prefs.showSheet && secObj.sheet && (secObj.sheet.notes || secObj.sheet.custom_hi || secObj.sheet.custom_en)
                  ? `
                    <div class="vault-box" style="margin-top:1rem;border-color:var(--accent-border);">
                      <strong style="display:block;margin-bottom:0.35rem;">Custom Study Sheet</strong>
                      ${secObj.sheet.custom_hi ? `<p>${escapeHtml(secObj.sheet.custom_hi)}</p>` : ''}
                      ${secObj.sheet.custom_en ? `<p>${escapeHtml(secObj.sheet.custom_en)}</p>` : ''}
                      ${secObj.sheet.notes ? `<p class="pref-help">${escapeHtml(secObj.sheet.notes)}</p>` : ''}
                    </div>
                  `
                  : ''
              }
            </article>

            <!-- Related Sections -->
            <section class="commentary-card" style="margin-top:1.15rem;">
              <strong style="font-size:0.95rem;">${escapeHtml(t('relatedSectionsTitle'))}</strong>
              <p class="pref-help">${escapeHtml(t('relatedSectionsSub'))}</p>
              <div class="related-grid">
                ${getRelatedSectionRefs(p, secObj.section)
                  .map((ref) => {
                    const [rp, rs] = ref.split('.');
                    return `
                      <a href="#/section/${rp}/${rs}" class="related-card">
                        <span class="verse-ref" style="width:max-content;">MBH ${ref}</span>
                        <span class="pref-help">${escapeHtml(getLocalizedParvaName(rp))} · ${escapeHtml(t('sectionLabel'))} ${rs}</span>
                      </a>
                    `;
                  })
                  .join('')}
              </div>
            </section>

            <!-- Optional Community Q&A -->
            <section class="commentary-card" style="margin-top:1.15rem;">
              <div class="pref-row-between" style="flex-wrap:wrap;gap:0.6rem;">
                <div>
                  <strong style="font-size:0.95rem;">${escapeHtml(t('communityQaTitle'))}</strong>
                  <p class="pref-help">${giscusRepo ? `<code>${escapeHtml(giscusRepo)}</code>` : escapeHtml(t('communityQaConfigHint'))}</p>
                </div>
                ${
                  giscusRepo
                    ? `<button type="button" class="btn btn-secondary btn-sm" id="load-giscus-btn">${escapeHtml(t('loadDiscussions'))}</button>`
                    : `<button type="button" class="btn btn-ghost btn-sm" id="config-giscus-btn">${escapeHtml(t('configureInSettings'))}</button>`
                }
              </div>
              <div id="giscus-mount" style="margin-top:0.85rem;"></div>
            </section>
          </div>

          <!-- Independently Scrollable Study Sidebar -->
          <aside class="study-sidebar">
            <div class="panel-card" style="padding:1.15rem;" id="sec-highlights-box" ${currentHighlights.length ? '' : 'hidden'}>
              <div class="pref-row-between" style="margin-bottom:0.55rem;">
                <strong style="font-size:0.92rem;">${escapeHtml(t('savedHighlights'))} (${currentHighlights.length})</strong>
                <a href="#/library" class="pref-help" style="color:var(--accent);">${escapeHtml(t('allArrow'))}</a>
              </div>
              <div id="sec-highlights-list" style="display:flex;flex-direction:column;gap:0.5rem;"></div>
            </div>

            <div class="pro-widget-box">
              <div class="pref-row-between">
                <strong style="font-size:0.92rem;">${escapeHtml(t('translatorWidgetTitle'))}</strong>
                <span class="badge">${escapeHtml(t('languages100Badge'))}</span>
              </div>
              <p class="pref-help">${escapeHtml(t('translatorWidgetSub'))}</p>
              <div class="btn-row">
                <select id="translate-lang-select" class="select-input" style="flex:1;min-width:130px;">
                  ${TARGET_LANGUAGES.map((l) => `<option value="${l.code}">${escapeHtml(l.label)}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-secondary btn-sm" id="translate-run-btn"><i data-lucide="languages"></i><span>${escapeHtml(t('btnTranslate'))}</span></button>
              </div>
              <div id="translate-output" class="ai-answer-box" hidden></div>
            </div>

            <div class="pro-widget-box">
              <div class="pref-row-between">
                <strong style="font-size:0.92rem;">${escapeHtml(t('scholarWidgetTitle'))}</strong>
                <span class="mono-badge">${savedByok ? 'ACTIVE' : 'OPTIONAL'}</span>
              </div>
              <p class="pref-help">${escapeHtml(t('scholarWidgetSub'))}</p>
              <div class="btn-row">
                <input type="text" id="socratic-question-input" class="text-input" placeholder="${escapeHtml(t('scholarPlaceholder'))}">
                <button type="button" class="btn btn-primary btn-sm full" id="socratic-ask-btn">
                  <i data-lucide="sparkles"></i>
                  <span>${escapeHtml(savedByok ? t('scholarAskBtn') : t('scholarConfigBtn'))}</span>
                </button>
              </div>
              <div id="socratic-answer-box" class="ai-answer-box" hidden></div>
            </div>

            <div class="panel-card" style="padding:1.2rem;">
              <div class="pref-row-between" style="margin-bottom:0.6rem;">
                <strong style="font-size:0.95rem;">${escapeHtml(t('notesWidgetTitle'))}</strong>
                <button type="button" class="wiki-link-btn" id="toggle-note-preview">${escapeHtml(t('mdPreview'))}</button>
              </div>
              <textarea id="study-note-input" class="textarea-input" placeholder="${escapeHtml(t('notePlaceholder'))}">${escapeHtml(savedNote?.content || '')}</textarea>
              <div id="study-note-preview" class="md-preview" hidden></div>
              <div class="pref-row-between" style="margin-top:0.65rem;">
                <div class="btn-row">
                  <button type="button" class="btn btn-primary btn-sm" id="save-note-btn"><i data-lucide="save"></i><span>${escapeHtml(t('btnSaveNote'))}</span></button>
                  <button type="button" class="btn btn-ghost btn-sm" id="clear-note-btn">${escapeHtml(t('btnClear'))}</button>
                </div>
                <span class="pref-help" id="note-status">${escapeHtml(savedNote ? t('noteSaved') : t('noteEmpty'))}</span>
              </div>
            </div>

            <div class="panel-card" style="padding:1.2rem;">
              <div class="pref-row-between" style="margin-bottom:0.75rem;">
                <strong style="font-size:0.95rem;">${escapeHtml(pDisplayName)} · ${escapeHtml(t('quickJumpTitle'))}</strong>
                <span class="mono-badge">${totalSections}</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:0.35rem;max-height:220px;overflow-y:auto;">
                ${Array.from({ length: totalSections }, (_, idx) => {
                  const num = idx + 1;
                  return `<a href="#/section/${p}/${num}" class="chip ${num === secObj.section ? 'active' : ''}" style="justify-content:center;padding:0.28rem 0;border-radius:6px;">${num}</a>`;
                }).join('')}
              </div>
            </div>
          </aside>
        </div>

        <div class="teleprompter-dock" id="teleprompter-dock" hidden>
          <span class="mono-badge">${escapeHtml(t('autoScroll'))}</span>
          <button type="button" class="btn btn-primary btn-sm" id="tele-toggle-btn">${escapeHtml(t('btnStart'))}</button>
          <button type="button" class="chip" data-tele-speed="0.6">Slow</button>
          <button type="button" class="chip active" data-tele-speed="1.1">Med</button>
          <button type="button" class="chip" data-tele-speed="2.0">Fast</button>
        </div>
      </div>
    `;

    disconnectObs = observeAutoTranslations(container, activeLang, autoTrans);

    // Switch between Gita Press Book Layout & Continuous Prose
    const proseBodyEl = container.querySelector('#section-prose-body');
    container.querySelector('#reader-mode-chips')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-reader-mode]');
      if (!btn) return;
      triggerHaptic(8);
      viewMode = btn.dataset.readerMode;
      container.querySelectorAll('#reader-mode-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
      disconnectObs();
      proseBodyEl.innerHTML = buildReaderContentHtml();
      disconnectObs = observeAutoTranslations(proseBodyEl, activeLang, autoTrans);
    });

    // Tap any Sanskrit word in Hero, Gita Press Shlokas, or Full Sanskrit Box -> Dictionary
    const bindWordTap = (el) => {
      el?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-word-dev]');
        if (btn) { triggerHaptic(8); ctx.openWordLookup(btn.dataset.wordDev); }
      });
    };
    bindWordTap(container.querySelector('#hero-sanskrit-box'));
    bindWordTap(container.querySelector('#full-sanskrit-box'));
    bindWordTap(proseBodyEl);

    // Kanthastha Memorize Blur Toggle & Tap-to-Reveal
    container.querySelector('#memorize-blur-chip')?.addEventListener('click', (e) => {
      memorizeBlur = !memorizeBlur;
      triggerHaptic(8);
      e.currentTarget?.classList.toggle('active', memorizeBlur);
      proseBodyEl.innerHTML = buildReaderContentHtml();
      disconnectObs();
      disconnectObs = observeAutoTranslations(proseBodyEl, activeLang, autoTrans);
    });

    // Per-Shloka Deep Link (#vN), Copy, Poster & Reveal Actions
    proseBodyEl?.addEventListener('click', async (e) => {
      const blurEl = e.target.closest('[data-v-blur-target]');
      if (blurEl && blurEl.style.filter) {
        blurEl.style.filter = '';
        blurEl.style.userSelect = 'text';
        return;
      }
      const bmBtn = e.target.closest('[data-v-bm]');
      if (bmBtn) {
        const idx = Number(bmBtn.dataset.vBm);
        const v = alignedVerses[idx];
        if (!v) return;
        const vNum = idx + 1;
        const meaning = activeLang === 'hi' ? (v.h || v.e || '') : (v.e || v.h || '');
        const saved = await toggleBookmark(p, secObj.section, pDisplayName, { verse: vNum, sanskrit: v.s || '', meaning });
        triggerHaptic(14);
        if (saved) verseBookmarkSet.add(vNum);
        else verseBookmarkSet.delete(vNum);
        bmBtn.classList.toggle('active', saved);
        bmBtn.style.color = saved ? 'var(--accent)' : '';
        bmBtn.style.fontWeight = saved ? '700' : '';
        bmBtn.textContent = saved ? `★ ${t('btnBookmarked')}` : `☆ ${t('btnBookmark')}`;
        ctx.showToast(saved ? `${t('btnBookmarked')}: MBH ${p}.${secObj.section}.${vNum}` : `Removed MBH ${p}.${secObj.section}.${vNum}`, 'success');
        return;
      }
      const linkBtn = e.target.closest('[data-v-link]');
      if (linkBtn) {
        const vNum = linkBtn.dataset.vLink;
        const url = `${window.location.origin}${window.location.pathname}#/section/${p}/${secObj.section}?v=${vNum}`;
        await navigator.clipboard.writeText(url);
        triggerHaptic(10);
        ctx.showToast(`Copied shloka link MBH ${p}.${secObj.section}.${vNum}`, 'success');
        return;
      }
      const copyBtn = e.target.closest('[data-v-copy]');
      if (copyBtn) {
        const v = alignedVerses[Number(copyBtn.dataset.vCopy)];
        if (!v) return;
        const meaning = activeLang === 'hi' ? (v.h || v.e || '') : (v.e || v.h || '');
        const sa = v.s ? `${transliterateSanskrit(v.s, ctx.prefs.script)}\n\n` : '';
        await navigator.clipboard.writeText(`${pDisplayName} ${secObj.section}\n\n${sa}${meaning}`);
        triggerHaptic(10);
        ctx.showToast('Shloka copied!', 'success');
        return;
      }
      const posterBtn = e.target.closest('[data-v-poster]');
      if (posterBtn) {
        const v = alignedVerses[Number(posterBtn.dataset.vPoster)];
        if (!v) return;
        const meaning = activeLang === 'hi' ? (v.h || v.e || '') : (v.e || v.h || '');
        ctx.openPosterStudio(secObj, pDisplayName, v.s || '', meaning);
      }
    });

    if (jumpVerseNum > 0) {
      setTimeout(() => {
        container.querySelector(`#v-${jumpVerseNum}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }

    async function getLocalizedExcerptText() {
      const firstMeaning = proseBodyEl?.querySelector('.gp-verse-meaning, p');
      if (firstMeaning && firstMeaning.textContent.trim()) return firstMeaning.textContent.trim();
      if (autoTrans && primaryExcerpt.lang !== activeLang) {
        const tr = await translateContent(primaryExcerpt.text.slice(0, 500), primaryExcerpt.lang, activeLang, `secp-${secObj.id}-0`).catch(() => null);
        if (tr?.text) return tr.text;
      }
      return primaryExcerpt.text;
    }

    function renderHighlightsList() {
      const box = container.querySelector('#sec-highlights-box');
      const list = container.querySelector('#sec-highlights-list');
      if (!box || !list) return;
      box.hidden = currentHighlights.length === 0;
      box.querySelector('strong').textContent = `${t('savedHighlights')} (${currentHighlights.length})`;
      list.innerHTML = currentHighlights
        .map((hl) => `
          <div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:flex-start;font-size:0.84rem;">
            <div><mark class="hl-${escapeHtml(hl.color)}">${escapeHtml(hl.text)}</mark></div>
            <button type="button" class="icon-btn sm" data-del-hl="${hl.id}"><i data-lucide="x"></i></button>
          </div>
        `)
        .join('');
      ctx.refreshIcons();
    }
    renderHighlightsList();

    container.querySelector('#sec-highlights-list')?.addEventListener('click', async (e) => {
      const del = e.target.closest('[data-del-hl]');
      if (!del) return;
      await deleteHighlight(Number(del.dataset.delHl));
      currentHighlights = await getHighlightsForSection(p, secObj.section);
      renderHighlightsList();
      ctx.showToast('Highlight removed', 'info');
    });

    container.querySelectorAll('[data-save-hl]').forEach((dotBtn) => {
      dotBtn.addEventListener('click', async () => {
        const color = dotBtn.dataset.saveHl;
        const selected = window.getSelection()?.toString().trim() || '';
        const text = selected || (await getLocalizedExcerptText());
        if (!text) return;
        await addHighlight(p, secObj.section, `${pDisplayName} ${secObj.section}`, text, color);
        triggerHaptic(14);
        currentHighlights = await getHighlightsForSection(p, secObj.section);
        renderHighlightsList();
        window.getSelection()?.removeAllRanges();
        ctx.showToast(`Saved ${color} highlight`, 'success');
      });
    });

    // Swipe Left/Right on Mobile
    const swipeSurface = container.querySelector('#section-swipe-surface');
    let sx = 0, sy = 0;
    swipeSurface?.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    swipeSurface?.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 78 && Math.abs(dy) < 55) {
        if (dx < 0 && next) { triggerHaptic(12); ctx.navigate(`#/section/${next.parva}/${next.section}`); }
        else if (dx > 0 && prev) { triggerHaptic(12); ctx.navigate(`#/section/${prev.parva}/${prev.section}`); }
      }
    }, { passive: true });

    // Focus Reading + Auto-Scroll Teleprompter
    const teleDock = container.querySelector('#teleprompter-dock');
    container.querySelector('#study-focus-btn')?.addEventListener('click', (e) => {
      focusMode = !focusMode;
      triggerHaptic(10);
      const lbl = e.currentTarget?.querySelector('span');
      if (lbl) lbl.textContent = focusMode ? t('cardGridMode') : t('parayanaMode');
      teleDock.hidden = !focusMode;
      if (!focusMode) stopTeleprompter();
    });
    container.querySelector('#tele-toggle-btn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      if (teleTimer) stopTeleprompter();
      else {
        if (btn) btn.textContent = t('btnStop');
        teleTimer = setInterval(() => window.scrollBy({ top: teleSpeed, behavior: 'auto' }), 30);
      }
    });
    teleDock?.querySelectorAll('[data-tele-speed]').forEach((chip) => {
      chip.addEventListener('click', () => {
        teleSpeed = Number(chip.dataset.teleSpeed) || 1.0;
        teleDock.querySelectorAll('[data-tele-speed]').forEach((c) => c.classList.toggle('active', c === chip));
      });
    });

    // Audio Controls
    const stopBtn = container.querySelector('#audio-stop-btn');
    const loopBtn = container.querySelector('#audio-loop-btn');
    const unsubAudio = audioEngine.subscribe((st) => {
      if (stopBtn) stopBtn.disabled = !st.playing;
      if (loopBtn && typeof st.loop === 'boolean') loopBtn.classList.toggle('active', st.loop);
    });

    container.querySelector('#audio-play-both')?.addEventListener('click', async () => {
      triggerHaptic(10);
      const text = await getLocalizedExcerptText();
      audioEngine.playSection(secObj, { mode: 'both', sanskritSnippet: saPreview, overrideText: text, overrideLang: activeLang, parvaName: pDisplayName });
    });
    container.querySelector('#audio-play-slok')?.addEventListener('click', () => {
      triggerHaptic(10);
      audioEngine.playSection(secObj, { mode: 'sanskrit', sanskritSnippet: saPreview, parvaName: pDisplayName });
    });
    loopBtn?.addEventListener('click', () => { audioEngine.setLoop(!audioEngine.loop); triggerHaptic(10); });
    stopBtn?.addEventListener('click', () => audioEngine.stop());
    container.querySelector('#audio-rate-select')?.addEventListener('change', (e) => audioEngine.setRate(Number(e.target.value)));

    // Safe async Bookmark & Flashcard buttons
    container.querySelector('#study-bookmark-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      bookmarked = await toggleBookmark(p, secObj.section, pDisplayName);
      triggerHaptic(14);
      btn?.classList.toggle('active', bookmarked);
      const lbl = btn?.querySelector('span');
      if (lbl) lbl.textContent = bookmarked ? t('btnBookmarked') : t('btnBookmark');
      ctx.showToast(bookmarked ? `${t('btnBookmarked')}: MBH ${secObj.id}` : `Removed MBH ${secObj.id}`, 'success');
    });

    container.querySelector('#study-srs-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      await enrollSectionInSrs(p, secObj.section);
      triggerHaptic(14);
      inSrs = true;
      btn?.classList.add('active');
      const lbl = btn?.querySelector('span');
      if (lbl) lbl.textContent = t('btnInFlashcards');
      ctx.showToast(`MBH ${secObj.id} → ${t('tabFlashcards')}`, 'success');
    });

    container.querySelector('#study-zen-btn')?.addEventListener('click', async () => {
      ctx.openZenRoom(secObj, pDisplayName, saPreview, await getLocalizedExcerptText());
    });

    container.querySelector('#study-poster-btn')?.addEventListener('click', async () => {
      ctx.openPosterStudio(secObj, pDisplayName, saPreview, await getLocalizedExcerptText());
    });

    container.querySelector('#study-copy-btn')?.addEventListener('click', async () => {
      const text = await getLocalizedExcerptText();
      const saCopy = saPreview ? `${transliterateSanskrit(saPreview, ctx.prefs.script)}\n\n` : '';
      await navigator.clipboard.writeText(`${t('brandTitle')} (${pDisplayName} ${t('sectionLabel')} ${secObj.section})\n\n${saCopy}${text}`);
      triggerHaptic(10);
      ctx.showToast(`Copied MBH ${secObj.id}`, 'success');
    });

    container.querySelector('#study-share-btn')?.addEventListener('click', async () => {
      const url = window.location.href;
      if (navigator.share) { try { await navigator.share({ title: `Mahabharata ${secObj.id}`, url }); return; } catch { /* fallback */ } }
      await navigator.clipboard.writeText(url);
      ctx.showToast('URL copied', 'success');
    });

    container.querySelector('#study-pdf-btn')?.addEventListener('click', () => {
      try { openUnicodePrintBooklet(`${pDisplayName} — ${t('sectionLabel')} ${secObj.section}`, [secObj], activeLang); }
      catch (err) { ctx.showToast(err.message, 'error'); }
    });

    container.querySelector('#load-giscus-btn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      if (btn) { btn.disabled = true; btn.textContent = 'Loaded'; }
      mountGiscusWidget(container.querySelector('#giscus-mount'), giscusRepo, `${p}-${secObj.section}`, ctx.prefs.theme);
    });
    container.querySelector('#config-giscus-btn')?.addEventListener('click', () => ctx.openSettings());

    // On-Demand Translator
    const transBtn = container.querySelector('#translate-run-btn');
    const transOut = container.querySelector('#translate-output');
    transBtn?.addEventListener('click', async () => {
      const langCode = container.querySelector('#translate-lang-select').value;
      transBtn.disabled = true;
      transOut.hidden = false;
      transOut.textContent = t('translatingText');
      try { transOut.textContent = (await translateSectionOnDemand(secObj, langCode)).text; }
      catch (err) { transOut.textContent = err.message; }
      finally { transBtn.disabled = false; }
    });

    // Grounded Mahabharata AI Scholar
    const askBtn = container.querySelector('#socratic-ask-btn');
    const askInput = container.querySelector('#socratic-question-input');
    const askBox = container.querySelector('#socratic-answer-box');
    async function runScholarAsk() {
      const apiKey = await getByokApiKey();
      if (!apiKey) { ctx.openSettings(); return; }
      const q = askInput.value.trim();
      if (!q) { askInput.focus(); return; }
      askBtn.disabled = true;
      askBox.hidden = false;
      askBox.classList.remove('expanded');
      askBox.innerHTML = `<p class="pref-help">Analyzing MBH ${secObj.id}...</p>`;
      askBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      try {
        const ans = await askMahabharataScholar(secObj, pMeta.name_en, q, apiKey);
        askBox.innerHTML = `
          <div class="pref-row-between" style="margin-bottom:0.55rem;padding-bottom:0.45rem;border-bottom:1px solid var(--border-subtle);">
            <span class="badge badge-accent">MBH ${secObj.id} Scholar</span>
            <div class="btn-row" style="gap:0.35rem;">
              <button type="button" class="wiki-link-btn" id="ai-expand-btn">Expand</button>
              <button type="button" class="wiki-link-btn" id="ai-copy-btn">${escapeHtml(t('btnCopy'))}</button>
            </div>
          </div>
          <div class="ai-md-body">${renderSafeMarkdown(ans)}</div>
        `;
        askBox.querySelector('#ai-expand-btn')?.addEventListener('click', (ev) => {
          const isExp = askBox.classList.toggle('expanded');
          ev.currentTarget.textContent = isExp ? 'Compact' : 'Expand';
        });
        askBox.querySelector('#ai-copy-btn')?.addEventListener('click', async () => {
          await navigator.clipboard.writeText(ans);
          ctx.showToast('Copied scholar answer', 'success');
        });
      } catch (err) { askBox.textContent = err.message; }
      finally { askBtn.disabled = false; }
    }
    askBtn?.addEventListener('click', runScholarAsk);
    askInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runScholarAsk(); } });

    // Personal Study Notes + Markdown Preview
    const noteInput = container.querySelector('#study-note-input');
    const notePreview = container.querySelector('#study-note-preview');
    const noteStatus = container.querySelector('#note-status');
    const previewBtn = container.querySelector('#toggle-note-preview');
    previewBtn?.addEventListener('click', () => {
      notePreviewMode = !notePreviewMode;
      if (notePreviewMode) {
        notePreview.innerHTML = renderSafeMarkdown(noteInput.value) || `<span class="pref-help">${escapeHtml(t('noteEmpty'))}</span>`;
        notePreview.hidden = false; noteInput.hidden = true;
        previewBtn.textContent = t('editMd');
      } else {
        notePreview.hidden = true; noteInput.hidden = false;
        previewBtn.textContent = t('mdPreview');
      }
    });
    container.querySelector('#save-note-btn')?.addEventListener('click', async () => {
      const saved = await saveNote(p, secObj.section, noteInput.value);
      triggerHaptic(10);
      noteStatus.textContent = saved ? t('noteSaved') : t('noteEmpty');
      if (notePreviewMode) notePreview.innerHTML = renderSafeMarkdown(noteInput.value) || `<span class="pref-help">${escapeHtml(t('noteEmpty'))}</span>`;
      ctx.showToast(saved ? t('noteSaved') : t('noteEmpty'), 'success');
    });
    container.querySelector('#clear-note-btn')?.addEventListener('click', async () => {
      noteInput.value = '';
      await saveNote(p, secObj.section, '');
      noteStatus.textContent = t('noteEmpty');
    });

    ctx.setActiveStudySection(secObj, pDisplayName, saPreview);
    ctx.refreshIcons();

    return () => {
      stopTeleprompter();
      disconnectObs();
      audioEngine.setNavigationHandlers({});
      audioEngine.stop();
      unsubAudio();
      ctx.setActiveStudySection(null, '', '');
    };
  } catch (err) {
    container.innerHTML = `<div class="container"><div class="empty-state"><h3>Could not load MBH ${p}.${s}</h3><p>${escapeHtml(err.message)}</p><a href="#/parva/${p}" class="btn btn-primary" style="margin-top:1rem;">${escapeHtml(getLocalizedParvaName(p))}</a></div></div>`;
  }
}

/* ==========================================================================
   2. Personal Open Library View (#/library)
   ========================================================================== */
export async function renderLibraryView(container, ctx) {
  const [bookmarks, highlights, notes, history, cachedSections] = await Promise.all([
    getBookmarks(), getAllHighlights(), getAllNotes(), getReadingHistory(60), getAllCachedSections()
  ]);

  const activeLang = getActiveLang();
  const autoTrans = ctx.prefs.autoTranslate !== false;
  const secMap = new Map(cachedSections.map((v) => [v.id, v]));
  const notesMap = new Map(notes.map((n) => [n.id, n]));
  const libTabParam = new URLSearchParams((window.location.hash.split('?')[1] || '')).get('tab');
  let activeTab = ['bookmarks', 'highlights', 'notes', 'history'].includes(libTabParam) ? libTabParam : 'bookmarks';
  let disconnectObs = () => {};

  container.innerHTML = `
    <div class="container">
      <div class="section-head">
        <div>
          <h2>${escapeHtml(t('libraryHeading'))}</h2>
          <p>${escapeHtml(t('librarySub'))}</p>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm" id="lib-share-qr" ${bookmarks.length ? '' : 'disabled'}><i data-lucide="qr-code"></i><span>${escapeHtml(t('btnShareQr'))}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" id="lib-open-backup"><i data-lucide="hard-drive-download"></i><span>${escapeHtml(t('btnJsonBackup'))}</span></button>
        </div>
      </div>

      <div class="toolbar-bar">
        <div class="chip-group" id="library-tabs">
          <button type="button" class="chip active" data-tab="bookmarks">${escapeHtml(t('tabBookmarks'))} (${bookmarks.length})</button>
          <button type="button" class="chip" data-tab="highlights">${escapeHtml(t('tabHighlights'))} (${highlights.length})</button>
          <button type="button" class="chip" data-tab="notes">${escapeHtml(t('tabNotes'))} (${notes.length})</button>
          <button type="button" class="chip" data-tab="history">${escapeHtml(t('tabHistory'))} (${history.length})</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost btn-sm" id="lib-export-pdf" ${bookmarks.length ? '' : 'disabled'}>PDF</button>
          <button type="button" class="btn btn-ghost btn-sm" id="lib-export-md" ${bookmarks.length ? '' : 'disabled'}>${escapeHtml(t('btnObsidianZip'))}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="lib-export-anki" ${bookmarks.length ? '' : 'disabled'}>${escapeHtml(t('btnAnkiCsv'))}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="lib-enroll-srs" ${bookmarks.length ? '' : 'disabled'}>+ SRS</button>
        </div>
      </div>

      <div class="verse-list" id="library-content"></div>
    </div>
  `;

  const contentEl = container.querySelector('#library-content');

  async function resolveBookmarked() {
    const out = [];
    for (const bm of bookmarks) {
      const hit = secMap.get(bm.id);
      if (hit) out.push(hit);
      else { try { out.push(await getSection(bm.parva, bm.section)); } catch { /* skip */ } }
    }
    return out;
  }

  function renderTab() {
    disconnectObs();
    if (activeTab === 'bookmarks') {
      if (!bookmarks.length) {
        contentEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i data-lucide="bookmark"></i><h3>${escapeHtml(t('tabBookmarks'))} (0)</h3><a href="#/explore?tab=war" class="btn btn-primary" style="margin-top:1rem;">${escapeHtml(t('btnExploreWar'))}</a></div>`;
        ctx.refreshIcons(); return;
      }
      contentEl.innerHTML = bookmarks.map((bm) => {
        const isShloka = Boolean(bm.verse);
        const targetHref = isShloka ? `#/section/${bm.parva}/${bm.section}?v=${bm.verse}` : `#/section/${bm.parva}/${bm.section}`;
        const sec = secMap.get(`${bm.parva}.${bm.section}`);
        const excerpt = sec ? getPrimaryExcerpt(sec, activeLang) : null;
        const snippet = isShloka ? truncateText(bm.meaning || '', 210) : (excerpt ? truncateText(excerpt.text, 200) : '');
        const needsTrans = !isShloka && Boolean(excerpt && autoTrans && excerpt.lang !== activeLang);
        return `
          <article class="verse-card">
            <div class="verse-card-head">
              <div class="btn-row" style="gap:0.4rem;">
                <a href="${targetHref}" class="verse-ref">MBH ${bm.parva}.${bm.section}${isShloka ? ` · § ${bm.verse}` : ''}</a>
                ${isShloka ? `<span class="badge badge-accent">${activeLang === 'hi' ? 'श्लोक' : 'Shloka'}</span>` : ''}
              </div>
              <button type="button" class="icon-btn sm" data-remove-bm-id="${escapeHtml(bm.id)}"><i data-lucide="trash-2"></i></button>
            </div>
            <p class="pref-help" style="font-weight:600;color:var(--accent-hover);">${escapeHtml(getLocalizedParvaName(bm.parva))}</p>
            ${isShloka && bm.sanskrit ? `<p class="sanskrit-text" style="font-size:0.98rem;text-align:left;margin:0.35rem 0 0.5rem;">${escapeHtml(transliterateSanskrit(bm.sanskrit, ctx.prefs.script))}</p>` : ''}
            ${snippet ? `<p class="translation-text" ${needsTrans ? `data-auto-translate="1" data-src-lang="${escapeHtml(excerpt.lang)}" data-cache-key="lib-${bm.id}" data-orig-text="${escapeHtml(snippet)}"` : ''}>${escapeHtml(snippet)}</p>` : ''}
            <div class="verse-card-actions">
              <span class="pref-help">${new Date(bm.createdAt).toLocaleDateString()}</span>
              <a href="${targetHref}" class="btn btn-secondary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
            </div>
          </article>
        `;
      }).join('');
    } else if (activeTab === 'highlights') {
      if (!highlights.length) {
        contentEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i data-lucide="highlighter"></i><h3>${escapeHtml(t('noHighlightsTitle'))}</h3><p>${escapeHtml(t('noHighlightsSub'))}</p></div>`;
        ctx.refreshIcons(); return;
      }
      contentEl.innerHTML = highlights.map((hl) => `
        <article class="verse-card">
          <div class="verse-card-head">
            <a href="#/section/${hl.parva}/${hl.section}" class="verse-ref">MBH ${hl.parva}.${hl.section}</a>
            <button type="button" class="icon-btn sm" data-remove-hl="${hl.id}"><i data-lucide="trash-2"></i></button>
          </div>
          <p class="translation-text"><mark class="hl-${escapeHtml(hl.color)}">${escapeHtml(hl.text)}</mark></p>
          <div class="verse-card-actions">
            <span class="pref-help">${escapeHtml(hl.source || '')}</span>
            <a href="#/section/${hl.parva}/${hl.section}" class="btn btn-secondary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
          </div>
        </article>
      `).join('');
    } else if (activeTab === 'notes') {
      if (!notes.length) {
        contentEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i data-lucide="notebook-pen"></i><h3>${escapeHtml(t('noteEmpty'))}</h3></div>`;
        ctx.refreshIcons(); return;
      }
      contentEl.innerHTML = notes.map((n) => `
        <article class="verse-card">
          <div class="verse-card-head">
            <a href="#/section/${n.parva}/${n.section}" class="verse-ref">MBH ${n.parva}.${n.section}</a>
            <span class="pref-help">${new Date(n.updatedAt).toLocaleDateString()}</span>
          </div>
          <div class="md-preview">${renderSafeMarkdown(n.content)}</div>
          <div class="verse-card-actions">
            <span class="badge">${escapeHtml(getLocalizedParvaName(n.parva))}</span>
            <a href="#/section/${n.parva}/${n.section}" class="btn btn-secondary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
          </div>
        </article>
      `).join('');
    } else {
      if (!history.length) {
        contentEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i data-lucide="history"></i><h3>${escapeHtml(t('tabHistory'))} (0)</h3></div>`;
        ctx.refreshIcons(); return;
      }
      contentEl.innerHTML = history.map((h) => `
        <article class="verse-card">
          <div class="verse-card-head">
            <a href="#/section/${h.parva}/${h.section}" class="verse-ref">MBH ${h.parva}.${h.section}</a>
            <span class="mono-badge">${h.readCount || 1}x</span>
          </div>
          <p class="pref-help">${escapeHtml(getLocalizedParvaName(h.parva))} · ${escapeHtml(t('sectionLabel'))} ${h.section}</p>
          <div class="verse-card-actions">
            <span class="pref-help">${new Date(h.readAt).toLocaleString()}</span>
            <a href="#/section/${h.parva}/${h.section}" class="btn btn-secondary btn-sm">${escapeHtml(t('btnStudyArrow'))}</a>
          </div>
        </article>
      `).join('');
    }
    disconnectObs = observeAutoTranslations(contentEl, activeLang, autoTrans);
    ctx.refreshIcons();
  }

  renderTab();

  container.querySelectorAll('#library-tabs .chip').forEach((c) => c.classList.toggle('active', c.dataset.tab === activeTab));
  container.querySelector('#library-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    activeTab = btn.dataset.tab;
    window.history.replaceState(null, '', `#/library?tab=${activeTab}`);
    container.querySelectorAll('#library-tabs .chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderTab();
  });

  contentEl.addEventListener('click', async (e) => {
    const rmBm = e.target.closest('[data-remove-bm-id]');
    if (rmBm) {
      await removeBookmarkById(rmBm.dataset.removeBmId);
      renderLibraryView(container, ctx);
      return;
    }
    const rmHl = e.target.closest('[data-remove-hl]');
    if (rmHl) { await deleteHighlight(Number(rmHl.dataset.removeHl)); renderLibraryView(container, ctx); }
  });

  container.querySelector('#lib-share-qr')?.addEventListener('click', () => {
    ctx.openQrShare(`${t('btnShareQr')} (${bookmarks.length})`, encodeSharedCollection(t('tabBookmarks'), bookmarks.map((b) => b.id)));
  });
  container.querySelector('#lib-export-pdf')?.addEventListener('click', async () => {
    try { openUnicodePrintBooklet(`${t('brandTitle')} — ${t('tabBookmarks')}`, await resolveBookmarked(), activeLang); }
    catch (err) { ctx.showToast(err.message, 'error'); }
  });
  container.querySelector('#lib-export-md')?.addEventListener('click', async () => {
    try { await exportObsidianMarkdownZip(await resolveBookmarked(), notesMap, activeLang); ctx.showToast('Obsidian ZIP exported', 'success'); }
    catch (err) { ctx.showToast(err.message, 'error'); }
  });
  container.querySelector('#lib-export-anki')?.addEventListener('click', async () => {
    exportAnkiFlashcardsCsv(await resolveBookmarked(), activeLang);
    ctx.showToast('Anki CSV exported', 'success');
  });
  container.querySelector('#lib-enroll-srs')?.addEventListener('click', async () => {
    for (const bm of bookmarks) await enrollSectionInSrs(bm.parva, bm.section);
    triggerHaptic(14);
    ctx.showToast(`+${bookmarks.length} → ${t('tabFlashcards')}`, 'success');
  });
  container.querySelector('#lib-open-backup')?.addEventListener('click', () => ctx.openSettings());
  ctx.refreshIcons();
  return () => disconnectObs();
}

/* ==========================================================================
   3. 18-Parva Analytics & 365-Day Study Streak Heatmap (#/analytics)
   ========================================================================== */
export async function renderAnalyticsView(container, ctx) {
  const dailyGoal = Number(ctx.prefs.dailyGoal) || 3;
  const [stats, progressMap, parvas, syncedSet, heatmapMap, todayStats] = await Promise.all([
    getVaultStats(), getParvaProgressMap(), getParvas(), getSyncedParvasSet(), getStudyHeatmapData(), getTodayStudyStats(dailyGoal)
  ]);

  const masteryPct = stats.totalSections ? ((stats.readCount / stats.totalSections) * 100).toFixed(1) : '0.0';
  const today = new Date();
  const heatCells = [];
  let activeDays = 0, totalSessions = 0;
  for (let offset = 363; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = getLocalDateKey(d);
    const count = heatmapMap.get(key) || 0;
    if (count > 0) { activeDays++; totalSessions += count; }
    const level = count === 0 ? '' : count <= 2 ? 'l1' : count <= 5 ? 'l2' : count <= 10 ? 'l3' : 'l4';
    heatCells.push(`<span class="heat-cell ${level}" title="${key}: ${count}"></span>`);
  }

  container.innerHTML = `
    <div class="container">
      <div class="section-head">
        <div>
          <h2>${escapeHtml(t('analyticsHeading'))}</h2>
          <p>${escapeHtml(t('analyticsSub'))}</p>
        </div>
        ${!stats.isComplete ? `<button type="button" class="btn btn-primary btn-sm" id="analytics-sync-btn"><i data-lucide="download-cloud"></i><span>${escapeHtml(t('btnSyncVault'))}</span></button>` : `<span class="badge badge-accent">${escapeHtml(t('btnVaultReady'))}</span>`}
      </div>

      <div class="kpi-strip" style="margin-top:0;padding:1.25rem;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);">
        <div class="kpi-item"><span class="kpi-value">${stats.syncedParvasCount} / 18</span><span class="kpi-label">${escapeHtml(t('offlineParvasLabel'))} (${stats.cachedSections.toLocaleString()})</span></div>
        <div class="kpi-item"><span class="kpi-value">${stats.readCount} (${masteryPct}%)</span><span class="kpi-label">${escapeHtml(t('kpiStudied'))}</span></div>
        <div class="kpi-item"><span class="kpi-value">${todayStats.streakDays}d (${todayStats.todayCount}/${todayStats.dailyGoal})</span><span class="kpi-label">${escapeHtml(t('streakTodayLabel'))}</span></div>
        <div class="kpi-item"><span class="kpi-value">${stats.bookmarksCount} / ${stats.highlightsCount}</span><span class="kpi-label">${escapeHtml(t('bookmarksHighlightsLabel'))}</span></div>
      </div>

      <section class="panel-card" style="margin-top:1.2rem;">
        <div class="pref-row-between" style="flex-wrap:wrap;margin-bottom:0.65rem;">
          <div><h3>${escapeHtml(t('heatmapTitle'))}</h3><p class="pref-help">${totalSessions} reads · ${activeDays} active days</p></div>
          <div class="btn-row" style="gap:0.3rem;"><span class="heat-cell"></span><span class="heat-cell l1"></span><span class="heat-cell l2"></span><span class="heat-cell l3"></span><span class="heat-cell l4"></span></div>
        </div>
        <div class="heatmap-wrap"><div class="heatmap-grid">${heatCells.join('')}</div></div>
      </section>

      <section class="panel-card" style="margin-top:1.25rem;">
        <h3>${escapeHtml(t('chartDistTitle'))}</h3>
        <div class="chart-box" style="margin-top:0.85rem;"><canvas id="chart-parva-dist"></canvas></div>
      </section>

      <section class="panel-card" style="margin-top:1.25rem;">
        <div class="pref-row-between"><h3>${escapeHtml(t('masteryTitle'))}</h3><span class="mono-badge">${masteryPct}%</span></div>
        <div class="mastery-grid">
          ${parvas.map((pObj) => {
            const p = Number(pObj.parva);
            const prog = progressMap.get(p) || { readCount: 0, total: pObj.sections_count, percent: 0 };
            return `
              <a href="#/parva/${p}" class="mastery-tile">
                <div class="pref-row-between"><strong style="font-size:0.85rem;">${p}. ${escapeHtml(getLocalizedParvaName(p, pObj))}</strong><span class="mono-badge">${prog.percent}%</span></div>
                <span class="pref-help">${pObj.sections_count} ${escapeHtml(t('sectionsLabel'))}${syncedSet.has(p) ? ` · ${escapeHtml(t('vaultLabel'))}` : ''}</span>
                <div class="mini-progress" style="width:100%;margin-top:0.2rem;"><span style="width:${prog.percent}%"></span></div>
                <span class="pref-help">${prog.readCount} / ${prog.total}</span>
              </a>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  const charts = [];
  if (window.Chart && parvas.length) {
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#f59e0b';
    const secondary = styles.getPropertyValue('--secondary-accent').trim() || '#38bdf8';
    const textMuted = styles.getPropertyValue('--text-secondary').trim() || '#a1a1b5';
    const gridColor = styles.getPropertyValue('--border-subtle').trim() || '#1f1f29';

    charts.push(new window.Chart(container.querySelector('#chart-parva-dist').getContext('2d'), {
      type: 'bar',
      data: {
        labels: parvas.map((pObj) => `P${pObj.parva}`),
        datasets: [
          { label: t('sectionsLabel'), data: parvas.map((pObj) => pObj.sections_count), backgroundColor: 'rgba(245, 158, 11, 0.28)', borderColor: accent, borderWidth: 1, borderRadius: 5 },
          { label: t('kpiStudied'), data: parvas.map((pObj) => progressMap.get(Number(pObj.parva))?.readCount || 0), backgroundColor: secondary, borderRadius: 5 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: textMuted } } },
        scales: { x: { ticks: { color: textMuted }, grid: { color: gridColor } }, y: { ticks: { color: textMuted }, grid: { color: gridColor }, beginAtZero: true } }
      }
    }));
  }

  container.querySelector('#analytics-sync-btn')?.addEventListener('click', async () => { await ctx.triggerVaultSync(); renderAnalyticsView(container, ctx); });
  ctx.refreshIcons();
  return () => charts.forEach((c) => c.destroy());
}