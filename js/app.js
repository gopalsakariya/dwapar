/**
 * app.js (Mahabharata Enterprise v1.0)
 * SPA Router (#/, #/parva/:p, #/section/:p/:s, #/explore, #/search, #/library, #/analytics),
 * Country-Wise Auto-Language, Typography & Hardware Controls, 18-Parva Offline Sync,
 * Storage Lock, 4-Digit PeerJS Sync, Poster Studio, Character & Dictionary Modals,
 * Zen Recitation Room, Enterprise Chrome & Service Worker Registration.
 */

import {
  TOTAL_PARVAS,
  clearTranslationCache,
  exportUserLibrary,
  getByokApiKey,
  getPrimaryExcerpt,
  getSanskritAdhyaya,
  getSavedGiscusRepo,
  getSavedSheetUrl,
  getSection,
  getVaultStats,
  importUserLibrary,
  saveByokApiKey,
  saveGiscusRepo,
  syncAllParvasOffline,
  syncGoogleSheet
} from './data-engine.js';

import {
  audioEngine,
  downloadPosterCanvas,
  escapeHtml,
  getAdjacentSections,
  invalidateSearchIndex,
  renderSectionPoster,
  resolveCommandPalette
} from './features-engine.js';

import {
  fetchWikiSummary,
  generateQrSvgMarkup,
  lookupSanskritWord,
  tanpuraEngine,
  transliterateSanskrit
} from './pro-engines.js';

import {
  applyStaticI18n,
  getActiveLang,
  getActiveLangMeta,
  getLocalizedParvaName,
  observeAutoTranslations,
  setActiveLanguage,
  t,
  translateContent
} from './i18n.js';

import {
  getBrowserStorageReport,
  isVoiceSearchSupported,
  requestPersistentStorageLock,
  runGuidedTour,
  runViewTransition,
  setHapticsEnabled,
  startPeerReceiver,
  startPeerSender,
  startVoiceSearch,
  triggerHaptic,
  wakeLockManager
} from './v3-native.js';

import { renderHomeView, renderParvaView, renderSearchView } from './views-browse.js';
import { renderAnalyticsView, renderLibraryView, renderSectionView } from './views-study.js';
import { renderExploreHubView } from './views-pro.js';

const PREFS_KEY = 'mahabharata_enterprise_prefs_v1';
const DEFAULT_PREFS = {
  appLang: 'auto', autoTranslate: true, theme: 'amoled', script: 'devanagari',
  fontFamily: 'tiro', fontSize: 18, lineHeight: 1.8, dyslexiaMode: false,
  wakeLock: false, haptics: true, dailyGoal: 3, showSanskrit: true, showSheet: true
};

function loadPrefs() {
  try { return { ...DEFAULT_PREFS, ...(JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')) }; }
  catch { return { ...DEFAULT_PREFS }; }
}

const prefs = loadPrefs();
let currentCleanup = null;
let isVaultSyncing = false;
let activeStudySection = null;
let activeStudyParvaName = '';
let activeStudySanskrit = '';

const posterState = {
  secObj: null, parvaName: '', sanskritQuote: '', overrideExcerptText: '',
  theme: 'amoled', ratio: 'square', includeTranslation: true, textOutline: false, watermark: 'MAHABHARATA ARCHIVE', bgImage: null, sizes: { emblem: 54, header: 24, sanskrit: 34, meaning: 26, footer: 18 }
};
const cmdState = { items: [], selectedIndex: 0 };
const zenState = { open: false, secObj: null, parvaName: '', sanskritQuote: '', overrideText: '', timerSeconds: 15 * 60, timerInterval: null };

const els = {
  app: document.getElementById('app'),
  cmdTrigger: document.getElementById('cmd-trigger'),
  cmdModal: document.getElementById('cmd-modal'),
  cmdInput: document.getElementById('cmd-input'),
  cmdVoiceBtn: document.getElementById('cmd-voice-btn'),
  cmdClose: document.getElementById('cmd-close'),
  cmdResults: document.getElementById('cmd-results'),
  tanpuraQuickBtn: document.getElementById('tanpura-quick-btn'),
  vaultPill: document.getElementById('vault-pill'),
  vaultDot: document.getElementById('vault-dot'),
  vaultPillText: document.getElementById('vault-pill-text'),
  settingsTrigger: document.getElementById('settings-trigger'),
  settingsDrawer: document.getElementById('settings-drawer'),
  settingsClose: document.getElementById('settings-close'),
  prefAppLang: document.getElementById('pref-app-lang'),
  prefAutoTranslate: document.getElementById('pref-auto-translate'),
  prefScript: document.getElementById('pref-script'),
  prefFontFamily: document.getElementById('pref-font-family'),
  prefFontSize: document.getElementById('pref-font-size'),
  prefFontSizeVal: document.getElementById('pref-font-size-val'),
  prefLineHeight: document.getElementById('pref-line-height'),
  prefLineHeightVal: document.getElementById('pref-line-height-val'),
  prefDyslexiaMode: document.getElementById('pref-dyslexia-mode'),
  prefWakeLock: document.getElementById('pref-wake-lock'),
  prefHaptics: document.getElementById('pref-haptics'),
  prefDailyGoal: document.getElementById('pref-daily-goal'),
  prefShowSanskrit: document.getElementById('pref-show-sanskrit'),
  prefShowSheet: document.getElementById('pref-show-sheet'),
  tanpuraStatusBadge: document.getElementById('tanpura-status-badge'),
  tanpuraPitch: document.getElementById('tanpura-pitch'),
  tanpuraToggleBtn: document.getElementById('tanpura-toggle-btn'),
  vaultCountBadge: document.getElementById('vault-count-badge'),
  vaultProgressFill: document.getElementById('vault-progress-fill'),
  vaultSyncBtn: document.getElementById('vault-sync-btn'),
  storageQuotaText: document.getElementById('storage-quota-text'),
  storagePersistBadge: document.getElementById('storage-persist-badge'),
  storageQuotaFill: document.getElementById('storage-quota-fill'),
  btnLockStorage: document.getElementById('btn-lock-storage'),
  btnClearTransCache: document.getElementById('btn-clear-trans-cache'),
  btnPeerSend: document.getElementById('btn-peer-send'),
  peerCodeInput: document.getElementById('peer-code-input'),
  btnPeerReceive: document.getElementById('btn-peer-receive'),
  peerStatusBox: document.getElementById('peer-status-box'),
  prefSheetUrl: document.getElementById('pref-sheet-url'),
  prefSheetSave: document.getElementById('pref-sheet-save'),
  prefGiscusRepo: document.getElementById('pref-giscus-repo'),
  prefGiscusSave: document.getElementById('pref-giscus-save'),
  prefByokKey: document.getElementById('pref-byok-key'),
  prefByokSave: document.getElementById('pref-byok-save'),
  prefByokClear: document.getElementById('pref-byok-clear'),
  btnExportData: document.getElementById('btn-export-data'),
  btnImportData: document.getElementById('btn-import-data'),
  btnStartTour: document.getElementById('btn-start-tour'),
  drawerAnalyticsLink: document.getElementById('drawer-analytics-link'),
  importFileInput: document.getElementById('import-file-input'),
  posterModal: document.getElementById('poster-modal'),
  posterClose: document.getElementById('poster-close'),
  posterCanvas: document.getElementById('poster-canvas'),
  posterThemeGroup: document.getElementById('poster-theme-group'),
  posterRatioGroup: document.getElementById('poster-ratio-group'),
  posterIncludeTrans: document.getElementById('poster-include-trans'),
  posterTextOutline: document.getElementById('poster-text-outline'),
  posterWatermark: document.getElementById('poster-watermark'),
  posterDownloadBtn: document.getElementById('poster-download-btn'),
  infoModal: document.getElementById('info-modal'),
  infoModalTitle: document.getElementById('info-modal-title'),
  infoModalSub: document.getElementById('info-modal-sub'),
  infoModalClose: document.getElementById('info-modal-close'),
  infoModalBody: document.getElementById('info-modal-body'),
  zenOverlay: document.getElementById('zen-overlay'),
  zenRef: document.getElementById('zen-ref'),
  zenTanpuraBtn: document.getElementById('zen-tanpura-btn'),
  zenAudioBtn: document.getElementById('zen-audio-btn'),
  zenCloseBtn: document.getElementById('zen-close-btn'),
  zenSanskrit: document.getElementById('zen-sanskrit'),
  zenTrans: document.getElementById('zen-trans'),
  zenAuthor: document.getElementById('zen-author'),
  zenPrevBtn: document.getElementById('zen-prev-btn'),
  zenNextBtn: document.getElementById('zen-next-btn'),
  zenTimerDisplay: document.getElementById('zen-timer-display'),
  zenTimerToggle: document.getElementById('zen-timer-toggle'),
  toastStack: document.getElementById('toast-stack')
};

function refreshIcons() { if (window.lucide?.createIcons) window.lucide.createIcons(); }

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'check-circle-2' : type === 'error' ? 'alert-circle' : 'info';
  toast.innerHTML = `<i data-lucide="${icon}" style="width:16px;height:16px;flex-shrink:0;"></i><span>${escapeHtml(message)}</span>`;
  els.toastStack.appendChild(toast);
  refreshIcons();
  setTimeout(() => {
    toast.style.opacity = '0'; toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ } }

function applyPrefsToDom() {
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.setAttribute('data-font-family', prefs.fontFamily || 'tiro');
  root.setAttribute('data-dyslexia', prefs.dyslexiaMode ? '1' : '0');
  root.style.setProperty('--reader-font-size', `${prefs.fontSize}px`);
  root.style.setProperty('--reader-line-height', String(prefs.lineHeight || 1.8));

  const themeColors = { amoled: '#000000', sepia: '#f4ecd8', light: '#f8f9fb' };
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[prefs.theme] || '#000000');
  document.querySelectorAll('[data-theme-choice]').forEach((b) => b.classList.toggle('active', b.dataset.themeChoice === prefs.theme));

  if (els.prefAppLang) els.prefAppLang.value = prefs.appLang || 'auto';
  if (els.prefAutoTranslate) els.prefAutoTranslate.checked = prefs.autoTranslate !== false;
  if (els.prefScript) els.prefScript.value = prefs.script;
  if (els.prefFontFamily) els.prefFontFamily.value = prefs.fontFamily || 'tiro';
  if (els.prefFontSize) els.prefFontSize.value = String(prefs.fontSize);
  if (els.prefFontSizeVal) els.prefFontSizeVal.textContent = `${prefs.fontSize}px`;
  if (els.prefLineHeight) els.prefLineHeight.value = String(prefs.lineHeight || 1.8);
  if (els.prefLineHeightVal) els.prefLineHeightVal.textContent = Number(prefs.lineHeight || 1.8).toFixed(2);
  if (els.prefDyslexiaMode) els.prefDyslexiaMode.checked = Boolean(prefs.dyslexiaMode);
  if (els.prefWakeLock) els.prefWakeLock.checked = Boolean(prefs.wakeLock);
  if (els.prefHaptics) els.prefHaptics.checked = prefs.haptics !== false;
  if (els.prefDailyGoal) els.prefDailyGoal.value = String(prefs.dailyGoal || 3);
  if (els.prefShowSanskrit) els.prefShowSanskrit.checked = Boolean(prefs.showSanskrit);
  if (els.prefShowSheet) els.prefShowSheet.checked = Boolean(prefs.showSheet);

  setHapticsEnabled(prefs.haptics !== false);
  wakeLockManager.setEnabled(Boolean(prefs.wakeLock)).catch(() => {});
}

async function updateStorageMeter() {
  try {
    const [report, stats] = await Promise.all([getBrowserStorageReport(), getVaultStats()]);
    if (els.storageQuotaText) els.storageQuotaText.textContent = `${report.usageLabel} / ${report.quotaLabel} · ${stats.translationsCount} cached`;
    if (els.storageQuotaFill) els.storageQuotaFill.style.width = `${Math.max(2, report.percent)}%`;
    if (els.storagePersistBadge) {
      els.storagePersistBadge.textContent = report.persisted ? 'Locked' : 'Standard';
      els.storagePersistBadge.classList.toggle('badge-accent', report.persisted);
    }
  } catch { /* ignore */ }
}

function syncTanpuraUi(state) {
  const active = Boolean(state.playing);
  els.tanpuraQuickBtn?.classList.toggle('active', active);
  els.zenTanpuraBtn?.classList.toggle('active', active);
  if (els.tanpuraStatusBadge) els.tanpuraStatusBadge.textContent = active ? 'ON' : 'OFF';
  if (els.tanpuraToggleBtn) {
    els.tanpuraToggleBtn.innerHTML = active
      ? `<i data-lucide="square"></i><span>${escapeHtml(t('btnStop'))}</span>`
      : `<i data-lucide="play"></i><span>${escapeHtml(t('btnStart'))}</span>`;
    refreshIcons();
  }
}

async function updateVaultBadge() {
  try {
    const stats = await getVaultStats();
    if (els.vaultCountBadge) els.vaultCountBadge.textContent = `${stats.syncedParvasCount} / ${TOTAL_PARVAS} ${t('kpiParvas')}`;
    if (els.vaultProgressFill) els.vaultProgressFill.style.width = `${stats.percent}%`;
    if (els.vaultDot) {
      els.vaultDot.classList.toggle('synced', stats.isComplete && !isVaultSyncing);
      els.vaultDot.classList.toggle('syncing', isVaultSyncing);
    }
    if (els.vaultPillText) {
      els.vaultPillText.textContent = isVaultSyncing ? `${stats.percent}%` : stats.isComplete ? t('vaultOfflineReady') : `${t('vaultLabel')} ${stats.syncedParvasCount}/18`;
    }
    if (els.vaultSyncBtn && !isVaultSyncing) {
      els.vaultSyncBtn.disabled = false;
      els.vaultSyncBtn.querySelector('span').textContent = stats.isComplete ? t('btnAllSynced') : `${t('btnSyncVault')} (${stats.syncedParvasCount}/18)`;
    }
  } catch { /* ignore */ }
}

async function triggerVaultSync() {
  if (isVaultSyncing) return;
  isVaultSyncing = true;
  if (els.vaultSyncBtn) { els.vaultSyncBtn.disabled = true; els.vaultSyncBtn.querySelector('span').textContent = 'Syncing Parvas...'; }
  els.vaultDot?.classList.remove('synced'); els.vaultDot?.classList.add('syncing');
  showToast('Downloading all 18 Parvas for offline reading...', 'info');
  try {
    const res = await syncAllParvasOffline(({ doneParvas, totalParvas, percent }) => {
      if (els.vaultCountBadge) els.vaultCountBadge.textContent = `${doneParvas} / ${totalParvas}`;
      if (els.vaultProgressFill) els.vaultProgressFill.style.width = `${percent}%`;
      if (els.vaultPillText) els.vaultPillText.textContent = `${percent}%`;
      if (els.vaultSyncBtn) els.vaultSyncBtn.querySelector('span').textContent = `${Math.min(doneParvas + 1, 18)} / 18 (${percent}%)...`;
    });
    invalidateSearchIndex();
    showToast(`${t('btnAllSynced')} (${res.doneParvas}/18)`, 'success');
  } catch (err) {
    showToast(`Sync failed: ${err.message}`, 'error');
  } finally {
    isVaultSyncing = false;
    await Promise.all([updateVaultBadge(), updateStorageMeter()]);
  }
}

/* Command Palette */
function openCommandPalette() {
  els.cmdModal.hidden = false; els.cmdModal.setAttribute('aria-hidden', 'false');
  els.cmdInput.value = '';
  if (els.cmdVoiceBtn) els.cmdVoiceBtn.hidden = !isVoiceSearchSupported();
  renderCommandResults('');
  setTimeout(() => els.cmdInput.focus(), 10);
}
function closeCommandPalette() { els.cmdModal.hidden = true; els.cmdModal.setAttribute('aria-hidden', 'true'); }
async function renderCommandResults(query) {
  const items = await resolveCommandPalette(query);
  cmdState.items = items; cmdState.selectedIndex = 0;
  if (!items.length) { els.cmdResults.innerHTML = `<div style="padding:1.5rem;text-align:center;color:var(--text-muted);">${escapeHtml(t('noMatchesTitle'))}</div>`; return; }
  els.cmdResults.innerHTML = items.map((it, idx) => `<button type="button" class="cmd-item ${idx === 0 ? 'selected' : ''}" data-cmd-idx="${idx}"><div><div class="cmd-item-title">${escapeHtml(it.title)}</div><div class="cmd-item-sub">${escapeHtml(it.subtitle)}</div></div><span class="mono-badge">${escapeHtml(it.badge)}</span></button>`).join('');
}
function updateCommandSelection(nextIdx) {
  if (!cmdState.items.length) return;
  cmdState.selectedIndex = (nextIdx + cmdState.items.length) % cmdState.items.length;
  els.cmdResults.querySelectorAll('.cmd-item').forEach((el, idx) => {
    const active = idx === cmdState.selectedIndex;
    el.classList.toggle('selected', active);
    if (active) el.scrollIntoView({ block: 'nearest' });
  });
}
function selectCommandItem(idx) {
  const chosen = cmdState.items[idx];
  if (!chosen) return;
  triggerHaptic(8); closeCommandPalette(); navigate(chosen.route);
}

/* Info Modal (Sanskrit Dictionary / Character Details / QR / About) */
function openInfoModal(title, subtitle, bodyHtml) {
  els.infoModalTitle.textContent = title;
  els.infoModalSub.textContent = subtitle;
  els.infoModalBody.innerHTML = bodyHtml;
  els.infoModal.hidden = false;
  els.infoModal.setAttribute('aria-hidden', 'false');
  refreshIcons();
}
function closeInfoModal() { els.infoModal.hidden = true; els.infoModal.setAttribute('aria-hidden', 'true'); }

async function openWordLookup(devanagariWord) {
  const displayWord = transliterateSanskrit(devanagariWord, prefs.script);
  const activeLang = getActiveLang();
  openInfoModal(displayWord, 'Sanskrit Dictionary...', '<div class="skeleton-line md"></div>');
  try {
    const data = await lookupSanskritWord(devanagariWord);
    const subtitle = `Sanskrit: ${data.word}${data.iast ? ` · IAST: ${data.iast}` : ''}`;
    if (!data.entries.length) {
      openInfoModal(displayWord, subtitle, `<p class="pref-help">${escapeHtml(t('noMatchesTitle'))}</p><div class="btn-row" style="margin-top:1rem;"><a href="https://www.learnsanskrit.cc/translate?search=${encodeURIComponent(data.iast || data.word)}&dir=se" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">LearnSanskrit.cc</a></div>`);
    } else {
      const localized = await Promise.all(data.entries.map(async (e, i) => {
        let m = e.meaning;
        if (prefs.autoTranslate !== false && activeLang !== 'en') {
          const tr = await translateContent(m, 'en', activeLang, `mlex-${data.word}-${i}`).catch(() => null);
          if (tr?.text) m = tr.text;
        }
        return { ...e, meaning: m };
      }));
      openInfoModal(displayWord, subtitle, localized.map((e) => `<div class="vault-box" style="margin-bottom:0.75rem;"><div class="pref-row-between" style="margin-bottom:0.35rem;"><strong>${escapeHtml(e.headword)}</strong><span class="badge">${escapeHtml(e.source)}</span></div><p style="font-size:0.9rem;line-height:1.65;">${escapeHtml(e.meaning)}</p></div>`).join(''));
    }
  } catch (err) { openInfoModal(displayWord, 'Error', `<p class="pref-help">${escapeHtml(err.message)}</p>`); }
}

function openCharacterDetails(ch) {
  if (!ch) return;
  const rows = [
    [t('roleTitleLabel'), ch.title],
    [t('kingdomOriginLabel'), ch.kingdom],
    [t('lineageFatherLabel'), ch.father],
    [t('weaponsAstrasLabel'), ch.weapons],
    [t('dilemmaLabel'), ch.dilemmas],
    [t('notableEventsLabel'), ch.events],
    [t('fateOutcomeLabel'), ch.fate]
  ].filter(([, val]) => Boolean(val));

  openInfoModal(
    ch.name,
    `${ch.sanskrit || 'Mahabharata Character'}${ch.guna ? ` · ${ch.guna.toUpperCase()}` : ''}`,
    `
      <div style="display:flex;flex-direction:column;gap:0.65rem;">
        ${rows.map(([label, val]) => `<div class="vault-box"><div class="pref-label" style="margin-bottom:0.25rem;">${escapeHtml(label)}</div><p style="font-size:0.9rem;line-height:1.6;" ${prefs.autoTranslate !== false && getActiveLang() !== 'en' ? `data-auto-translate="1" data-src-lang="en" data-cache-key="mcd-${ch.id}-${escapeHtml(label)}" data-orig-text="${escapeHtml(val)}"` : ''}>${escapeHtml(val)}</p></div>`).join('')}
      </div>
      <div id="char-wiki-host" style="margin-top:0.85rem;"></div>
      <div class="btn-row" style="margin-top:1rem;">
        <button type="button" class="btn btn-secondary btn-sm" id="char-load-wiki"><i data-lucide="book-open"></i><span>${escapeHtml(t('loadExtendedBio'))}</span></button>
        <a href="#/search?q=${(getActiveLang() === 'hi' && pureDevaModal ? encodeURIComponent(pureDevaModal.split(/\s+/)[0]) : encodeURIComponent(ch.name))}" class="btn btn-primary btn-sm" id="char-search-link"><i data-lucide="search"></i><span>${escapeHtml(t('searchSections'))}</span></a>
      </div>
    `
  );
  observeAutoTranslations(els.infoModalBody, getActiveLang(), prefs.autoTranslate !== false);
  els.infoModalBody.querySelector('#char-search-link')?.addEventListener('click', closeInfoModal);
  els.infoModalBody.querySelector('#char-load-wiki')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const host = els.infoModalBody.querySelector('#char-wiki-host');
    if (btn) btn.disabled = true;
    if (host) host.innerHTML = '<div class="skeleton-line md"></div>';
    try {
      const bio = await fetchWikiSummary(ch.name);
      let extract = bio.extract;
      if (prefs.autoTranslate !== false && getActiveLang() !== 'en') {
        const tr = await translateContent(extract, 'en', getActiveLang(), `mwiki-${ch.id}`).catch(() => null);
        if (tr?.text) extract = tr.text;
      }
      if (host) host.innerHTML = `<div class="vault-box"><div style="display:flex;gap:0.85rem;align-items:flex-start;flex-wrap:wrap;">${bio.thumbnail ? `<img src="${escapeHtml(bio.thumbnail)}" alt="${escapeHtml(bio.title)}" style="width:76px;height:76px;object-fit:cover;border-radius:8px;">` : ''}<p style="flex:1;min-width:180px;font-size:0.88rem;line-height:1.65;">${escapeHtml(extract)}</p></div></div>`;
    } catch (err) { if (host) host.innerHTML = `<p class="pref-help">${escapeHtml(err.message)}</p>`; }
  });
}

function openQrShare(title, shareUrl) {
  openInfoModal(title, 'QR Share', `<div class="qr-preview-box">${generateQrSvgMarkup(shareUrl)}<span style="font-size:0.75rem;font-weight:600;">QR Code</span></div><div class="pref-group" style="margin-top:0.85rem;"><input type="text" class="text-input" value="${escapeHtml(shareUrl)}" readonly><div class="btn-row"><button type="button" class="btn btn-primary btn-sm" id="qr-copy-url-btn"><i data-lucide="copy"></i><span>${escapeHtml(t('btnCopy'))}</span></button><a href="${escapeHtml(shareUrl)}" class="btn btn-secondary btn-sm" id="qr-preview-link">${escapeHtml(t('cmdOpen'))}</a></div></div>`);
  els.infoModalBody.querySelector('#qr-copy-url-btn')?.addEventListener('click', async () => { await navigator.clipboard.writeText(shareUrl); showToast('URL copied', 'success'); });
  els.infoModalBody.querySelector('#qr-preview-link')?.addEventListener('click', closeInfoModal);
}

/* Settings, Poster Studio & Zen Room */
function openSettings() { els.settingsDrawer.hidden = false; els.settingsDrawer.setAttribute('aria-hidden', 'false'); updateVaultBadge(); updateStorageMeter(); }
function closeSettings() { els.settingsDrawer.hidden = true; els.settingsDrawer.setAttribute('aria-hidden', 'true'); }

function drawActivePoster() {
  if (!posterState.secObj) return;
  renderSectionPoster(els.posterCanvas, posterState.secObj, { ...posterState, displayScript: prefs.script });
}
function openPosterStudio(secObj, parvaName = '', sanskritQuote = '', overrideExcerptText = '') {
  Object.assign(posterState, { secObj, parvaName, sanskritQuote, overrideExcerptText });
  els.posterModal.hidden = false; els.posterModal.setAttribute('aria-hidden', 'false');
  drawActivePoster();
}
function closePosterStudio() { els.posterModal.hidden = true; els.posterModal.setAttribute('aria-hidden', 'true'); }

function formatTimer(sec) { return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; }
async function renderZenStage() {
  const sec = zenState.secObj;
  if (!sec) return;
  const activeLang = getActiveLang();
  const excerptObj = getPrimaryExcerpt(sec, activeLang);
  let text = zenState.overrideText || excerptObj.text;
  if (!zenState.overrideText && prefs.autoTranslate !== false && excerptObj.lang !== activeLang) {
    const tr = await translateContent(text.slice(0, 600), excerptObj.lang, activeLang, `secp-${sec.id}-0`).catch(() => null);
    if (tr?.text) text = tr.text;
  }
  zenState.overrideText = text;
  els.zenRef.textContent = `MBH ${sec.parva}.${sec.section} · ${zenState.parvaName}`;
  els.zenSanskrit.textContent = zenState.sanskritQuote ? transliterateSanskrit(zenState.sanskritQuote, prefs.script) : '';
  els.zenTrans.textContent = text;
  els.zenAuthor.textContent = `— Maharshi Vedavyasa · ${zenState.parvaName}`;
  const { prev, next } = await getAdjacentSections(sec.parva, sec.section);
  els.zenPrevBtn.disabled = !prev; els.zenNextBtn.disabled = !next;
}
function openZenRoom(secObj, parvaName = '', sanskritQuote = '', overrideText = '') {
  if (!secObj) return;
  Object.assign(zenState, { open: true, secObj, parvaName, sanskritQuote, overrideText });
  els.zenOverlay.hidden = false; els.zenOverlay.setAttribute('aria-hidden', 'false');
  els.zenTimerDisplay.textContent = formatTimer(zenState.timerSeconds);
  wakeLockManager.setEnabled(true).catch(() => {});
  renderZenStage(); refreshIcons();
}
function closeZenRoom() {
  zenState.open = false; els.zenOverlay.hidden = true; els.zenOverlay.setAttribute('aria-hidden', 'true');
  audioEngine.stop(); wakeLockManager.setEnabled(Boolean(prefs.wakeLock)).catch(() => {});
  if (zenState.timerInterval) { clearInterval(zenState.timerInterval); zenState.timerInterval = null; els.zenTimerToggle.textContent = t('zenStartTimer'); }
}
async function stepZenSection(dir) {
  if (!zenState.secObj) return;
  const { prev, next } = await getAdjacentSections(zenState.secObj.parva, zenState.secObj.section);
  const target = dir < 0 ? prev : next;
  if (!target) return;
  audioEngine.stop(); triggerHaptic(10);
  const [loaded, sa] = await Promise.all([getSection(target.parva, target.section), getSanskritAdhyaya(target.parva, target.section).catch(() => null)]);
  zenState.secObj = loaded;
  zenState.parvaName = getLocalizedParvaName(target.parva);
  zenState.sanskritQuote = sa?.sanskrit ? sa.sanskrit.split('\n').slice(0, 4).join('\n') : '';
  zenState.overrideText = '';
  await renderZenStage();
}

/* Router */
function navigate(hash) {
  const target = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === target) handleRoute();
  else window.location.hash = target;
}
function setActiveNav(routeName) {
  document.querySelectorAll('.primary-nav .nav-link, .mobile-bottom-nav .bottom-nav-item').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === routeName);
  });
}

const appContext = {
  prefs, refreshIcons, showToast, navigate, setActiveNav, openSettings, openPosterStudio,
  openInfoModal, openWordLookup, openCharacterDetails, openQrShare, openZenRoom,
  setActiveStudySection(secObj, parvaName, saPreview) {
    activeStudySection = secObj; activeStudyParvaName = parvaName; activeStudySanskrit = saPreview;
  },
  triggerVaultSync, updateVaultBadge
};

async function mountCurrentRoute() {
  if (typeof currentCleanup === 'function') { try { currentCleanup(); } catch { /* ignore */ } currentCleanup = null; }
  const rawHash = (window.location.hash || '#/').slice(1);
  const [pathPart, queryPart] = rawHash.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const queryParams = new URLSearchParams(queryPart || '');
  const primary = segments[0] || '';
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (!primary) {
    setActiveNav('home'); document.title = `${t('brandTitle')} | ${t('brandSub')}`;
    currentCleanup = await renderHomeView(els.app, appContext);
  } else if (primary === 'parva' && segments[1]) {
    setActiveNav('home'); document.title = `${getLocalizedParvaName(segments[1])} | ${t('brandTitle')}`;
    currentCleanup = await renderParvaView(els.app, segments[1], appContext);
  } else if (primary === 'section' && segments[1] && segments[2]) {
    setActiveNav('home'); document.title = `MBH ${segments[1]}.${segments[2]} | ${t('brandTitle')}`;
    currentCleanup = await renderSectionView(els.app, segments[1], segments[2], appContext);
  } else if (primary === 'explore') {
    const tab = queryParams.get('tab');
    setActiveNav(tab === 'war' ? 'war' : tab === 'characters' ? 'characters' : 'explore');
    document.title = `${t('proHubHeading')} | ${t('brandTitle')}`;
    currentCleanup = await renderExploreHubView(els.app, queryParams, appContext);
  } else if (primary === 'search') {
    setActiveNav('search'); document.title = `${t('searchHeading')} | ${t('brandTitle')}`;
    currentCleanup = await renderSearchView(els.app, queryParams, appContext);
  } else if (primary === 'library') {
    setActiveNav('library'); document.title = `${t('libraryHeading')} | ${t('brandTitle')}`;
    currentCleanup = await renderLibraryView(els.app, appContext);
  } else if (primary === 'analytics') {
    setActiveNav('analytics'); document.title = `${t('analyticsHeading')} | ${t('brandTitle')}`;
    currentCleanup = await renderAnalyticsView(els.app, appContext);
  } else {
    navigate('#/');
  }
}

function handleRoute() { return runViewTransition(() => mountCurrentRoute()); }

function bindGlobalEvents() {
  els.cmdTrigger?.addEventListener('click', openCommandPalette);
  els.cmdClose?.addEventListener('click', closeCommandPalette);
  els.cmdModal?.addEventListener('click', (e) => { if (e.target === els.cmdModal) closeCommandPalette(); });
  els.cmdVoiceBtn?.addEventListener('click', () => {
    startVoiceSearch(getActiveLangMeta()?.speech || 'en-IN', {
      onStart: () => { els.cmdVoiceBtn.classList.add('mic-listening'); showToast('Listening...', 'info'); },
      onResult: (tr) => { els.cmdInput.value = tr; renderCommandResults(tr); },
      onError: (err) => showToast(String(err), 'error'),
      onEnd: () => els.cmdVoiceBtn.classList.remove('mic-listening')
    });
  });

  let cmdDeb = null;
  els.cmdInput?.addEventListener('input', (e) => { clearTimeout(cmdDeb); cmdDeb = setTimeout(() => renderCommandResults(e.target.value), 120); });
  els.cmdInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); updateCommandSelection(cmdState.selectedIndex + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); updateCommandSelection(cmdState.selectedIndex - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); selectCommandItem(cmdState.selectedIndex); }
  });
  els.cmdResults?.addEventListener('click', (e) => { const btn = e.target.closest('[data-cmd-idx]'); if (btn) selectCommandItem(Number(btn.dataset.cmdIdx)); });

  els.prefAppLang?.addEventListener('change', async (e) => {
    prefs.appLang = e.target.value; savePrefs(); els.prefAppLang.disabled = true;
    try {
      await setActiveLanguage(prefs.appLang);
      await updateVaultBadge(); syncTanpuraUi({ playing: tanpuraEngine.isPlaying });
      showToast(`${t('prefAppLang')}: ${getActiveLangMeta().label}`, 'success');
      await mountCurrentRoute();
    } finally { els.prefAppLang.disabled = false; }
  });
  els.prefAutoTranslate?.addEventListener('change', (e) => { prefs.autoTranslate = e.target.checked; savePrefs(); mountCurrentRoute(); });

  tanpuraEngine.subscribe(syncTanpuraUi);
  els.tanpuraQuickBtn?.addEventListener('click', () => { triggerHaptic(10); tanpuraEngine.toggle(); });
  els.tanpuraToggleBtn?.addEventListener('click', () => tanpuraEngine.toggle());
  els.tanpuraPitch?.addEventListener('change', (e) => tanpuraEngine.setPitch(Number(e.target.value)));

  els.settingsTrigger?.addEventListener('click', openSettings);
  els.vaultPill?.addEventListener('click', openSettings);
  els.settingsClose?.addEventListener('click', closeSettings);
  els.drawerAnalyticsLink?.addEventListener('click', closeSettings);
  els.settingsDrawer?.addEventListener('click', (e) => { if (e.target === els.settingsDrawer) closeSettings(); });

  document.querySelectorAll('[data-theme-choice]').forEach((btn) => btn.addEventListener('click', () => {
    triggerHaptic(8); prefs.theme = btn.dataset.themeChoice; savePrefs(); applyPrefsToDom();
    if (window.location.hash.startsWith('#/analytics') || window.location.hash.startsWith('#/explore')) mountCurrentRoute();
  }));

  els.prefFontFamily?.addEventListener('change', (e) => { prefs.fontFamily = e.target.value; savePrefs(); applyPrefsToDom(); });
  els.prefFontSize?.addEventListener('input', (e) => { prefs.fontSize = Number(e.target.value); savePrefs(); applyPrefsToDom(); });
  els.prefLineHeight?.addEventListener('input', (e) => { prefs.lineHeight = Number(e.target.value); savePrefs(); applyPrefsToDom(); });
  els.prefDyslexiaMode?.addEventListener('change', (e) => { prefs.dyslexiaMode = e.target.checked; savePrefs(); applyPrefsToDom(); });
  els.prefWakeLock?.addEventListener('change', async (e) => { prefs.wakeLock = e.target.checked; savePrefs(); await wakeLockManager.setEnabled(prefs.wakeLock); });
  els.prefHaptics?.addEventListener('change', (e) => { prefs.haptics = e.target.checked; savePrefs(); setHapticsEnabled(prefs.haptics); });
  els.prefDailyGoal?.addEventListener('change', (e) => { prefs.dailyGoal = Number(e.target.value) || 3; savePrefs(); mountCurrentRoute(); });

  for (const [el, key] of [[els.prefScript, 'script'], [els.prefShowSanskrit, 'showSanskrit'], [els.prefShowSheet, 'showSheet']]) {
    el?.addEventListener('change', (e) => { prefs[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; savePrefs(); mountCurrentRoute(); });
  }

  els.vaultSyncBtn?.addEventListener('click', triggerVaultSync);
  els.btnLockStorage?.addEventListener('click', async () => {
    const res = await requestPersistentStorageLock();
    await updateStorageMeter();
    showToast(res.granted ? 'Persistent browser storage locked!' : 'Install as an App for guaranteed persistence.', res.granted ? 'success' : 'info');
  });
  els.btnClearTransCache?.addEventListener('click', async () => {
    const n = await clearTranslationCache(); await updateStorageMeter(); showToast(`Cleared ${n} cached translations`, 'success');
  });

  const setPeerStatus = (msg) => { if (els.peerStatusBox) { els.peerStatusBox.hidden = false; els.peerStatusBox.textContent = msg; } };
  els.btnPeerSend?.addEventListener('click', () => startPeerSender({
    onCodeReady: (code) => { setPeerStatus(`Sync code: ${code}`); showToast(`Sync Code: ${code}`, 'success'); },
    onStatus: setPeerStatus, onComplete: () => showToast('Library transferred!', 'success'), onError: (err) => showToast(err, 'error')
  }));
  els.btnPeerReceive?.addEventListener('click', () => startPeerReceiver(els.peerCodeInput?.value || '', {
    onStatus: setPeerStatus,
    onComplete: async (n) => { showToast(`Synced ${n} records!`, 'success'); await Promise.all([updateVaultBadge(), updateStorageMeter()]); mountCurrentRoute(); },
    onError: (err) => showToast(err, 'error')
  }));

  els.prefSheetSave?.addEventListener('click', async () => {
    try { const { rowsMerged } = await syncGoogleSheet(els.prefSheetUrl.value.trim()); invalidateSearchIndex(); showToast(`Sheet: ${rowsMerged} rows merged`, 'success'); mountCurrentRoute(); }
    catch (err) { showToast(err.message, 'error'); }
  });
  els.prefGiscusSave?.addEventListener('click', async () => { await saveGiscusRepo(els.prefGiscusRepo.value); showToast('Saved', 'success'); mountCurrentRoute(); });
  els.prefByokSave?.addEventListener('click', async () => { await saveByokApiKey(els.prefByokKey.value); showToast('API key saved locally', 'success'); mountCurrentRoute(); });
  els.prefByokClear?.addEventListener('click', async () => { els.prefByokKey.value = ''; await saveByokApiKey(''); showToast('API key cleared', 'info'); mountCurrentRoute(); });

  els.btnExportData?.addEventListener('click', async () => {
    const blob = new Blob([JSON.stringify(await exportUserLibrary(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `mahabharata-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  });
  els.btnImportData?.addEventListener('click', () => els.importFileInput?.click());
  els.btnStartTour?.addEventListener('click', () => { closeSettings(); runGuidedTour(); });
  els.importFileInput?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { const { restored } = await importUserLibrary(JSON.parse(await f.text())); showToast(`Imported ${restored} records`, 'success'); mountCurrentRoute(); }
    catch (err) { showToast(err.message, 'error'); } finally { e.target.value = ''; }
  });

  els.posterClose?.addEventListener('click', closePosterStudio);
  els.posterModal?.addEventListener('click', (e) => { if (e.target === els.posterModal) closePosterStudio(); });
  els.posterThemeGroup?.addEventListener('click', (e) => { const b = e.target.closest('[data-poster-theme]'); if (!b) return; posterState.theme = b.dataset.posterTheme; els.posterThemeGroup.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b)); drawActivePoster(); });
  els.posterRatioGroup?.addEventListener('click', (e) => { const b = e.target.closest('[data-poster-ratio]'); if (!b) return; posterState.ratio = b.dataset.posterRatio; els.posterRatioGroup.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b)); drawActivePoster(); });
  els.posterIncludeTrans?.addEventListener('change', (e) => { posterState.includeTranslation = e.target.checked; drawActivePoster(); });
  els.posterTextOutline?.addEventListener('change', (e) => { posterState.textOutline = e.target.checked; drawActivePoster(); });
  els.posterWatermark?.addEventListener('input', (e) => { posterState.watermark = e.target.value; drawActivePoster(); });
  document.getElementById('poster-bg-upload')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => { posterState.bgImage = img; drawActivePoster(); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('poster-bg-clear')?.addEventListener('click', () => {
    posterState.bgImage = null;
    const inp = document.getElementById('poster-bg-upload');
    if (inp) inp.value = '';
    drawActivePoster();
  });
  const defaultPosterSizes = { emblem: 54, header: 24, sanskrit: 34, meaning: 26, footer: 18 };
  const syncPosterSizeInputs = () => {
    for (const key of Object.keys(defaultPosterSizes)) {
      const inp = document.getElementById(`poster-size-${key}`);
      const val = document.getElementById(`poster-size-${key}-val`);
      if (inp) inp.value = String(posterState.sizes[key]);
      if (val) val.textContent = `${posterState.sizes[key]}px`;
    }
  };
  for (const key of Object.keys(defaultPosterSizes)) {
    document.getElementById(`poster-size-${key}`)?.addEventListener('input', (e) => {
      posterState.sizes[key] = Number(e.target.value) || defaultPosterSizes[key];
      const val = document.getElementById(`poster-size-${key}-val`);
      if (val) val.textContent = `${posterState.sizes[key]}px`;
      drawActivePoster();
    });
  }
  document.getElementById('poster-size-reset')?.addEventListener('click', () => {
    posterState.sizes = { ...defaultPosterSizes };
    syncPosterSizeInputs();
    drawActivePoster();
  });
  els.posterDownloadBtn?.addEventListener('click', () => { if (posterState.secObj) downloadPosterCanvas(els.posterCanvas, posterState.secObj.parva, posterState.secObj.section); });

  els.infoModalClose?.addEventListener('click', closeInfoModal);
  els.infoModal?.addEventListener('click', (e) => { if (e.target === els.infoModal) closeInfoModal(); });

  els.zenCloseBtn?.addEventListener('click', closeZenRoom);
  els.zenTanpuraBtn?.addEventListener('click', () => tanpuraEngine.toggle());
  els.zenAudioBtn?.addEventListener('click', () => {
    if (audioEngine.isPlaying) audioEngine.stop();
    else if (zenState.secObj) audioEngine.playSection(zenState.secObj, { mode: 'both', sanskritSnippet: zenState.sanskritQuote, overrideText: zenState.overrideText, overrideLang: getActiveLang(), parvaName: zenState.parvaName });
  });
  els.zenPrevBtn?.addEventListener('click', () => stepZenSection(-1));
  els.zenNextBtn?.addEventListener('click', () => stepZenSection(1));
  els.zenTimerToggle?.addEventListener('click', () => {
    if (zenState.timerInterval) { clearInterval(zenState.timerInterval); zenState.timerInterval = null; els.zenTimerToggle.textContent = t('zenResumeTimer'); return; }
    if (zenState.timerSeconds <= 0) zenState.timerSeconds = 15 * 60;
    els.zenTimerToggle.textContent = t('zenPauseTimer');
    zenState.timerInterval = setInterval(() => {
      zenState.timerSeconds--; els.zenTimerDisplay.textContent = formatTimer(Math.max(0, zenState.timerSeconds));
      if (zenState.timerSeconds <= 0) { clearInterval(zenState.timerInterval); zenState.timerInterval = null; els.zenTimerToggle.textContent = t('zenStartTimer'); showToast('15:00 Zen session complete!', 'success'); }
    }, 1000);
  });

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (els.cmdModal.hidden) openCommandPalette(); else closeCommandPalette(); return; }
    if (e.key === 'Escape') {
      if (zenState.open) closeZenRoom();
      if (!els.cmdModal.hidden) closeCommandPalette();
      if (!els.settingsDrawer.hidden) closeSettings();
      if (!els.posterModal.hidden) closePosterStudio();
      if (!els.infoModal.hidden) closeInfoModal();
      return;
    }
    const clean = els.cmdModal.hidden && els.settingsDrawer.hidden && els.posterModal.hidden && els.infoModal.hidden;
    if (!isTyping && clean) {
      if (zenState.open) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); stepZenSection(-1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); stepZenSection(1); }
        return;
      }
      if (e.key.toLowerCase() === 'z' && activeStudySection) { e.preventDefault(); openZenRoom(activeStudySection, activeStudyParvaName, activeStudySanskrit); }
      else if (e.key === 'ArrowLeft') document.getElementById('nav-prev-verse')?.click();
      else if (e.key === 'ArrowRight') document.getElementById('nav-next-verse')?.click();
    }
  });

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('popstate', handleRoute);
}

function initEnterpriseChrome() {
  const topbar = document.querySelector('.topbar');
  const progressBar = document.getElementById('reading-progress-bar');
  const backToTop = document.getElementById('back-to-top-btn');
  const offlineBanner = document.getElementById('offline-banner');
  const installBanner = document.getElementById('install-banner');
  const miniBar = document.getElementById('mini-audio-bar');
  const miniLabel = document.getElementById('mini-audio-label');
  const miniOpen = document.getElementById('mini-audio-open');
  const miniStop = document.getElementById('mini-audio-stop');

  let lastY = window.scrollY, ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, (y / max) * 100))}%`;
      backToTop?.classList.toggle('visible', y > 360);
      if (topbar && window.innerWidth <= 820) {
        if (y > 90 && y > lastY + 8) topbar.classList.add('topbar-hidden');
        else if (y < lastY - 6 || y < 60) topbar.classList.remove('topbar-hidden');
      } else topbar?.classList.remove('topbar-hidden');
      lastY = y; ticking = false;
    });
  }, { passive: true });

  backToTop?.addEventListener('click', () => { triggerHaptic(8); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  const syncOffline = () => { if (offlineBanner) offlineBanner.hidden = navigator.onLine !== false; };
  syncOffline();
  window.addEventListener('online', () => { syncOffline(); showToast('Back online', 'success'); });
  window.addEventListener('offline', () => { syncOffline(); showToast(t('offlineModeBanner'), 'info'); });

  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredPrompt = e;
    if (installBanner && !localStorage.getItem('mahabharata_install_dismissed_v1')) installBanner.hidden = false;
  });
  document.getElementById('btn-install-app')?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt(); await deferredPrompt.userChoice.catch(() => null);
    deferredPrompt = null; if (installBanner) installBanner.hidden = true;
  });
  document.getElementById('btn-dismiss-install')?.addEventListener('click', () => {
    localStorage.setItem('mahabharata_install_dismissed_v1', '1');
    if (installBanner) installBanner.hidden = true;
  });

  let activeAudioId = null, audioPlaying = false, tanpuraPlaying = false;
  const syncMini = () => {
    if (!miniBar || !miniLabel) return;
    miniBar.hidden = !(audioPlaying || tanpuraPlaying);
    if (miniBar.hidden) return;
    miniLabel.textContent = audioPlaying && activeAudioId ? `MBH ${activeAudioId}` : t('tanpuraDroneRunning');
    if (miniOpen) miniOpen.hidden = !activeAudioId;
  };
  audioEngine.subscribe((st) => { audioPlaying = Boolean(st.playing); activeAudioId = st.sectionId || activeAudioId; if (!audioPlaying && !tanpuraPlaying) activeAudioId = null; syncMini(); });
  tanpuraEngine.subscribe((st) => { tanpuraPlaying = Boolean(st.playing); syncMini(); });
  miniOpen?.addEventListener('click', () => { if (!activeAudioId) return; const [p, s] = String(activeAudioId).split('.'); if (p && s) navigate(`#/section/${p}/${s}`); });
  miniStop?.addEventListener('click', () => { if (audioPlaying) audioEngine.stop(); if (tanpuraPlaying) tanpuraEngine.stop(); });

  document.getElementById('about-trigger')?.addEventListener('click', () => {
    openInfoModal(t('footerTitle'), t('footerSub'), `
      <div class="vault-box">
        <div style="display:grid;gap:0.45rem;font-size:0.86rem;">
          <div class="pref-row-between"><span>Quick Jump (6.25, day 13, arjuna)</span><kbd>Ctrl + K</kbd></div>
          <div class="pref-row-between"><span>Prev / Next Section</span><span><kbd>←</kbd> <kbd>→</kbd></span></div>
          <div class="pref-row-between"><span>Zen Recitation Room</span><kbd>Z</kbd></div>
          <div class="pref-row-between"><span>Close Dialog</span><kbd>Esc</kbd></div>
        </div>
      </div>
    `);
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    reg.addEventListener('updatefound', () => {
      reg.installing?.addEventListener('statechange', () => {
        if (reg.installing.state === 'installed' && navigator.serviceWorker.controller) showToast('New version ready — refresh page', 'info');
      });
    });
  } catch { /* ignore */ }
}

async function boot() {
  await setActiveLanguage(prefs.appLang || 'auto');
  applyStaticI18n();
  applyPrefsToDom();
  bindGlobalEvents();
  initEnterpriseChrome();
  refreshIcons();

  try {
    const [sheet, byok, giscus] = await Promise.all([getSavedSheetUrl(), getByokApiKey(), getSavedGiscusRepo()]);
    if (byok && els.prefByokKey) els.prefByokKey.value = byok;
    if (giscus && els.prefGiscusRepo) els.prefGiscusRepo.value = giscus;
    if (sheet && els.prefSheetUrl) { els.prefSheetUrl.value = sheet; syncGoogleSheet(sheet).catch(() => {}); }
  } catch { /* ignore */ }

  await Promise.all([updateVaultBadge(), updateStorageMeter()]);
  await mountCurrentRoute();
  registerServiceWorker();

  // Background auto-sync of all 18 Parvas (English + Pure Hindi) so search & reading are instant
  if (navigator.onLine !== false) {
    setTimeout(async () => {
      try {
        const st = await getVaultStats();
        if (!st.isComplete && !isVaultSyncing) {
          await triggerVaultSync();
          await mountCurrentRoute();
        }
      } catch { /* ignore */ }
    }, 1500);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
