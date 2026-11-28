/**
 * i18n.js (Mahabharata Enterprise v1.0)
 * Country-Wise Auto-Language (India/Nepal -> Hindi, US/UK -> English, etc.),
 * Complete EN / HI / GU UI & Editorial 18-Parva Dictionaries,
 * Dynamic Batched UI Pack Translator for all 16 languages,
 * and Hardened 3-Tier Zero-CORS Content Translator.
 */

import { getCachedTranslation, saveCachedTranslation } from './data-engine.js';

export const APP_LANGUAGES = [
  { code: 'auto', label: 'Auto (Country Default)', native: 'Auto',      dir: 'ltr', speech: 'en-IN' },
  { code: 'en',   label: 'English',                native: 'English',   dir: 'ltr', speech: 'en-IN' },
  { code: 'hi',   label: 'Hindi (हिन्दी)',          native: 'हिन्दी',     dir: 'ltr', speech: 'hi-IN' },
  { code: 'gu',   label: 'Gujarati (ગુજરાતી)',      native: 'ગુજરાતી',   dir: 'ltr', speech: 'gu-IN' },
  { code: 'mr',   label: 'Marathi (मराठी)',         native: 'मराठी',     dir: 'ltr', speech: 'mr-IN' },
  { code: 'ta',   label: 'Tamil (தமிழ்)',           native: 'தமிழ்',     dir: 'ltr', speech: 'ta-IN' },
  { code: 'te',   label: 'Telugu (తెలుగు)',         native: 'తెలుగు',    dir: 'ltr', speech: 'te-IN' },
  { code: 'kn',   label: 'Kannada (ಕನ್ನಡ)',         native: 'ಕನ್ನಡ',     dir: 'ltr', speech: 'kn-IN' },
  { code: 'ml',   label: 'Malayalam (മലയാളം)',      native: 'മലയാളം',    dir: 'ltr', speech: 'ml-IN' },
  { code: 'bn',   label: 'Bengali (বাংলা)',         native: 'বাংলা',     dir: 'ltr', speech: 'bn-IN' },
  { code: 'pa',   label: 'Punjabi (ਪੰਜਾਬੀ)',        native: 'ਪੰਜਾਬੀ',    dir: 'ltr', speech: 'pa-IN' },
  { code: 'es',   label: 'Spanish (Español)',       native: 'Español',   dir: 'ltr', speech: 'es-ES' },
  { code: 'fr',   label: 'French (Français)',       native: 'Français',  dir: 'ltr', speech: 'fr-FR' },
  { code: 'de',   label: 'German (Deutsch)',        native: 'Deutsch',   dir: 'ltr', speech: 'de-DE' },
  { code: 'ja',   label: 'Japanese (日本語)',       native: '日本語',    dir: 'ltr', speech: 'ja-JP' },
  { code: 'ru',   label: 'Russian (Русский)',       native: 'Русский',   dir: 'ltr', speech: 'ru-RU' },
  { code: 'ar',   label: 'Arabic (العربية)',        native: 'العربية',   dir: 'rtl', speech: 'ar-SA' }
];

const SUPPORTED_CODES = new Set(APP_LANGUAGES.filter((l) => l.code !== 'auto').map((l) => l.code));

const UI_PACKS = {
  en: {
    brandTitle: 'Mahabharata',
    brandSub: 'OPEN SCRIPTURE ARCHIVE',
    navParvas: 'Parvas',
    navExplore: 'Explore',
    navWar: '18-Day War',
    navCharacters: 'Characters',
    navSearch: 'Search',
    navLibrary: 'Library',
    navAnalytics: 'Analytics',
    searchPlaceholderShort: 'Jump to parva, character...',
    vaultLabel: 'Offline',
    vaultOfflineReady: 'Offline Ready',
    footerTitle: 'Shriman Mahabharatam Open Digital Library',
    footerSub: 'Free & Open Digital Scripture Library · Zero Login · Offline Capable',
    kbdJump: 'Jump',
    kbdPrevNext: 'Prev/Next',
    kbdZen: 'Zen Mode',
    kbdClose: 'Close',
    aboutShortcuts: 'About & Shortcuts',
    skipToContent: 'Skip to content',
    offlineModeBanner: 'Offline Mode · Reading from your saved library',
    installBannerText: 'Install Mahabharata Archive for full-screen offline reading on your device.',
    btnInstallApp: 'Install App',
    btnNotNow: 'Not Now',
    nowReciting: 'Now Reciting',
    miniOpen: 'Open',
    tanpuraDroneRunning: 'Meditative Tanpura Drone (Sa–Pa–Sa)',
    onboardTitle: 'Welcome to Shriman Mahabharatam',
    onboardDesc: 'Explore all 18 Parvas, ~1,900 Sections, Devanagari Sanskrit in 12 scripts, 307 canonical characters with Triguna classification, and the 18-Day Kurukshetra War tracker.',
    btnExploreWar: '18-Day War Tracker',
    btnLangTheme: 'Language & Theme',
    btnGotIt: 'Got it',
    cmdPlaceholder: 'Type 6.25, bhishma 25, day 13, arjuna, vidura niti, or topic...',
    cmdNav: 'Navigate',
    cmdOpen: 'Open',
    cmdDismiss: 'Dismiss',
    settingsTitle: 'Reading Studio & Library',
    settingsSub: 'Instant local settings · Stored privately in browser',
    prefAppLang: 'App & Content Language',
    prefAppLangHelp: 'Translates all UI & text into one unified language. Original Sanskrit shlokas always stay authentic.',
    prefAutoTranslate: 'Auto-Translate Sections & Characters',
    prefTheme: 'Appearance Theme',
    themeAmoled: 'AMOLED',
    themeSepia: 'Sepia',
    themeLight: 'Ivory',
    prefScript: 'Sanskrit Script (12 Scripts Live)',
    prefFontFamily: 'Scripture Font Family',
    prefFontScale: 'Scripture Font Scale',
    prefLineHeight: 'Line Spacing',
    prefDyslexia: 'Focus / Dyslexia-Friendly Spacing',
    prefNativeControls: 'Native App & Habit Controls',
    prefWakeLock: 'Keep Screen Awake (Wake Lock)',
    prefHaptics: 'Android Haptic Tap Feedback',
    prefDailyGoal: 'Daily Study Goal',
    prefLayers: 'Visible Reading Layers',
    layerSanskrit: 'Sanskrit Adhyaya Text (Original)',
    layerSheet: 'Custom Sheet Notes & Tags',
    prefTanpura: 'Meditative Tanpura Drone',
    prefTanpuraHelp: 'Calm harmonic Sa–Pa–Sa background drone for focused study.',
    btnStart: 'Start',
    btnStop: 'Stop',
    prefVaultTitle: 'Offline Reading Library',
    prefVaultHelp: 'Download any Parva individually, or save all 18 Parvas offline for complete full-text search.',
    btnSyncVault: 'Download All 18 Parvas Offline',
    btnAllSynced: 'All 18 Parvas Saved Offline',
    btnLockStorage: 'Lock Storage',
    btnClearTransCache: 'Clear Trans. Cache',
    syncDevicesTitle: 'Sync Across Devices',
    syncDevicesHelp: 'Transfer bookmarks, highlights, notes & flashcards directly between devices using a 4-digit code.',
    btnGenerateSyncCode: 'Generate Sync Code',
    syncCodePlaceholder: 'Enter 4-digit code (e.g. 4829)',
    btnReceive: 'Receive',
    advancedSettingsTitle: 'Advanced Settings (Custom Data, AI & Q&A)',
    sheetUrlLabel: 'Optional Google Sheet Enrichment URL',
    sheetUrlHelp: 'Columns: parva, section, tags, custom_hi, custom_en, notes, audio_url.',
    btnConnectSheet: 'Connect & Merge Sheet',
    giscusRepoLabel: 'Optional Community Q&A Repository',
    btnSave: 'Save',
    byokKeyLabel: 'Optional AI Study Assistant Key',
    btnSaveKey: 'Save Key Locally',
    btnClearKey: 'Clear Key',
    prefBackupTitle: 'Personal Library Backup, Tour & Analytics',
    btnExportJson: 'Export JSON',
    btnImportJson: 'Import JSON',
    btnGuidedTour: 'Guided Tour',
    posterTitle: 'Mahabharata Quote Poster Studio',
    posterSub: 'Create shareable quote cards · 1:1, 4:5, 9:16 & 16:9',
    posterTheme: 'Poster Theme',
    posterRatio: 'Aspect Ratio',
    posterIncludeTrans: 'Include Excerpt',
    posterOutline: 'Text Outline / Glow',
    posterWatermark: 'Custom Brand Footer',
    posterDownload: 'Download High-Res PNG',
    zenTanpura: 'Tanpura',
    zenRecite: 'Recite',
    zenExit: 'Exit Zen',
    zenPrev: 'Prev',
    zenNext: 'Next',
    zenStartTimer: 'Start Focus Timer',
    zenPauseTimer: 'Pause Timer',
    zenResumeTimer: 'Resume Timer',
    heroEyebrow: 'ITIHASA · MAHARSHI VEDAVYASA · OPEN DIGITAL EDITION',
    heroDesc: 'Explore all 18 Parvas, 1,892 Sections, and 1,995 Devanagari Sanskrit Adhyayas of the Mahabharata with 307 canonical characters, Triguna analysis, the 18-Day Kurukshetra War tracker, Jewels of Mahabharata, and offline study.',
    btnStartReading: 'Start Adi Parva',
    btnKurukshetra: '18-Day War',
    btnJewelsQuick: 'Sacred Jewels',
    btnSyncOffline: 'Save Offline',
    btnVaultReady: '18 Parvas Offline Ready',
    kpiParvas: 'Parvas',
    kpiSections: 'Sections',
    kpiSanskrit: 'Sanskrit Adhyayas',
    kpiStudied: 'Studied',
    votdBadge: 'Passage of the Day',
    btnStudySection: 'Study Section',
    btnPoster: 'Poster',
    btnCopy: 'Copy',
    parvasHeading: 'The 18 Parvas (Books)',
    parvasSub: 'Select any Parva to browse its Sections, read original Sanskrit Adhyayas, or download it offline.',
    parvaLabel: 'Parva',
    sectionLabel: 'Section',
    sectionsLabel: 'Sections',
    adhyayaLabel: 'Adhyaya',
    studiedLabel: 'studied',
    parvaName1: 'Adi Parva', parvaName2: 'Sabha Parva', parvaName3: 'Vana Parva', parvaName4: 'Virata Parva',
    parvaName5: 'Udyoga Parva', parvaName6: 'Bhishma Parva', parvaName7: 'Drona Parva', parvaName8: 'Karna Parva',
    parvaName9: 'Shalya Parva', parvaName10: 'Sauptika Parva', parvaName11: 'Stri Parva', parvaName12: 'Shanti Parva',
    parvaName13: 'Anushasana Parva', parvaName14: 'Ashvamedhika Parva', parvaName15: 'Ashramavasika Parva',
    parvaName16: 'Mausala Parva', parvaName17: 'Mahaprasthanika Parva', parvaName18: 'Svargarohana Parva',
    parvaSub1: 'Origins, Kuru Lineage, Pandavas & Kauravas',
    parvaSub2: 'Indraprastha, Rajasuya Yajna & Game of Dice',
    parvaSub3: 'Twelve Years of Forest Exile & Yaksha Prashna',
    parvaSub4: 'Thirteenth Year Incognito at Matsya Kingdom',
    parvaSub5: 'Krishna’s Peace Mission, Vidura Niti & War Readiness',
    parvaSub6: 'Bhagavad Gita & First 10 Days of Kurukshetra War',
    parvaSub7: 'Chakravyuha, Abhimanyu & Days 11–15',
    parvaSub8: 'Karna’s Command & Days 16–17 of Battle',
    parvaSub9: 'Day 18, Saraswati Pilgrimage & Mace Duel',
    parvaSub10: 'Ashwatthama’s Night Raid & Aftermath',
    parvaSub11: 'Lament of Gandhari & Funeral Rites',
    parvaSub12: 'Coronation, Bhishma’s Rajadharma & Mokshadharma',
    parvaSub13: 'Final Teachings of Bhishma & Vishnu Sahasranama',
    parvaSub14: 'Ashvamedha Yajna & Krishna’s Anugita',
    parvaSub15: 'Forest Retreat of Dhritarashtra, Gandhari & Kunti',
    parvaSub16: 'Passing of the Yadavas & Departure of Shri Krishna',
    parvaSub17: 'The Great Renunciation & Himalayan Ascent',
    parvaSub18: 'Final Test of Yudhishthira & Ascent to Heaven',
    continueReading: 'Continue Reading',
    beginAdi: 'Begin with Adi Parva Section 1',
    btnResume: 'Resume',
    randomSection: 'Random',
    dailyGoalTitle: 'Daily Goal',
    streakLabel: 'study streak',
    todayViewAnalytics: 'today · View analytics →',
    homeBreadcrumb: 'Home',
    keySectionsLabel: 'Key Sections:',
    btnStartSec1: 'Start Section 1',
    btnSavedOffline: 'Saved Offline',
    btnDownloadParva: 'Download Offline',
    readArrow: 'Read →',
    minRead: 'min read',
    startLabel: 'Start',
    endLabel: 'End',
    parayanaMode: 'Focus Reading Mode',
    cardGridMode: 'Standard View',
    autoScroll: 'Auto-Scroll',
    btnPdfBooklet: 'PDF Booklet',
    btnObsidianZip: 'Obsidian ZIP',
    btnAnkiCsv: 'Anki CSV',
    btnStudyArrow: 'Study →',
    filterSecPlaceholder: 'Filter sections by number, sub-parva, or keyword...',
    shownLabel: 'shown',
    noMatchesTitle: 'No matching entries',
    noMatchesSub: 'Try another keyword, section number, or download more Parvas offline.',
    searchHeading: 'Global Mahabharata Search',
    searchSub: 'Search across downloaded Parvas, Sections, and all 307 characters. Direct jump: 6.25',
    indexedLabel: 'sections indexed',
    searchPlaceholder: 'Search Dharma, Krishna, Chakravyuha, Vidura, or jump to 6.25...',
    allParvas: 'All 18 Parvas',
    matchesLabel: 'matches',
    matchingChars: 'Matching Mahabharata Characters',
    openChars: 'Open 307 Characters →',
    resetFilter: 'Reset Filter',
    concordanceTitle: '18-Parva Frequency Concordance (Tap bar to filter)',
    tapWordHint: 'Tap any Sanskrit word for instant dictionary meaning · Swipe ← / → on mobile',
    btnReciteBoth: 'Listen + Sanskrit',
    btnSanskritAudio: 'Sanskrit',
    btnLoop: 'Loop',
    btnBookmark: 'Bookmark',
    btnBookmarked: 'Bookmarked',
    btnAddFlashcard: '+ Flashcard',
    btnInFlashcards: 'In Flashcards',
    btnZenMode: 'Zen Mode',
    btnShare: 'Share',
    btnPrint: 'Print',
    sanskritPanelTitle: 'Original Devanagari Sanskrit Adhyaya',
    sanskritPanelSub: 'Tap any Sanskrit word for instant Monier-Williams dictionary lookup',
    translationExposition: 'Section Text & Exposition',
    highlightHint: 'Select any sentence below and tap a highlight dot to save to your Library.',
    highlightLabel: 'Highlight:',
    relatedSectionsTitle: 'Continue Exploring · Related Sections',
    relatedSectionsSub: 'Key connected moments across the 18 Parvas of the Mahabharata.',
    communityQaTitle: 'Community Q&A & Reflections',
    communityQaConfigHint: 'Enable Community Q&A in Advanced Settings to join section discussions.',
    loadDiscussions: 'Load Discussions',
    configureInSettings: 'Configure in Settings',
    savedHighlights: 'Saved Highlights',
    allArrow: 'All →',
    languages100Badge: '100+ Languages',
    mdPreview: 'Markdown Preview',
    editMd: 'Edit Markdown',
    translatorWidgetTitle: 'Extra Language Translator',
    translatorWidgetSub: 'Translate this section excerpt into another language on demand.',
    btnTranslate: 'Translate',
    scholarWidgetTitle: 'AI Mahabharata Study Assistant',
    scholarWidgetSub: 'Ask a question grounded strictly in this Parva & Section.',
    scholarPlaceholder: 'e.g., What ethical dilemma or statecraft principle is shown here?',
    scholarAskBtn: 'Ask Grounded Scholar',
    scholarConfigBtn: 'Add Free Key in Settings',
    notesWidgetTitle: 'Personal Study Note',
    notePlaceholder: 'Write reflections, historical notes, or key takeaways...',
    btnSaveNote: 'Save Note',
    btnClear: 'Clear',
    noteSaved: 'Saved locally',
    noteEmpty: 'Empty',
    quickJumpTitle: 'Section Jump',
    provenanceTitle: 'Section Details',
    proHubHeading: 'Mahabharata Pro Study Hub',
    proHubSub: '18-Day Kurukshetra War Tracker, Sacred Jewels, 307 Characters & Triguna, Faction Graph, Dharma Compass, Flashcards & Study Plans.',
    tabWar: '18-Day War',
    tabJewels: 'Sacred Jewels',
    tabCompass: 'Dharma & Niti',
    tabCharacters: '307 Characters',
    tabGraph: 'Faction Graph',
    tabFlashcards: 'Flashcards',
    tabPlans: 'Study Plans',
    tabShared: 'Shared Playlist',
    allLabel: 'All',
    factionPandavaLabel: 'Pandava Coalition',
    factionKauravaLabel: 'Kaurava Host',
    factionNeutralLabel: 'Neutral / Sages',
    gunaAllLabel: 'All Gunas',
    gunaSattva: 'Sattva',
    gunaRajas: 'Rajas',
    gunaTamas: 'Tamas',
    kingdomOriginLabel: 'Kingdom / Lineage',
    weaponsAstrasLabel: 'Weapons / Attributes',
    dilemmaLabel: 'Dilemma / Traits',
    lineageFatherLabel: 'Lineage / Family',
    notableEventsLabel: 'Notable Events',
    fateOutcomeLabel: 'Fate / Outcome',
    roleTitleLabel: 'Role / Archetype',
    findInText: 'Find in Text',
    detailsBio: 'Details & Bio',
    loadExtendedBio: 'Load Extended Biography',
    searchSections: 'Search Sections',
    charSearchPlaceholder: 'Search Arjuna, Karna, Bhishma, Draupadi, Vidura, Sattva...',
    resetView: 'Reset View',
    graphHelp: 'Tap any warrior or sage node to inspect lineage, Triguna, and biography.',
    warCommandersLabel: 'Commanders',
    warVyuhaLabel: 'Battle Formations (Vyuha)',
    warKeyEventsLabel: 'Decisive Moments',
    warOpenParva: 'Read Battle Section →',
    jewelsOpenBtn: 'Open Scripture Portal →',
    showMeaning: 'Show Passage',
    rateAgain: 'Again (1d)',
    rateHard: 'Hard',
    rateGood: 'Good',
    rateEasy: 'Easy',
    seedIconicBtn: '+8 Iconic Sections',
    allDueCleared: 'All Due Cards Cleared!',
    daysLabel: 'Days',
    dayPrefix: 'Day',
    daysCompleted: 'days completed',
    certificatePng: 'Certificate PNG',
    libraryHeading: 'Personal Open Library',
    librarySub: 'Private bookmarks, highlights, Markdown notes & reading history — stored 100% on your device.',
    btnShareQr: 'Share QR',
    btnJsonBackup: 'JSON Backup',
    tabBookmarks: 'Bookmarks',
    tabHighlights: 'Highlights',
    tabNotes: 'Notes',
    tabHistory: 'History',
    noHighlightsTitle: 'No Saved Highlights Yet',
    noHighlightsSub: 'Select any sentence inside a Section and tap the Gold, Blue, or Green dot to save it here.',
    analyticsHeading: 'Study Analytics & Mastery',
    analyticsSub: '365-day study streak heatmap, 18-Parva mastery & offline archive status.',
    offlineParvasLabel: 'Offline Parvas',
    streakTodayLabel: 'Streak / Today',
    bookmarksHighlightsLabel: 'Bookmarks / Highlights',
    heatmapTitle: '365-Day Study Streak Heatmap',
    chartDistTitle: '18-Parva Section Distribution & Study Progress',
    masteryTitle: '18-Parva Mastery Matrix',
    translatingText: 'Translating…',
    translatedTag: 'Translated',
    showOriginal: 'Show Original',
    showTranslated: 'Show Translated'
  },

  hi: {
    brandTitle: 'महाभारत',
    brandSub: 'मुक्त डिजिटल इतिहास पुस्तकालय',
    navParvas: 'पर्व',
    navExplore: 'अन्वेषण',
    navWar: '18-दिवसीय युद्ध',
    navCharacters: 'पात्र कोश',
    navSearch: 'खोज',
    navLibrary: 'संग्रह',
    navAnalytics: 'विश्लेषण',
    searchPlaceholderShort: 'पर्व, पात्र या युद्ध दिवस खोजें...',
    vaultLabel: 'ऑफ़लाइन',
    vaultOfflineReady: 'ऑफ़लाइन तैयार',
    footerTitle: 'श्रीमन्महाभारतम् मुक्त डिजिटल पुस्तकालय',
    footerSub: 'निःशुल्क एवं मुक्त डिजिटल शास्त्र पुस्तकालय · कोई लॉगिन नहीं · ऑफ़लाइन उपलब्ध',
    kbdJump: 'त्वरित खोज',
    kbdPrevNext: 'पिछला/अगला',
    kbdZen: 'ध्यान कक्ष',
    kbdClose: 'बंद करें',
    aboutShortcuts: 'परिचय एवं शॉर्टकट',
    skipToContent: 'मुख्य पाठ पर जाएँ',
    offlineModeBanner: 'ऑफ़लाइन मोड · आपके सहेजे गए पुस्तकालय से पठन',
    installBannerText: 'पूर्ण-स्क्रीन ऑफ़लाइन पठन के लिए महाभारत ऐप अपने डिवाइस पर इंस्टॉल करें।',
    btnInstallApp: 'ऐप इंस्टॉल करें',
    btnNotNow: 'अभी नहीं',
    nowReciting: 'पाठ जारी है',
    miniOpen: 'खोलें',
    tanpuraDroneRunning: 'ध्यान तानपुरा स्वर (सा–प–सा)',
    onboardTitle: 'श्रीमन्महाभारतम् में आपका स्वागत है',
    onboardDesc: 'संपूर्ण 18 पर्व, 1,892 अध्याय, 12 लिपियों में मूल संस्कृत, त्रिगुण सहित 307 पात्र कोश और 18-दिवसीय कुरुक्षेत्र युद्ध का अध्ययन करें।',
    btnExploreWar: '18-दिवसीय युद्ध ट्रैकर',
    btnLangTheme: 'भाषा एवं थीम',
    btnGotIt: 'समझ गया',
    cmdPlaceholder: '6.25, भीष्म 25, day 13, अर्जुन, विदुर नीति या विषय लिखें...',
    cmdNav: 'चयन',
    cmdOpen: 'खोलें',
    cmdDismiss: 'बंद करें',
    settingsTitle: 'अध्ययन सेटिंग्स एवं पुस्तकालय',
    settingsSub: 'तुरंत स्थानीय सेटिंग्स · ब्राउज़र में सुरक्षित',
    prefAppLang: 'ऐप और सामग्री की भाषा',
    prefAppLangHelp: 'पूरे ऐप और अनुवाद को एक ही भाषा में बदलता है। मूल संस्कृत श्लोक सदैव सुरक्षित रहते हैं।',
    prefAutoTranslate: 'अध्याय और पात्रों का स्वतः अनुवाद करें',
    prefTheme: 'रंग थीम',
    themeAmoled: 'AMOLED',
    themeSepia: 'पांडुलिपि',
    themeLight: 'श्वेत',
    prefScript: 'संस्कृत लिपि (12 लिपियाँ)',
    prefFontFamily: 'शास्त्र फ़ॉन्ट शैली',
    prefFontScale: 'अक्षर आकार',
    prefLineHeight: 'पंक्ति अंतराल',
    prefDyslexia: 'सुगम पठन अंतराल',
    prefNativeControls: 'ऐप एवं अभ्यास नियंत्रण',
    prefWakeLock: 'पठन के समय स्क्रीन चालू रखें',
    prefHaptics: 'स्पर्श कंपन प्रतिक्रिया',
    prefDailyGoal: 'दैनिक अध्ययन लक्ष्य',
    prefLayers: 'दृश्य पठन परतें',
    layerSanskrit: 'मूल संस्कृत अध्याय पाठ',
    layerSheet: 'कस्टम शीट नोट्स एवं टैग',
    prefTanpura: 'ध्यान तानपुरा स्वर',
    prefTanpuraHelp: 'एकाग्र अध्ययन हेतु शांत सा–प–सा तानपुरा ध्वनि।',
    btnStart: 'शुरू करें',
    btnStop: 'रोकें',
    prefVaultTitle: 'ऑफ़लाइन अध्ययन पुस्तकालय',
    prefVaultHelp: 'किसी भी पर्व को अलग से या सभी 18 पर्वों को संपूर्ण खोज एवं ऑफ़लाइन पठन हेतु सहेजें।',
    btnSyncVault: 'सभी 18 पर्व ऑफ़लाइन सहेजें',
    btnAllSynced: 'सभी 18 पर्व ऑफ़लाइन सुरक्षित',
    btnLockStorage: 'संग्रह सुरक्षित करें',
    btnClearTransCache: 'अनुवाद कैश साफ़ करें',
    syncDevicesTitle: 'डिवाइस के बीच सिंक करें',
    syncDevicesHelp: '4-अंकीय कोड से बुकमार्क, हाइलाइट्स, नोट्स और फ़्लैशकार्ड सीधे दूसरे डिवाइस में भेजें।',
    btnGenerateSyncCode: 'सिंक कोड बनाएँ',
    syncCodePlaceholder: '4-अंकीय कोड लिखें (जैसे 4829)',
    btnReceive: 'प्राप्त करें',
    advancedSettingsTitle: 'उन्नत सेटिंग्स (कस्टम डेटा, AI एवं चर्चा)',
    sheetUrlLabel: 'वैकल्पिक गूगल शीट लिंक',
    sheetUrlHelp: 'कॉलम: parva, section, tags, custom_hi, custom_en, notes, audio_url।',
    btnConnectSheet: 'शीट जोड़ें और सिंक करें',
    giscusRepoLabel: 'वैकल्पिक सामुदायिक चर्चा रिपॉजिटरी',
    btnSave: 'सहेजें',
    byokKeyLabel: 'वैकल्पिक AI अध्ययन सहायक कुंजी',
    btnSaveKey: 'कुंजी सहेजें',
    btnClearKey: 'कुंजी हटाएँ',
    prefBackupTitle: 'व्यक्तिगत संग्रह बैकअप, परिचय और विश्लेषण',
    btnExportJson: 'JSON निर्यात',
    btnImportJson: 'JSON आयात',
    btnGuidedTour: 'ऐप परिचय',
    posterTitle: 'महाभारत उद्धरण पोस्टर स्टूडियो',
    posterSub: 'सुंदर चित्र कार्ड बनाएँ · 1:1, 4:5, 9:16 एवं 16:9',
    posterTheme: 'पोस्टर थीम',
    posterRatio: 'चित्र अनुपात',
    posterIncludeTrans: 'भावार्थ सहित',
    posterOutline: 'अक्षर रूपरेखा',
    posterWatermark: 'कस्टम फ़ुटर नाम',
    posterDownload: 'उच्च-गुणवत्ता PNG डाउनलोड',
    zenTanpura: 'तानपुरा',
    zenRecite: 'पाठ सुनें',
    zenExit: 'ध्यान कक्ष बंद',
    zenPrev: 'पिछला',
    zenNext: 'अगला',
    zenStartTimer: 'ध्यान टाइमर शुरू',
    zenPauseTimer: 'रोकें',
    zenResumeTimer: 'फिर शुरू करें',
    heroEyebrow: 'पंचम वेद इतिहास · महर्षि वेदव्यास · मुक्त डिजिटल संस्करण',
    heroDesc: 'श्रीमन्महाभारतम् के संपूर्ण 18 पर्व, 1,892 अध्याय और 1,995 संस्कृत अध्यायों का अध्ययन करें—307 पात्र कोश, त्रिगुण विश्लेषण, 18-दिवसीय कुरुक्षेत्र युद्ध ट्रैकर एवं महाभारत रत्नों के साथ।',
    btnStartReading: 'आदिपर्व प्रारंभ करें',
    btnKurukshetra: '18-दिवसीय युद्ध',
    btnJewelsQuick: 'महाभारत के रत्न',
    btnSyncOffline: 'ऑफ़लाइन सहेजें',
    btnVaultReady: '18 पर्व ऑफ़लाइन तैयार',
    kpiParvas: 'पर्व',
    kpiSections: 'अध्याय',
    kpiSanskrit: 'संस्कृत अध्याय',
    kpiStudied: 'पठित',
    votdBadge: 'आज का प्रसंग',
    btnStudySection: 'अध्याय अध्ययन',
    btnPoster: 'पोस्टर',
    btnCopy: 'कॉपी',
    parvasHeading: 'अष्टादश पर्व (18 ग्रंथ)',
    parvasSub: 'अध्याय देखने, मूल संस्कृत पढ़ने या ऑफ़लाइन सहेजने हेतु किसी भी पर्व का चयन करें।',
    parvaLabel: 'पर्व',
    sectionLabel: 'अध्याय',
    sectionsLabel: 'अध्याय',
    adhyayaLabel: 'संस्कृत अध्याय',
    studiedLabel: 'पठित',
    parvaName1: 'आदिपर्व', parvaName2: 'सभापर्व', parvaName3: 'वनपर्व', parvaName4: 'विराटपर्व',
    parvaName5: 'उद्योगपर्व', parvaName6: 'भीष्मपर्व', parvaName7: 'द्रोणपर्व', parvaName8: 'कर्णपर्व',
    parvaName9: 'शल्यपर्व', parvaName10: 'सौप्तिकपर्व', parvaName11: 'स्त्रीपर्व', parvaName12: 'शान्तिपर्व',
    parvaName13: 'अनुशासनपर्व', parvaName14: 'आश्वमेधिकपर्व', parvaName15: 'आश्रमवासिकपर्व',
    parvaName16: 'मौसलपर्व', parvaName17: 'महाप्रस्थानिकपर्व', parvaName18: 'स्वर्गारोहणपर्व',
    parvaSub1: 'कुरुवंश उत्पत्ति, पाण्डव-कौरव जन्म, लाक्षागृह एवं द्रौपदी स्वयंवर',
    parvaSub2: 'इन्द्रप्रस्थ निर्माण, राजसूय यज्ञ एवं द्यूत क्रीड़ा प्रसंग',
    parvaSub3: 'द्वादश वर्षीय वनवास, पाशुपतास्त्र प्राप्ति एवं यक्ष प्रश्न',
    parvaSub4: 'मत्स्य देश में त्रयोदश वर्षीय अज्ञातवास एवं गो-ग्रहण युद्ध',
    parvaSub5: 'श्रीकृष्ण का शांति दूत अभियान, विदुर नीति एवं युद्ध सज्जा',
    parvaSub6: 'श्रीमद्भगवद्गीता उपदेश एवं कुरुक्षेत्र युद्ध के प्रथम 10 दिवस',
    parvaSub7: 'चक्रव्यूह, अभिमन्यु शौर्य, जयद्रथ वध एवं 11–15 दिवस',
    parvaSub8: 'कर्ण सेनापतित्व, कर्ण-अर्जुन महासंग्राम एवं 16–17 दिवस',
    parvaSub9: '18वाँ युद्ध दिवस, बलराम तीर्थयात्रा एवं गदा युद्ध',
    parvaSub10: 'अश्वत्थामा का रात्रि आक्रमण एवं ब्रह्मास्त्र प्रसंग',
    parvaSub11: 'गांधारी का विलाप एवं युद्धोपरांत तर्पण संस्कार',
    parvaSub12: 'युधिष्ठिर राज्याभिषेक, भीष्म राजधर्म एवं मोक्षधर्म उपदेश',
    parvaSub13: 'पितामह भीष्म के अंतिम उपदेश एवं श्रीविष्णुसहस्रनाम',
    parvaSub14: 'अश्वमेध यज्ञ एवं श्रीकृष्ण द्वारा अनुगीता उपदेश',
    parvaSub15: 'धृतराष्ट्र, गांधारी एवं कुंती का वानप्रस्थ आश्रम गमन',
    parvaSub16: 'यदुवंश का उपसंहार एवं द्वारका का जलमग्न होना',
    parvaSub17: 'पाण्डवों का महाप्रस्थान एवं हिमालय आरोहण',
    parvaSub18: 'धर्मराज युधिष्ठिर की अंतिम परीक्षा एवं स्वर्गारोहण',
    continueReading: 'अध्ययन जारी रखें',
    beginAdi: 'आदिपर्व अध्याय 1 से प्रारंभ करें',
    btnResume: 'आगे पढ़ें',
    randomSection: 'कोई भी अध्याय',
    dailyGoalTitle: 'दैनिक लक्ष्य',
    streakLabel: 'अध्ययन क्रम',
    todayViewAnalytics: 'आज · विश्लेषण देखें →',
    homeBreadcrumb: 'मुख्य पृष्ठ',
    keySectionsLabel: 'प्रमुख अध्याय:',
    btnStartSec1: 'अध्याय 1 प्रारंभ करें',
    btnSavedOffline: 'ऑफ़लाइन सहेजा गया',
    btnDownloadParva: 'ऑफ़लाइन डाउनलोड करें',
    readArrow: 'पढ़ें →',
    minRead: 'मिनट पठन',
    startLabel: 'प्रारंभ',
    endLabel: 'समाप्त',
    parayanaMode: 'एकाग्र पठन मोड',
    cardGridMode: 'सामान्य दृश्य',
    autoScroll: 'स्वतः स्क्रॉल',
    btnPdfBooklet: 'PDF पुस्तिका',
    btnObsidianZip: 'Obsidian ZIP',
    btnAnkiCsv: 'Anki CSV',
    btnStudyArrow: 'अध्ययन →',
    filterSecPlaceholder: 'अध्याय संख्या, उप-पर्व या विषय से छानें...',
    shownLabel: 'प्रदर्शित',
    noMatchesTitle: 'कोई परिणाम नहीं मिला',
    noMatchesSub: 'कोई अन्य शब्द, अध्याय संख्या लिखें या और पर्व ऑफ़लाइन सहेजें।',
    searchHeading: 'संपूर्ण महाभारत खोज',
    searchSub: 'सहेजे गए पर्वों, अध्यायों और 307 पात्रों में खोजें। सीधा अध्याय: 6.25',
    indexedLabel: 'अध्याय अनुक्रमित',
    searchPlaceholder: 'धर्म, कृष्ण, चक्रव्यूह, विदुर खोजें या 6.25 पर जाएँ...',
    allParvas: 'सभी 18 पर्व',
    matchesLabel: 'परिणाम',
    matchingChars: 'संबंधित महाभारत पात्र',
    openChars: 'सभी 307 पात्र देखें →',
    resetFilter: 'फ़िल्टर हटाएँ',
    concordanceTitle: '18-पर्व आवृत्ति वितरण (छानने हेतु क्लिक करें)',
    tapWordHint: 'संस्कृत शब्दकोश अर्थ हेतु किसी भी संस्कृत शब्द पर क्लिक करें · मोबाइल पर स्वाइप करें',
    btnReciteBoth: 'श्रवण + संस्कृत',
    btnSanskritAudio: 'संस्कृत',
    btnLoop: 'दोहराएँ',
    btnBookmark: 'बुकमार्क',
    btnBookmarked: 'सहेजा गया',
    btnAddFlashcard: '+ फ़्लैशकार्ड',
    btnInFlashcards: 'फ़्लैशकार्ड में',
    btnZenMode: 'ध्यान कक्ष',
    btnShare: 'साझा करें',
    btnPrint: 'प्रिंट',
    sanskritPanelTitle: 'मूल देवनागरी संस्कृत अध्याय',
    sanskritPanelSub: 'तुरंत शब्दकोश अर्थ जानने के लिए किसी भी संस्कृत शब्द पर क्लिक करें',
    translationExposition: 'अध्याय पाठ एवं भावार्थ',
    highlightHint: 'नीचे किसी भी वाक्य को चुनें और पुस्तकालय में सहेजने के लिए रंग बिंदु दबाएँ।',
    highlightLabel: 'हाइलाइट:',
    relatedSectionsTitle: 'आगे अन्वेषण करें · संबंधित अध्याय',
    relatedSectionsSub: 'महाभारत के 18 पर्वों के प्रमुख जुड़े हुए प्रसंग।',
    communityQaTitle: 'सामुदायिक प्रश्नोत्तर एवं विचार',
    communityQaConfigHint: 'अध्याय चर्चा हेतु उन्नत सेटिंग्स में सामुदायिक चर्चा सक्रिय करें।',
    loadDiscussions: 'चर्चा लोड करें',
    configureInSettings: 'सेटिंग्स में जोड़ें',
    savedHighlights: 'सहेजे गए हाइलाइट्स',
    allArrow: 'सभी →',
    languages100Badge: '100+ भाषाएँ',
    mdPreview: 'पूर्वावलोकन',
    editMd: 'संपादित करें',
    translatorWidgetTitle: 'अतिरिक्त भाषा अनुवादक',
    translatorWidgetSub: 'इस अध्याय का किसी भी अन्य भाषा में तुरंत अनुवाद करें।',
    btnTranslate: 'अनुवाद करें',
    scholarWidgetTitle: 'महाभारत प्रश्नोत्तर विद्वान',
    scholarWidgetSub: 'इसी पर्व और अध्याय के आधार पर प्रश्न पूछें।',
    scholarPlaceholder: 'जैसे: यहाँ राजधर्म या नीति का क्या सिद्धांत बताया गया है?',
    scholarAskBtn: 'विद्वान से पूछें',
    scholarConfigBtn: 'सेटिंग्स में निःशुल्क कुंजी जोड़ें',
    notesWidgetTitle: 'व्यक्तिगत अध्ययन टिप्पणी',
    notePlaceholder: 'इस अध्याय पर अपने विचार, ऐतिहासिक संदर्भ या मुख्य बिंदु लिखें...',
    btnSaveNote: 'सहेजें',
    btnClear: 'साफ़ करें',
    noteSaved: 'स्थानीय रूप से सहेजा गया',
    noteEmpty: 'खाली',
    quickJumpTitle: 'अध्याय चयन',
    provenanceTitle: 'अध्याय विवरण',
    proHubHeading: 'महाभारत विशेष अध्ययन केंद्र',
    proHubSub: '18-दिवसीय कुरुक्षेत्र युद्ध, महाभारत के रत्न, 307 पात्र एवं त्रिगुण, संबंध मानचित्र, धर्म-नीति, फ़्लैशकार्ड एवं योजनाएँ।',
    tabWar: '18-दिवसीय युद्ध',
    tabJewels: 'महाभारत के रत्न',
    tabCompass: 'धर्म एवं नीति',
    tabCharacters: '307 पात्र कोश',
    tabGraph: 'संबंध मानचित्र',
    tabFlashcards: 'फ़्लैशकार्ड',
    tabPlans: 'अध्ययन योजनाएँ',
    tabShared: 'साझा संग्रह',
    allLabel: 'सभी',
    factionPandavaLabel: 'पाण्डव पक्ष',
    factionKauravaLabel: 'कौरव पक्ष',
    factionNeutralLabel: 'तटस्थ / ऋषि',
    gunaAllLabel: 'सभी गुण',
    gunaSattva: 'सत्त्व',
    gunaRajas: 'रजस्',
    gunaTamas: 'तमस्',
    kingdomOriginLabel: 'राज्य / वंश',
    weaponsAstrasLabel: 'अस्त्र / गुणधर्म',
    dilemmaLabel: 'धर्मसंकट / स्वभाव',
    lineageFatherLabel: 'वंश / परिवार',
    notableEventsLabel: 'प्रमुख प्रसंग',
    fateOutcomeLabel: 'परिणाम / गति',
    roleTitleLabel: 'भूमिका / उपाधि',
    findInText: 'अध्यायों में खोजें',
    detailsBio: 'विस्तृत परिचय',
    loadExtendedBio: 'विस्तृत जीवनी पढ़ें',
    searchSections: 'अध्याय खोजें',
    charSearchPlaceholder: 'अर्जुन, कर्ण, भीष्म, द्रौपदी, विदुर, सत्त्व खोजें...',
    resetView: 'दृश्य रीसेट करें',
    graphHelp: 'वंश, त्रिगुण और जीवनी देखने हेतु किसी भी पात्र पर क्लिक करें।',
    warCommandersLabel: 'सेनापति',
    warVyuhaLabel: 'प्रमुख व्यूह रचना',
    warKeyEventsLabel: 'निर्णायक प्रसंग',
    warOpenParva: 'युद्ध अध्याय पढ़ें →',
    jewelsOpenBtn: 'प्रसंग खोलें →',
    showMeaning: 'पाठ देखें',
    rateAgain: 'पुनः (1 दिन)',
    rateHard: 'कठिन',
    rateGood: 'अच्छा',
    rateEasy: 'सरल',
    seedIconicBtn: '+8 प्रमुख अध्याय जोड़ें',
    allDueCleared: 'आज के सभी कार्ड पूर्ण!',
    daysLabel: 'दिन',
    dayPrefix: 'दिन',
    daysCompleted: 'दिन पूर्ण',
    certificatePng: 'प्रमाण-पत्र PNG',
    libraryHeading: 'व्यक्तिगत खुला पुस्तकालय',
    librarySub: 'निजी बुकमार्क, हाइलाइट्स, टिप्पणियाँ एवं पठन इतिहास — 100% आपके डिवाइस में।',
    btnShareQr: 'QR साझा करें',
    btnJsonBackup: 'JSON बैकअप',
    tabBookmarks: 'बुकमार्क',
    tabHighlights: 'हाइलाइट्स',
    tabNotes: 'टिप्पणियाँ',
    tabHistory: 'इतिहास',
    noHighlightsTitle: 'अभी कोई हाइलाइट नहीं',
    noHighlightsSub: 'अध्याय में किसी वाक्य को चुनकर सुनहरा, नीला या हरा बिंदु दबाएँ।',
    analyticsHeading: 'अध्ययन विश्लेषण एवं प्रगति',
    analyticsSub: '365-दिवसीय अध्ययन क्रम, 18-पर्व प्रगति एवं ऑफ़लाइन संग्रह स्थिति।',
    offlineParvasLabel: 'ऑफ़लाइन पर्व',
    streakTodayLabel: 'क्रम / आज',
    bookmarksHighlightsLabel: 'बुकमार्क / हाइलाइट्स',
    heatmapTitle: '365-दिवसीय अध्ययन क्रम',
    chartDistTitle: '18-पर्व अध्याय वितरण एवं अध्ययन प्रगति',
    masteryTitle: '18-पर्व प्रगति तालिका',
    translatingText: 'अनुवाद हो रहा है…',
    translatedTag: 'अनुवादित',
    showOriginal: 'मूल पाठ देखें',
    showTranslated: 'अनुवाद देखें'
  },

  gu: {
    brandTitle: 'મહાભારત',
    brandSub: 'મુક્ત ડિજિટલ ઇતિહાસ પુસ્તકાલય',
    navParvas: 'પર્વ',
    navExplore: 'અન્વેષણ',
    navWar: '18-દિવસીય યુદ્ધ',
    navCharacters: 'પાત્ર કોશ',
    navSearch: 'શોધ',
    navLibrary: 'સંગ્રહ',
    navAnalytics: 'વિશ્લેષણ',
    vaultLabel: 'ઓફલાઇન',
    parvasHeading: 'અઢાર પર્વ (18 ગ્રંથ)',
    parvaLabel: 'પર્વ',
    sectionLabel: 'અધ્યાય',
    sectionsLabel: 'અધ્યાય',
    parvaName1: 'આદિપર્વ', parvaName2: 'સભાપર્વ', parvaName3: 'વનપર્વ', parvaName4: 'વિરાટપર્વ',
    parvaName5: 'ઉદ્યોગપર્વ', parvaName6: 'ભીષ્મપર્વ', parvaName7: 'દ્રોણપર્વ', parvaName8: 'કર્ણપર્વ',
    parvaName9: 'શલ્યપર્વ', parvaName10: 'સૌપ્તિકપર્વ', parvaName11: 'સ્ત્રીપર્વ', parvaName12: 'શાંતિપર્વ',
    parvaName13: 'અનુશાસનપર્વ', parvaName14: 'આશ્વમેધિકપર્વ', parvaName15: 'આશ્રમવાસિકપર્વ',
    parvaName16: 'મૌસલપર્વ', parvaName17: 'મહાપ્રસ્થાનિકપર્વ', parvaName18: 'સ્વર્ગારોહણપર્વ',
    homeBreadcrumb: 'મુખ્ય પૃષ્ઠ',
    readArrow: 'વાંચો →',
    btnStudyArrow: 'અભ્યાસ →',
    translatingText: 'અનુવાદ ચાલુ છે…',
    translatedTag: 'અનુવાદિત',
    showOriginal: 'મૂળ પાઠ જુઓ',
    showTranslated: 'અનુવાદ જુઓ'
  }
};

const TIMEZONE_TO_COUNTRY = {
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Kathmandu': 'NP', 'Asia/Katmandu': 'NP',
  'Asia/Dhaka': 'BD', 'Asia/Tokyo': 'JP', 'Europe/London': 'GB', 'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Vienna': 'AT', 'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES', 'Europe/Moscow': 'RU', 'Europe/Samara': 'RU', 'Asia/Yekaterinburg': 'RU',
  'Asia/Novosibirsk': 'RU', 'Asia/Vladivostok': 'RU', 'Europe/Minsk': 'BY', 'Asia/Riyadh': 'SA',
  'Asia/Dubai': 'AE', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH',
  'Asia/Muscat': 'OM', 'Africa/Cairo': 'EG', 'Asia/Amman': 'JO', 'Asia/Baghdad': 'IQ',
  'Africa/Casablanca': 'MA', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
  'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US',
  'America/Detroit': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA', 'America/Halifax': 'CA', 'America/Mexico_City': 'MX', 'America/Monterrey': 'MX',
  'America/Cancun': 'MX', 'America/Tijuana': 'MX', 'America/Bogota': 'CO', 'America/Lima': 'PE',
  'America/Santiago': 'CL', 'America/Caracas': 'VE', 'America/Guayaquil': 'EC', 'America/Montevideo': 'UY',
  'America/La_Paz': 'BO', 'America/Asuncion': 'PY', 'America/Guatemala': 'GT', 'America/Costa_Rica': 'CR',
  'America/Panama': 'PA', 'America/Havana': 'CU', 'America/Santo_Domingo': 'DO',
  'Asia/Singapore': 'SG', 'Pacific/Auckland': 'NZ'
};

const COUNTRY_TO_LANG = {
  IN: 'hi', NP: 'hi', BD: 'bn',
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', SG: 'en',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', PE: 'es', CL: 'es', VE: 'es', EC: 'es',
  UY: 'es', BO: 'es', PY: 'es', GT: 'es', CR: 'es', PA: 'es', CU: 'es', DO: 'es',
  FR: 'fr', DE: 'de', AT: 'de', JP: 'ja', RU: 'ru', BY: 'ru',
  SA: 'ar', AE: 'ar', KW: 'ar', QA: 'ar', BH: 'ar', OM: 'ar', EG: 'ar', JO: 'ar', IQ: 'ar', MA: 'ar'
};

export function detectUserCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (TIMEZONE_TO_COUNTRY[tz]) return TIMEZONE_TO_COUNTRY[tz];
    if (tz.startsWith('America/Argentina/')) return 'AR';
    if (tz.startsWith('America/Indiana/') || tz.startsWith('America/Kentucky/')) return 'US';
    if (tz.startsWith('Australia/')) return 'AU';
  } catch { /* fallback */ }

  const candidates = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ''];
  for (const raw of candidates) {
    const parts = String(raw || '').split(/[-_]/);
    if (parts.length >= 2) {
      const region = parts[parts.length - 1].toUpperCase();
      if (COUNTRY_TO_LANG[region]) return region;
    }
  }
  return '';
}

export function detectDeviceLanguage() {
  const country = detectUserCountry();
  if (country && COUNTRY_TO_LANG[country] && SUPPORTED_CODES.has(COUNTRY_TO_LANG[country])) {
    return COUNTRY_TO_LANG[country];
  }
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  for (const raw of candidates) {
    const base = String(raw || '').toLowerCase().split(/[-_]/)[0];
    if (SUPPORTED_CODES.has(base)) return base;
  }
  return 'en';
}

let activeLangCode = 'en';
let activeUiDict = { ...UI_PACKS.en };

export function getActiveLang() { return activeLangCode; }
export function getActiveLangMeta() { return APP_LANGUAGES.find((l) => l.code === activeLangCode) || APP_LANGUAGES[1]; }
export function t(key, fallback = '') { return activeUiDict[key] || UI_PACKS.en[key] || fallback || key; }
export function getLocalizedParvaName(parvaNum, fallbackObj = null) {
  const p = Number(parvaNum) || 1;
  return t(`parvaName${p}`, fallbackObj?.name_en || `Parva ${p}`);
}
export function getLocalizedParvaSubtitle(parvaNum, fallbackObj = null) {
  const p = Number(parvaNum) || 1;
  return t(`parvaSub${p}`, fallbackObj?.subtitle || '');
}

export function applyStaticI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, el.textContent);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key, el.getAttribute('placeholder') || ''));
  });
}

/* Hardened 3-Tier Zero-CORS Content Translation Engine */
const memTransCache = new Map();
const inFlightTrans = new Map();
const browserTranslators = new Map();
const transQueue = [];
let activeWorkers = 0;
const MAX_TRANS_CONCURRENCY = 2;
let gtxBlockedUntil = 0;
let myMemoryBlockedUntil = 0;

function enqueueTranslationTask(fn) {
  return new Promise((resolve, reject) => {
    transQueue.push({ fn, resolve, reject });
    drainQueue();
  });
}

function drainQueue() {
  while (activeWorkers < MAX_TRANS_CONCURRENCY && transQueue.length > 0) {
    const job = transQueue.shift();
    activeWorkers++;
    Promise.resolve()
      .then(job.fn)
      .then(job.resolve, job.reject)
      .finally(() => {
        setTimeout(() => { activeWorkers--; drainQueue(); }, 120);
      });
  }
}

function splitTextIntoChunks(text, maxChars = 420) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];
  const chunks = [];
  for (const para of clean.split(/\n+/)) {
    if (para.length <= maxChars) { chunks.push(para); continue; }
    let buf = '';
    for (const sent of para.split(/(?<=[।.!?])\s+/)) {
      if ((buf + ' ' + sent).trim().length <= maxChars) buf = (buf ? `${buf} ${sent}` : sent).trim();
      else { if (buf) chunks.push(buf); buf = sent.length <= maxChars ? sent : sent.slice(0, maxChars); }
    }
    if (buf) chunks.push(buf);
  }
  return chunks;
}

function isValidTranslationOutput(text) {
  const out = String(text || '').trim();
  if (!out) return false;
  return !/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR|PLEASE SELECT TWO DISTINCT/i.test(out);
}

async function tryBrowserTranslator(chunk, sourceLang, targetLang) {
  const api = typeof self !== 'undefined' ? self.Translator : null;
  if (!api || typeof api.create !== 'function') return null;
  const sl = sourceLang === 'sa' || sourceLang === 'auto' ? 'en' : sourceLang;
  if (sl === targetLang) return chunk;
  const pairKey = `${sl}->${targetLang}`;
  try {
    let inst = browserTranslators.get(pairKey);
    if (inst === false) return null;
    if (!inst) {
      if (typeof api.availability === 'function') {
        const avail = await api.availability({ sourceLanguage: sl, targetLanguage: targetLang });
        if (avail === 'unavailable') { browserTranslators.set(pairKey, false); return null; }
      }
      inst = await api.create({ sourceLanguage: sl, targetLanguage: targetLang });
      browserTranslators.set(pairKey, inst);
    }
    const out = await inst.translate(chunk);
    return isValidTranslationOutput(out) ? out.trim() : null;
  } catch {
    browserTranslators.set(pairKey, false);
    return null;
  }
}

async function fetchMyMemory(chunk, sourceLang, targetLang) {
  if (Date.now() < myMemoryBlockedUntil) throw new Error('MyMemory paused');
  const sl = sourceLang === 'sa' ? 'hi' : (sourceLang === 'auto' || !sourceLang ? 'en' : sourceLang);
  if (sl === targetLang) return chunk;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(targetLang)}&de=archive@thegopal.com`;
  const res = await fetch(url);
  if (res.status === 429) { myMemoryBlockedUntil = Date.now() + 10 * 60 * 1000; throw new Error('MyMemory 429'); }
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = await res.json();
  const out = data?.responseData?.translatedText;
  if (!isValidTranslationOutput(out)) {
    if (/MYMEMORY WARNING/i.test(String(out || ''))) myMemoryBlockedUntil = Date.now() + 30 * 60 * 1000;
    throw new Error('Invalid MyMemory output');
  }
  return out.trim();
}

async function fetchGoogleGtx(chunk, sourceLang, targetLang) {
  if (Date.now() < gtxBlockedUntil) throw new Error('GTX circuit open');
  const sl = sourceLang === 'sa' ? 'auto' : (sourceLang || 'auto');
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(chunk)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 429 || res.status === 403) gtxBlockedUntil = Date.now() + 15 * 60 * 1000;
      throw new Error(`GTX HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!Array.isArray(data?.[0])) throw new Error('Invalid GTX response');
    return data[0].map((seg) => seg?.[0] || '').join('').trim();
  } catch (err) {
    gtxBlockedUntil = Date.now() + 15 * 60 * 1000;
    throw err;
  }
}

async function translateChunk(chunk, sourceLang, targetLang) {
  const nativeHit = await tryBrowserTranslator(chunk, sourceLang, targetLang);
  if (nativeHit) return nativeHit;
  try { return await fetchMyMemory(chunk, sourceLang, targetLang); }
  catch { return await fetchGoogleGtx(chunk, sourceLang, targetLang); }
}

export async function translateContent(text, sourceLang, targetLang, cacheKey = '') {
  const clean = String(text || '').trim();
  if (!clean) return { text: '', translated: false, fromCache: true };
  if (!targetLang || sourceLang === targetLang) return { text: clean, translated: false, fromCache: true };

  const fullMemKey = `${cacheKey || clean.slice(0, 80)}::${targetLang}`;
  if (memTransCache.has(fullMemKey)) return { text: memTransCache.get(fullMemKey), translated: true, fromCache: true };

  if (cacheKey) {
    const dbHit = await getCachedTranslation(cacheKey, targetLang).catch(() => null);
    if (dbHit?.text && isValidTranslationOutput(dbHit.text)) {
      memTransCache.set(fullMemKey, dbHit.text);
      return { text: dbHit.text, translated: true, fromCache: true };
    }
  }

  if (inFlightTrans.has(fullMemKey)) return inFlightTrans.get(fullMemKey);

  const promise = enqueueTranslationTask(async () => {
    const parts = [];
    for (const chunk of splitTextIntoChunks(clean, 420)) {
      parts.push(await translateChunk(chunk, sourceLang, targetLang));
    }
    const finalOutput = parts.join('\n');
    if (!isValidTranslationOutput(finalOutput)) throw new Error('Translation temporarily unavailable');
    memTransCache.set(fullMemKey, finalOutput);
    if (cacheKey && finalOutput) await saveCachedTranslation(cacheKey, targetLang, finalOutput).catch(() => {});
    return { text: finalOutput, translated: true, fromCache: false };
  });

  inFlightTrans.set(fullMemKey, promise);
  try { return await promise; }
  finally { inFlightTrans.delete(fullMemKey); }
}

async function buildDynamicUiPack(targetLang, basePack = {}) {
  const allKeys = Object.keys(UI_PACKS.en);
  const missingKeys = allKeys.filter((k) => !basePack[k]);
  if (!missingKeys.length) return { ...UI_PACKS.en, ...basePack };

  const cachedPack = await getCachedTranslation('__mbh_ui_pack_v1__', targetLang).catch(() => null);
  let merged = { ...UI_PACKS.en, ...basePack };
  if (cachedPack?.text) {
    try {
      const parsed = JSON.parse(cachedPack.text);
      merged = { ...merged, ...parsed, ...basePack };
      if (allKeys.every((k) => parsed[k] || basePack[k])) return merged;
    } catch { /* rebuild */ }
  }

  const translatedMap = {};
  for (let i = 0; i < missingKeys.length; i += 10) {
    const batchKeys = missingKeys.slice(i, i + 10);
    const joined = batchKeys.map((k) => UI_PACKS.en[k].replace(/\n/g, ' ')).join('\n');
    try {
      const res = await translateContent(joined, 'en', targetLang, `__mbh_ui_b1_${i}__`);
      const lines = res.text.split('\n').map((s) => s.trim());
      if (lines.length === batchKeys.length) {
        batchKeys.forEach((k, idx) => { if (lines[idx]) translatedMap[k] = lines[idx]; });
      }
    } catch { break; }
  }

  const finalPack = { ...merged, ...translatedMap, ...basePack };
  if (Object.keys(translatedMap).length) {
    await saveCachedTranslation('__mbh_ui_pack_v1__', targetLang, JSON.stringify(finalPack)).catch(() => {});
  }
  return finalPack;
}

export async function setActiveLanguage(prefCode = 'auto') {
  const resolved = prefCode === 'auto' || !SUPPORTED_CODES.has(prefCode) ? detectDeviceLanguage() : prefCode;
  activeLangCode = resolved;
  const meta = getActiveLangMeta();
  document.documentElement.lang = resolved;
  document.documentElement.dir = meta.dir || 'ltr';

  if (resolved === 'en') activeUiDict = { ...UI_PACKS.en };
  else if (resolved === 'hi') activeUiDict = { ...UI_PACKS.en, ...UI_PACKS.hi };
  else {
    const nativePartial = UI_PACKS[resolved] || {};
    const cachedPack = await getCachedTranslation('__mbh_ui_pack_v1__', resolved).catch(() => null);
    if (cachedPack?.text) {
      try { activeUiDict = { ...UI_PACKS.en, ...JSON.parse(cachedPack.text), ...nativePartial }; }
      catch { activeUiDict = { ...UI_PACKS.en, ...nativePartial }; }
    } else {
      activeUiDict = { ...UI_PACKS.en, ...nativePartial };
      buildDynamicUiPack(resolved, nativePartial).then((full) => {
        if (activeLangCode === resolved) { activeUiDict = full; applyStaticI18n(document); }
      }).catch(() => {});
    }
  }

  applyStaticI18n(document);
  return resolved;
}

export function observeAutoTranslations(rootEl, targetLang, enabled = true) {
  if (!rootEl || !enabled || !targetLang) return () => {};
  const targets = [...rootEl.querySelectorAll('[data-auto-translate="1"]')];
  if (!targets.length) return () => {};

  const processElement = async (el) => {
    if (el.dataset.transDone === targetLang || el.dataset.transBusy === '1') return;
    const srcLang = el.dataset.srcLang || 'en';
    const origText = el.dataset.origText || el.textContent || '';
    const cacheKey = el.dataset.cacheKey || '';
    if (!origText.trim() || srcLang === targetLang) { el.dataset.transDone = targetLang; return; }

    el.dataset.transBusy = '1';
    const statusHost = el.parentElement?.querySelector('[data-trans-status]');
    if (statusHost) statusHost.innerHTML = `<span class="trans-pill"><span class="trans-dot"></span>${t('translatingText')}</span>`;

    try {
      const res = await translateContent(origText, srcLang, targetLang, cacheKey);
      if (!el.isConnected) return;
      el.textContent = res.text;
      el.dataset.transDone = targetLang;
      el.dataset.translatedText = res.text;
      el.dataset.showingOriginal = '0';

      if (statusHost) {
        statusHost.innerHTML = `
          <span class="trans-pill done">${t('translatedTag')}</span>
          <button type="button" class="wiki-link-btn" data-toggle-orig="1">${t('showOriginal')}</button>
        `;
        statusHost.querySelector('[data-toggle-orig]')?.addEventListener('click', (ev) => {
          const showingOrig = el.dataset.showingOriginal === '1';
          el.textContent = showingOrig ? el.dataset.translatedText : origText;
          el.dataset.showingOriginal = showingOrig ? '0' : '1';
          ev.currentTarget.textContent = showingOrig ? t('showOriginal') : t('showTranslated');
        });
      }
    } catch {
      if (statusHost) statusHost.innerHTML = '';
    } finally {
      delete el.dataset.transBusy;
    }
  };

  if (typeof IntersectionObserver !== 'function') { targets.forEach(processElement); return () => {}; }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) { observer.unobserve(entry.target); processElement(entry.target); }
    }
  }, { rootMargin: '90px 0px' });
  targets.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
