/**
 * pro-engines.js (Mahabharata Enterprise v1.1 — Bilingual Pure Hindi + English Editorial Data)
 * 12-Script Sanscript, Meditative Tanpura Drone, 18-Day Kurukshetra War Tactical Data,
 * Sacred Jewels of Mahabharata Portal, Dharma & Niti Compass, Study Plans,
 * 307-Character Pandava/Kaurava/Neutral Faction Graph, SM-2 Flashcards,
 * Sanskrit Dictionary, Wikipedia Bio, QR Share, Obsidian ZIP, Anki CSV,
 * On-Demand Translator & Auto-Discovering Gemini AI Scholar.
 */

import {
  getCachedTranslation,
  getPrimaryExcerpt,
  getSrsCard,
  makeSectionId,
  saveCachedTranslation,
  upsertSrsCard
} from './data-engine.js';

export function transliterateSanskrit(devanagariText = '', targetScript = 'devanagari') {
  const text = String(devanagariText || '');
  if (!text || !targetScript || targetScript === 'devanagari') return text;
  if (typeof window === 'undefined' || !window.Sanscript) return text;
  try {
    return window.Sanscript.t(text, 'devanagari', targetScript);
  } catch {
    return text;
  }
}

/* ==========================================================================
   Web Audio API Meditative Tanpura Drone (Sa - Pa - Sa, 0 KB)
   ========================================================================== */
class TanpuraDroneEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.oscs = [];
    this.isPlaying = false;
    this.baseFreq = 146.83;
    this.listeners = new Set();
  }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { this.listeners.forEach((fn) => fn({ playing: this.isPlaying, freq: this.baseFreq })); }
  setPitch(freq) {
    this.baseFreq = Number(freq) || 146.83;
    if (this.isPlaying) { this.stop(); this.start(); }
  }
  start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 1.2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 680;
    filter.connect(master);
    master.connect(ctx.destination);

    const ratios = [
      { mult: 0.5, type: 'sine', gain: 0.48, detune: 0 },
      { mult: 1.0, type: 'triangle', gain: 0.32, detune: -3 },
      { mult: 1.0, type: 'sine', gain: 0.28, detune: 3 },
      { mult: 1.5, type: 'triangle', gain: 0.22, detune: 1.5 },
      { mult: 2.0, type: 'sine', gain: 0.14, detune: -2 }
    ];
    this.oscs = ratios.map((r) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = r.type;
      osc.frequency.value = this.baseFreq * r.mult;
      osc.detune.value = r.detune;
      g.gain.value = r.gain;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });
    this.ctx = ctx;
    this.masterGain = master;
    this.isPlaying = true;
    this.emit();
  }
  stop() {
    if (!this.isPlaying) return;
    try {
      if (this.masterGain && this.ctx) this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      setTimeout(() => {
        this.oscs.forEach((o) => { try { o.stop(); } catch { /* ignore */ } });
        this.oscs = [];
        if (this.ctx) { try { this.ctx.close(); } catch { /* ignore */ } }
        this.ctx = null;
      }, 380);
    } catch { /* ignore */ }
    this.isPlaying = false;
    this.emit();
  }
  toggle() { if (this.isPlaying) this.stop(); else this.start(); }
}

export const tanpuraEngine = new TanpuraDroneEngine();

/* ==========================================================================
   18-Day Kurukshetra War Tactical Tracker (Pure Hindi + English)
   ========================================================================== */
export const KURUKSHETRA_WAR_DAYS = [
  {
    day: 1, parva: 6, section: 45, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Vajra (Pandava) vs Sarvatobhadra (Kaurava)',
    vyuha_hi: 'वज्र व्यूह (पाण्डव) बनाम सर्वतोभद्र व्यूह (कौरव)',
    events: 'Opening clash after Bhagavad Gita; heavy Pandava losses; Prince Uttara and Sweta fall to Shalya and Bhishma.',
    events_hi: 'भगवद्गीता उपदेश के पश्चात प्रथम युद्ध दिवस; पाण्डव सेना को भारी क्षति; विराटपुत्र उत्तर और श्वेत वीरगति को प्राप्त।'
  },
  {
    day: 2, parva: 6, section: 50, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Krauncha (Heron) vs Maha Vyuha',
    vyuha_hi: 'क्रौंच व्यूह (पाण्डव) बनाम महाव्यूह (कौरव)',
    events: 'Arjuna rallies Pandavas; Bhima decimates Kalinga forces; intense duel between Arjuna and Bhishma.',
    events_hi: 'अर्जुन द्वारा पाण्डव सेना का पुनर्गठन; भीम द्वारा कलिंग सेना का संहार; अर्जुन और भीष्म के मध्य भीषण द्वंद्व।'
  },
  {
    day: 3, parva: 6, section: 56, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Ardhachandra (Crescent) vs Garuda (Eagle)',
    vyuha_hi: 'अर्धचन्द्र व्यूह (पाण्डव) बनाम गरुड़ व्यूह (कौरव)',
    events: 'Bhishma routs Pandava ranks; Shri Krishna leaps with a chariot wheel to remind Arjuna of his resolve.',
    events_hi: 'भीष्म का प्रचण्ड पराक्रम; श्रीकृष्ण द्वारा रथचक्र उठाकर भीष्म की ओर प्रस्थान और अर्जुन को कर्तव्य का स्मरण।'
  },
  {
    day: 4, parva: 6, section: 61, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Vyala / Mandala Array',
    vyuha_hi: 'व्याल एवं मण्डल व्यूह रचना',
    events: 'Bhima slays eight of Dhritarashtra’s sons; Ghatotkacha joins the assault; Abhimanyu shines against Kaurava elders.',
    events_hi: 'भीमसेन द्वारा धृतराष्ट्र के आठ पुत्रों का वध; घटोत्कच का पराक्रम; अभिमन्यु का कौरव महारथियों से अद्भुत युद्ध।'
  },
  {
    day: 5, parva: 6, section: 69, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Shyena (Hawk) vs Makara (Crocodile)',
    vyuha_hi: 'श्येन व्यूह (पाण्डव) बनाम मकर व्यूह (कौरव)',
    events: 'Satyaki and Bhima battle Bhishma and Drona; Bhurisravas slays Satyaki’s ten sons in fierce combat.',
    events_hi: 'सात्यकि और भीम का भीष्म-द्रोण से महासंग्राम; भूरिश्रवा के हाथों सात्यकि के दस पुत्रों की वीरगति।'
  },
  {
    day: 6, parva: 6, section: 75, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Makara (Pandava) vs Krauncha (Kaurava)',
    vyuha_hi: 'मकर व्यूह (पाण्डव) बनाम क्रौंच व्यूह (कौरव)',
    events: 'Dhrishtadyumna uses the Pramohana missile; Bhima penetrates deep into Kaurava lines and wounds Duryodhana.',
    events_hi: 'धृष्टद्युम्न द्वारा प्रमोहन अस्त्र का प्रयोग; भीम द्वारा कौरव व्यूह भेदकर दुर्योधन को आहत करना।'
  },
  {
    day: 7, parva: 6, section: 81, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Vajra (Thunderbolt) vs Mandala (Circle)',
    vyuha_hi: 'वज्र व्यूह (पाण्डव) बनाम मण्डल व्यूह (कौरव)',
    events: 'Drona defeats Virata; Sankha falls; Iravan and Ghatotkacha push back Kaurava flanks.',
    events_hi: 'आचार्य द्रोण द्वारा राजा विराट पराजित; विराटपुत्र शंख वीरगति को प्राप्त; इरावान और घटोत्कच का प्रत्याक्रमण।'
  },
  {
    day: 8, parva: 6, section: 87, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Shringataka (Three-Horned) vs Oormi (Ocean)',
    vyuha_hi: 'शृंगाटक व्यूह (पाण्डव) बनाम ऊर्मि व्यूह (कौरव)',
    events: 'Iravan (Arjuna’s son) falls to Alambusha after heroic combat; Bhima slays 17 Kaurava brothers.',
    events_hi: 'अर्जुनपुत्र इरावान का अलम्बुष से वीरतापूर्ण युद्ध और बलिदान; भीमसेन द्वारा सत्रह कौरव भाइयों का वध।'
  },
  {
    day: 9, parva: 6, section: 99, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Sarvatobhadra (Kaurava)',
    vyuha_hi: 'सर्वतोभद्र व्यूह (कौरव)',
    events: 'Bhishma overwhelms the Pandava army; Shri Krishna again advances toward Bhishma; Pandavas visit Bhishma at night for counsel.',
    events_hi: 'भीष्म का अजेय पराक्रम; रात्रि में पाण्डवों का पितामह भीष्म के शिविर जाकर विजय का उपाय पूछना।'
  },
  {
    day: 10, parva: 6, section: 118, phase: 'Bhishma Command',
    commanders: 'Dhrishtadyumna vs Bhishma',
    commanders_hi: 'धृष्टद्युम्न बनाम पितामह भीष्म',
    vyuha: 'Asura vs Deva Formations',
    vyuha_hi: 'देव व्यूह एवं असुर व्यूह रचना',
    events: 'Shikhandi rides before Arjuna; Bhishma lowers his bow and falls upon a bed of arrows (Shara-Shayya), choosing Uttarayana.',
    events_hi: 'शिखण्डी के सामने आते ही पितामह भीष्म ने शस्त्र त्याग दिए; अर्जुन के बाणों से शरशय्या पर पतन और उत्तरायण की प्रतीक्षा।'
  },
  {
    day: 11, parva: 7, section: 19, phase: 'Drona Command',
    commanders: 'Dhrishtadyumna vs Drona',
    commanders_hi: 'धृष्टद्युम्न बनाम आचार्य द्रोण',
    vyuha: 'Krauncha (Pandava) vs Shakata (Cart)',
    vyuha_hi: 'क्रौंच व्यूह (पाण्डव) बनाम शकट व्यूह (कौरव)',
    events: 'Karna enters the battlefield; Drona vows to capture Yudhishthira alive; Arjuna blocks Drona’s advance at dusk.',
    events_hi: 'कर्ण का रणभूमि में प्रवेश; आचार्य द्रोण द्वारा युधिष्ठिर को जीवित बंदी बनाने की प्रतिज्ञा जिसे अर्जुन ने विफल किया।'
  },
  {
    day: 12, parva: 7, section: 25, phase: 'Drona Command',
    commanders: 'Dhrishtadyumna vs Drona',
    commanders_hi: 'धृष्टद्युम्न बनाम आचार्य द्रोण',
    vyuha: 'Ardhachandra vs Suparna / Garuda',
    vyuha_hi: 'अर्धचन्द्र व्यूह बनाम सुपर्ण (गरुड़) व्यूह',
    events: 'Samsaptakas draw Arjuna south; Bhagadatta unleashes the Vaishnavastra neutralized by Krishna; Arjuna defeats Bhagadatta.',
    events_hi: 'संशप्तकों द्वारा अर्जुन को दक्षिण दिशा में ले जाना; भगदत्त का वैष्णवास्त्र जिसे श्रीकृष्ण ने वक्ष पर धारण कर शांत किया।'
  },
  {
    day: 13, parva: 7, section: 33, phase: 'Drona Command',
    commanders: 'Dhrishtadyumna vs Drona',
    commanders_hi: 'धृष्टद्युम्न बनाम आचार्य द्रोण',
    vyuha: 'Chakravyuha (Circular Labyrinth)',
    vyuha_hi: 'चक्रव्यूह रचना (कौरव)',
    events: 'Young Abhimanyu breaches the Chakravyuha alone; Jayadratha traps the four Pandavas outside; Abhimanyu falls fighting six Maharathis.',
    events_hi: 'वीर अभिमन्यु ने अकेले चक्रव्यूह भेदा; जयद्रथ द्वारा शेष पाण्डवों को द्वार पर रोकना; छः महारथियों से लड़ते हुए अभिमन्यु की अमर वीरगति।'
  },
  {
    day: 14, parva: 7, section: 146, phase: 'Drona Command',
    commanders: 'Dhrishtadyumna vs Drona',
    commanders_hi: 'धृष्टद्युम्न बनाम आचार्य द्रोण',
    vyuha: 'Chakrashakata + Suchimukha (Needle)',
    vyuha_hi: 'चक्रशकट एवं सूचीमुख व्यूह',
    events: 'Arjuna fulfils his vow and slays Jayadratha before sunset; night battle ensues; Karna spends Indra’s Shakti to slay Ghatotkacha.',
    events_hi: 'सूर्यास्त से पूर्व अर्जुन द्वारा जयद्रथ वध की प्रतिज्ञा पूर्ण; भीषण रात्रि युद्ध में कर्ण द्वारा इन्द्र की अमोघ शक्ति से घटोत्कच का वध।'
  },
  {
    day: 15, parva: 7, section: 190, phase: 'Drona Command',
    commanders: 'Dhrishtadyumna vs Drona',
    commanders_hi: 'धृष्टद्युम्न बनाम आचार्य द्रोण',
    vyuha: 'Padma & Mixed Formations',
    vyuha_hi: 'पद्म एवं मिश्रित व्यूह रचना',
    events: 'Drupada and Virata fall to Drona; hearing news of Ashwatthama the elephant, Drona enters yoga and is slain by Dhrishtadyumna.',
    events_hi: 'द्रुपद और विराट का द्रोण के हाथों पतन; अश्वत्थामा हत समाचार सुनकर योगस्थ हुए आचार्य द्रोण का धृष्टद्युम्न द्वारा वध।'
  },
  {
    day: 16, parva: 8, section: 11, phase: 'Karna Command',
    commanders: 'Dhrishtadyumna vs Karna',
    commanders_hi: 'धृष्टद्युम्न बनाम अंगराज कर्ण',
    vyuha: 'Ardhachandra vs Makara (Kaurava)',
    vyuha_hi: 'अर्धचन्द्र व्यूह (पाण्डव) बनाम मकर व्यूह (कौरव)',
    events: 'Karna assumes command; fierce duels with Bhima, Nakula, and Sahadeva; Karna spares the Pandava brothers honoring his promise to Kunti.',
    events_hi: 'कर्ण को कौरव सेनापतित्व; भीम, नकुल और सहदेव से युद्ध; माता कुन्ती को दिए वचन के कारण कर्ण ने पाण्डव भाइयों को जीवनदान दिया।'
  },
  {
    day: 17, parva: 8, section: 87, phase: 'Karna Command',
    commanders: 'Dhrishtadyumna vs Karna',
    commanders_hi: 'धृष्टद्युम्न बनाम अंगराज कर्ण',
    vyuha: 'Mahisha vs Brihaspati Formations',
    vyuha_hi: 'महिष एवं बृहस्पति व्यूह रचना',
    events: 'Bhima slays Dushasana; Karna’s chariot wheel sinks into the earth; Arjuna slays Karna with the Anjalika arrow in the climax duel.',
    events_hi: 'भीमसेन द्वारा दुःशासन वध की प्रतिज्ञा पूर्ण; पृथ्वी में धँसे रथचक्र के समय निर्णायक संग्राम में अर्जुन द्वारा अञ्जलिकास्त्र से कर्ण का वध।'
  },
  {
    day: 18, parva: 9, section: 1, phase: 'Shalya Command',
    commanders: 'Dhrishtadyumna vs Shalya',
    commanders_hi: 'धृष्टद्युम्न बनाम मद्रराज शल्य',
    vyuha: 'Sarvatobhadra Final Stand',
    vyuha_hi: 'सर्वतोभद्र अंतिम संग्राम',
    events: 'Yudhishthira slays Shalya; Sahadeva slays Shakuni; Bhima defeats Duryodhana in the final mace duel at Samantapanchaka.',
    events_hi: 'युधिष्ठिर द्वारा शल्य और सहदेव द्वारा शकुनि का वध; समन्तपञ्चक में भीम और दुर्योधन के अंतिम गदायुद्ध के साथ महासंग्राम समाप्त।'
  }
];

/* ==========================================================================
   Sacred Jewels of the Mahabharata (Pure Hindi + English)
   ========================================================================== */
export const MAHABHARATA_JEWELS = [
  {
    id: 'gita', parva: 6, section: 25,
    title: 'Shrimad Bhagavad Gita', title_hi: 'श्रीमद्भगवद्गीता', sanskrit: 'श्रीमद्भगवद्गीता',
    desc: 'Shri Krishna’s immortal dialogue with Arjuna on Karma, Bhakti, Jnana, and Swadharma at the onset of Kurukshetra (Bhishma Parva, Sections 25–42).',
    desc_hi: 'कुरुक्षेत्र के आरम्भ में श्रीकृष्ण द्वारा अर्जुन को दिया गया कर्मयोग, भक्तियोग, ज्ञानयोग और स्वधर्म का अमर उपदेश (भीष्मपर्व, अध्याय 25–42)।'
  },
  {
    id: 'vidura', parva: 5, section: 33,
    title: 'Vidura Niti', title_hi: 'विदुर नीति', sanskrit: 'विदुर नीति',
    desc: 'Mahatma Vidura’s timeless treatise on ethics, diplomacy, self-mastery, and statesmanship delivered to King Dhritarashtra (Udyoga Parva, Sections 33–40).',
    desc_hi: 'महात्मा विदुर द्वारा महाराज धृतराष्ट्र को दिया गया सदाचार, कूटनीति, आत्मसंयम और आदर्श शासन का कालजयी उपदेश (उद्योगपर्व, अध्याय 33–40)।'
  },
  {
    id: 'yaksha', parva: 3, section: 311,
    title: 'Yaksha Prashna', title_hi: 'यक्ष प्रश्न', sanskrit: 'यक्ष प्रश्न',
    desc: 'Yudhishthira’s profound answers on truth, Dharma, happiness, and life’s greatest wonder that revive his four fallen brothers (Vana Parva, Sections 311–312).',
    desc_hi: 'सत्य, धर्म, सुख और जीवन के परम आश्चर्य पर धर्मराज युधिष्ठिर के अद्भुत उत्तर जिनसे चारों पाण्डव पुनः जीवित हुए (वनपर्व, अध्याय 311–312)।'
  },
  {
    id: 'sahasranama', parva: 13, section: 149,
    title: 'Shri Vishnu Sahasranama', title_hi: 'श्रीविष्णुसहस्रनाम स्तोत्र', sanskrit: 'विष्णुसहस्रनाम',
    desc: 'Pitamaha Bhishma’s sacred revelation of the 1,000 names of Lord Vishnu in the presence of Shri Krishna (Anushasana Parva, Section 149).',
    desc_hi: 'शरशय्या से पितामह भीष्म द्वारा स्वयं श्रीकृष्ण की उपस्थिति में भगवान विष्णु के एक सहस्र दिव्य नामों का उपदेश (अनुशासनपर्व, अध्याय 149)।'
  },
  {
    id: 'rajadharma', parva: 12, section: 56,
    title: 'Bhishma’s Rajadharma', title_hi: 'भीष्म राजधर्म उपदेश', sanskrit: 'भीष्म राजधर्म',
    desc: 'Grandfather Bhishma’s monumental discourse from the bed of arrows on righteous governance, taxation, law, and welfare (Shanti Parva, Sections 56–130).',
    desc_hi: 'शरशय्या से पितामह भीष्म द्वारा युधिष्ठिर को दिया गया आदर्श राज्यव्यवस्था, न्याय, कर-नीति और लोककल्याण का महाग्रंथ (शान्तिपर्व, अध्याय 56–130)।'
  },
  {
    id: 'sanatsujata', parva: 5, section: 42,
    title: 'Sanatsujatiya', title_hi: 'सनत्सुजातीय उपदेश', sanskrit: 'सनत्सुजातीय',
    desc: 'Sage Sanatsujata’s Vedantic exposition on deathlessness, vigilance, and Brahman delivered on the eve of war (Udyoga Parva, Sections 42–46).',
    desc_hi: 'ब्रह्मर्षि सनत्सुजात द्वारा धृतराष्ट्र को दिया गया अमरत्व, अप्रमाद और ब्रह्मविद्या का गहन वेदांत उपदेश (उद्योगपर्व, अध्याय 42–46)।'
  },
  {
    id: 'anugita', parva: 14, section: 16,
    title: 'The Anugita', title_hi: 'श्रीकृष्ण अनुगीता', sanskrit: 'अनुगीता',
    desc: 'Shri Krishna’s post-war philosophical recap to Arjuna on the inner senses, detachment, and liberation (Ashvamedhika Parva, Sections 16–51).',
    desc_hi: 'महायुद्ध के उपरान्त श्रीकृष्ण द्वारा अर्जुन को इन्द्रिय-संयम, वैराग्य और मोक्ष का पुनः स्मरण कराता दार्शनिक संवाद (आश्वमेधिकपर्व, अध्याय 16–51)।'
  }
];

/* ==========================================================================
   Mahabharata Dharma & Niti Compass (Pure Hindi + English)
   ========================================================================== */
export const MAHABHARATA_COMPASS_TOPICS = [
  {
    id: 'statecraft',
    title: 'Rajadharma & Statecraft', hindi: 'राजधर्म एवं शासन नीति',
    desc: 'Duties of a ruler, justice, public welfare, and ethical leadership from Bhishma and Vidura.',
    desc_hi: 'भीष्म और विदुर द्वारा वर्णित राजा के कर्तव्य, न्यायव्यवस्था, लोककल्याण और नैतिक नेतृत्व।',
    sections: ['5.33', '5.34', '12.56', '12.58', '12.69']
  },
  {
    id: 'dilemma',
    title: 'Moral Dilemmas & Dharma', hindi: 'धर्मसंकट एवं नैतिक निर्णय',
    desc: 'Navigating impossible choices when competing duties collide—from the Dice Hall to Kurukshetra.',
    desc_hi: 'द्यूत सभा से कुरुक्षेत्र तक—जब दो कर्तव्यों के मध्य कठिन धर्मसंकट उत्पन्न हो तब सत्य का निर्णय।',
    sections: ['2.60', '3.311', '6.25', '7.190', '18.1']
  },
  {
    id: 'diplomacy',
    title: 'Peace Diplomacy & Strategy', hindi: 'शांति दूत एवं कूटनीति',
    desc: 'Shri Krishna’s peace mission to Hastinapura, intelligence gathering, and strategic counsel.',
    desc_hi: 'हस्तिनापुर में श्रीकृष्ण का शांति दूत अभियान, गुप्तचर नीति और युद्धपूर्व कूटनीतिक विमर्श।',
    sections: ['5.90', '5.95', '5.124', '5.131', '6.43']
  },
  {
    id: 'resilience',
    title: 'Exile, Patience & Discipline', hindi: 'वनवास, धैर्य एवं तपस्या',
    desc: 'Turning thirteen years of hardship into spiritual, intellectual, and martial preparation.',
    desc_hi: 'तेरह वर्षों के वनवास और अज्ञातवास के संकट को साधना, विद्या और शक्ति संचय में परिवर्तित करना।',
    sections: ['3.1', '3.27', '3.39', '4.1', '4.53']
  },
  {
    id: 'moksha',
    title: 'Detachment & Self-Knowledge', hindi: 'वैराग्य एवं आत्मज्ञान',
    desc: 'Transcending grief, victory, and loss through Mokshadharma, Sanatsujatiya, and Anugita.',
    desc_hi: 'मोक्षधर्म, सनत्सुजातीय और अनुगीता के माध्यम से शोक, जय-पराजय और आसक्ति से ऊपर उठना।',
    sections: ['5.42', '12.174', '13.149', '14.16', '17.1']
  }
];

/* ==========================================================================
   Structured Mahabharata Study Plans (Pure Hindi + English)
   ========================================================================== */
export const READING_PLANS = [
  {
    id: 'war-7',
    title: '7-Day Kurukshetra War Track',
    title_hi: '7-दिवसीय कुरुक्षेत्र महायुद्ध पठन क्रम',
    desc: 'Follow the complete strategic arc from Krishna’s peace mission through Day 18 and the aftermath.',
    desc_hi: 'श्रीकृष्ण के शांति प्रस्ताव से लेकर 18वें युद्ध दिवस और अंतिम गदायुद्ध तक की संपूर्ण यात्रा।',
    days: [
      { day: 1, title: 'Krishna’s Peace Mission (Udyoga Parva, Sec 90)',        title_hi: 'श्रीकृष्ण का शांति दूत अभियान (उद्योगपर्व, अध्याय 90)',     parva: 5, section: 90  },
      { day: 2, title: 'Bhagavad Gita & Opening Clash (Bhishma Parva, Sec 25)', title_hi: 'श्रीमद्भगवद्गीता एवं प्रथम संग्राम (भीष्मपर्व, अध्याय 25)', parva: 6, section: 25  },
      { day: 3, title: 'Fall of Pitamaha Bhishma (Bhishma Parva, Sec 118)',     title_hi: 'पितामह भीष्म शरशय्या प्रसंग (भीष्मपर्व, अध्याय 118)',      parva: 6, section: 118 },
      { day: 4, title: 'Chakravyuha & Abhimanyu (Drona Parva, Sec 33)',         title_hi: 'चक्रव्यूह एवं वीर अभिमन्यु (द्रोणपर्व, अध्याय 33)',        parva: 7, section: 33  },
      { day: 5, title: 'Fall of Jayadratha & Drona (Drona Parva, Sec 146)',     title_hi: 'जयद्रथ वध एवं आचार्य द्रोण प्रसंग (द्रोणपर्व, अध्याय 146)', parva: 7, section: 146 },
      { day: 6, title: 'Karna vs Arjuna Final Duel (Karna Parva, Sec 87)',      title_hi: 'कर्ण-अर्जुन निर्णायक संग्राम (कर्णपर्व, अध्याय 87)',       parva: 8, section: 87  },
      { day: 7, title: 'Day 18 & Mace Duel (Shalya Parva, Sec 57)',             title_hi: '18वाँ दिवस एवं अंतिम गदायुद्ध (शल्यपर्व, अध्याय 57)',     parva: 9, section: 57  }
    ]
  },
  {
    id: 'jewels-7',
    title: '7-Day Sacred Jewels of Mahabharata',
    title_hi: '7-दिवसीय महाभारत के सात दार्शनिक रत्न',
    desc: 'Read the opening of all seven self-contained philosophical masterpieces inside the Mahabharata.',
    desc_hi: 'महाभारत के भीतर समाहित सातों प्रमुख नीति और अध्यात्म ग्रंथों का क्रमबद्ध अध्ययन।',
    days: [
      { day: 1, title: 'Vidura Niti (Udyoga Parva, Sec 33)',             title_hi: 'विदुर नीति (उद्योगपर्व, अध्याय 33)',           parva: 5,  section: 33  },
      { day: 2, title: 'Sanatsujatiya (Udyoga Parva, Sec 42)',           title_hi: 'सनत्सुजातीय (उद्योगपर्व, अध्याय 42)',          parva: 5,  section: 42  },
      { day: 3, title: 'Yaksha Prashna (Vana Parva, Sec 311)',           title_hi: 'यक्ष प्रश्न (वनपर्व, अध्याय 311)',             parva: 3,  section: 311 },
      { day: 4, title: 'Shrimad Bhagavad Gita (Bhishma Parva, Sec 25)',  title_hi: 'श्रीमद्भगवद्गीता (भीष्मपर्व, अध्याय 25)',      parva: 6,  section: 25  },
      { day: 5, title: 'Bhishma’s Rajadharma (Shanti Parva, Sec 56)',    title_hi: 'भीष्म राजधर्म (शान्तिपर्व, अध्याय 56)',        parva: 12, section: 56  },
      { day: 6, title: 'Vishnu Sahasranama (Anushasana Parva, Sec 149)', title_hi: 'श्रीविष्णुसहस्रनाम (अनुशासनपर्व, अध्याय 149)', parva: 13, section: 149 },
      { day: 7, title: 'The Anugita (Ashvamedhika Parva, Sec 16)',       title_hi: 'अनुगीता (आश्वमेधिकपर्व, अध्याय 16)',           parva: 14, section: 16  }
    ]
  },
  {
    id: 'parvas-18',
    title: '18-Day Complete 18-Parva Tour',
    title_hi: '18-दिवसीय अष्टादश पर्व संपूर्ण दर्शन',
    desc: 'One foundational section from each of the 18 Parvas—from Adi Parva to Svargarohana Parva.',
    desc_hi: 'आदिपर्व से स्वर्गारोहणपर्व तक प्रत्येक पर्व के प्रथम अध्याय का 18-दिवसीय स्वाध्याय।',
    days: Array.from({ length: 18 }, (_, i) => ({
      day: i + 1,
      title: `Parva ${i + 1} Opening Section`,
      title_hi: `पर्व ${i + 1} — प्रथम अध्याय`,
      parva: i + 1,
      section: 1
    }))
  }
];

/* ==========================================================================
   307-Character Faction Graph Builder (Cytoscape.js)
   ========================================================================== */
export function buildCharacterGraphElements(characters = [], lang = 'en') {
  const isHi = lang === 'hi';
  const nodes = [
    { data: { id: 'f-pandava', label: isHi ? 'पाण्डव\nपक्ष' : 'Pandava\nCoalition', kind: 'faction', faction: 'pandava' } },
    { data: { id: 'f-kaurava', label: isHi ? 'कौरव\nपक्ष' : 'Kaurava\nHost',      kind: 'faction', faction: 'kaurava' } },
    { data: { id: 'f-neutral', label: isHi ? 'ऋषि एवं\nतटस्थ' : 'Sages &\nNeutral',   kind: 'faction', faction: 'neutral' } }
  ];
  const edges = [
    { data: { id: 'fe-1', source: 'f-pandava', target: 'f-kaurava', kind: 'faction-edge' } },
    { data: { id: 'fe-2', source: 'f-pandava', target: 'f-neutral', kind: 'faction-edge' } },
    { data: { id: 'fe-3', source: 'f-kaurava', target: 'f-neutral', kind: 'faction-edge' } }
  ];

  const featuredRe = /krishna|arjuna|yudhishthira|bhima|nakula|sahadeva|draupadi|kunti|abhimanyu|ghatotkacha|dhrishtadyumna|shikhandi|satyaki|drupada|virata|bhishma|drona|karna|duryodhana|dushasana|shakuni|ashwatthama|kripa|shalya|jayadratha|kritavarma|gandhari|dhritarashtra|vidura|vyasa|balarama|sanjaya|parikshit|subhadra|yuyutsu|vikarna/i;

  const prioritized = [
    ...characters.filter((c) => featuredRe.test(c.name)),
    ...characters.filter((c) => !featuredRe.test(c.name))
  ].slice(0, 44);

  for (const ch of prioritized) {
    const hub = ch.faction === 'pandava' ? 'f-pandava' : ch.faction === 'kaurava' ? 'f-kaurava' : 'f-neutral';
    const pureDeva = String(ch.sanskrit || '').replace(/\([^)]*\)/g, '').replace(/[A-Za-z/\-]+/g, '').replace(/\s+/g, ' ').trim();
    const nodeLabel = isHi ? (pureDeva || ch.name) : ch.name;
    nodes.push({ data: { id: ch.id, label: nodeLabel, kind: 'character', faction: ch.faction, charId: ch.id } });
    edges.push({ data: { id: `e-${hub}-${ch.id}`, source: hub, target: ch.id, kind: 'member-edge' } });
  }
  return [...nodes, ...edges];
}

/* ==========================================================================
   SM-2 Spaced Repetition Flashcards
   ========================================================================== */
const DAY_MS = 86400000;

export async function enrollSectionInSrs(parva, section) {
  const existing = await getSrsCard(parva, section);
  if (existing) return existing;
  return upsertSrsCard({
    id: makeSectionId(parva, section),
    parva: Number(parva),
    section: Number(section),
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueAt: Date.now(),
    createdAt: Date.now(),
    lastReviewedAt: null
  });
}

export async function reviewSrsCard(parva, section, quality) {
  const q = Math.max(0, Math.min(5, Number(quality)));
  const card = (await getSrsCard(parva, section)) || (await enrollSectionInSrs(parva, section));
  let { repetitions, intervalDays, easeFactor } = card;
  if (q < 3) { repetitions = 0; intervalDays = 1; }
  else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }
  easeFactor = Math.max(1.3, +(easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2));
  const now = Date.now();
  return upsertSrsCard({ ...card, repetitions, intervalDays, easeFactor, lastReviewedAt: now, dueAt: now + intervalDays * DAY_MS });
}

/* ==========================================================================
   Sanskrit Dictionary & Wikipedia Bio Fetcher
   ========================================================================== */
const CORE_MBH_LEXICON = {
  'धर्म': 'धर्म — सत्य, न्याय, कर्तव्य और ब्रह्माण्डीय व्यवस्था जो समस्त सृष्टि को धारण करती है।',
  'जय': 'जय — महाभारत का मूल नाम; अधर्म और अज्ञान पर धर्म की विजय।',
  'कृष्ण': 'कृष्ण — सर्व-आकर्षक परमात्मा, अर्जुन के सारथि और धर्म के संवाहक।',
  'अर्जुन': 'अर्जुन — पाण्डुपुत्र, गाण्डीवधारी और श्रीमद्भगवद्गीता के श्रोता।',
  'युधिष्ठिर': 'युधिष्ठिर — युद्ध में स्थिर रहने वाले ज्येष्ठ पाण्डव एवं धर्मराज।',
  'भीष्म': 'भीष्म — देवव्रत, आजीवन ब्रह्मचर्य प्रतिज्ञाधारी और राजधर्म के आचार्य।',
  'कर्ण': 'कर्ण — अंगराज, महादानी और महारथी।',
  'द्रौपदी': 'द्रौपदी — याज्ञसेनी पांचाली, तेजस्विता और स्वाभिमान की प्रतीक।',
  'व्यास': 'व्यास — महर्षि कृष्णद्वैपायन वेदव्यास, वेदों के विभाजक और महाभारत के रचयिता।',
  'कुरुक्षेत्र': 'कुरुक्षेत्र — अठारह दिवसीय महाभारत युद्ध की पावन धर्मभूमि।',
  'व्यूह': 'व्यूह — युद्ध की विशेष रणनीतिक सेना-रचना (चक्रव्यूह, क्रौंच, पद्म, वज्र आदि)।',
  'नीति': 'नीति — विवेकपूर्ण शासन, कूटनीति और सदाचार।'
};

export async function lookupSanskritWord(devanagariWord = '') {
  const clean = String(devanagariWord || '').replace(/[|।॥\d०-९.,;:'"?!()\-—–]/g, '').trim();
  if (!clean) return { word: '', iast: '', entries: [] };
  const iast = transliterateSanskrit(clean, 'iast');
  const slp1 = transliterateSanskrit(clean, 'slp1');
  const entries = [];

  for (const [stem, gloss] of Object.entries(CORE_MBH_LEXICON)) {
    if (clean === stem || clean.includes(stem)) entries.push({ headword: stem, meaning: gloss, source: 'महाभारत शब्दकोश' });
  }

  if (slp1) {
    try {
      const res = await fetch(`https://sanskrit-lexicon.uni-koeln.de/scans/csl-apidev/getword.php?dict=mw&key=${encodeURIComponent(slp1)}&output=json`);
      if (res.ok) {
        const data = await res.json();
        const rawEntries = Array.isArray(data) ? data : (data?.entries || []);
        for (const item of rawEntries.slice(0, 4)) {
          const plain = String(typeof item === 'string' ? item : (item?.text || item?.meaning || item?.body || '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          if (plain.length > 3) entries.push({ headword: iast || clean, meaning: plain.slice(0, 500), source: 'Monier-Williams Dictionary' });
        }
      }
    } catch { /* offline */ }
  }
  return { word: clean, iast, entries };
}

const wikiCache = new Map();
export async function fetchWikiSummary(topicTitle) {
  const clean = String(topicTitle || '').trim();
  if (!clean) throw new Error('No subject specified.');
  if (wikiCache.has(clean)) return wikiCache.get(clean);
  const slug = clean.replace(/\s+/g, '_');
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error(`Reference entry unavailable for ${clean}.`);
  const data = await res.json();
  const bio = {
    title: data.title || clean,
    extract: data.extract || 'Summary unavailable.',
    thumbnail: data.thumbnail?.source || '',
    url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`
  };
  wikiCache.set(clean, bio);
  return bio;
}

/* ==========================================================================
   Shareable Playlists & Academic Exporters (Hindi-Aware)
   ========================================================================== */
export function encodeSharedCollection(title, sectionIds = []) {
  const payload = JSON.stringify({ t: String(title || 'My Mahabharata Collection').slice(0, 60), v: sectionIds.slice(0, 60) });
  const encoded = window.LZString
    ? window.LZString.compressToEncodedURIComponent(payload)
    : encodeURIComponent(btoa(unescape(encodeURIComponent(payload))));
  return `${window.location.origin}${window.location.pathname}#/explore?tab=shared&c=${encoded}`;
}

export function decodeSharedCollection(encoded) {
  if (!encoded) return null;
  try {
    const jsonStr = window.LZString
      ? window.LZString.decompressFromEncodedURIComponent(encoded)
      : decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
    const parsed = JSON.parse(jsonStr || '');
    return Array.isArray(parsed?.v) ? { title: parsed.t || 'Shared Mahabharata Playlist', sections: parsed.v } : null;
  } catch { return null; }
}

export function generateQrSvgMarkup(url) {
  if (typeof window.qrcode !== 'function') return '';
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createSvgTag({ scalable: true, margin: 2 });
  } catch { return ''; }
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportObsidianMarkdownZip(sections = [], notesMap = new Map(), lang = 'en') {
  if (!window.JSZip) throw new Error('ZIP export library unavailable offline.');
  const zip = new window.JSZip();
  const folder = zip.folder('Mahabharata-Vault');
  for (const sec of sections) {
    const note = notesMap.get(sec.id)?.content || '';
    const paras = (lang === 'hi' && sec.paragraphs_hi?.length) ? sec.paragraphs_hi : (sec.paragraphs || []);
    const subp = (lang === 'hi' && sec.subparva_hi) ? sec.subparva_hi : sec.subparva;
    const md = [
      '---',
      `id: MBH-${sec.parva}-${sec.section}`,
      `parva: ${sec.parva}`,
      `section: ${sec.section}`,
      'tags: [mahabharata, itihasa, vyasa]',
      '---',
      '',
      `# Mahabharata ${sec.parva}.${sec.section}${subp ? ` — ${subp}` : ''}`,
      '',
      paras.join('\n\n'),
      '',
      note ? `## Personal Study Notes\n${note}\n` : ''
    ].filter(Boolean).join('\n');
    folder.file(`MBH-${String(sec.parva).padStart(2, '0')}-${String(sec.section).padStart(3, '0')}.md`, md);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `mahabharata-obsidian-${new Date().toISOString().slice(0, 10)}.zip`);
}

export function exportAnkiFlashcardsCsv(sections = [], lang = 'en') {
  const esc = (s) => `"${String(s || '').replace(/"/g, '""').replace(/\r?\n/g, '<br>')}"`;
  const lines = ['Front,Back,Tags'];
  for (const sec of sections) {
    const excerpt = getPrimaryExcerpt(sec, lang);
    const subp = (lang === 'hi' && sec.subparva_hi) ? sec.subparva_hi : sec.subparva;
    lines.push(`${esc(`MBH ${sec.parva}.${sec.section}${subp ? `<br>${subp}` : ''}`)},${esc(excerpt.text.slice(0, 700))},${esc(`mahabharata parva-${sec.parva}`)}`);
  }
  triggerDownload(new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' }), `mahabharata-anki-${new Date().toISOString().slice(0, 10)}.csv`);
}

/* ==========================================================================
   On-Demand Extra Translator & Auto-Discovering Gemini AI Scholar
   ========================================================================== */
export const TARGET_LANGUAGES = [
  { code: 'hi', label: 'Hindi (हिन्दी)' }, { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'mr', label: 'Marathi (मराठी)' }, { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' }, { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' }, { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' }, { code: 'es', label: 'Spanish (Español)' },
  { code: 'fr', label: 'French (Français)' }, { code: 'de', label: 'German (Deutsch)' },
  { code: 'ja', label: 'Japanese (日本語)' }, { code: 'ru', label: 'Russian (Русский)' }
];

export async function translateSectionOnDemand(secObj, targetLang) {
  if (targetLang === 'hi' && secObj.paragraphs_hi?.length) {
    return { text: secObj.paragraphs_hi.slice(0, 2).join('\n\n'), fromCache: true };
  }
  const cached = await getCachedTranslation(`ondemand-${secObj.id}`, targetLang);
  if (cached?.text && !/MYMEMORY WARNING/i.test(cached.text)) return { text: cached.text, fromCache: true };
  const excerpt = getPrimaryExcerpt(secObj, 'en');
  if (excerpt.lang === targetLang) return { text: excerpt.text.slice(0, 600), fromCache: true };
  const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(excerpt.text.slice(0, 480))}&langpair=${excerpt.lang}|${targetLang}&de=archive@thegopal.com`);
  if (!res.ok) throw new Error(`Translation service returned HTTP ${res.status}`);
  const data = await res.json();
  const translated = data?.responseData?.translatedText?.trim();
  if (!translated || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) throw new Error('Translation temporarily reached daily limit.');
  await saveCachedTranslation(`ondemand-${secObj.id}`, targetLang, translated);
  return { text: translated, fromCache: false };
}

const GEMINI_FREE_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];

async function discoverActiveGeminiModel(apiKey) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) return null;
    const data = await res.json();
    const models = (data?.models || []).filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'));
    const pref = models.find((m) => /hydrogen|flash-lite|flash/i.test(m.name) && !/2\.5|2\.0|1\.5|image|tts|live|audio/i.test(m.name))
      || models.find((m) => /gemini/i.test(m.name) && !/image|tts|live|audio/i.test(m.name));
    return pref ? pref.name.replace(/^models\//, '') : null;
  } catch { return null; }
}

export async function askMahabharataScholar(secObj, parvaName, question, apiKey) {
  if (!apiKey) throw new Error('Add your free Gemini API key in Settings -> Advanced Settings.');
  if (!question || !question.trim()) throw new Error('Please enter a question about this section.');

  const primaryBody = (secObj.paragraphs_hi?.length && /[\u0900-\u097F]/.test(question))
    ? secObj.paragraphs_hi.join('\n\n')
    : (secObj.paragraphs || []).join('\n\n');

  const prompt = [
    `You are a grounded Mahabharata scholar answering strictly from Mahabharata ${parvaName} (Parva ${secObj.parva}, Section ${secObj.section}) and the primary text below.`,
    'Be concise, insightful, structured in clean Markdown, and reply in pure Hindi if the user writes in Hindi, or in the exact language of the question.',
    `Primary Text:\n${primaryBody.slice(0, 4000)}`,
    `\nUser Question: ${question.trim()}`
  ].join('\n\n');

  const body = JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] });
  const candidates = [...GEMINI_FREE_MODELS];
  let lastError = 'No compatible AI model responded.';

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body
    });
    if (res.ok) {
      const data = await res.json();
      const ans = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n').trim();
      if (ans) return ans;
      lastError = `Empty response from ${model}.`;
      continue;
    }
    const errText = await res.text().catch(() => '');
    lastError = `API error (${res.status} on ${model}): ${errText.slice(0, 180) || 'Verify your API key.'}`;
    if (res.status === 400 || res.status === 401 || res.status === 403) throw new Error(lastError);
    if (i === candidates.length - 1 && res.status === 404) {
      const discovered = await discoverActiveGeminiModel(apiKey);
      if (discovered && !candidates.includes(discovered)) candidates.push(discovered);
    }
  }
  throw new Error(lastError);
}