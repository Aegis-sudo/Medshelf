import type { Language } from "./types";

export interface EnhancedStrings {
  // Scan workspace mode switcher
  modeTablet: string;
  modeDocument: string;

  // Calibrated safety decision badge
  safetyLabel: string;
  safetySelfCare: string;
  safetyConsult: string;
  safetyUrgent: string;
  safetyAllergyFlag: string;
  safetySeverity: (score: number, max: number) => string;

  // Search & Maps grounding
  findNearbyBtn: string;
  searchLatestBtn: string;
  locatingMsg: string;
  searchingMsg: string;
  sourcesHeading: string;
  placesHeading: string;
  openInMaps: string;
  locationFallbackNote: string;
  lookupError: string;
  nearbyPromptPrefix: string;

  // Document & Lab report analyzer
  docTitle: string;
  docSubtitle: string;
  docPrivacyNote: string;
  docDropTitle: string;
  docDropHint: string;
  docChooseBtn: string;
  docChangeBtn: string;
  docQuestionLabel: string;
  docQuestionPlaceholder: string;
  docAnalyzeBtn: string;
  docAnalyzingTitle: string;
  docAnalyzingSub: string;
  docFormatError: string;
  docSizeError: string;
  docFindingsLabel: string;
  docMedsLabel: string;
  docSafetyLabel: string;
  docQuestionsLabel: string;
  docRedFlagsLabel: string;
  docStatusNormal: string;
  docStatusHigh: string;
  docStatusLow: string;
  docStatusAttention: string;
  docStatusInfo: string;
  docDiscussBtn: string;
  docAnalyzeAnotherBtn: string;
  docHandOffPrefix: string;
  docDisclaimer: string;

  // Live Voice Conversation with Clara
  liveBtnLabel: string;
  liveBtnTitle: string;
  liveTitle: string;
  liveSubtitle: string;
  liveConnecting: string;
  liveListening: string;
  liveThinking: string;
  liveSpeaking: string;
  liveMuted: string;
  liveYouLabel: string;
  liveClaraLabel: string;
  liveHint: string;
  liveMuteBtn: string;
  liveUnmuteBtn: string;
  liveEndBtn: string;
  liveMicError: string;
  liveConnError: string;
  liveClosedMsg: string;
  liveRetryBtn: string;
}

export const ENHANCED_COPY: Record<Language, EnhancedStrings> = {
  en: {
    modeTablet: "Tablet Strip",
    modeDocument: "Lab Report / PDF",

    safetyLabel: "Safety Check",
    safetySelfCare: "Self-care",
    safetyConsult: "Consult doctor",
    safetyUrgent: "Urgent care",
    safetyAllergyFlag: "Possible allergy/med conflict",
    safetySeverity: (score, max) => `Severity ${score.toFixed(1)}/${max}`,

    findNearbyBtn: "Find nearby care",
    searchLatestBtn: "Latest medical info",
    locatingMsg: "Checking nearby clinics & pharmacies...",
    searchingMsg: "Checking verified web sources...",
    sourcesHeading: "Verified Web Sources",
    placesHeading: "Nearby Places (Google Maps)",
    openInMaps: "Open in Maps",
    locationFallbackNote: "Share location to refine nearby results",
    lookupError: "Could not fetch live results right now. Please try again.",
    nearbyPromptPrefix: "Find nearby open pharmacies, clinics, or hospitals relevant to:",

    docTitle: "Lab Report & Document Analyzer",
    docSubtitle: "Upload a lab report or prescription for a clear summary.",
    docPrivacyNote: "Analyzed in memory only — never stored.",
    docDropTitle: "Drop a report here",
    docDropHint: "PDF, DOCX, XLSX, PPTX · up to 25 MB",
    docChooseBtn: "Upload Document",
    docChangeBtn: "Change File",
    docQuestionLabel: "Optional question about this file",
    docQuestionPlaceholder: "e.g., Are any cholesterol or sugar values out of range?",
    docAnalyzeBtn: "Analyze Report with Dr. Clara",
    docAnalyzingTitle: "Dr. Clara is reviewing your document...",
    docAnalyzingSub:
      "Reading lab findings, medications, and cross-checking against the active family profile.",
    docFormatError: "Please choose a PDF, DOCX, XLSX, or PPTX file.",
    docSizeError: "File is too large. Please pick a document under 25 MB.",
    docFindingsLabel: "Key Findings & Values",
    docMedsLabel: "Medications Spotted",
    docSafetyLabel: "Safety & Profile Checks",
    docQuestionsLabel: "Questions to Ask Your Doctor",
    docRedFlagsLabel: "Seek Urgent Care If You Notice",
    docStatusNormal: "Normal",
    docStatusHigh: "High",
    docStatusLow: "Low",
    docStatusAttention: "Review",
    docStatusInfo: "Note",
    docDiscussBtn: "Discuss with Dr. Clara in Chat",
    docAnalyzeAnotherBtn: "Analyze Another File",
    docHandOffPrefix: "I analyzed this medical document:",
    docDisclaimer:
      "Always review lab reports and prescriptions directly with a licensed physician—never change prescription doses based on an automated summary alone.",

    liveBtnLabel: "Talk Live",
    liveBtnTitle: "Start a real-time hands-free voice chat with Dr. Clara",
    liveTitle: "Live Voice with Dr. Clara",
    liveSubtitle: "Real-time voice conversation · speak naturally anytime",
    liveConnecting: "Connecting to Dr. Clara...",
    liveListening: "Listening — go ahead and speak",
    liveThinking: "Thinking through your question...",
    liveSpeaking: "Dr. Clara is speaking...",
    liveMuted: "Microphone muted",
    liveYouLabel: "You",
    liveClaraLabel: "Dr. Clara",
    liveHint: "You can interrupt Dr. Clara anytime by speaking.",
    liveMuteBtn: "Mute",
    liveUnmuteBtn: "Unmute",
    liveEndBtn: "End Call",
    liveMicError: "Microphone access was denied. Please allow mic access in your browser settings.",
    liveConnError: "Unable to connect to live voice right now. Please try again.",
    liveClosedMsg: "Voice call ended.",
    liveRetryBtn: "Reconnect",
  },
  te: {
    modeTablet: "టాబ్లెట్ స్ట్రిప్",
    modeDocument: "ల్యాబ్ రిపోర్ట్ / PDF",

    safetyLabel: "భద్రతా తనిఖీ",
    safetySelfCare: "ఇంటి సంరక్షణ",
    safetyConsult: "డాక్టర్‌ను సంప్రదించండి",
    safetyUrgent: "అత్యవసర వైద్యం",
    safetyAllergyFlag: "అలెర్జీ/మందు విరుద్ధత అవకాశం",
    safetySeverity: (score, max) => `తీవ్రత ${score.toFixed(1)}/${max}`,

    findNearbyBtn: "దగ్గరలోని ఆసుపత్రులు",
    searchLatestBtn: "తాజా వైద్య సమాచారం",
    locatingMsg: "దగ్గరలోని క్లినిక్‌లు & ఫార్మసీలను వెతుకుతోంది...",
    searchingMsg: "ధృవీకరించిన వెబ్ వనరులను చూస్తోంది...",
    sourcesHeading: "ధృవీకరించిన వెబ్ వనరులు",
    placesHeading: "దగ్గరలోని ప్రదేశాలు (Google Maps)",
    openInMaps: "Maps‌లో తెరవండి",
    locationFallbackNote: "మరింత ఖచ్చితమైన ఫలితాల కోసం లొకేషన్ అనుమతించండి",
    lookupError: "తాజా ఫలితాలను పొందలేకపోయాము. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    nearbyPromptPrefix: "దీనికి సంబంధించి దగ్గరలో ఉన్న ఫార్మసీలు, క్లినిక్‌లు లేదా ఆసుపత్రులు చూపండి:",

    docTitle: "ల్యాబ్ రిపోర్ట్ & డాక్యుమెంట్ విశ్లేషణ",
    docSubtitle: "ల్యాబ్ రిపోర్ట్ లేదా ప్రిస్క్రిప్షన్ అప్‌లోడ్ చేయండి.",
    docPrivacyNote: "మెమరీలోనే పరిశీలన — సేవ్ చేయదు.",
    docDropTitle: "రిపోర్ట్ ఇక్కడ ఉంచండి",
    docDropHint: "PDF, DOCX, XLSX, PPTX · 25 MB వరకు",
    docChooseBtn: "డాక్యుమెంట్ అప్‌లోడ్",
    docChangeBtn: "ఫైల్ మార్చండి",
    docQuestionLabel: "ఈ ఫైల్ గురించి మీ ప్రశ్న (ఐచ్ఛికం)",
    docQuestionPlaceholder: "ఉదా: నా షుగర్ లేదా కొలెస్ట్రాల్ విలువలు సాధారణంగా ఉన్నాయా?",
    docAnalyzeBtn: "డా. క్లారాతో రిపోర్ట్ పరిశీలించండి",
    docAnalyzingTitle: "డా. క్లారా మీ డాక్యుమెంట్‌ను చదువుతోంది...",
    docAnalyzingSub: "ఫలితాలు, మందులు మరియు మీ ఆరోగ్య ప్రొఫైల్‌ను సురక్షితంగా సరిపోల్చి చూస్తోంది.",
    docFormatError: "దయచేసి PDF, DOCX, XLSX లేదా PPTX ఫైల్‌ను ఎంచుకోండి.",
    docSizeError: "ఫైల్ పరిమాణం ఎక్కువగా ఉంది. 25 MB లోపు డాక్యుమెంట్‌ను ఎంచుకోండి.",
    docFindingsLabel: "ముఖ్య ఫలితాలు & విలువలు",
    docMedsLabel: "గుర్తించిన మందులు",
    docSafetyLabel: "భద్రత & ప్రొఫైల్ పరిశీలన",
    docQuestionsLabel: "డాక్టర్‌ను అడగాల్సిన ప్రశ్నలు",
    docRedFlagsLabel: "వెంటనే వైద్య సహాయం అవసరమైన సంకేతాలు",
    docStatusNormal: "సాధారణం",
    docStatusHigh: "ఎక్కువ",
    docStatusLow: "తక్కువ",
    docStatusAttention: "పరిశీలించాలి",
    docStatusInfo: "గమనిక",
    docDiscussBtn: "చాట్‌లో డా. క్లారాతో చర్చించండి",
    docAnalyzeAnotherBtn: "మరో ఫైల్ పరిశీలించండి",
    docHandOffPrefix: "నేను ఈ మెడికల్ డాక్యుమెంట్‌ను పరిశీలించాను:",
    docDisclaimer:
      "ల్యాబ్ రిపోర్ట్‌లు మరియు ప్రిస్క్రిప్షన్‌లను ఎప్పుడూ అర్హత కలిగిన డాక్టర్‌తో నిర్ధారించుకోండి.",

    liveBtnLabel: "లైవ్ వాయిస్",
    liveBtnTitle: "డా. క్లారాతో రియల్-టైమ్ వాయిస్ సంభాషణ ప్రారంభించండి",
    liveTitle: "డా. క్లారాతో లైవ్ వాయిస్",
    liveSubtitle: "రియల్-టైమ్ సంభాషణ · ఎప్పుడైనా సహజంగా మాట్లాడండి",
    liveConnecting: "డా. క్లారాతో కనెక్ట్ అవుతోంది...",
    liveListening: "వింటున్నాను — మాట్లాడండి",
    liveThinking: "మీ ప్రశ్నను ఆలోచిస్తోంది...",
    liveSpeaking: "డా. క్లారా మాట్లాడుతోంది...",
    liveMuted: "మైక్ మ్యూట్‌లో ఉంది",
    liveYouLabel: "మీరు",
    liveClaraLabel: "డా. క్లారా",
    liveHint: "మాట్లాడుతూ డా. క్లారాను ఎప్పుడైనా మధ్యలో ఆపవచ్చు.",
    liveMuteBtn: "మ్యూట్",
    liveUnmuteBtn: "అన్‌మ్యూట్",
    liveEndBtn: "కాల్ ముగించండి",
    liveMicError: "మైక్రోఫోన్ అనుమతి లభించలేదు. బ్రౌజర్ సెట్టింగ్‌లలో మైక్ అనుమతించండి.",
    liveConnError: "ఇప్పుడు లైవ్ వాయిస్ కనెక్ట్ కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    liveClosedMsg: "వాయిస్ కాల్ ముగిసింది.",
    liveRetryBtn: "మళ్ళీ కనెక్ట్",
  },
  hi: {
    modeTablet: "टैबलेट स्ट्रिप",
    modeDocument: "लैब रिपोर्ट / PDF",

    safetyLabel: "सुरक्षा जांच",
    safetySelfCare: "घरेलू देखभाल",
    safetyConsult: "डॉक्टर से मिलें",
    safetyUrgent: "तुरंत इलाज",
    safetyAllergyFlag: "एलर्जी/दवा टकराव की आशंका",
    safetySeverity: (score, max) => `गंभीरता ${score.toFixed(1)}/${max}`,

    findNearbyBtn: "नजदीकी अस्पताल",
    searchLatestBtn: "ताज़ा मेडिकल जानकारी",
    locatingMsg: "नजदीकी क्लिनिक व फ़ार्मेसी खोजी जा रही हैं...",
    searchingMsg: "सत्यापित वेब स्रोतों की जांच हो रही है...",
    sourcesHeading: "सत्यापित वेब स्रोत",
    placesHeading: "नजदीकी स्थान (Google Maps)",
    openInMaps: "Maps में खोलें",
    locationFallbackNote: "बेहतर परिणामों के लिए लोकेशन साझा करें",
    lookupError: "अभी लाइव परिणाम नहीं मिल सके। कृपया दोबारा कोशिश करें।",
    nearbyPromptPrefix: "इसके लिए नजदीकी खुले फ़ार्मेसी, क्लिनिक या अस्पताल दिखाएं:",

    docTitle: "लैब रिपोर्ट और दस्तावेज़ विश्लेषण",
    docSubtitle: "लैब रिपोर्ट या प्रिस्क्रिप्शन का सरल सारांश पाएं।",
    docPrivacyNote: "केवल मेमोरी में जांच — सेव नहीं होती।",
    docDropTitle: "रिपोर्ट यहाँ रखें",
    docDropHint: "PDF, DOCX, XLSX, PPTX · 25 MB तक",
    docChooseBtn: "दस्तावेज़ अपलोड करें",
    docChangeBtn: "फ़ाइल बदलें",
    docQuestionLabel: "इस फ़ाइल के बारे में सवाल (वैकल्पिक)",
    docQuestionPlaceholder: "उदाहरण: क्या शुगर या कोलेस्ट्रॉल का स्तर सामान्य है?",
    docAnalyzeBtn: "डॉ. क्लारा से रिपोर्ट जांचें",
    docAnalyzingTitle: "डॉ. क्लारा आपकी रिपोर्ट पढ़ रही है...",
    docAnalyzingSub: "लैब मान, दवाइयाँ और आपकी हेल्थ प्रोफ़ाइल की सुरक्षित जांच हो रही है।",
    docFormatError: "कृपया PDF, DOCX, XLSX या PPTX फ़ाइल चुनें।",
    docSizeError: "फ़ाइल बहुत बड़ी है। कृपया 25 MB से छोटी फ़ाइल चुनें।",
    docFindingsLabel: "मुख्य निष्कर्ष और मान",
    docMedsLabel: "पाई गई दवाइयाँ",
    docSafetyLabel: "सुरक्षा और प्रोफ़ाइल जांच",
    docQuestionsLabel: "डॉक्टर से पूछने लायक सवाल",
    docRedFlagsLabel: "तुरंत डॉक्टर से कब मिलें",
    docStatusNormal: "सामान्य",
    docStatusHigh: "अधिक",
    docStatusLow: "कम",
    docStatusAttention: "जांचें",
    docStatusInfo: "नोट",
    docDiscussBtn: "चैट में डॉ. क्लारा से बात करें",
    docAnalyzeAnotherBtn: "दूसरी फ़ाइल जांचें",
    docHandOffPrefix: "मैंने यह मेडिकल दस्तावेज़ जांचा है:",
    docDisclaimer:
      "लैब रिपोर्ट और प्रिस्क्रिप्शन की हमेशा लाइसेंसधारी डॉक्टर से पुष्टि करें।",

    liveBtnLabel: "लाइव बात",
    liveBtnTitle: "डॉ. क्लारा के साथ रियल-टाइम वॉइस बातचीत शुरू करें",
    liveTitle: "डॉ. क्लारा के साथ लाइव वॉइस",
    liveSubtitle: "रियल-टाइम बातचीत · कभी भी सहज रूप से बोलें",
    liveConnecting: "डॉ. क्लारा से जुड़ रहा है...",
    liveListening: "सुन रही हूँ — कृपया बोलें",
    liveThinking: "आपके सवाल पर विचार कर रही हूँ...",
    liveSpeaking: "डॉ. क्लारा बोल रही है...",
    liveMuted: "माइक म्यूट है",
    liveYouLabel: "आप",
    liveClaraLabel: "डॉ. क्लारा",
    liveHint: "आप बोलकर कभी भी डॉ. क्लारा को बीच में रोक सकते हैं।",
    liveMuteBtn: "म्यूट",
    liveUnmuteBtn: "अनम्यूट",
    liveEndBtn: "कॉल समाप्त",
    liveMicError: "माइक्रोफ़ोन अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में माइक चालू करें।",
    liveConnError: "अभी लाइव वॉइस से कनेक्ट नहीं हो पा रहा है। कृपया दोबारा प्रयास करें।",
    liveClosedMsg: "वॉइस कॉल समाप्त हुई।",
    liveRetryBtn: "फिर से जोड़ें",
  },
};
