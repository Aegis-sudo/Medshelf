import type { Language } from "./types";

export interface SearchStrings {
  toolbarBtn: string;
  modalTitle: string;
  modalSubtitle: string;
  placeholder: string;
  smartSearchBtn: string;
  searchingLabel: string;
  filterAll: string;
  filterVisit: string;
  filterRecovery: string;
  filterMed: string;
  typeVisit: string;
  typeRecovery: string;
  typeMed: string;
  semanticBadge: string;
  keywordBadge: string;
  semanticUnavailable: string;
  matchPercent: (pct: number) => string;
  emptyRecords: string;
  noMatches: string;
  openBtn: string;
  askClaraBtn: string;
  closeLabel: string;
  shortcutHint: string;
  askClaraPrompt: (title: string, snippet: string) => string;
}

export const SEARCH_COPY: Record<Language, SearchStrings> = {
  en: {
    toolbarBtn: "Search",
    modalTitle: "Search health history",
    modalSubtitle:
      "Find past consultations, symptoms, recovery cycles, and medications by keyword or meaning.",
    placeholder: "e.g., stomach pain, fever, Paracetamol, dry cough...",
    smartSearchBtn: "Smart match",
    searchingLabel: "Matching...",
    filterAll: "All",
    filterVisit: "Visits",
    filterRecovery: "Recovery",
    filterMed: "Meds",
    typeVisit: "Visit",
    typeRecovery: "Recovery",
    typeMed: "Medication",
    semanticBadge: "Ranked by meaning",
    keywordBadge: "Keyword matches",
    semanticUnavailable: "Smart matching is busy — showing instant keyword matches.",
    matchPercent: (pct) => `${pct}% match`,
    emptyRecords:
      "No saved visits, recovery cycles, or medications for this profile yet.",
    noMatches: "No matching records found. Try a broader symptom or word.",
    openBtn: "Open",
    askClaraBtn: "Ask Dr. Clara",
    closeLabel: "Close",
    shortcutHint: "Press Enter for smart meaning search · Ctrl/⌘K anytime",
    askClaraPrompt: (title, snippet) =>
      `Earlier in my history I had "${title}" (${snippet}). Can you compare that with how I'm feeling now or remind me what helped?`,
  },
  te: {
    toolbarBtn: "వెతకండి",
    modalTitle: "ఆరోగ్య చరిత్రలో వెతకండి",
    modalSubtitle:
      "మునుపటి సంప్రదింపులు, లక్షణాలు, రికవరీ సైకిల్స్, మరియు మందులను పదం లేదా అర్థం ఆధారంగా కనుగొనండి.",
    placeholder: "ఉదా., కడుపు నొప్పి, జ్వరం, పారాసెటమాల్, దగ్గు...",
    smartSearchBtn: "స్మార్ట్ సెర్చ్",
    searchingLabel: "వెతుకుతోంది...",
    filterAll: "అన్నీ",
    filterVisit: "సంప్రదింపులు",
    filterRecovery: "రికవరీ",
    filterMed: "మందులు",
    typeVisit: "సంప్రదింపు",
    typeRecovery: "రికవరీ",
    typeMed: "మందు",
    semanticBadge: "అర్థం ఆధారంగా క్రమబద్ధీకరించబడింది",
    keywordBadge: "పద సరిపోలికలు",
    semanticUnavailable: "స్మార్ట్ సెర్చ్ అందుబాటులో లేదు — తక్షణ పద సరిపోలికలు చూపిస్తున్నాము.",
    matchPercent: (pct) => `${pct}% సరిపోలిక`,
    emptyRecords: "ఈ ప్రొఫైల్‌లో ఇంకా రికార్డులు ఏమీ లేవు.",
    noMatches: "సరిపోయే రికార్డులు దొరకలేదు. వేరే పదాన్ని ప్రయత్నించండి.",
    openBtn: "తెరవండి",
    askClaraBtn: "డా. క్లారాను అడగండి",
    closeLabel: "మూసివేయండి",
    shortcutHint: "స్మార్ట్ సెర్చ్ కోసం Enter నొక్కండి · Ctrl/⌘K",
    askClaraPrompt: (title, snippet) =>
      `నా పాత చరిత్రలో "${title}" (${snippet}) ఉంది. ఇప్పుడు ఉన్న లక్షణాలతో పోల్చి ఏది సహాయపడుతుందో చెప్తారా?`,
  },
  hi: {
    toolbarBtn: "खोजें",
    modalTitle: "स्वास्थ्य इतिहास खोजें",
    modalSubtitle:
      "पिछली बातचीत, लक्षण, रिकवरी चक्र और दवाइयाँ शब्द या अर्थ के आधार पर खोजें।",
    placeholder: "जैसे, पेट दर्द, बुखार, पैरासिटामोल, सूखी खाँसी...",
    smartSearchBtn: "स्मार्ट खोज",
    searchingLabel: "खोजा जा रहा है...",
    filterAll: "सभी",
    filterVisit: "परामर्श",
    filterRecovery: "रिकवरी",
    filterMed: "दवाइयाँ",
    typeVisit: "परामर्श",
    typeRecovery: "रिकवरी",
    typeMed: "दवा",
    semanticBadge: "अर्थ के अनुसार क्रमबद्ध",
    keywordBadge: "शब्द मिलान",
    semanticUnavailable: "स्मार्ट खोज अभी व्यस्त है — तुरंत शब्द मिलान दिखा रहे हैं।",
    matchPercent: (pct) => `${pct}% मिलान`,
    emptyRecords: "इस प्रोफाइल में अभी कोई सहेजा गया रिकॉर्ड नहीं है।",
    noMatches: "कोई मिलता रिकॉर्ड नहीं मिला। दूसरा लक्षण या शब्द आज़माएँ।",
    openBtn: "खोलें",
    askClaraBtn: "डॉ. क्लारा से पूछें",
    closeLabel: "बंद करें",
    shortcutHint: "स्मार्ट खोज के लिए Enter दबाएँ · Ctrl/⌘K",
    askClaraPrompt: (title, snippet) =>
      `मेरे पुराने इतिहास में "${title}" (${snippet}) था। क्या आप इसे अभी की स्थिति से तुलना करके बता सकती हैं?`,
  },
};
