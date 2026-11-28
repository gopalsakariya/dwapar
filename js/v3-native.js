/**
 * v3-native.js (Mahabharata Enterprise v1.0)
 * Native Browser & Android Hardware APIs, 4-Digit PeerJS Sync, Panchang,
 * Safe Markdown, Unicode PDF Booklet, Key Sections per Parva, Related Sections & Certificates.
 */

import { exportUserLibrary, getPrimaryExcerpt, importUserLibrary } from './data-engine.js';

class WakeLockController {
  constructor() {
    this.sentinel = null;
    this.desired = false;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.desired) this.acquire();
    });
  }
  async setEnabled(enabled) {
    this.desired = Boolean(enabled);
    return this.desired ? this.acquire() : this.release();
  }
  async acquire() {
    if (!('wakeLock' in navigator) || this.sentinel) return false;
    try {
      this.sentinel = await navigator.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => { this.sentinel = null; });
      return true;
    } catch { return false; }
  }
  async release() {
    if (!this.sentinel) return true;
    try { await this.sentinel.release(); } catch { /* ignore */ } finally { this.sentinel = null; }
    return true;
  }
}

export const wakeLockManager = new WakeLockController();

export function updateMediaSession(secObj, parvaName = '', handlers = {}) {
  if (!('mediaSession' in navigator) || !secObj) return;
  try {
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: `Mahabharata ${secObj.parva}.${secObj.section}`,
      artist: 'Maharshi Vedavyasa',
      album: parvaName || `Parva ${secObj.parva}`,
      artwork: [{
        src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' fill='%23000000'/%3E%3Ctext x='256' y='315' text-anchor='middle' font-size='185' font-family='serif' fill='%23F59E0B'%3E%E0%A4%9C%E0%A4%AF%3C/text%3E%3C/svg%3E",
        sizes: '512x512',
        type: 'image/svg+xml'
      }]
    });
    navigator.mediaSession.playbackState = handlers.playing ? 'playing' : 'paused';
    navigator.mediaSession.setActionHandler('play', handlers.onPlay || null);
    navigator.mediaSession.setActionHandler('pause', handlers.onStop || null);
    navigator.mediaSession.setActionHandler('stop', handlers.onStop || null);
    navigator.mediaSession.setActionHandler('previoustrack', handlers.onPrev || null);
    navigator.mediaSession.setActionHandler('nexttrack', handlers.onNext || null);
  } catch { /* ignore */ }
}

let hapticsEnabled = true;
export function setHapticsEnabled(enabled) { hapticsEnabled = Boolean(enabled); }
export function triggerHaptic(pattern = 12) {
  if (!hapticsEnabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate(pattern); } catch { /* ignore */ }
  }
}

export function runViewTransition(updateFn) {
  if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
    try { return document.startViewTransition(() => updateFn()); } catch { return updateFn(); }
  }
  return updateFn();
}

function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1073741824) return `${(b / 1048576).toFixed(2)} MB`;
  return `${(b / 1073741824).toFixed(2)} GB`;
}

export async function getBrowserStorageReport() {
  const report = { usage: 0, quota: 0, usageLabel: '0 MB', quotaLabel: 'Available', percent: 0, persisted: false, supported: Boolean(navigator.storage?.estimate) };
  if (!report.supported) return report;
  try {
    const [est, persisted] = await Promise.all([
      navigator.storage.estimate(),
      navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(false)
    ]);
    report.usage = est.usage || 0;
    report.quota = est.quota || 0;
    report.usageLabel = formatBytes(report.usage);
    report.quotaLabel = formatBytes(report.quota);
    report.percent = report.quota > 0 ? Math.min(100, Math.max(1, Math.round((report.usage / report.quota) * 100))) : 0;
    report.persisted = Boolean(persisted);
  } catch { /* ignore */ }
  return report;
}

export async function requestPersistentStorageLock() {
  if (!navigator.storage || typeof navigator.storage.persist !== 'function') return { granted: false, supported: false };
  try { return { granted: Boolean(await navigator.storage.persist()), supported: true }; }
  catch { return { granted: false, supported: true }; }
}

export function isVoiceSearchSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startVoiceSearch(langLocale = 'en-IN', { onStart, onResult, onEnd, onError } = {}) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) { if (onError) onError('Voice search is not supported in this browser.'); return null; }
  const rec = new SpeechRec();
  rec.lang = langLocale || 'en-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onstart = () => onStart && onStart();
  rec.onresult = (event) => {
    const raw = event.results?.[0]?.[0]?.transcript || '';
    const norm = raw.replace(/(?:parva|book|पर्व)\s*(\d{1,2})\s*(?:section|chapter|अध्याय)\s*(\d{1,3})/i, '$1.$2').trim();
    if (onResult) onResult(norm || raw);
  };
  rec.onerror = (e) => onError && onError(e.error || 'Voice capture cancelled');
  rec.onend = () => onEnd && onEnd();
  try { rec.start(); return rec; } catch (err) { if (onError) onError(err.message); return null; }
}

const VARA_NAMES = [
  { en: 'Ravivara (Sunday)', hi: 'रविवार' }, { en: 'Somavara (Monday)', hi: 'सोमवार' },
  { en: 'Mangalavara (Tuesday)', hi: 'मंगलवार' }, { en: 'Budhavara (Wednesday)', hi: 'बुधवार' },
  { en: 'Guruvara (Thursday)', hi: 'गुरुवार' }, { en: 'Shukravara (Friday)', hi: 'शुक्रवार' },
  { en: 'Shanivara (Saturday)', hi: 'शनिवार' }
];
const TITHI_NAMES = [
  ['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'], ['Panchami', 'पञ्चमी'],
  ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'], ['Navami', 'नवमी'], ['Dashami', 'दशमी'],
  ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'], ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी'], ['Purnima', 'पूर्णिमा'],
  ['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'], ['Panchami', 'पञ्चमी'],
  ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'], ['Navami', 'नवमी'], ['Dashami', 'दशमी'],
  ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'], ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी'], ['Amavasya', 'अमावस्या']
];

export function computeDailyPanchang(date = new Date(), langCode = 'en') {
  const SYNODIC = 29.53058867;
  const age = (((date.getTime() - Date.UTC(2000, 0, 6, 18, 14, 0)) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
  const tithiIdx = Math.min(29, Math.floor((age / SYNODIC) * 30));
  const isShukla = tithiIdx < 15;
  const vara = VARA_NAMES[date.getDay()];
  const tithiPair = TITHI_NAMES[tithiIdx];
  const m = date.getMonth();
  const vs = date.getFullYear() + (m > 2 || (m === 2 && date.getDate() >= 22) ? 57 : 56);
  return langCode === 'hi'
    ? `${vara.hi} · ${isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष'} ${tithiPair[1]} · विक्रम संवत् ${vs}`
    : `${vara.en} · ${isShukla ? 'Shukla Paksha' : 'Krishna Paksha'} ${tithiPair[0]} · Vikram Samvat ${vs}`;
}

const PEER_PREFIX = 'mahabharata-archive-sync-v1-';
let activePeer = null;
export function stopPeerSync() {
  if (activePeer) { try { activePeer.destroy(); } catch { /* ignore */ } activePeer = null; }
}

export async function startPeerSender({ onCodeReady, onStatus, onComplete, onError } = {}) {
  if (typeof window.Peer !== 'function') { if (onError) onError('Device sync unavailable offline.'); return; }
  stopPeerSync();
  const code = String(Math.floor(1000 + Math.random() * 9000));
  const payload = await exportUserLibrary();
  const peer = new window.Peer(`${PEER_PREFIX}${code}`);
  activePeer = peer;
  peer.on('open', () => {
    if (onCodeReady) onCodeReady(code);
    if (onStatus) onStatus(`Code ${code} active — enter on your other device within 2 minutes.`);
  });
  peer.on('connection', (conn) => {
    if (onStatus) onStatus('Device connected! Transferring library...');
    conn.on('open', () => {
      conn.send(payload);
      setTimeout(() => { if (onComplete) onComplete(code); stopPeerSync(); }, 600);
    });
  });
  peer.on('error', (err) => { if (onError) onError(err?.message || 'Pairing error'); stopPeerSync(); });
}

export function startPeerReceiver(rawCode, { onStatus, onComplete, onError } = {}) {
  if (typeof window.Peer !== 'function') { if (onError) onError('Device sync unavailable offline.'); return; }
  const cleanCode = String(rawCode || '').replace(/\D/g, '').slice(0, 6);
  if (cleanCode.length < 4) { if (onError) onError('Enter the 4-digit code shown on sender device.'); return; }
  stopPeerSync();
  const peer = new window.Peer();
  activePeer = peer;
  peer.on('open', () => {
    if (onStatus) onStatus(`Connecting to code ${cleanCode}...`);
    const conn = peer.connect(`${PEER_PREFIX}${cleanCode}`, { reliable: true });
    conn.on('data', async (payload) => {
      try { const res = await importUserLibrary(payload); if (onComplete) onComplete(res.restored); }
      catch (err) { if (onError) onError(err.message); }
      finally { stopPeerSync(); }
    });
    conn.on('error', (err) => { if (onError) onError(err?.message || 'Transfer failed'); stopPeerSync(); });
  });
  peer.on('error', (err) => { if (onError) onError(err?.message || 'Could not reach sender code'); stopPeerSync(); });
}

export function renderSafeMarkdown(mdText = '') {
  const raw = String(mdText || '').trim();
  if (!raw) return '';
  if (window.marked && typeof window.marked.parse === 'function') {
    return window.marked.parse(raw, { breaks: true, gfm: true })
      .replace(/<\s*(script|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }
  return raw.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
}

export function openUnicodePrintBooklet(title, sections = [], lang = 'en') {
  const win = window.open('', '_blank');
  if (!win) throw new Error('Popup blocked — allow popups to generate Unicode PDF booklet.');
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const cards = sections.map((sec) => {
    let body = '';
    if (Array.isArray(sec.verses) && sec.verses.length) {
      body = sec.verses.map((v) => {
        const m = lang === 'hi' ? (v.h || v.e || '') : (v.e || v.h || '');
        return `${v.s ? `<p class="sa">${esc(v.s)}</p>` : ''}${m ? `<p class="tr">${esc(m)}</p>` : ''}`;
      }).join('');
    } else {
      const paras = (lang === 'hi' && sec.paragraphs_hi?.length) ? sec.paragraphs_hi : (sec.paragraphs || [getPrimaryExcerpt(sec, lang).text]);
      body = paras.map((p) => `<p class="tr">${esc(p)}</p>`).join('');
    }
    const subp = lang === 'hi' && sec.subparva_hi ? sec.subparva_hi : sec.subparva;
    return `<article class="v"><div class="ref">MBH ${sec.parva}.${sec.section}${subp ? ` · ${esc(subp)}` : ''}</div>${body}</article>`;
  }).join('');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(title)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet">
    <style>body{font-family:'Inter','Noto Sans Devanagari',sans-serif;max-width:780px;margin:30px auto;padding:0 24px;color:#111;line-height:1.7}h1{font-size:24px;border-bottom:2px solid #b45309;padding-bottom:8px}.sub{font-size:12px;color:#555;margin-bottom:24px}.v{border-bottom:1px solid #e2e8f0;padding:14px 0}.ref{font-weight:700;font-size:13px;color:#b45309;margin-bottom:8px}.sa{font-size:16px;color:#7c2d12;white-space:pre-line;text-align:center;margin:14px 0 6px;font-weight:600}.tr{font-size:14px;margin:0 0 12px}</style>
    </head><body><h1>${esc(title)}</h1><div class="sub">Shriman Mahabharatam Open Digital Archive · ${sections.length} Sections</div>${cards}<script>window.onload=()=>setTimeout(()=>window.print(),450);</script></body></html>`);
  win.document.close();
}

export const KEY_SECTIONS_BY_PARVA = {
  1:  [{ section: 1, label: 'Sec 1 · Anukramanika (Prologue)', label_hi: 'अध्याय 1 · अनुक्रमणिका पर्व' }, { section: 138, label: 'Sec 138 · Tournament of Princes', label_hi: 'अध्याय 138 · राजकुमारों की शस्त्र परीक्षा' }, { section: 190, label: 'Sec 190 · Draupadi Swayamvara', label_hi: 'अध्याय 190 · द्रौपदी स्वयंवर' }],
  2:  [{ section: 1, label: 'Sec 1 · Maya Sabha', label_hi: 'अध्याय 1 · मय सभा निर्माण' }, { section: 33, label: 'Sec 33 · Rajasuya Yajna', label_hi: 'अध्याय 33 · राजसूय यज्ञ' }, { section: 60, label: 'Sec 60 · Game of Dice', label_hi: 'अध्याय 60 · द्यूत क्रीड़ा प्रसंग' }],
  3:  [{ section: 1, label: 'Sec 1 · Departure to Forest', label_hi: 'अध्याय 1 · वनवास प्रस्थान' }, { section: 39, label: 'Sec 39 · Arjuna & Pashupatastra', label_hi: 'अध्याय 39 · अर्जुन एवं पाशुपतास्त्र' }, { section: 311, label: 'Sec 311 · Yaksha Prashna', label_hi: 'अध्याय 311 · यक्ष प्रश्न' }],
  4:  [{ section: 1, label: 'Sec 1 · Entering Matsya Incognito', label_hi: 'अध्याय 1 · मत्स्य देश में अज्ञातवास' }, { section: 53, label: 'Sec 53 · Uttara Gograhana Battle', label_hi: 'अध्याय 53 · उत्तर गोग्रहण युद्ध' }],
  5:  [{ section: 33, label: 'Sec 33 · Vidura Niti Begins', label_hi: 'अध्याय 33 · विदुर नीति प्रारंभ' }, { section: 42, label: 'Sec 42 · Sanatsujatiya', label_hi: 'अध्याय 42 · सनत्सुजातीय उपदेश' }, { section: 90, label: 'Sec 90 · Krishna’s Peace Embassy', label_hi: 'अध्याय 90 · श्रीकृष्ण का शांति दूत अभियान' }],
  6:  [{ section: 25, label: 'Sec 25 · Bhagavad Gita Begins', label_hi: 'अध्याय 25 · श्रीमद्भगवद्गीता प्रारंभ' }, { section: 43, label: 'Sec 43 · Day 1 of Kurukshetra', label_hi: 'अध्याय 43 · कुरुक्षेत्र युद्ध प्रथम दिवस' }, { section: 120, label: 'Sec 120 · Bhishma on Bed of Arrows', label_hi: 'अध्याय 120 · भीष्म शरशय्या प्रसंग' }],
  7:  [{ section: 33, label: 'Sec 33 · Chakravyuha & Abhimanyu', label_hi: 'अध्याय 33 · चक्रव्यूह एवं अभिमन्यु' }, { section: 146, label: 'Sec 146 · Fall of Jayadratha', label_hi: 'अध्याय 146 · जयद्रथ वध' }, { section: 190, label: 'Sec 190 · Fall of Drona', label_hi: 'अध्याय 190 · आचार्य द्रोण प्रसंग' }],
  8:  [{ section: 1, label: 'Sec 1 · Karna Named Commander', label_hi: 'अध्याय 1 · कर्ण सेनापतित्व' }, { section: 87, label: 'Sec 87 · Karna vs Arjuna Final Duel', label_hi: 'अध्याय 87 · कर्ण-अर्जुन निर्णायक युद्ध' }],
  9:  [{ section: 1, label: 'Sec 1 · Day 18 — Shalya Command', label_hi: 'अध्याय 1 · 18वाँ दिवस — शल्य सेनापतित्व' }, { section: 57, label: 'Sec 57 · Bhima vs Duryodhana Mace Duel', label_hi: 'अध्याय 57 · भीम-दुर्योधन गदायुद्ध' }],
  10: [{ section: 1, label: 'Sec 1 · Night at the Camp', label_hi: 'अध्याय 1 · रात्रि शिविर प्रसंग' }, { section: 13, label: 'Sec 13 · Brahmastra Confrontation', label_hi: 'अध्याय 13 · ब्रह्मास्त्र प्रसंग' }],
  11: [{ section: 16, label: 'Sec 16 · Gandhari Surveys Kurukshetra', label_hi: 'अध्याय 16 · गांधारी का रणभूमि दर्शन' }],
  12: [{ section: 56, label: 'Sec 56 · Bhishma’s Rajadharma', label_hi: 'अध्याय 56 · भीष्म राजधर्म उपदेश' }, { section: 174, label: 'Sec 174 · Mokshadharma Begins', label_hi: 'अध्याय 174 · मोक्षधर्म प्रारंभ' }],
  13: [{ section: 149, label: 'Sec 149 · Vishnu Sahasranama', label_hi: 'अध्याय 149 · श्रीविष्णुसहस्रनाम' }, { section: 167, label: 'Sec 167 · Bhishma’s Departure', label_hi: 'अध्याय 167 · पितामह भीष्म का महाप्रयाण' }],
  14: [{ section: 16, label: 'Sec 16 · Anugita Begins', label_hi: 'अध्याय 16 · अनुगीता प्रारंभ' }],
  15: [{ section: 1, label: 'Sec 1 · Dhritarashtra’s Retreat', label_hi: 'अध्याय 1 · धृतराष्ट्र का वानप्रस्थ गमन' }],
  16: [{ section: 1, label: 'Sec 1 · Passing of the Yadavas', label_hi: 'अध्याय 1 · यदुवंश उपसंहार' }],
  17: [{ section: 1, label: 'Sec 1 · The Great Himalayan Ascent', label_hi: 'अध्याय 1 · महाप्रस्थान एवं हिमालय आरोहण' }],
  18: [{ section: 1, label: 'Sec 1 · Yudhishthira’s Final Test', label_hi: 'अध्याय 1 · धर्मराज युधिष्ठिर की अंतिम परीक्षा' }]
};

export function estimateSectionReadMinutes(paragraphsCount = 6) {
  return Math.max(2, Math.round(Number(paragraphsCount || 6) * 0.8));
}

export function getRelatedSectionRefs(parva, section) {
  const cur = `${Number(parva)}.${Number(section)}`;
  const pool = ['1.1', '2.60', '3.311', '5.33', '5.90', '6.25', '7.33', '8.87', '12.56', '13.149'];
  return pool.filter((ref) => ref !== cur).slice(0, 4);
}

export function celebrateMilestone() {
  if (typeof window.confetti === 'function') {
    window.confetti({ particleCount: 70, spread: 68, origin: { y: 0.65 }, colors: ['#f59e0b', '#fcd34d', '#38bdf8', '#22c55e'] });
  }
}

export function mountGiscusWidget(containerEl, repoSlug, termId, theme = 'amoled') {
  if (!containerEl || !repoSlug || !repoSlug.includes('/')) return;
  containerEl.innerHTML = '';
  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-repo', repoSlug);
  script.setAttribute('data-mapping', 'specific');
  script.setAttribute('data-term', `MBH-${termId}`);
  script.setAttribute('data-reactions-enabled', '1');
  script.setAttribute('data-emit-metadata', '0');
  script.setAttribute('data-input-position', 'top');
  script.setAttribute('data-theme', theme === 'amoled' ? 'noborder_dark' : 'light');
  script.setAttribute('data-lang', 'en');
  containerEl.appendChild(script);
}

export function runGuidedTour() {
  const driverFactory = window.driver?.js?.driver;
  if (typeof driverFactory !== 'function') return false;
  const tour = driverFactory({
    showProgress: true,
    animate: true,
    steps: [
      { element: '#cmd-trigger', popover: { title: 'Instant Jump & Voice Search', description: 'Press Ctrl+K to jump straight to any section (6.25), War Day (day 13), or character (karna).' } },
      { element: '#tanpura-quick-btn', popover: { title: 'Meditative Tanpura Drone', description: 'Toggle a calm Sa–Pa–Sa drone while reading Sanskrit Adhyayas or studying Vidura Niti.' } },
      { element: '#settings-trigger', popover: { title: 'Language, 12 Scripts & Offline Parvas', description: 'Switch app language, pick from 12 Indian scripts, download Parvas offline, or pair devices.' } },
      { element: '#app', popover: { title: 'Complete Mahabharata Archive', description: 'Browse all 18 Parvas, 18-Day Kurukshetra War tracker, Sacred Jewels, and 307 Triguna-classified characters.' } }
    ]
  });
  tour.drive();
  return true;
}

export function downloadCompletionCertificate(planTitle, subtitle = 'Shriman Mahabharatam Open Scripture Archive') {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0b0b10');
  grad.addColorStop(1, '#000000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(74, 74, canvas.width - 148, canvas.height - 148);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f59e0b';
  ctx.font = '600 66px "Tiro Devanagari Sanskrit", "Noto Sans Devanagari", serif';
  ctx.fillText('जय', canvas.width / 2, 190);
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillStyle = '#a1a1b5';
  ctx.fillText('CERTIFICATE OF MAHABHARATA STUDY COMPLETION', canvas.width / 2, 265);
  ctx.font = '700 48px "Inter", "Noto Sans Devanagari", sans-serif';
  ctx.fillStyle = '#fcd34d';
  ctx.fillText(String(planTitle || 'Mahabharata Study Track'), canvas.width / 2, 410);
  ctx.font = '400 28px "Inter", "Noto Sans Devanagari", sans-serif';
  ctx.fillStyle = '#f5f5f7';
  ctx.fillText('Awarded for dedicated study of Maharshi Vedavyasa’s timeless Itihasa', canvas.width / 2, 520);
  ctx.font = '600 34px "Tiro Devanagari Sanskrit", "Noto Sans Devanagari", serif';
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('श्रीमन्महाभारतम् · Shriman Mahabharatam', canvas.width / 2, 585);

  const dateStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#a1a1b5';
  ctx.fillText(`COMPLETED ON ${dateStr.toUpperCase()}`, canvas.width / 2, 745);
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillStyle = '#6e6e82';
  ctx.fillText(subtitle.toUpperCase(), canvas.width / 2, 970);

  const link = document.createElement('a');
  link.download = `mahabharata-certificate-${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}
