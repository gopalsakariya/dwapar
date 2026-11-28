/**
 * data-engine.js (Mahabharata Enterprise v1.1 — Pure Native Hindi + English + Sanskrit)
 * Local Partitioned JSON + Dexie IndexedDB Engine:
 *   - 18 Parvas -> 1,892 English Sections + 2,130 Pure Gita Press Hindi Adhyayas + 1,995 Devanagari Sanskrit Adhyayas
 *   - Instant Pure Hindi loading from ./data/hindi/ (zero translation API calls when Hindi is active)
 *   - Parva-by-Parva & Full 18-Parva Offline Vault syncs BOTH English & Pure Hindi for offline bilingual search
 *   - 307 Canonical Mahabharata Characters (Pandava/Kaurava/Neutral + Sattva/Rajas/Tamas Triguna)
 */

export const INDEX_URL = './data/index.json';
export const CHARACTERS_URL = './data/characters.json';
export const PARVAS_BASE_URL = './data/parvas';
export const SECTIONS_BASE_URL = './data/sections';
export const HINDI_BASE_URL = './data/hindi';
export const HINDI_PARVAS_BASE_URL = './data/hindi_parvas';
export const SANSKRIT_BASE_URL = './data/sanskrit';

export const TOTAL_PARVAS = 18;

export const PARVA_DEFAULTS = [
  { parva: 1,  folder: '01_Adi_Parva',            parva_file: '01_Adi_Parva.json',            name_en: 'Adi Parva',            name_hi: 'आदिपर्व',          subtitle: 'Origins, Kuru Lineage & Early Life',           sections_count: 236 },
  { parva: 2,  folder: '02_Sabha_Parva',          parva_file: '02_Sabha_Parva.json',          name_en: 'Sabha Parva',          name_hi: 'सभापर्व',          subtitle: 'Indraprastha, Rajasuya & Game of Dice',        sections_count: 80  },
  { parva: 3,  folder: '03_Vana_Parva',           parva_file: '03_Vana_Parva.json',           name_en: 'Vana Parva',           name_hi: 'वनपर्व',           subtitle: 'Twelve Years of Forest Exile & Yaksha Prashna',sections_count: 313 },
  { parva: 4,  folder: '04_Virata_Parva',         parva_file: '04_Virata_Parva.json',         name_en: 'Virata Parva',         name_hi: 'विराटपर्व',        subtitle: 'Thirteenth Year Incognito at Matsya',          sections_count: 72  },
  { parva: 5,  folder: '05_Udyoga_Parva',         parva_file: '05_Udyoga_Parva.json',         name_en: 'Udyoga Parva',         name_hi: 'उद्योगपर्व',       subtitle: 'Peace Missions, Vidura Niti & War Readiness',  sections_count: 199 },
  { parva: 6,  folder: '06_Bhishma_Parva',        parva_file: '06_Bhishma_Parva.json',        name_en: 'Bhishma Parva',        name_hi: 'भीष्मपर्व',        subtitle: 'Bhagavad Gita & First 10 Days of Kurukshetra', sections_count: 124 },
  { parva: 7,  folder: '07_Drona_Parva',          parva_file: '07_Drona_Parva.json',          name_en: 'Drona Parva',          name_hi: 'द्रोणपर्व',        subtitle: 'Chakravyuha, Abhimanyu & Days 11–15',          sections_count: 203 },
  { parva: 8,  folder: '08_Karna_Parva',          parva_file: '08_Karna_Parva.json',          name_en: 'Karna Parva',          name_hi: 'कर्णपर्व',         subtitle: 'Karna’s Command & Days 16–17',                 sections_count: 96  },
  { parva: 9,  folder: '09_Shalya_Parva',         parva_file: '09_Shalya_Parva.json',         name_en: 'Shalya Parva',         name_hi: 'शल्यपर्व',         subtitle: 'Day 18, Saraswati Tirtha & Mace Duel',         sections_count: 65  },
  { parva: 10, folder: '10_Sauptika_Parva',       parva_file: '10_Sauptika_Parva.json',       name_en: 'Sauptika Parva',       name_hi: 'सौप्तिकपर्व',      subtitle: 'Night Raid of Ashwatthama',                    sections_count: 18  },
  { parva: 11, folder: '11_Stri_Parva',           parva_file: '11_Stri_Parva.json',           name_en: 'Stri Parva',           name_hi: 'स्त्रीपर्व',       subtitle: 'Lament of Gandhari & Funeral Rites',           sections_count: 27  },
  { parva: 12, folder: '12_Shanti_Parva',         parva_file: '12_Shanti_Parva.json',         name_en: 'Shanti Parva',         name_hi: 'शान्तिपर्व',       subtitle: 'Coronation, Rajadharma & Mokshadharma',        sections_count: 365 },
  { parva: 13, folder: '13_Anushasana_Parva',     parva_file: '13_Anushasana_Parva.json',     name_en: 'Anushasana Parva',     name_hi: 'अनुशासनपर्व',      subtitle: 'Bhishma’s Final Counsel & Vishnu Sahasranama', sections_count: 168 },
  { parva: 14, folder: '14_Ashvamedhika_Parva',   parva_file: '14_Ashvamedhika_Parva.json',   name_en: 'Ashvamedhika Parva',   name_hi: 'आश्वमेधिकपर्व',    subtitle: 'Horse Sacrifice & Anugita',                    sections_count: 92  },
  { parva: 15, folder: '15_Ashramavasika_Parva',  parva_file: '15_Ashramavasika_Parva.json',  name_en: 'Ashramavasika Parva',  name_hi: 'आश्रमवासिकपर्व',   subtitle: 'Dhritarashtra, Gandhari & Kunti Retreat',      sections_count: 39  },
  { parva: 16, folder: '16_Mausala_Parva',        parva_file: '16_Mausala_Parva.json',        name_en: 'Mausala Parva',        name_hi: 'मौसलपर्व',         subtitle: 'Passing of the Yadavas & Dwaraka',             sections_count: 8   },
  { parva: 17, folder: '17_Mahaprasthanika_Parva',parva_file: '17_Mahaprasthanika_Parva.json',name_en: 'Mahaprasthanika Parva',name_hi: 'महाप्रस्थानिकपर्व',subtitle: 'The Great Himalayan Ascent',                   sections_count: 3   },
  { parva: 18, folder: '18_Svargarohana_Parva',   parva_file: '18_Svargarohana_Parva.json',   name_en: 'Svargarohana Parva',   name_hi: 'स्वर्गारोहणपर्व',  subtitle: 'Final Test of Yudhishthira & Ascent',          sections_count: 6   }
];

function createDatabase() {
  if (typeof window === 'undefined' || !window.Dexie) {
    throw new Error('Dexie.js library failed to load.');
  }
  const db = new window.Dexie('MahabharataEnterpriseDB');

  db.version(1).stores({
    sections:     'id, parva, section',
    sanskrit:     'id, parva, adhyaya',
    syncedParvas: 'parva',
    sheetMeta:    'id, parva, section',
    bookmarks:    'id, parva, createdAt',
    notes:        'id, parva, updatedAt',
    highlights:   '++id, sectionId, parva, color, createdAt',
    history:      'id, parva, readAt',
    srs:          'id, dueAt, parva',
    studyLog:     'date',
    translations: 'key, sectionId, targetLang',
    plans:        'id',
    kv:           'key'
  });

  db.version(2).stores({
    sections:     'id, parva, section',
    hindi:        'id, parva, section',
    sanskrit:     'id, parva, adhyaya',
    syncedParvas: 'parva',
    sheetMeta:    'id, parva, section',
    bookmarks:    'id, parva, createdAt',
    notes:        'id, parva, updatedAt',
    highlights:   '++id, sectionId, parva, color, createdAt',
    history:      'id, parva, readAt',
    srs:          'id, dueAt, parva',
    studyLog:     'date',
    translations: 'key, sectionId, targetLang',
    plans:        'id',
    kv:           'key'
  });

  return db;
}

export const db = createDatabase();

const memCache = {
  index: null,
  characters: null,
  sheetMap: null,
  sections: new Map(), // "p.s" -> sectionObj
  hindi: new Map(),    // "p.s" -> hindiObj
  sanskrit: new Map()  // "p.a" -> sanskritObj
};

export function makeSectionId(parva, section) {
  return `${Number(parva)}.${Number(section)}`;
}

export function parseSectionId(id = '') {
  const parts = String(id).trim().split(/[.:/\-\s]+/).map(Number);
  if (parts.length >= 2 && parts[0] >= 1 && parts[0] <= 18 && parts[1] >= 1) {
    return { parva: parts[0], section: parts[1] };
  }
  return null;
}

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function fetchJsonSafe(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

/* ==========================================================================
   Catalog Index (v2 includes pure Hindi TOC summaries & Upaparva names)
   ========================================================================== */
const CATALOG_KV_KEY = 'catalogIndex_v2';

export async function getCatalogIndex(forceRefresh = false) {
  if (!forceRefresh && memCache.index) return memCache.index;

  if (!forceRefresh) {
    const cached = await db.kv.get(CATALOG_KV_KEY).catch(() => null);
    if (cached?.value?.parvas?.length === 18) {
      memCache.index = cached.value;
      return memCache.index;
    }
  }

  try {
    const fresh = await fetchJsonSafe(INDEX_URL);
    if (Array.isArray(fresh?.parvas) && fresh.parvas.length === 18) {
      memCache.index = fresh;
      await db.kv.put({ key: CATALOG_KV_KEY, value: fresh }).catch(() => {});
      return fresh;
    }
  } catch (err) {
    const fallback = await db.kv.get(CATALOG_KV_KEY).catch(() => null);
    if (fallback?.value?.parvas?.length) {
      memCache.index = fallback.value;
      return memCache.index;
    }
    throw err;
  }

  return {
    total_parvas: 18,
    total_sections: 1892,
    total_paragraphs: 11980,
    total_sanskrit_adhyayas: 1995,
    total_hindi_adhyayas: 2130,
    parvas: PARVA_DEFAULTS.map((p) => ({ ...p, sections: [] }))
  };
}

export async function getParvas() {
  const idx = await getCatalogIndex();
  return idx.parvas || [];
}

export async function getParvaMeta(parvaNum) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const parvas = await getParvas();
  return parvas.find((item) => Number(item.parva) === p) || PARVA_DEFAULTS[p - 1];
}

export async function getRandomSectionRef() {
  const idx = await getCatalogIndex().catch(() => null);
  const parvas = idx?.parvas || [];
  if (!parvas.length) return { parva: 6, section: 25 };
  const pObj = parvas[Math.floor(Math.random() * parvas.length)];
  const sections = pObj.sections || [];
  if (!sections.length) return { parva: pObj.parva, section: 1 };
  const sObj = sections[Math.floor(Math.random() * sections.length)];
  return { parva: pObj.parva, section: sObj.section };
}

/* ==========================================================================
   Section, Pure Hindi Adhyaya & Sanskrit Adhyaya Loading
   ========================================================================== */
async function getSheetMap() {
  if (memCache.sheetMap) return memCache.sheetMap;
  const rows = await db.sheetMeta.toArray().catch(() => []);
  const map = new Map();
  for (const row of rows) map.set(row.id, row);
  memCache.sheetMap = map;
  return map;
}

function deriveHindiParagraphs(hindiObj) {
  if (Array.isArray(hindiObj?.paragraphs_hi) && hindiObj.paragraphs_hi.length) return hindiObj.paragraphs_hi;
  if (Array.isArray(hindiObj?.verses) && hindiObj.verses.length) {
    return hindiObj.verses.map((v) => v.h || '').filter(Boolean);
  }
  return [];
}

function attachOverlays(record, hindiObj, sheetMap) {
  if (!record) return null;
  const sheet = sheetMap.get(record.id) || null;
  const verses = Array.isArray(hindiObj?.verses) ? hindiObj.verses : (record.verses || []);
  return {
    ...record,
    subparva_hi: hindiObj?.subparva_hi || record.subparva_hi || '',
    summary_hi: hindiObj?.summary_hi || record.summary_hi || '',
    verses,
    paragraphs_hi: deriveHindiParagraphs(hindiObj || record),
    sheet
  };
}

function normalizeSection(raw, fallbackParva, fallbackSection) {
  const parva = Number(raw?.parva || fallbackParva) || 1;
  const section = Number(raw?.section || fallbackSection) || 1;
  const id = makeSectionId(parva, section);
  const paragraphs = Array.isArray(raw?.paragraphs)
    ? raw.paragraphs.filter((p) => typeof p === 'string' && p.trim())
    : [];
  const summary = String(raw?.summary || paragraphs[0] || '').slice(0, 220).trim();
  const fullText = paragraphs.join('\n\n');

  return {
    id,
    parva,
    section,
    roman: raw?.roman || String(section),
    subparva: raw?.subparva || '',
    paragraphs,
    summary,
    searchText: `${id} ${raw?.subparva || ''} ${fullText}`.toLowerCase(),
    sheet: null
  };
}

export function getPrimaryExcerpt(secObj, preferredLang = 'en') {
  if (!secObj) return { text: 'Section text unavailable.', author: 'Mahabharata', lang: 'en' };

  if (preferredLang === 'hi') {
    if (secObj.sheet?.custom_hi) {
      return { text: secObj.sheet.custom_hi, author: 'कस्टम अध्ययन शीट (हिन्दी)', lang: 'hi' };
    }
    if (Array.isArray(secObj.paragraphs_hi) && secObj.paragraphs_hi.length > 0) {
      return {
        text: secObj.paragraphs_hi.slice(0, 2).join('\n\n').trim(),
        author: 'श्रीमन्महाभारतम् (शुद्ध हिन्दी संस्करण)',
        lang: 'hi'
      };
    }
    if (secObj.summary_hi) {
      return { text: secObj.summary_hi, author: 'श्रीमन्महाभारतम् (शुद्ध हिन्दी संस्करण)', lang: 'hi' };
    }
  }

  if (secObj.sheet?.custom_en) return { text: secObj.sheet.custom_en, author: 'Custom Study Sheet (English)', lang: 'en' };
  const firstTwo = (secObj.paragraphs || []).slice(0, 2).join('\n\n').trim();
  if (firstTwo) return { text: firstTwo, author: 'Kisari Mohan Ganguli Unabridged', lang: 'en' };
  return { text: secObj.summary || 'Section text unavailable.', author: 'Mahabharata', lang: 'en' };
}

export async function getHindiSection(parvaNum, sectionNum) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const s = Math.max(1, Number(sectionNum) || 1);
  const id = makeSectionId(p, s);

  if (memCache.hindi.has(id)) return memCache.hindi.get(id);

  const dbHit = await db.hindi.get(id).catch(() => null);
  if (dbHit && Array.isArray(dbHit.verses) && dbHit.verses.length > 0) {
    memCache.hindi.set(id, dbHit);
    return dbHit;
  }

  const pMeta = await getParvaMeta(p);
  const url = `${HINDI_BASE_URL}/${pMeta.folder}/adh_${String(s).padStart(4, '0')}.json`;
  try {
    const raw = await fetchJsonSafe(url, 8000);
    if (raw && Array.isArray(raw.verses) && raw.verses.length > 0) {
      const rec = {
        id,
        parva: p,
        section: s,
        subparva_hi: raw.subparva_hi || '',
        summary_hi: raw.summary_hi || '',
        verses: raw.verses
      };
      memCache.hindi.set(id, rec);
      await db.hindi.put(rec).catch(() => {});
      return rec;
    }
  } catch {
    return null;
  }
  return null;
}

export async function getSection(parvaNum, sectionNum, forceRefresh = false) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const s = Math.max(1, Number(sectionNum) || 1);
  const id = makeSectionId(p, s);
  const [sheetMap, hindiObj] = await Promise.all([
    getSheetMap(),
    getHindiSection(p, s).catch(() => null)
  ]);

  if (!forceRefresh && memCache.sections.has(id)) {
    return attachOverlays(memCache.sections.get(id), hindiObj, sheetMap);
  }

  if (!forceRefresh) {
    const dbHit = await db.sections.get(id).catch(() => null);
    if (dbHit) {
      memCache.sections.set(id, dbHit);
      return attachOverlays(dbHit, hindiObj, sheetMap);
    }
  }

  const pMeta = await getParvaMeta(p);
  const secMeta = (pMeta.sections || []).find((item) => Number(item.section) === s);
  const fileName = secMeta?.file || `sec_${String(s).padStart(4, '0')}.json`;
  const url = `${SECTIONS_BASE_URL}/${pMeta.folder}/${fileName}`;

  try {
    const raw = await fetchJsonSafe(url);
    const normalized = normalizeSection(raw, p, s);
    memCache.sections.set(id, normalized);
    await db.sections.put(normalized).catch(() => {});
    return attachOverlays(normalized, hindiObj, sheetMap);
  } catch (err) {
    if (hindiObj && Array.isArray(hindiObj.verses) && hindiObj.verses.length > 0) {
      const enParas = hindiObj.verses.map((v) => v.e || v.h || '').filter(Boolean);
      const fallbackRec = normalizeSection({
        parva: p,
        section: s,
        roman: String(s),
        subparva: hindiObj.subparva_hi || pMeta.name_en,
        paragraphs: enParas,
        summary: enParas[0] || hindiObj.summary_hi || ''
      }, p, s);
      memCache.sections.set(id, fallbackRec);
      return attachOverlays(fallbackRec, hindiObj, sheetMap);
    }
    throw err;
  }
}

export async function getSanskritAdhyaya(parvaNum, adhyayaNum) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const a = Math.max(1, Number(adhyayaNum) || 1);
  const id = `${p}.${a}`;

  if (memCache.sanskrit.has(id)) return memCache.sanskrit.get(id);

  const dbHit = await db.sanskrit.get(id).catch(() => null);
  if (dbHit) {
    memCache.sanskrit.set(id, dbHit);
    return dbHit;
  }

  const pMeta = await getParvaMeta(p);
  if (!pMeta.sanskrit_adhyayas || a > pMeta.sanskrit_adhyayas) return null;

  const url = `${SANSKRIT_BASE_URL}/${pMeta.folder}/adh_${String(a).padStart(3, '0')}.json`;
  try {
    const raw = await fetchJsonSafe(url, 8000);
    if (raw?.sanskrit) {
      const rec = { id, parva: p, adhyaya: a, sanskrit: raw.sanskrit };
      memCache.sanskrit.set(id, rec);
      await db.sanskrit.put(rec).catch(() => {});
      return rec;
    }
  } catch {
    return null;
  }
  return null;
}

export async function getAllCachedSections() {
  const [rows, hindiRows, sheetMap] = await Promise.all([
    db.sections.toArray(),
    db.hindi.toArray().catch(() => []),
    getSheetMap()
  ]);

  const hindiMap = new Map(hindiRows.map((h) => [h.id, h]));

  return rows
    .sort((a, b) => (a.parva - b.parva) || (a.section - b.section))
    .map((item) => {
      const hObj = hindiMap.get(item.id) || null;
      const merged = attachOverlays(item, hObj, sheetMap);
      if (hObj?.verses?.length) {
        const vTxt = hObj.verses.map((v) => `${v.s || ''} ${v.h || ''}`).join(' ');
        merged.searchText = `${merged.searchText || ''} ${hObj.subparva_hi || ''} ${vTxt}`.toLowerCase();
      }
      return merged;
    });
}

/* ==========================================================================
   Smart Parva-by-Parva & Full 18-Parva Offline Vault Sync (English + Pure Hindi)
   ========================================================================== */
export async function syncParvaOffline(parvaNum, onProgress = null) {
  const p = Math.max(1, Math.min(18, Number(parvaNum) || 1));
  const pMeta = await getParvaMeta(p);

  if (onProgress) onProgress({ parva: p, percent: 15, label: `Downloading ${pMeta.name_en}...` });
  const [enList, hiList] = await Promise.all([
    fetchJsonSafe(`${PARVAS_BASE_URL}/${pMeta.parva_file}`, 30000),
    fetchJsonSafe(`${HINDI_PARVAS_BASE_URL}/${pMeta.parva_file}`, 30000).catch(() => [])
  ]);

  const arrEn = Array.isArray(enList) ? enList : [];
  const arrHi = Array.isArray(hiList) ? hiList : [];

  if (onProgress) onProgress({ parva: p, percent: 50, label: `Indexing ${arrEn.length} sections + Hindi...` });

  const normalizedEn = arrEn.map((row, idx) => normalizeSection(row, p, row.section || idx + 1));
  const CHUNK = 200;
  for (let i = 0; i < normalizedEn.length; i += CHUNK) {
    await db.sections.bulkPut(normalizedEn.slice(i, i + CHUNK));
  }

  if (arrHi.length > 0) {
    const normalizedHi = arrHi.map((row, idx) => ({
      id: row.id || makeSectionId(p, row.section || idx + 1),
      parva: p,
      section: Number(row.section || idx + 1),
      subparva_hi: row.subparva_hi || '',
      summary_hi: row.summary_hi || '',
      verses: Array.isArray(row.verses) ? row.verses : []
    }));
    for (let i = 0; i < normalizedHi.length; i += CHUNK) {
      await db.hindi.bulkPut(normalizedHi.slice(i, i + CHUNK));
    }
  }

  await db.syncedParvas.put({ parva: p, count: normalizedEn.length, hindiCount: arrHi.length, syncedAt: Date.now() });
  if (onProgress) onProgress({ parva: p, percent: 100, label: `${pMeta.name_en} saved offline` });
  return { parva: p, synced: normalizedEn.length, hindiSynced: arrHi.length };
}

let activeFullSync = null;

export async function syncAllParvasOffline(onProgress = null) {
  if (activeFullSync) return activeFullSync;

  activeFullSync = (async () => {
    const syncedSet = new Set(await db.syncedParvas.toCollection().primaryKeys());
    let doneParvas = syncedSet.size;
    let totalSections = 0;

    for (let p = 1; p <= TOTAL_PARVAS; p++) {
      if (syncedSet.has(p)) {
        if (onProgress) onProgress({ doneParvas, totalParvas: TOTAL_PARVAS, currentParva: p, percent: Math.round((doneParvas / TOTAL_PARVAS) * 100) });
        continue;
      }
      const res = await syncParvaOffline(p, ({ percent }) => {
        if (onProgress) {
          const overall = Math.round(((doneParvas + percent / 100) / TOTAL_PARVAS) * 100);
          onProgress({ doneParvas, totalParvas: TOTAL_PARVAS, currentParva: p, percent: Math.min(99, overall) });
        }
      });
      totalSections += res.synced;
      doneParvas++;
      if (onProgress) {
        onProgress({ doneParvas, totalParvas: TOTAL_PARVAS, currentParva: p, percent: Math.round((doneParvas / TOTAL_PARVAS) * 100) });
      }
    }

    await db.kv.put({ key: 'lastFullSync', value: Date.now() });
    return { doneParvas, totalParvas: TOTAL_PARVAS, totalSections };
  })();

  try {
    return await activeFullSync;
  } finally {
    activeFullSync = null;
  }
}

export async function getSyncedParvasSet() {
  const keys = await db.syncedParvas.toCollection().primaryKeys().catch(() => []);
  return new Set(keys.map(Number));
}

export async function getVaultStats() {
  const [
    idx,
    cachedSections,
    cachedHindi,
    syncedParvasCount,
    bookmarksCount,
    notesCount,
    highlightsCount,
    readCount,
    srsCount,
    translationsCount
  ] = await Promise.all([
    getCatalogIndex().catch(() => ({ total_sections: 1892, total_paragraphs: 11980, total_sanskrit_adhyayas: 1995, total_hindi_adhyayas: 2130 })),
    db.sections.count(),
    db.hindi.count().catch(() => 0),
    db.syncedParvas.count(),
    db.bookmarks.count(),
    db.notes.count(),
    db.highlights.count(),
    db.history.count(),
    db.srs.count(),
    db.translations.count()
  ]);

  const totalSections = idx.total_sections || 1892;
  const percent = Math.min(100, Math.round((syncedParvasCount / TOTAL_PARVAS) * 100));

  return {
    cachedSections,
    cachedHindi,
    totalSections,
    totalParagraphs: idx.total_paragraphs || 11980,
    totalSanskrit: idx.total_sanskrit_adhyayas || 1995,
    totalHindi: idx.total_hindi_adhyayas || 2130,
    syncedParvasCount,
    totalParvas: TOTAL_PARVAS,
    percent,
    isComplete: syncedParvasCount >= TOTAL_PARVAS,
    bookmarksCount,
    notesCount,
    highlightsCount,
    readCount,
    srsCount,
    translationsCount
  };
}

/* ==========================================================================
   307 Canonical Mahabharata Characters (Factions + Triguna Classifier)
   ========================================================================== */
function normalizeCharacter(raw, idx) {
  const entries = Object.entries(raw || {});
  const pick = (patterns) => {
    for (const pat of patterns) {
      for (const [k, v] of entries) {
        if (k.toLowerCase() === pat && String(v || '').trim()) return String(v).trim();
      }
    }
    for (const pat of patterns) {
      for (const [k, v] of entries) {
        if (k.toLowerCase().includes(pat) && String(v || '').trim()) return String(v).trim();
      }
    }
    return '';
  };

  const name = pick(['name', 'character_name', 'character']) || `Character #${idx + 1}`;
  const sanskrit = pick(['sanskrit_name', 'devanagari', 'sanskrit']);
  const factionRaw = pick(['faction', 'war_faction', 'coalition', 'side', 'alignment', 'allegiance']).toLowerCase();
  const faction =
    factionRaw.includes('pandava') || factionRaw.includes('panchala') || factionRaw.includes('krishna')
      ? 'pandava'
      : factionRaw.includes('kaurava') || factionRaw.includes('hastinapura') || factionRaw.includes('duryodhana')
        ? 'kaurava'
        : 'neutral';

  const gunaRaw = pick(['guna', 'triguna', 'primary_guna', 'philosophical_guna', 'temperament']).toLowerCase();
  const guna =
    gunaRaw.includes('sattva') ? 'sattva' :
    gunaRaw.includes('rajas')  ? 'rajas'  :
    gunaRaw.includes('tamas')  ? 'tamas'  : '';

  return {
    id: `mchar-${idx + 1}`,
    name,
    sanskrit,
    title: pick(['title', 'role', 'epithet', 'archetype', 'category', 'class']),
    faction,
    guna,
    kingdom: pick(['kingdom', 'dynasty', 'clan', 'lineage', 'origin', 'house']),
    father: pick(['father', 'parents', 'parent', 'family']),
    weapons: pick(['weapons', 'astras', 'primary_weapons', 'martial', 'weapon']),
    dilemmas: pick(['dilemma', 'moral_dilemma', 'conflict', 'virtues', 'flaw', 'traits']),
    events: pick(['notable_events', 'key_events', 'events', 'description', 'summary', 'bio', 'arc']),
    fate: pick(['fate', 'outcome', 'death', 'end']),
    raw
  };
}

export async function getCharacters() {
  if (memCache.characters) return memCache.characters;
  try {
    const raw = await fetchJsonSafe(CHARACTERS_URL);
    if (Array.isArray(raw)) {
      memCache.characters = raw.map((c, idx) => normalizeCharacter(c, idx));
      return memCache.characters;
    }
  } catch { /* offline fallback */ }
  return [];
}

/* ==========================================================================
   Optional Google Sheets CSV Enrichment Connector (parva, section)
   ========================================================================== */
export function normalizeSheetUrl(inputUrl) {
  const trimmed = (inputUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('output=csv') || trimmed.includes('format=csv') || trimmed.includes('tqx=out:csv')) return trimmed;
  const idMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (idMatch) {
    const gidMatch = trimmed.match(/[?#&]gid=(\d+)/);
    return `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export?format=csv${gidMatch ? `&gid=${gidMatch[1]}` : ''}`;
  }
  return trimmed;
}

export function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < csvText.length; i++) {
    const c = csvText[i];
    const next = csvText[i + 1];
    if (inQuotes) {
      if (c === '"' && next === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field.trim()); field = ''; }
      else if (c === '\r' && next === '\n') { row.push(field.trim()); rows.push(row); row = []; field = ''; i++; }
      else if (c === '\n' || c === '\r') { row.push(field.trim()); rows.push(row); row = []; field = ''; }
      else field += c;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field.trim()); rows.push(row); }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  return rows.slice(1).filter((r) => r.some((cell) => cell !== '')).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => { if (h) obj[h] = cells[idx] ?? ''; });
    return obj;
  });
}

export async function syncGoogleSheet(rawUrl) {
  const csvUrl = normalizeSheetUrl(rawUrl);
  if (!csvUrl) {
    await db.sheetMeta.clear();
    await db.kv.delete('sheetUrl');
    memCache.sheetMap = new Map();
    return { rowsMerged: 0 };
  }
  const res = await fetch(csvUrl);
  if (!res.ok) throw new Error(`Could not fetch Google Sheet (HTTP ${res.status}).`);
  const parsed = parseCsv(await res.text());
  const records = [];
  for (const row of parsed) {
    let p = Number(row.parva || row.book || row.p);
    let s = Number(row.section || row.chapter || row.adhyaya || row.s);
    if ((!p || !s) && (row.id || row.ref)) {
      const pair = parseSectionId(row.id || row.ref);
      if (pair) { p = pair.parva; s = pair.section; }
    }
    if (!p || !s || p < 1 || p > 18) continue;
    const tagsRaw = row.tags || row.topics || row.theme || '';
    records.push({
      ...row,
      id: makeSectionId(p, s),
      parva: p,
      section: s,
      tags: tagsRaw ? tagsRaw.split(/[,;|]/).map((t) => t.trim()).filter(Boolean) : [],
      audio_url: row.audio_url || row.audio || '',
      custom_hi: row.custom_hi || row.hindi || '',
      custom_en: row.custom_en || row.english || '',
      notes: row.notes || row.insight || ''
    });
  }
  await db.sheetMeta.clear();
  if (records.length) await db.sheetMeta.bulkPut(records);
  await db.kv.put({ key: 'sheetUrl', value: rawUrl.trim() });
  memCache.sheetMap = new Map(records.map((r) => [r.id, r]));
  return { rowsMerged: records.length };
}

export async function getSavedSheetUrl() {
  return (await db.kv.get('sheetUrl'))?.value || '';
}

/* ==========================================================================
   Personal Library (Bookmarks, Highlights, Notes, History, Streaks, SRS, Plans)
   ========================================================================== */
export function makeBookmarkId(parva, section, verse = null) {
  const v = Number(verse);
  return v > 0 ? `${Number(parva)}.${Number(section)}.${v}` : makeSectionId(parva, section);
}

export async function toggleBookmark(parva, section, label = '', verseMeta = null) {
  const verseNum = verseMeta && Number(verseMeta.verse) > 0 ? Number(verseMeta.verse) : null;
  const id = makeBookmarkId(parva, section, verseNum);
  const existing = await db.bookmarks.get(id);
  if (existing) { await db.bookmarks.delete(id); return false; }
  const rec = { id, parva: Number(parva), section: Number(section), label, createdAt: Date.now() };
  if (verseNum) {
    rec.verse = verseNum;
    rec.sanskrit = String(verseMeta.sanskrit || '').slice(0, 420);
    rec.meaning = String(verseMeta.meaning || '').slice(0, 480);
  }
  await db.bookmarks.put(rec);
  return true;
}

export async function removeBookmarkById(id) {
  if (!id) return;
  await db.bookmarks.delete(String(id));
}

export async function getSectionVerseBookmarkSet(parva, section) {
  const prefix = `${Number(parva)}.${Number(section)}.`;
  const all = await db.bookmarks.where('parva').equals(Number(parva)).toArray().catch(() => []);
  const set = new Set();
  for (const bm of all) {
    if (String(bm.id).startsWith(prefix) && bm.verse) set.add(Number(bm.verse));
  }
  return set;
}

export async function isBookmarked(parva, section, verse = null) {
  return Boolean(await db.bookmarks.get(makeBookmarkId(parva, section, verse)));
}

export async function getBookmarks() {
  return db.bookmarks.orderBy('createdAt').reverse().toArray();
}

export async function saveNote(parva, section, content) {
  const id = makeSectionId(parva, section);
  const trimmed = (content || '').trim();
  if (!trimmed) { await db.notes.delete(id); return null; }
  const rec = { id, parva: Number(parva), section: Number(section), content: trimmed, updatedAt: Date.now() };
  await db.notes.put(rec);
  return rec;
}

export async function getNote(parva, section) {
  return (await db.notes.get(makeSectionId(parva, section))) || null;
}

export async function getAllNotes() {
  return db.notes.orderBy('updatedAt').reverse().toArray();
}

export async function addHighlight(parva, section, sourceLabel, text, color = 'gold') {
  const clean = String(text || '').trim();
  if (!clean) return null;
  const record = {
    sectionId: makeSectionId(parva, section),
    parva: Number(parva),
    section: Number(section),
    source: sourceLabel || '',
    text: clean.slice(0, 600),
    color: ['gold', 'blue', 'green'].includes(color) ? color : 'gold',
    createdAt: Date.now()
  };
  const id = await db.highlights.add(record);
  return { ...record, id };
}

export async function getHighlightsForSection(parva, section) {
  return db.highlights.where('sectionId').equals(makeSectionId(parva, section)).reverse().toArray();
}

export async function getAllHighlights() {
  return db.highlights.orderBy('createdAt').reverse().toArray();
}

export async function deleteHighlight(id) {
  await db.highlights.delete(Number(id));
}

export async function recordSectionRead(parva, section) {
  const id = makeSectionId(parva, section);
  const existing = await db.history.get(id);
  const now = Date.now();
  await db.history.put({
    id,
    parva: Number(parva),
    section: Number(section),
    readAt: now,
    readCount: (existing?.readCount || 0) + 1
  });
  const dateKey = getLocalDateKey(new Date(now));
  const dayRow = await db.studyLog.get(dateKey);
  await db.studyLog.put({ date: dateKey, count: (dayRow?.count || 0) + 1 });
}

export async function getReadingHistory(limit = 60) {
  return db.history.orderBy('readAt').reverse().limit(limit).toArray();
}

export async function getLastReadSection() {
  const list = await db.history.orderBy('readAt').reverse().limit(1).toArray();
  return list[0] || null;
}

export async function getParvaProgressMap() {
  const [historyRows, parvas] = await Promise.all([db.history.toArray(), getParvas()]);
  const counts = new Map();
  for (const row of historyRows) counts.set(row.parva, (counts.get(row.parva) || 0) + 1);
  const map = new Map();
  for (const pObj of parvas) {
    const p = Number(pObj.parva);
    const total = Math.max(1, pObj.sections_count || 1);
    const readCount = counts.get(p) || 0;
    map.set(p, { readCount, total, percent: Math.min(100, Math.round((readCount / total) * 100)) });
  }
  return map;
}

export async function getStudyHeatmapData() {
  const rows = await db.studyLog.toArray();
  return new Map(rows.map((r) => [r.date, r.count]));
}

export async function getTodayStudyStats(dailyGoal = 3) {
  const map = await getStudyHeatmapData();
  const today = new Date();
  const todayCount = map.get(getLocalDateKey(today)) || 0;
  const goal = Math.max(1, Number(dailyGoal) || 3);
  const goalPct = Math.min(100, Math.round((todayCount / goal) * 100));
  let streakDays = 0;
  let offset = todayCount > 0 ? 0 : 1;
  while (offset < 366) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    if ((map.get(getLocalDateKey(d)) || 0) > 0) { streakDays++; offset++; }
    else break;
  }
  return { todayCount, dailyGoal: goal, goalPct, streakDays };
}

export async function getSrsCards() { return db.srs.toArray(); }
export async function getSrsCard(parva, section) { return (await db.srs.get(makeSectionId(parva, section))) || null; }
export async function getDueSrsCards(now = Date.now()) {
  const all = await db.srs.where('dueAt').belowOrEqual(now).toArray();
  return all.sort((a, b) => a.dueAt - b.dueAt);
}
export async function upsertSrsCard(card) { await db.srs.put(card); return card; }

export async function getPlanProgress(planId) { return (await db.plans.get(planId))?.completedDays || []; }
export async function togglePlanDay(planId, dayIndex) {
  const set = new Set(await getPlanProgress(planId));
  if (set.has(dayIndex)) set.delete(dayIndex); else set.add(dayIndex);
  const updated = [...set].sort((a, b) => a - b);
  await db.plans.put({ id: planId, completedDays: updated, updatedAt: Date.now() });
  return updated;
}

export async function getCachedTranslation(sectionId, targetLang) {
  return (await db.translations.get(`${sectionId}:${targetLang}`)) || null;
}
export async function saveCachedTranslation(sectionId, targetLang, text) {
  const rec = { key: `${sectionId}:${targetLang}`, sectionId, targetLang, text, savedAt: Date.now() };
  await db.translations.put(rec);
  return rec;
}
export async function clearTranslationCache() {
  const count = await db.translations.count();
  await db.translations.clear();
  return count;
}

export async function getByokApiKey() { return (await db.kv.get('byokGeminiKey'))?.value || ''; }
export async function saveByokApiKey(key) {
  const clean = String(key || '').trim();
  if (!clean) { await db.kv.delete('byokGeminiKey'); return ''; }
  await db.kv.put({ key: 'byokGeminiKey', value: clean });
  return clean;
}

export async function getSavedGiscusRepo() { return (await db.kv.get('giscusRepo'))?.value || ''; }
export async function saveGiscusRepo(repo) {
  const clean = String(repo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  if (!clean) { await db.kv.delete('giscusRepo'); return ''; }
  await db.kv.put({ key: 'giscusRepo', value: clean });
  return clean;
}

export async function exportUserLibrary() {
  const [bookmarks, notes, highlights, history, sheetUrl, giscusRepo, srs, studyLog, plans] = await Promise.all([
    db.bookmarks.toArray(), db.notes.toArray(), db.highlights.toArray(), db.history.toArray(),
    getSavedSheetUrl(), getSavedGiscusRepo(), db.srs.toArray(), db.studyLog.toArray(), db.plans.toArray()
  ]);
  return { app: 'MahabharataEnterpriseArchive', version: 1, exportedAt: new Date().toISOString(), sheetUrl, giscusRepo, bookmarks, notes, highlights, history, srs, studyLog, plans };
}

export async function importUserLibrary(payload) {
  if (!payload || typeof payload !== 'object') throw new Error('Invalid JSON backup file.');
  let restored = 0;
  for (const [field, table] of [['bookmarks', db.bookmarks], ['notes', db.notes], ['history', db.history], ['srs', db.srs], ['studyLog', db.studyLog], ['plans', db.plans]]) {
    if (Array.isArray(payload[field]) && payload[field].length) {
      await table.bulkPut(payload[field]);
      restored += payload[field].length;
    }
  }
  if (Array.isArray(payload.highlights) && payload.highlights.length) {
    await db.highlights.bulkAdd(payload.highlights.map(({ id: _x, ...rest }) => rest));
    restored += payload.highlights.length;
  }
  if (typeof payload.sheetUrl === 'string' && payload.sheetUrl.trim()) await db.kv.put({ key: 'sheetUrl', value: payload.sheetUrl.trim() });
  if (typeof payload.giscusRepo === 'string' && payload.giscusRepo.trim()) await saveGiscusRepo(payload.giscusRepo);
  return { restored };
}