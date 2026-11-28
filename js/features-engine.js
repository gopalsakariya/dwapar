/**
 * features-engine.js (Mahabharata Enterprise v1.0)
 * HTML Helpers, Adjacent Section Math Across 18 Parvas, Passage of the Day,
 * Multi-Parva + 307-Character Search with 18-Parva Concordance, Smart Ctrl+K,
 * Audio Recitation Engine + Android Media Session, and High-DPI Poster Studio.
 */

import {
  getAllCachedSections,
  getCatalogIndex,
  getCharacters,
  getParvas,
  getPrimaryExcerpt,
  getSection
} from './data-engine.js';

import {
  KURUKSHETRA_WAR_DAYS,
  MAHABHARATA_COMPASS_TOPICS,
  MAHABHARATA_JEWELS,
  transliterateSanskrit
} from './pro-engines.js';

import {
  APP_LANGUAGES,
  getActiveLang,
  getLocalizedParvaName,
  t
} from './i18n.js';

import { updateMediaSession } from './v3-native.js';

export function escapeHtml(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function highlightQuery(text = '', query = '') {
  const safe = escapeHtml(text);
  const terms = String(query || '').trim().split(/\s+/).filter((w) => w.length >= 2).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!terms.length) return safe;
  return safe.replace(new RegExp(`(${terms.join('|')})`, 'gi'), '<mark>$1</mark>');
}

export function truncateText(text = '', maxLen = 220) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen).trim()}…`;
}

/* ==========================================================================
   Adjacent Section Navigation Across All 18 Parvas
   ========================================================================== */
export async function getAdjacentSections(parva, section) {
  const p = Number(parva);
  const s = Number(section);
  const idx = await getCatalogIndex().catch(() => null);
  const parvas = idx?.parvas || [];
  const pObj = parvas.find((item) => Number(item.parva) === p);
  if (!pObj) return { prev: null, next: null };

  const sections = pObj.sections || [];
  const pos = sections.findIndex((item) => Number(item.section) === s);

  let prev = null;
  if (pos > 0) prev = { parva: p, section: sections[pos - 1].section };
  else if (p > 1) {
    const prevP = parvas.find((item) => Number(item.parva) === p - 1);
    const lastS = prevP?.sections?.[prevP.sections.length - 1];
    if (lastS) prev = { parva: p - 1, section: lastS.section };
  }

  let next = null;
  if (pos >= 0 && pos < sections.length - 1) next = { parva: p, section: sections[pos + 1].section };
  else if (p < 18) {
    const nextP = parvas.find((item) => Number(item.parva) === p + 1);
    const firstS = nextP?.sections?.[0];
    if (firstS) next = { parva: p + 1, section: firstS.section };
  }

  return { prev, next };
}

/* ==========================================================================
   Deterministic Passage of the Day
   ========================================================================== */
const ICONIC_SECTIONS = [
  [1, 1], [2, 60], [3, 311], [4, 1], [5, 33], [5, 42], [5, 90],
  [6, 25], [6, 118], [7, 33], [7, 146], [8, 87], [9, 57],
  [12, 56], [12, 174], [13, 149], [14, 16], [18, 1]
];

export function getPassageOfTheDayRef(date = new Date()) {
  const dayIndex = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const [parva, section] = ICONIC_SECTIONS[Math.abs(dayIndex) % ICONIC_SECTIONS.length];
  return { parva, section };
}

export async function loadPassageOfTheDay() {
  const { parva, section } = getPassageOfTheDayRef();
  return getSection(parva, section);
}

/* ==========================================================================
   Fast Indexed Multi-Parva + 307-Character Search (With 18-Parva Concordance)
   ========================================================================== */
let cachedCorpus = [];
let indexedCount = -1;

export function invalidateSearchIndex() { cachedCorpus = []; indexedCount = -1; }

export async function ensureSearchIndex(forceRebuild = false) {
  let rows = await getAllCachedSections();
  if (!rows.length && typeof window !== 'undefined' && window.Dexie && !forceRebuild) {
    try {
      const { db, HINDI_PARVAS_BASE_URL, PARVAS_BASE_URL, getParvas, makeSectionId } = await import('./data-engine.js');
      const hiOnly = await db.hindi.toArray().catch(() => []);
      if (hiOnly.length) {
        rows = hiOnly
          .sort((a, b) => (a.parva - b.parva) || (a.section - b.section))
          .map((h) => {
            const vTxt = Array.isArray(h.verses) ? h.verses.map((v) => `${v.s || ''} ${v.h || ''} ${v.e || ''}`).join(' ') : '';
            const pTxt = Array.isArray(h.paragraphs_hi) ? h.paragraphs_hi.join(' ') : '';
            return {
              id: h.id, parva: h.parva, section: h.section,
              subparva: h.subparva_hi || '', subparva_hi: h.subparva_hi || '', summary_hi: h.summary_hi || '',
              verses: h.verses || [], paragraphs_hi: h.paragraphs_hi || [], paragraphs: [],
              searchText: `${h.id} ${h.subparva_hi || ''} ${h.summary_hi || ''} ${vTxt} ${pTxt}`.toLowerCase()
            };
          });
      } else if (navigator.onLine !== false) {
        // Bootstrap core Parvas (6 Bhishma, 1 Adi, 5 Udyoga, 3 Vana) in memory so search works immediately
        const parvas = await getParvas().catch(() => []);
        const bootNums = [6, 1, 5, 3, 2, 7, 12, 13];
        const booted = [];
        for (const pNum of bootNums) {
          const pMeta = parvas.find((x) => Number(x.parva) === pNum);
          if (!pMeta) continue;
          const [hiArr, enArr] = await Promise.all([
            fetch(`${HINDI_PARVAS_BASE_URL}/${pMeta.parva_file}`).then((r) => r.ok ? r.json() : []).catch(() => []),
            fetch(`${PARVAS_BASE_URL}/${pMeta.parva_file}`).then((r) => r.ok ? r.json() : []).catch(() => [])
          ]);
          const enMap = new Map((Array.isArray(enArr) ? enArr : []).map((row, i) => [row.id || makeSectionId(pNum, row.section || i + 1), row]));
          for (const h of (Array.isArray(hiArr) ? hiArr : [])) {
            const id = h.id || makeSectionId(pNum, h.section || 1);
            const en = enMap.get(id) || {};
            const vTxt = Array.isArray(h.verses) ? h.verses.map((v) => `${v.s || ''} ${v.h || ''} ${v.e || ''}`).join(' ') : '';
            const enTxt = Array.isArray(en.paragraphs) ? en.paragraphs.join(' ') : '';
            booted.push({
              id, parva: pNum, section: Number(h.section || 1),
              subparva: en.subparva || h.subparva_hi || '', subparva_hi: h.subparva_hi || '', summary_hi: h.summary_hi || '',
              verses: h.verses || [], paragraphs_hi: h.paragraphs_hi || [], paragraphs: en.paragraphs || [],
              summary: en.summary || h.summary_hi || '',
              searchText: `${id} ${en.subparva || ''} ${h.subparva_hi || ''} ${h.summary_hi || ''} ${vTxt} ${enTxt}`.toLowerCase()
            });
          }
        }
        if (booted.length) {
          cachedCorpus = booted;
          indexedCount = booted.length;
          return { count: indexedCount };
        }
      }
    } catch { /* ignore */ }
  }
  if (!rows.length && typeof window !== 'undefined' && window.Dexie) {
    try {
      const { db } = await import('./data-engine.js');
      const hiOnly = await db.hindi.toArray();
      if (hiOnly.length) {
        rows = hiOnly
          .sort((a, b) => (a.parva - b.parva) || (a.section - b.section))
          .map((h) => {
            const vTxt = Array.isArray(h.verses) ? h.verses.map((v) => `${v.s || ''} ${v.h || ''} ${v.e || ''}`).join(' ') : '';
            const pTxt = Array.isArray(h.paragraphs_hi) ? h.paragraphs_hi.join(' ') : '';
            return {
              id: h.id,
              parva: h.parva,
              section: h.section,
              subparva: h.subparva_hi || '',
              subparva_hi: h.subparva_hi || '',
              summary_hi: h.summary_hi || '',
              verses: h.verses || [],
              paragraphs_hi: h.paragraphs_hi || [],
              paragraphs: [],
              searchText: `${h.id} ${h.subparva_hi || ''} ${h.summary_hi || ''} ${vTxt} ${pTxt}`.toLowerCase()
            };
          });
      }
    } catch { /* ignore */ }
  }
  if (!forceRebuild && rows.length === indexedCount) return { count: indexedCount };
  cachedCorpus = rows;
  indexedCount = rows.length;
  return { count: indexedCount };
}

export async function searchScripture(query, options = {}) {
  const { parva = 'all', limit = 60 } = options;
  const trimmed = String(query || '').trim();
  const [{ count }, characters] = await Promise.all([ensureSearchIndex(), getCharacters()]);
  const parvaCounts = new Array(18).fill(0);

  const directMatch = trimmed.match(/^(?:mbh\s*)?(\d{1,2})[.:/\s-]+(\d{1,3})$/i);
  if (directMatch) {
    const p = Number(directMatch[1]);
    const s = Number(directMatch[2]);
    if (p >= 1 && p <= 18 && s >= 1) {
      try {
        const directSec = await getSection(p, s);
        parvaCounts[p - 1] = 1;
        return { results: [{ item: directSec, direct: true }], matchedCharacters: [], totalIndexed: Math.max(count, 1), totalMatched: 1, parvaCounts };
      } catch { /* fall through */ }
    }
  }

  const qLower = trimmed.toLowerCase();
  const matchedCharacters = qLower.length >= 2
    ? characters.filter((c) => `${c.name} ${c.sanskrit} ${c.title} ${c.kingdom} ${c.guna} ${c.weapons} ${c.events}`.toLowerCase().includes(qLower)).slice(0, 8)
    : [];

  if (!trimmed) {
    for (const row of cachedCorpus) { if (row.parva >= 1 && row.parva <= 18) parvaCounts[row.parva - 1]++; }
    const subset = cachedCorpus.filter((r) => parva === 'all' || r.parva === Number(parva)).slice(0, limit).map((item) => ({ item }));
    return { results: subset, matchedCharacters: [], totalIndexed: count, totalMatched: cachedCorpus.length, parvaCounts };
  }

  if (count === 0) return { results: [], matchedCharacters, totalIndexed: 0, totalMatched: 0, parvaCounts };

  const PHONETIC_SYNONYMS = {
    krishna: ['कृष्ण', 'कृष्णा', 'vasudeva', 'वासुदेव'], 'कृष्ण': ['krishna', 'vasudeva'],
    arjuna: ['अर्जुन', 'partha', 'पार्थ'], 'अर्जुन': ['arjuna', 'partha'],
    bhishma: ['भीष्म', 'bhisma', 'देवव्रत'], 'भीष्म': ['bhishma', 'bhisma'],
    karna: ['कर्ण', 'radheya', 'अंगराज'], 'कर्ण': ['karna', 'radheya'],
    drona: ['द्रोण', 'dronacharya'], 'द्रोण': ['drona', 'dronacharya'],
    yudhishthira: ['युधिष्ठिर', 'dharmaraja', 'धर्मराज'], 'युधिष्ठिर': ['yudhishthira', 'dharmaraja'],
    bhima: ['भीम', 'भीमसेन', 'bhimasena'], 'भीम': ['bhima', 'bhimasena'],
    draupadi: ['द्रौपदी', 'panchali', 'पांचाली'], 'द्रौपदी': ['draupadi', 'panchali'],
    duryodhana: ['दुर्योधन', 'suyodhana'], 'दुर्योधन': ['duryodhana'],
    vidura: ['विदुर'], 'विदुर': ['vidura'],
    dharma: ['धर्म'], 'धर्म': ['dharma'],
    gita: ['गीता', 'भगवद्गीता'], 'गीता': ['gita', 'bhagavad'],
    kurukshetra: ['कुरुक्षेत्र'], 'कुरुक्षेत्र': ['kurukshetra'],
    chakravyuha: ['चक्रव्यूह'], 'चक्रव्यूह': ['chakravyuha'],
    abhimanyu: ['अभिमन्यु'], 'अभिमन्यु': ['abhimanyu'],
    vyasa: ['व्यास', 'वेदव्यास'], 'व्यास': ['vyasa'],
    yaksha: ['यक्ष'], 'यक्ष': ['yaksha'],
    vishnu: ['विष्णु'], 'विष्णु': ['vishnu'],
    ashwatthama: ['अश्वत्थामा'], 'अश्वत्थामा': ['ashwatthama'],
    shakuni: ['शकुनि'], 'शकुनि': ['shakuni']
  };
  const terms = qLower.split(/\s+/).filter((w) => w.length >= 2);
  const matches = [];
  for (const row of cachedCorpus) {
    const hay = row.searchText || `${row.id} ${row.subparva || ''} ${(row.paragraphs || []).join(' ')}`.toLowerCase();
    const sheetHay = row.sheet ? `${(row.sheet.tags || []).join(' ')} ${row.sheet.notes || ''} ${row.sheet.custom_hi || ''}`.toLowerCase() : '';
    const combined = sheetHay ? `${hay} ${sheetHay}` : hay;

    let ok = true;
    for (const term of terms.length ? terms : [qLower]) {
      const alts = PHONETIC_SYNONYMS[term] || [];
      if (!combined.includes(term) && !alts.some((alt) => combined.includes(alt))) { ok = false; break; }
    }
    if (ok) {
      if (row.parva >= 1 && row.parva <= 18) parvaCounts[row.parva - 1]++;
      if (parva === 'all' || row.parva === Number(parva)) matches.push({ item: row });
    }
  }

  return { results: matches.slice(0, limit), matchedCharacters, totalIndexed: count, totalMatched: matches.length, parvaCounts };
}

/* ==========================================================================
   Smart Command Palette Resolver (Ctrl+K)
   Supports: "6.25", "bhishma 25", "day 13", "karna", "vidura niti", Parvas
   ========================================================================== */
const PARVA_ALIASES = [
  { p: 1, re: /\b(adi|आदि)\b/i }, { p: 2, re: /\b(sabha|सभा)\b/i }, { p: 3, re: /\b(vana|aranya|वन)\b/i },
  { p: 4, re: /\b(virata|विराट)\b/i }, { p: 5, re: /\b(udyoga|उद्योग)\b/i }, { p: 6, re: /\b(bhishma|भीष्म)\b/i },
  { p: 7, re: /\b(drona|द्रोण)\b/i }, { p: 8, re: /\b(karna|कर्ण)\b/i }, { p: 9, re: /\b(shalya|शल्य)\b/i },
  { p: 10, re: /\b(sauptika|सौप्तिक)\b/i }, { p: 11, re: /\b(stri|स्त्री)\b/i }, { p: 12, re: /\b(shanti|शान्ति|शांति)\b/i },
  { p: 13, re: /\b(anushasana|अनुशासन)\b/i }, { p: 14, re: /\b(ashvamedhika|आश्वमेधिक)\b/i },
  { p: 15, re: /\b(ashramavasika|आश्रमवासिक)\b/i }, { p: 16, re: /\b(mausala|मौसल)\b/i },
  { p: 17, re: /\b(mahaprasthanika|महाप्रस्थानिक)\b/i }, { p: 18, re: /\b(svargarohana|स्वर्गारोहण)\b/i }
];

function getLocalizedCommands() {
  return [
    { type: 'route', title: t('parvasHeading'), subtitle: t('parvasSub'), route: '#/', badge: t('navParvas') },
    { type: 'route', title: t('tabWar'), subtitle: 'Day 1–18 commanders, Vyuhas & direct battle links', route: '#/explore?tab=war', badge: '18 DAYS' },
    { type: 'route', title: t('tabJewels'), subtitle: 'Bhagavad Gita, Vidura Niti, Yaksha Prashna & Vishnu Sahasranama', route: '#/explore?tab=jewels', badge: '7 JEWELS' },
    { type: 'route', title: t('tabCharacters'), subtitle: '307 canonical Mahabharata figures with Triguna filter', route: '#/explore?tab=characters', badge: '307' },
    { type: 'route', title: t('tabGraph'), subtitle: 'Interactive Pandava vs Kaurava faction graph', route: '#/explore?tab=graph', badge: 'GRAPH' },
    { type: 'route', title: t('tabCompass'), subtitle: t('proHubSub'), route: '#/explore?tab=compass', badge: 'NITI' },
    { type: 'route', title: t('tabFlashcards'), subtitle: 'SM-2 spaced repetition deck', route: '#/explore?tab=flashcards', badge: 'SRS' },
    { type: 'route', title: t('tabPlans'), subtitle: '7-Day War Track, 7-Day Jewels & 18-Parva Tour', route: '#/explore?tab=plans', badge: 'PLANS' },
    { type: 'route', title: 'Bharata-varsha Geo-Map', subtitle: 'Interactive kingdoms, 12-year exile & Kurukshetra map', route: '#/explore?tab=map', badge: 'MAP' },
    { type: 'route', title: 'Royal Genealogy (Vamshavali)', subtitle: 'Chandravamsha, Yaduvamsha & Panchala family trees', route: '#/explore?tab=genealogy', badge: 'TREE' },
    { type: 'route', title: 'Divyastra & Weapons Codex', subtitle: 'Brahmastra, Pashupatastra, Gandiva & sacred conches', route: '#/explore?tab=astras', badge: 'ASTRAS' },
    { type: 'route', title: 'Astronomical Chronology', subtitle: 'Kali Samvat, eclipses & Bhishma Uttarayana timeline', route: '#/explore?tab=chronology', badge: 'ERA' },
    { type: 'route', title: 'Harivamsha (Khila Parva)', subtitle: '19th Appendix: Harivamsha, Vishnu & Bhavishya Parvas', route: '#/explore?tab=harivamsha', badge: 'KHILA' },
    { type: 'route', title: 'Yaksha Prashna Quiz Arena', subtitle: 'Test your Mahabharata knowledge with scripture links', route: '#/explore?tab=quiz', badge: 'QUIZ' },
    { type: 'route', title: 'Human Audio Archive', subtitle: 'Free Internet Archive MP3 streams & Dyuganga chanting', route: '#/explore?tab=audio', badge: 'AUDIO' },
    { type: 'route', title: t('searchHeading'), subtitle: t('searchSub'), route: '#/search', badge: t('navSearch') },
    { type: 'route', title: t('libraryHeading'), subtitle: t('librarySub'), route: '#/library', badge: t('navLibrary') },
    { type: 'route', title: t('analyticsHeading'), subtitle: t('analyticsSub'), route: '#/analytics', badge: t('navAnalytics') }
  ];
}

export async function resolveCommandPalette(rawQuery) {
  const q = String(rawQuery || '').trim();
  const staticCommands = getLocalizedCommands();
  const items = [];

  if (!q) {
    const potd = getPassageOfTheDayRef();
    items.push({
      type: 'section',
      title: `${t('votdBadge')} — MBH ${potd.parva}.${potd.section}`,
      subtitle: getLocalizedParvaName(potd.parva),
      route: `#/section/${potd.parva}/${potd.section}`,
      badge: `${potd.parva}.${potd.section}`
    });
    return [...items, ...staticCommands].slice(0, 12);
  }

  // 1. Direct Parva.Section jump ("6.25")
  const secMatch = q.match(/^(?:mbh\s*)?(\d{1,2})[.:/\s-]+(\d{1,3})$/i);
  if (secMatch && Number(secMatch[1]) >= 1 && Number(secMatch[1]) <= 18) {
    const [, p, s] = secMatch;
    items.push({
      type: 'section',
      title: `${getLocalizedParvaName(p)} · ${t('sectionLabel')} ${s}`,
      subtitle: `Open MBH ${p}.${s} Study Studio`,
      route: `#/section/${p}/${s}`,
      badge: `MBH ${p}.${s}`
    });
  }

  // 2. Kurukshetra War Day jump ("day 13" or "दिवस 13")
  const dayMatch = q.match(/^(?:day|war\s*day|दिवस)\s*(\d{1,2})$/i);
  if (dayMatch) {
    const dNum = Number(dayMatch[1]);
    const dayObj = KURUKSHETRA_WAR_DAYS.find((d) => d.day === dNum);
    if (dayObj) {
      items.push({
        type: 'war',
        title: `Kurukshetra Day ${dayObj.day} — ${dayObj.vyuha}`,
        subtitle: dayObj.commanders,
        route: `#/section/${dayObj.parva}/${dayObj.section}`,
        badge: `DAY ${dayObj.day}`
      });
    }
  }

  // 3. Named Parva + Section ("bhishma 25")
  const namedSec = q.match(/([a-z\u0900-\u097F]+)\s+(?:parva\s+)?(?:sec(?:tion)?\s+)?(\d{1,3})/i);
  if (namedSec) {
    const alias = PARVA_ALIASES.find((a) => a.re.test(namedSec[1]));
    if (alias) {
      items.push({
        type: 'section',
        title: `${getLocalizedParvaName(alias.p)} · ${t('sectionLabel')} ${namedSec[2]}`,
        subtitle: 'Jump directly to Section reader',
        route: `#/section/${alias.p}/${namedSec[2]}`,
        badge: `${alias.p}.${namedSec[2]}`
      });
    }
  }

  const qLower = q.toLowerCase();

  // 4. Match Sacred Jewels
  for (const j of MAHABHARATA_JEWELS) {
    if (`${j.title} ${j.sanskrit} ${j.desc}`.toLowerCase().includes(qLower)) {
      items.push({
        type: 'jewel',
        title: `${j.title} (${j.sanskrit})`,
        subtitle: `${getLocalizedParvaName(j.parva)} · ${t('sectionLabel')} ${j.section}`,
        route: `#/section/${j.parva}/${j.section}`,
        badge: 'JEWEL'
      });
    }
  }

  // 5. Match Parvas
  const parvas = await getParvas().catch(() => []);
  for (const pObj of parvas) {
    if (`${pObj.parva} ${pObj.name_en} ${pObj.name_hi} ${pObj.subtitle}`.toLowerCase().includes(qLower)) {
      items.push({
        type: 'parva',
        title: `${t('parvaLabel')} ${pObj.parva}: ${getLocalizedParvaName(pObj.parva, pObj)}`,
        subtitle: `${pObj.sections_count} ${t('sectionsLabel')}`,
        route: `#/parva/${pObj.parva}`,
        badge: `P${pObj.parva}`
      });
    }
  }

  // 6. Match 307 Characters
  const characters = await getCharacters().catch(() => []);
  for (const ch of characters) {
    if (`${ch.name} ${ch.sanskrit} ${ch.title} ${ch.guna}`.toLowerCase().includes(qLower)) {
      items.push({
        type: 'character',
        title: `${ch.name}${ch.sanskrit ? ` (${ch.sanskrit})` : ''}`,
        subtitle: `${ch.title || ch.kingdom || 'Mahabharata Character'}${ch.guna ? ` · ${ch.guna.toUpperCase()}` : ''}`,
        route: `#/explore?tab=characters&q=${encodeURIComponent(ch.name)}`,
        badge: 'CHAR'
      });
      if (items.length >= 9) break;
    }
  }

  // 7. Match Dharma Compass
  const activeLang = getActiveLang();
  for (const topic of MAHABHARATA_COMPASS_TOPICS) {
    if (`${topic.title} ${topic.hindi} ${topic.desc}`.toLowerCase().includes(qLower)) {
      items.push({
        type: 'topic',
        title: `${t('tabCompass')}: ${activeLang === 'hi' ? topic.hindi : topic.title}`,
        subtitle: `${topic.sections.length} ${t('sectionsLabel')}`,
        route: `#/explore?tab=compass&topic=${topic.id}`,
        badge: 'NITI'
      });
    }
  }

  for (const cmd of staticCommands) {
    if (`${cmd.title} ${cmd.subtitle}`.toLowerCase().includes(qLower)) items.push(cmd);
  }

  items.push({
    type: 'search',
    title: `${t('navSearch')}: “${q}”`,
    subtitle: t('searchSub'),
    route: `#/search?q=${encodeURIComponent(q)}`,
    badge: t('navSearch')
  });

  const seen = new Set();
  return items.filter((it) => { if (seen.has(it.route)) return false; seen.add(it.route); return true; }).slice(0, 12);
}

/* ==========================================================================
   Audio Recitation Engine + Android Media Session
   ========================================================================== */
function getSpeechLocaleForLang(langCode) {
  const entry = APP_LANGUAGES.find((l) => l.code === langCode);
  return entry?.speech || (langCode === 'hi' || langCode === 'sa' ? 'hi-IN' : 'en-IN');
}

class AudioRecitationEngine {
  constructor() {
    this.audioEl = null;
    this.isPlaying = false;
    this.loop = false;
    this.rate = 0.95;
    this.listeners = new Set();
    this.queue = [];
    this.currentSecObj = null;
    this.currentOptions = {};
    this.loopTimer = null;
    this.navHandlers = { onPrev: null, onNext: null };
  }
  setNavigationHandlers({ onPrev = null, onNext = null } = {}) { this.navHandlers = { onPrev, onNext }; }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(state) { this.listeners.forEach((fn) => fn(state)); }
  setRate(rate) {
    this.rate = Math.max(0.6, Math.min(1.6, Number(rate) || 1));
    if (this.audioEl) this.audioEl.playbackRate = this.rate;
  }
  setLoop(enabled) {
    this.loop = Boolean(enabled);
    if (this.audioEl && this.currentOptions.mode !== 'both') this.audioEl.loop = this.loop;
    this.emit({ playing: this.isPlaying, loop: this.loop, sectionId: this.currentSecObj?.id || null });
  }
  stop() {
    clearTimeout(this.loopTimer);
    this.queue = [];
    if (this.audioEl) {
      this.audioEl.onended = null; this.audioEl.onerror = null;
      this.audioEl.pause(); this.audioEl.currentTime = 0; this.audioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    const prev = this.currentSecObj;
    this.isPlaying = false;
    this.currentSecObj = null;
    if (prev) {
      updateMediaSession(prev, this.currentOptions.parvaName || '', {
        playing: false, onPlay: () => this.playSection(prev, this.currentOptions),
        onStop: () => this.stop(), onPrev: this.navHandlers.onPrev, onNext: this.navHandlers.onNext
      });
    }
    this.emit({ playing: false, loop: this.loop, sectionId: null });
  }
  pickVoice(locale) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const full = String(locale || 'en-IN').toLowerCase();
    const short = full.split('-')[0];
    return voices.find((v) => v.lang?.toLowerCase() === full)
      || voices.find((v) => v.lang?.toLowerCase().startsWith(short))
      || voices.find((v) => v.lang?.toLowerCase().startsWith('en-in'))
      || voices[0] || null;
  }
  async playSection(secObj, options = {}) {
    const { mode = 'both', loop = this.loop, sanskritSnippet = '', overrideText = '', overrideLang = '', parvaName = '' } = options;
    this.stop();
    if (!secObj) return;
    this.currentSecObj = secObj;
    this.currentOptions = { mode, sanskritSnippet, overrideText, overrideLang, parvaName };
    this.loop = Boolean(loop);

    updateMediaSession(secObj, parvaName, {
      playing: true, onPlay: () => this.playSection(secObj, this.currentOptions),
      onStop: () => this.stop(), onPrev: this.navHandlers.onPrev, onNext: this.navHandlers.onNext
    });

    if (secObj.sheet?.audio_url) {
      const ok = await this._tryPlayAudioUrl(secObj, secObj.sheet.audio_url);
      if (ok) return;
    }
    this._speakSegments(secObj, this.currentOptions);
  }
  _tryPlayAudioUrl(secObj, audioUrl) {
    return new Promise((resolve) => {
      let settled = false;
      const audio = new Audio(audioUrl);
      audio.playbackRate = this.rate;
      audio.loop = this.loop;
      const timer = setTimeout(() => { if (!settled) { settled = true; audio.pause(); resolve(false); } }, 4500);
      audio.oncanplay = () => {
        if (settled) return;
        clearTimeout(timer); settled = true;
        this.audioEl = audio; this.isPlaying = true;
        this.emit({ playing: true, loop: this.loop, sectionId: secObj.id });
        audio.play().catch(() => { this.audioEl = null; this._speakSegments(secObj, this.currentOptions); });
        resolve(true);
      };
      audio.onerror = () => { clearTimeout(timer); if (!settled) { settled = true; resolve(false); } };
      audio.onended = () => { if (!this.loop) this.stop(); };
      audio.load();
    });
  }
  _speakSegments(secObj, opts) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) { this.stop(); return; }
    const segments = [];
    if ((opts.mode === 'sanskrit' || opts.mode === 'both') && opts.sanskritSnippet) {
      segments.push({ text: opts.sanskritSnippet.slice(0, 700), locale: 'hi-IN' });
    }
    if (opts.mode !== 'sanskrit') {
      const text = (opts.overrideText || getPrimaryExcerpt(secObj).text || '').slice(0, 1200).trim();
      if (text) {
        const lang = opts.overrideLang || (/[\u0900-\u097F]/.test(text) ? 'hi' : 'en');
        segments.push({ text, locale: getSpeechLocaleForLang(lang) });
      }
    }
    if (!segments.length) { this.stop(); return; }
    this.queue = segments;
    this.isPlaying = true;
    this.emit({ playing: true, loop: this.loop, sectionId: secObj.id });
    this._playNext(secObj.id);
  }
  _playNext(secId) {
    if (!this.isPlaying) return;
    if (!this.queue.length) {
      if (this.loop && this.currentSecObj?.id === secId) {
        this.loopTimer = setTimeout(() => { if (this.isPlaying && this.currentSecObj?.id === secId) this._speakSegments(this.currentSecObj, this.currentOptions); }, 900);
        return;
      }
      this.stop();
      return;
    }
    const seg = this.queue.shift();
    const u = new SpeechSynthesisUtterance(seg.text);
    u.lang = seg.locale; u.rate = this.rate;
    const v = this.pickVoice(seg.locale);
    if (v) u.voice = v;
    u.onend = () => { if (this.isPlaying && this.currentSecObj?.id === secId) this._playNext(secId); };
    u.onerror = () => this.stop();
    window.speechSynthesis.speak(u);
  }
}

export const audioEngine = new AudioRecitationEngine();

/* ==========================================================================
   High-DPI Mahabharata Quote Poster Studio
   ========================================================================== */
const POSTER_THEMES = {
  amoled:  { bgTop: '#08080c', bgBottom: '#000000', border: 'rgba(245, 158, 11, 0.38)', accent: '#f59e0b', sanskrit: '#fcd34d', body: '#e4e4ec', muted: '#8c8ca1', glow: 'rgba(245, 158, 11, 0.14)', stroke: '#000000' },
  sepia:   { bgTop: '#f6eedb', bgBottom: '#eadbc0', border: 'rgba(154, 52, 18, 0.35)',  accent: '#9a3412', sanskrit: '#7c2d12', body: '#2c2015', muted: '#6e573e', glow: 'rgba(154, 52, 18, 0.08)',  stroke: '#ffffff' },
  indigo:  { bgTop: '#0f1b3d', bgBottom: '#060c1f', border: 'rgba(251, 191, 36, 0.42)', accent: '#fbbf24', sanskrit: '#fef08a', body: '#e2e8f0', muted: '#94a3b8', glow: 'rgba(56, 189, 248, 0.16)', stroke: '#020617' },
  crimson: { bgTop: '#3b0d0c', bgBottom: '#140404', border: 'rgba(251, 146, 60, 0.45)', accent: '#fb923c', sanskrit: '#fed7aa', body: '#f8fafc', muted: '#cbd5e1', glow: 'rgba(249, 115, 22, 0.2)',  stroke: '#000000' }
};
const POSTER_DIMENSIONS = { square: { w: 1080, h: 1080 }, portrait: { w: 1080, h: 1350 }, reel: { w: 1080, h: 1920 }, wide: { w: 1920, h: 1080 } };

function wrapCanvasLines(ctx, text, maxWidth) {
  const lines = [];
  for (const para of String(text || '').split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const cand = `${cur} ${words[i]}`;
      if (ctx.measureText(cand).width <= maxWidth) cur = cand;
      else { lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
  }
  return lines;
}

export function renderSectionPoster(canvas, secObj, options = {}) {
  if (!canvas || !secObj) return;
  const {
    theme = 'amoled', ratio = 'square', includeTranslation = true, textOutline = false,
    watermark = 'MAHABHARATA ARCHIVE', displayScript = 'devanagari',
    parvaName = '', sanskritQuote = '', overrideExcerptText = '', bgImage = null, sizes = {}
  } = options;

  const { w: W, h: H } = POSTER_DIMENSIONS[ratio] || POSTER_DIMENSIONS.square;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const pal = POSTER_THEMES[theme] || POSTER_THEMES.amoled;
  const isWide = ratio === 'wide';
  const isReel = ratio === 'reel';

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, pal.bgTop); grad.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  if (bgImage && bgImage.width && bgImage.height) {
    const scale = Math.max(W / bgImage.width, H / bgImage.height);
    const dw = bgImage.width * scale;
    const dh = bgImage.height * scale;
    ctx.drawImage(bgImage, (W - dw) / 2, (H - dh) / 2, dw, dh);
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.1, W / 2, H / 2, Math.max(W, H) * 0.75);
    vig.addColorStop(0, 'rgba(0,0,0,0.58)');
    vig.addColorStop(1, 'rgba(0,0,0,0.86)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  const aura = ctx.createRadialGradient(W / 2, H * 0.3, 50, W / 2, H * 0.3, Math.max(W, H) * 0.55);
  aura.addColorStop(0, pal.glow); aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura; ctx.fillRect(0, 0, W, H);

  const pad = isWide ? 56 : 48;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
  ctx.lineWidth = 1;
  ctx.strokeRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2);

  const emblemSz = Number(sizes.emblem) || (isWide ? 46 : 54);
  const headerSz = Number(sizes.header) || 24;
  const sanskritSz = Number(sizes.sanskrit) || (isWide ? 38 : 34);
  const meaningSz = Number(sizes.meaning) || (isWide ? 28 : isReel ? 32 : 26);
  const footerSz = Number(sizes.footer) || 18;
  const footerY = H - (isReel ? 118 : 88);
  const maxBodyY = footerY - footerSz - 42;
  const maxW = W - (isWide ? 300 : 170);

  const topY = (isReel ? 200 : isWide ? 108 : 126) + Math.round(emblemSz * 0.35);
  ctx.textAlign = 'center';
  if (textOutline) { ctx.lineWidth = Math.max(3, Math.round(emblemSz * 0.1)); ctx.strokeStyle = pal.stroke; }
  ctx.font = `600 ${emblemSz}px "Tiro Devanagari Sanskrit", "Noto Sans Devanagari", serif`;
  if (textOutline) ctx.strokeText('जय', W / 2, topY);
  ctx.fillStyle = pal.accent;
  ctx.fillText('जय', W / 2, topY);

  ctx.font = `600 ${headerSz}px "Inter", "Noto Sans Devanagari", sans-serif`;
  ctx.fillStyle = pal.muted;
  const headerText = `${t('brandTitle')}  •  ${parvaName || `${t('parvaLabel')} ${secObj.parva}`}  •  ${t('sectionLabel')} ${secObj.section}`;
  let headerY = topY + Math.round(headerSz * 1.85);
  for (const hLine of wrapCanvasLines(ctx, headerText, maxW).slice(0, 2)) {
    if (textOutline) { ctx.lineWidth = 3; ctx.strokeStyle = pal.stroke; ctx.strokeText(hLine, W / 2, headerY); }
    ctx.fillText(hLine, W / 2, headerY);
    headerY += Math.round(headerSz * 1.35);
  }

  const divY = headerY + 12;
  ctx.strokeStyle = pal.border; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 160, divY); ctx.lineTo(W / 2 + 160, divY); ctx.stroke();

  let cursorY = divY + Math.round(sanskritSz * 1.45) + (isReel ? 36 : 16);

  if (sanskritQuote) {
    const rendered = transliterateSanskrit(sanskritQuote, displayScript);
    ctx.font = `600 ${sanskritSz}px "Tiro Devanagari Sanskrit", "Noto Sans Devanagari", serif`;
    for (const line of wrapCanvasLines(ctx, rendered, maxW).slice(0, 6)) {
      if (cursorY > maxBodyY) break;
      if (textOutline) { ctx.lineWidth = Math.max(4, Math.round(sanskritSz * 0.14)); ctx.strokeStyle = pal.stroke; ctx.strokeText(line, W / 2, cursorY); }
      ctx.fillStyle = pal.sanskrit;
      ctx.fillText(line, W / 2, cursorY);
      cursorY += Math.round(sanskritSz * 1.5);
    }
    cursorY += Math.round(meaningSz * 0.85);
  }

  if (includeTranslation && cursorY <= maxBodyY) {
    const text = (overrideExcerptText || getPrimaryExcerpt(secObj).text || '').trim();
    ctx.font = `400 ${meaningSz}px "Inter", "Noto Sans Devanagari", sans-serif`;
    ctx.fillStyle = pal.body;
    const stepY = Math.round(meaningSz * 1.52);
    const maxLines = Math.max(1, Math.floor((maxBodyY - cursorY) / stepY) + 1);
    const lines = wrapCanvasLines(ctx, text, maxW);
    const clipped = lines.slice(0, maxLines);
    if (lines.length > maxLines && clipped.length) clipped[clipped.length - 1] = `${clipped[clipped.length - 1].slice(0, -3)}…`;
    for (const line of clipped) {
      if (textOutline) { ctx.lineWidth = Math.max(3, Math.round(meaningSz * 0.13)); ctx.strokeStyle = pal.stroke; ctx.strokeText(line, W / 2, cursorY); }
      ctx.fillText(line, W / 2, cursorY);
      cursorY += stepY;
    }
  }

  ctx.font = `600 ${footerSz}px "JetBrains Mono", monospace`;
  ctx.fillStyle = pal.muted;
  const footerLine = `MAHABHARATA  •  MBH ${secObj.parva}.${secObj.section}  •  ${String(watermark || 'MAHABHARATA ARCHIVE').trim().toUpperCase()}`;
  if (textOutline) { ctx.lineWidth = 3; ctx.strokeStyle = pal.stroke; ctx.strokeText(footerLine, W / 2, footerY); }
  ctx.fillText(footerLine, W / 2, footerY);
}

export function downloadPosterCanvas(canvas, parva, section) {
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = `mahabharata-${parva}-${section}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}
