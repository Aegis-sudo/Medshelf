import type { Language } from "./types";

export interface TabletStrings {
  navScan: string;
  pageTitle: string;
  pageSubtitle: string;
  privacyNote: string;
  uploadTitle: string;
  uploadHint: string;
  takePhotoBtn: string;
  chooseFileBtn: string;
  retakeBtn: string;
  questionLabel: string;
  questionPlaceholder: string;
  analyzeBtn: string;
  analyzingTitle: string;
  analyzingSub: string;
  formatError: string;
  sizeError: string;
  notMedicineTitle: string;
  notMedicineSub: string;
  readabilityClear: string;
  readabilityPartial: string;
  readabilityUnreadable: string;
  rxOnlyBadge: string;
  otcBadge: string;
  rxUnknownBadge: string;
  brandLabel: string;
  ingredientsLabel: string;
  drugClassLabel: string;
  expiryLabel: string;
  usesLabel: string;
  generalUseLabel: string;
  safetyAlertsLabel: string;
  sideEffectsLabel: string;
  redFlagsLabel: string;
  noConflictsText: string;
  listenBtn: string;
  copyBtn: string;
  copiedText: string;
  askClaraBtn: string;
  scanAnotherBtn: string;
  followUpHeading: string;
  disclaimerNote: string;
  scanButtonTitle: string;
  profileCheckingLabel: (name: string) => string;
  handOffPrefix: string;
}

export const TABLET_COPY: Record<Language, TabletStrings> = {
  en: {
    navScan: "Scan Tablet",
    pageTitle: "Tablet Sheet Analysis",
    pageSubtitle: "Photo a strip to read salts, expiry & safety checks.",
    privacyNote: "Analyzed in memory only — never stored.",
    uploadTitle: "Drop a strip photo",
    uploadHint: "JPG, PNG, WebP · up to 60 MB",
    takePhotoBtn: "Take Photo",
    chooseFileBtn: "Upload Photo",
    retakeBtn: "Change Photo",
    questionLabel: "Optional question for Dr. Clara",
    questionPlaceholder:
      "e.g., Is this safe with my blood pressure medicine? Can I take it for headache?",
    analyzeBtn: "Analyze with Dr. Clara",
    analyzingTitle: "Dr. Clara is reading your tablet sheet...",
    analyzingSub:
      "Checking active ingredients, strength, expiry details, and your health profile safely.",
    formatError: "Please choose a JPG, PNG, or WebP image file.",
    sizeError: "Image is too large. Please pick a smaller photo (under 60 MB).",
    notMedicineTitle: "Could not spot a medicine strip clearly",
    notMedicineSub:
      "Try retaking in bright light, holding the strip flat so the salt names and expiry print are sharp and glare-free.",
    readabilityClear: "Label read clearly",
    readabilityPartial: "Partially legible — double-check print",
    readabilityUnreadable: "Hard to read — please retake photo",
    rxOnlyBadge: "Prescription Only (Rx)",
    otcBadge: "Common OTC Option",
    rxUnknownBadge: "Confirm OTC / Rx Status",
    brandLabel: "Visible Brand Name",
    ingredientsLabel: "Active Ingredients (Salts & Strength)",
    drugClassLabel: "Medicine Class",
    expiryLabel: "Expiry / Batch Print",
    usesLabel: "What It Is Commonly Used For",
    generalUseLabel: "General Label Guidance",
    safetyAlertsLabel: "Safety & Profile Checks",
    sideEffectsLabel: "Possible Common Side Effects",
    redFlagsLabel: "Seek Urgent Care If You Notice",
    noConflictsText:
      "No direct conflicts spotted with the saved profile details, but always confirm dosing with a licensed pharmacist.",
    listenBtn: "Listen",
    copyBtn: "Copy",
    copiedText: "Copied",
    askClaraBtn: "Discuss with Dr. Clara in Chat",
    scanAnotherBtn: "Scan Another Strip",
    followUpHeading: "Quick follow-ups with Dr. Clara",
    disclaimerNote:
      "Always verify the physical strip, expiry date, and dose directly against the printed package and a licensed doctor or pharmacist—never rely on photo reading alone.",
    scanButtonTitle: "Scan a tablet sheet photo",
    profileCheckingLabel: (name) => `Cross-checking against ${name}'s health profile`,
    handOffPrefix: "I scanned this tablet sheet:",
  },
  te: {
    navScan: "టాబ్లెట్ స్కాన్",
    pageTitle: "టాబ్లెట్ షీట్ ఫోటో విశ్లేషణ",
    pageSubtitle: "స్ట్రిప్ ఫోటో తీస్తే సాల్ట్, గడువు & భద్రత చూపిస్తుంది.",
    privacyNote: "మెమరీలోనే పరిశీలన — ఎప్పుడూ సేవ్ చేయదు.",
    uploadTitle: "స్ట్రిప్ ఫోటో ఇక్కడ ఉంచండి",
    uploadHint: "JPG, PNG, WebP · 60 MB వరకు",
    takePhotoBtn: "ఫోటో తీయండి",
    chooseFileBtn: "ఫోటో అప్‌లోడ్",
    retakeBtn: "ఫోటో మార్చండి",
    questionLabel: "డా. క్లారాను అడగాలనుకుంటున్న సందేహం (ఐచ్ఛికం)",
    questionPlaceholder:
      "ఉదా: ఇది నా బీపీ మందుతో సురక్షితమేనా? తలనొప్పికి వాడవచ్చా?",
    analyzeBtn: "డా. క్లారాతో పరిశీలించండి",
    analyzingTitle: "డా. క్లారా మీ టాబ్లెట్ షీట్‌ను చదువుతోంది...",
    analyzingSub:
      "మందులోని ముఖ్య పదార్థాలు, మోతాదు, గడువు తేదీ మరియు మీ ఆరోగ్య వివరాలను సురక్షితంగా పరిశీలిస్తోంది.",
    formatError: "దయచేసి JPG, PNG లేదా WebP ఫోటోను ఎంచుకోండి.",
    sizeError: "ఫోటో పరిమాణం ఎక్కువగా ఉంది. దయచేసి చిన్న ఫోటో (60 MB లోపు) ఎంచుకోండి.",
    notMedicineTitle: "మందు స్ట్రిప్ స్పష్టంగా కనిపించలేదు",
    notMedicineSub:
      "వెలుతురు ఉన్న చోట, మెరుపు లేకుండా స్ట్రిప్‌ను చదునుగా పట్టుకుని మళ్ళీ ఫోటో తీయండి.",
    readabilityClear: "లేబుల్ స్పష్టంగా చదివాము",
    readabilityPartial: "కొంత మాత్రమే కనిపిస్తోంది — స్ట్రిప్‌పై మళ్ళీ సరిచూడండి",
    readabilityUnreadable: "చదవడం కష్టంగా ఉంది — దయచేసి మళ్ళీ ఫోటో తీయండి",
    rxOnlyBadge: "డాక్టర్ చీటీ మందు (Rx Only)",
    otcBadge: "సాధారణ OTC మందు",
    rxUnknownBadge: "Rx / OTC స్థితిని నిర్ధారించుకోండి",
    brandLabel: "కనిపిస్తున్న బ్రాండ్ పేరు",
    ingredientsLabel: "క్రియాశీల పదార్థాలు (సాల్ట్‌లు & మోతాదు)",
    drugClassLabel: "మందు వర్గం",
    expiryLabel: "గడువు తేదీ / బ్యాచ్",
    usesLabel: "సాధారణంగా దేనికి ఉపయోగిస్తారు",
    generalUseLabel: "సాధారణ సూచనలు",
    safetyAlertsLabel: "భద్రత & ప్రొఫైల్ పరిశీలన",
    sideEffectsLabel: "సాధ్యమైన సాధారణ దుష్ప్రభావాలు",
    redFlagsLabel: "వెంటనే వైద్య సహాయం అవసరమైన సంకేతాలు",
    noConflictsText:
      "మీ ప్రొఫైల్‌లో నేరుగా ఎటువంటి విరుద్ధతలు కనిపించలేదు, కానీ వాడే ముందు ఫార్మసిస్ట్ లేదా డాక్టర్‌ను అడగండి.",
    listenBtn: "వినండి",
    copyBtn: "కాపీ",
    copiedText: "కాపీ అయింది",
    askClaraBtn: "చాట్‌లో డా. క్లారాతో చర్చించండి",
    scanAnotherBtn: "మరో స్ట్రిప్ స్కాన్ చేయండి",
    followUpHeading: "డా. క్లారాను అడగగల తదుపరి ప్రశ్నలు",
    disclaimerNote:
      "ఫోటో రీడింగ్‌పై మాత్రమే ఆధారపడవద్దు. మందు పేరు, గడువు తేదీ మరియు మోతాదును ఎప్పుడూ అసలు స్ట్రిప్ మరియు డాక్టర్ లేదా ఫార్మసిస్ట్‌తో నిర్ధారించుకోండి.",
    scanButtonTitle: "టాబ్లెట్ షీట్ ఫోటో స్కాన్ చేయండి",
    profileCheckingLabel: (name) => `${name} ఆరోగ్య ప్రొఫైల్‌తో సరిపోల్చి చూస్తోంది`,
    handOffPrefix: "నేను ఈ టాబ్లెట్ షీట్‌ను స్కాన్ చేశాను:",
  },
  hi: {
    navScan: "टैबलेट स्कैन",
    pageTitle: "टैबलेट शीट फोटो विश्लेषण",
    pageSubtitle: "स्ट्रिप की फोटो से साल्ट, एक्सपायरी और सुरक्षा जानें।",
    privacyNote: "केवल मेमोरी में जांच — सेव नहीं होती।",
    uploadTitle: "स्ट्रिप की फोटो यहाँ रखें",
    uploadHint: "JPG, PNG, WebP · 60 MB तक",
    takePhotoBtn: "फोटो लें",
    chooseFileBtn: "फोटो अपलोड करें",
    retakeBtn: "फोटो बदलें",
    questionLabel: "डॉ. क्लारा से कोई सवाल (वैकल्पिक)",
    questionPlaceholder:
      "उदाहरण: क्या यह मेरी बीपी की दवा के साथ सुरक्षित है? क्या सिरदर्द में ले सकते हैं?",
    analyzeBtn: "डॉ. क्लारा से जांचें",
    analyzingTitle: "डॉ. क्लारा आपकी टैबलेट शीट पढ़ रही है...",
    analyzingSub:
      "सक्रिय साल्ट, पावर, एक्सपायरी और आपकी सेहत की जानकारी की सुरक्षित जांच हो रही है।",
    formatError: "कृपया JPG, PNG या WebP इमेज चुनें।",
    sizeError: "फोटो बहुत बड़ी है। कृपया छोटी फोटो (60 MB से कम) चुनें।",
    notMedicineTitle: "दवा की स्ट्रिप साफ दिखाई नहीं दी",
    notMedicineSub:
      "अच्छी रोशनी में स्ट्रिप को सीधा रखकर दोबारा साफ फोटो लें ताकि लिखा हुआ स्पष्ट दिखे।",
    readabilityClear: "लेबल साफ पढ़ा गया",
    readabilityPartial: "आंशिक रूप से स्पष्ट — स्ट्रिप पर फिर से जांचें",
    readabilityUnreadable: "पढ़ना मुश्किल — कृपया दोबारा फोटो लें",
    rxOnlyBadge: "डॉक्टर के पर्चे की दवा (Rx Only)",
    otcBadge: "सामान्य OTC विकल्प",
    rxUnknownBadge: "Rx / OTC स्थिति की पुष्टि करें",
    brandLabel: "दिख रहा ब्रांड नाम",
    ingredientsLabel: "सक्रिय तत्व (साल्ट और पावर)",
    drugClassLabel: "दवा की श्रेणी",
    expiryLabel: "एक्सपायरी / बैच जानकारी",
    usesLabel: "आमतौर पर किस लिए उपयोग होती है",
    generalUseLabel: "सामान्य लेबल मार्गदर्शन",
    safetyAlertsLabel: "सुरक्षा और प्रोफ़ाइल जांच",
    sideEffectsLabel: "संभावित सामान्य दुष्प्रभाव",
    redFlagsLabel: "तुरंत डॉक्टर से कब मिलें",
    noConflictsText:
      "आपकी सहेजी गई प्रोफ़ाइल से कोई सीधा टकराव नहीं मिला, पर हमेशा फार्मासिस्ट या डॉक्टर से पुष्टि करें।",
    listenBtn: "सुनें",
    copyBtn: "कॉपी",
    copiedText: "कॉपी हो गया",
    askClaraBtn: "चैट में डॉ. क्लारा से बात करें",
    scanAnotherBtn: "दूसरी स्ट्रिप स्कैन करें",
    followUpHeading: "डॉ. क्लारा से पूछें",
    disclaimerNote:
      "हमेशा असली स्ट्रिप, एक्सपायरी डेट और खुराक को पैकेट तथा लाइसेंसधारी डॉक्टर या फार्मासिस्ट से जांचें — केवल फोटो पर निर्भर न रहें।",
    scanButtonTitle: "टैबलेट शीट फोटो स्कैन करें",
    profileCheckingLabel: (name) => `${name} की हेल्थ प्रोफ़ाइल से जांच हो रही है`,
    handOffPrefix: "मैंने यह टैबलेट शीट स्कैन की है:",
  },
};
