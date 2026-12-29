import type { AccentTheme, Language, PregnancyStatus } from "./types";

export type StarterCategoryId = "common" | "stomach" | "family" | "meds";

export interface StarterCategory {
  id: StarterCategoryId;
  label: string;
  items: Array<{ label: string; prompt: string }>;
}

export interface UiStrings {
  brand: string;
  navConsultation: string;
  navHistory: string;
  navContext: string;
  newChat: string;
  autoRead: string;
  autoReadOn: string;
  autoReadOff: string;
  themeLight: string;
  themeDark: string;
  accentLabel: string;
  accentNames: Record<AccentTheme, string>;
  listen: string;
  stopAudio: string;
  loadingAudio: string;
  audioError: string;
  copyText: string;
  copied: string;
  copySummary: string;
  followUpSimple: string;
  followUpHomeCare: string;
  followUpSimplePrompt: string;
  followUpHomeCarePrompt: string;
  zeroEyebrow: string;
  zeroTitle: string;
  zeroSubtitle: string;
  medicalNotice: string;
  startersHeading: string;
  starterCategories: StarterCategory[];
  composerPlaceholder: string;
  composerHint: string;
  send: string;
  micStart: string;
  micStop: string;
  micListening: string;
  micTranscribing: string;
  micError: string;
  micDenied: string;
  thinking: string;
  stopResponse: string;
  responseStoppedToast: string;
  serverBusyError: string;
  retry: string;
  errorPrefix: string;
  contextActiveLabel: string;
  contextAddPrompt: string;
  contextClearAction: string;
  contextYearsShort: string;
  contextAllergiesShort: string;
  contextConditionsShort: string;
  contextMedsShort: string;
  triageSelfCare: string;
  triageConsultDoctor: string;
  triageUrgentCare: string;
  cardSummary: string;
  cardOtcTitle: string;
  cardOtcNote: string;
  cardNoOtcNote: string;
  cardGenericLabel: string;
  cardCautionLabel: string;
  cardSafetyTitle: string;
  cardPrecautionsTitle: string;
  cardReliefTitle: string;
  cardRedFlagsTitle: string;
  cardDisclaimer: string;
  historyTitle: string;
  historyEmpty: string;
  historyNew: string;
  historyDelete: string;
  historyDeleteConfirm: string;
  historyCancel: string;
  historyClose: string;
  historyMessageCount: (n: number) => string;
  contextTitle: string;
  contextSubtitle: string;
  contextLocalNote: string;
  contextAgeLabel: string;
  contextAgePlaceholder: string;
  contextAgeError: string;
  contextSexLabel: string;
  contextSexUnset: string;
  contextSexFemale: string;
  contextSexMale: string;
  contextSexOther: string;
  contextPregnancyLabel: string;
  contextPregnancyOptions: Record<PregnancyStatus, string>;
  contextAllergiesLabel: string;
  contextAllergiesPlaceholder: string;
  contextConditionsLabel: string;
  contextConditionsPlaceholder: string;
  contextMedsLabel: string;
  contextMedsPlaceholder: string;
  contextNotesLabel: string;
  contextNotesPlaceholder: string;
  contextAddBtn: string;
  contextSaveBtn: string;
  contextClearBtn: string;
  contextSavedToast: string;
  switchedLanguageToast: string;
  close: string;
  youLabel: string;
  pranaLabel: string;
  quickRepliesHint: string;
  speechLocale: string;
}

export const LANGUAGE_OPTIONS: Array<{
  code: Language;
  nativeLabel: string;
  shortLabel: string;
}> = [
  { code: "en", nativeLabel: "English", shortLabel: "EN" },
  { code: "te", nativeLabel: "తెలుగు", shortLabel: "తెలుగు" },
  { code: "hi", nativeLabel: "हिन्दी", shortLabel: "हिन्दी" },
];

export const ACCENT_OPTIONS: Array<{
  id: AccentTheme;
  swatchLight: string;
  swatchDark: string;
}> = [
  { id: "teal", swatchLight: "#0F6B6E", swatchDark: "#299497" },
  { id: "sapphire", swatchLight: "#1D5E9E", swatchDark: "#3B82C4" },
  { id: "emerald", swatchLight: "#1B704D", swatchDark: "#2E9B6E" },
  { id: "plum", swatchLight: "#6D448E", swatchDark: "#9364B8" },
];

export const UI_COPY: Record<Language, UiStrings> = {
  en: {
    brand: "MedShelf",
    navConsultation: "Consultation",
    navHistory: "History",
    navContext: "Health Context",
    newChat: "New Chat",
    autoRead: "Auto-read",
    autoReadOn: "Auto-read on",
    autoReadOff: "Auto-read off",
    themeLight: "Light mode",
    themeDark: "Dark mode",
    accentLabel: "Accent color",
    accentNames: {
      teal: "Clinical Teal",
      sapphire: "Ocean Blue",
      emerald: "Sage Emerald",
      plum: "Calm Plum",
    },
    listen: "Listen",
    stopAudio: "Stop",
    loadingAudio: "Preparing audio",
    audioError: "Audio could not be generated right now. Try again.",
    copyText: "Copy",
    copied: "Copied",
    copySummary: "Copy summary",
    followUpSimple: "Explain simpler",
    followUpHomeCare: "Home care tips",
    followUpSimplePrompt:
      "Can you explain that again in simpler everyday language?",
    followUpHomeCarePrompt:
      "What gentle home care, food, and rest precautions should I focus on?",
    zeroEyebrow: "Pharmacist guidance",
    zeroTitle: "Hi, I'm Dr. Clara",
    zeroSubtitle: "Ask symptoms, scan strips, review labs, or track doses.",
    medicalNotice: "Educational guidance only — not a substitute for a doctor.",
    startersHeading: "Quick topics",
    starterCategories: [
      {
        id: "common",
        label: "Common",
        items: [
          {
            label: "Fever and cold",
            prompt:
              "I have mild fever, runny nose, and body ache since yesterday.",
          },
          {
            label: "Dry cough & sore throat",
            prompt:
              "I have had a dry tickly cough and mild sore throat since two days.",
          },
          {
            label: "Allergy & sneezing",
            prompt:
              "I am sneezing continuously with itchy watery eyes since morning.",
          },
          {
            label: "Headache and fatigue",
            prompt: "I woke up with a throbbing headache and tired eyes today.",
          },
        ],
      },
      {
        id: "stomach",
        label: "Stomach & pain",
        items: [
          {
            label: "Acidity and stomach burn",
            prompt: "I am having sour burps and stomach burning after meals.",
          },
          {
            label: "Loose motions & ORS",
            prompt:
              "I had 3 loose stools today and feel mildly weak. What should I take?",
          },
          {
            label: "Back or muscle strain",
            prompt:
              "My lower back feels stiff and sore after lifting something heavy.",
          },
          {
            label: "Mild skin rash",
            prompt:
              "I noticed a mildly itchy red patch on my forearm after going outside.",
          },
        ],
      },
      {
        id: "family",
        label: "Family & sleep",
        items: [
          {
            label: "Child fever guidance",
            prompt:
              "My 6-year-old has a mild fever of 100.2°F and low energy since evening.",
          },
          {
            label: "Period cramps",
            prompt:
              "I have uncomfortable lower abdominal cramps on day 1 of my period.",
          },
          {
            label: "Trouble sleeping",
            prompt:
              "I have been finding it hard to fall asleep for the past week.",
          },
          {
            label: "Travel motion sickness",
            prompt:
              "I get nauseous during long bus and car rides. What precautions help?",
          },
        ],
      },
      {
        id: "meds",
        label: "Safety & chronic",
        items: [
          {
            label: "Duplicate salt check",
            prompt:
              "Is it safe to take paracetamol if I already took a cold relief tablet?",
          },
          {
            label: "Blood pressure & cold meds",
            prompt:
              "I have high blood pressure — which cold decongestants should I avoid?",
          },
          {
            label: "Diabetes & cough syrup",
            prompt:
              "What should a person with diabetes watch out for in cough syrups?",
          },
          {
            label: "Before or after food?",
            prompt:
              "Why do some medicines need to be taken after food instead of empty stomach?",
          },
        ],
      },
    ],
    composerPlaceholder: "Ask or describe symptoms...",
    composerHint: "Enter to send · Shift+Enter new line",
    send: "Send",
    micStart: "Speak",
    micStop: "Stop",
    micListening: "Listening...",
    micTranscribing: "Transcribing voice...",
    micError:
      "Could not capture voice input. Please try typing or speaking again.",
    micDenied:
      "Microphone access was blocked. Allow microphone access in your browser settings.",
    thinking: "Checking symptoms & safety...",
    stopResponse: "Stop",
    responseStoppedToast: "Response stopped",
    serverBusyError:
      "The server took too long or restarted. Please try again in a moment.",
    retry: "Retry",
    errorPrefix: "Unable to get a response:",
    contextActiveLabel: "Context",
    contextAddPrompt: "Add age, allergies, or meds",
    contextClearAction: "Edit",
    contextYearsShort: "yrs",
    contextAllergiesShort: "allergies",
    contextConditionsShort: "conditions",
    contextMedsShort: "meds",
    triageSelfCare: "Self-Care Guidance",
    triageConsultDoctor: "Consult a Doctor",
    triageUrgentCare: "Seek Urgent Care",
    cardSummary: "Assessment overview",
    cardOtcTitle: "Generic OTC options",
    cardOtcNote:
      "Shown by generic active salt name for discussion with a pharmacist.",
    cardNoOtcNote:
      "No over-the-counter medicine is recommended without medical evaluation.",
    cardGenericLabel: "Generic salt",
    cardCautionLabel: "Caution",
    cardSafetyTitle: "Safety and avoid-if checks",
    cardPrecautionsTitle: "Precautions and home care",
    cardReliefTitle: "Expected relief window",
    cardRedFlagsTitle: "Seek urgent medical care if",
    cardDisclaimer:
      "Educational guidance only. Confirm doses with a pharmacist or doctor.",
    historyTitle: "English history",
    historyEmpty: "Your English consultations on this device will appear here.",
    historyNew: "New consultation",
    historyDelete: "Delete",
    historyDeleteConfirm: "Confirm delete",
    historyCancel: "Cancel",
    historyClose: "Close history",
    historyMessageCount: (n) => `${n} ${n === 1 ? "message" : "messages"}`,
    contextTitle: "Health context",
    contextSubtitle:
      "Optional details applied to every MedShelf safety check during this session.",
    contextLocalNote: "Stored locally on this device only.",
    contextAgeLabel: "Age (years)",
    contextAgePlaceholder: "e.g. 28",
    contextAgeError: "Enter a valid age between 0 and 120.",
    contextSexLabel: "Sex",
    contextSexUnset: "Prefer not to say",
    contextSexFemale: "Female",
    contextSexMale: "Male",
    contextSexOther: "Other",
    contextPregnancyLabel: "Pregnancy / breastfeeding",
    contextPregnancyOptions: {
      not_applicable: "Not applicable",
      none: "No",
      pregnant: "Pregnant",
      breastfeeding: "Breastfeeding",
    },
    contextAllergiesLabel: "Known allergies",
    contextAllergiesPlaceholder: "e.g. Ibuprofen, Penicillin, Sulfa",
    contextConditionsLabel: "Existing health conditions",
    contextConditionsPlaceholder: "e.g. Asthma, Diabetes, High BP",
    contextMedsLabel: "Current medications",
    contextMedsPlaceholder: "e.g. Metformin 500mg, Cetirizine",
    contextNotesLabel: "Extra notes",
    contextNotesPlaceholder:
      "Any recent surgery, liver/kidney issues, or notes",
    contextAddBtn: "Add",
    contextSaveBtn: "Save context",
    contextClearBtn: "Clear all",
    contextSavedToast: "Health context saved",
    switchedLanguageToast: "Switched to English — fresh page ready",
    close: "Close",
    youLabel: "You",
    pranaLabel: "MedShelf",
    quickRepliesHint: "Quick replies",
    speechLocale: "en-IN",
  },
  te: {
    brand: "MedShelf",
    navConsultation: "సంప్రదింపు",
    navHistory: "చరిత్ర",
    navContext: "ఆరోగ్య వివరాలు",
    newChat: "కొత్త చాట్",
    autoRead: "ఆటో-చదవడం",
    autoReadOn: "ఆటో-చదవడం ఆన్",
    autoReadOff: "ఆటో-చదవడం ఆఫ్",
    themeLight: "లైట్ మోడ్",
    themeDark: "డార్క్ మోడ్",
    accentLabel: "థీమ్ రంగు",
    accentNames: {
      teal: "క్లినికల్ టీల్",
      sapphire: "ఓషన్ బ్లూ",
      emerald: "సేజ్ గ్రీన్",
      plum: "శాంత ప్లమ్",
    },
    listen: "వినండి",
    stopAudio: "ఆపండి",
    loadingAudio: "ఆడియో సిద్ధమవుతోంది",
    audioError: "ఇప్పుడు ఆడియో రూపొందించడం సాధ్యం కాలేదు. మళ్లీ ప్రయత్నించండి.",
    copyText: "కాపీ",
    copied: "కాపీ అయింది",
    copySummary: "సారాంశం కాపీ",
    followUpSimple: "సులభంగా చెప్పండి",
    followUpHomeCare: "ఇంటి జాగ్రత్తలు",
    followUpSimplePrompt:
      "దీనిని ఇంకా సులభమైన సాధారణ తెలుగులో మళ్లీ వివరిస్తారా?",
    followUpHomeCarePrompt:
      "నేను పాటించాల్సిన ఇంటి సంరక్షణ, ఆహారం మరియు విశ్రాంతి జాగ్రత్తలు ఏమిటి?",
    zeroEyebrow: "ఫార్మసిస్ట్ సూచనలు",
    zeroTitle: "నమస్కారం, నేను డా. క్లారా",
    zeroSubtitle: "లక్షణాలు అడగండి, మందులు స్కాన్ చేయండి లేదా రిపోర్టులు చూడండి.",
    medicalNotice: "విద్యాపరమైన సూచనలు మాత్రమే — డాక్టర్ సలహాకు ప్రత్యామ్నాయం కాదు.",
    startersHeading: "త్వరిత అంశాలు",
    starterCategories: [
      {
        id: "common",
        label: "సాధారణ",
        items: [
          {
            label: "జ్వరం మరియు జలుబు",
            prompt:
              "నిన్నటి నుండి నాకు తేలికపాటి జ్వరం, జలుబు, ఒళ్లు నొప్పులు ఉన్నాయి.",
          },
          {
            label: "పొడి దగ్గు & గొంతు నొప్పి",
            prompt:
              "రెండు రోజులుగా నాకు పొడి దగ్గు మరియు తేలికపాటి గొంతు నొప్పి ఉంది.",
          },
          {
            label: "అలర్జీ & తుమ్ములు",
            prompt:
              "ఉదయం నుండి నాకు వరుసగా తుమ్ములు, కళ్లు దురదగా, నీళ్లు వస్తున్నాయి.",
          },
          {
            label: "తలనొప్పి మరియు అలసట",
            prompt: "ఈరోజు ఉదయం నుండి తలనొప్పిగా, కళ్లు అలసిపోయినట్లుగా ఉంది.",
          },
        ],
      },
      {
        id: "stomach",
        label: "కడుపు & నొప్పి",
        items: [
          {
            label: "ఎసిడిటీ మరియు కడుపు మంట",
            prompt: "తిన్న తర్వాత కడుపులో మంట, పుల్లని త్రేనుపులు వస్తున్నాయి.",
          },
          {
            label: "విరేచనాలు & ORS",
            prompt:
              "ఈరోజు 3 సార్లు విరేచనాలు అయ్యాయి, కాస్త నీరసంగా ఉంది. ఏం చేయాలి?",
          },
          {
            label: "నడుము / కండరాల నొప్పి",
            prompt:
              "బరువు ఎత్తిన తర్వాత నా నడుము కింది భాగంలో నొప్పిగా ఉంది.",
          },
          {
            label: "చర్మంపై దద్దుర్లు",
            prompt:
              "బయటకు వెళ్లి వచ్చిన తర్వాత చేతిపై తేలికపాటి ఎరుపు మరియు దురద వచ్చింది.",
          },
        ],
      },
      {
        id: "family",
        label: "కుటుంబం & నిద్ర",
        items: [
          {
            label: "పిల్లల జ్వరం సూచనలు",
            prompt:
              "మా 6 ఏళ్ల బాబుకి సాయంత్రం నుండి 100.2°F జ్వరం, కాస్త నీరసంగా ఉంది.",
          },
          {
            label: "పీరియడ్స్ నొప్పి",
            prompt:
              "పీరియడ్ మొదటి రోజు కడుపు కింది భాగంలో తీవ్రమైన నొప్పిగా ఉంది.",
          },
          {
            label: "నిద్రలేమి",
            prompt: "గత వారం రోజులుగా నాకు రాత్రి త్వరగా నిద్ర పట్టడం లేదు.",
          },
          {
            label: "ప్రయాణంలో వాంతులు",
            prompt:
              "బస్సు లేదా కారు ప్రయాణంలో నాకు వికారంగా అనిపిస్తుంది. ఏ జాగ్రత్తలు తీసుకోవాలి?",
          },
        ],
      },
      {
        id: "meds",
        label: "మందుల భద్రత",
        items: [
          {
            label: "డూప్లికేట్ సాల్ట్ తనిఖీ",
            prompt:
              "నేను జలుబు మాత్ర వేసుకున్నాను, ఇప్పుడు పారాసెటమాల్ వేసుకోవచ్చా?",
          },
          {
            label: "బీపీ & జలుబు మందులు",
            prompt:
              "నాకు హై బీపీ ఉంది — ఏ రకమైన జలుబు మందులను నివారించాలి?",
          },
          {
            label: "షుగర్ & దగ్గు సిరప్",
            prompt:
              "డయాబెటిస్ ఉన్నవారు దగ్గు సిరప్ తీసుకునే ముందు ఏమి చూసుకోవాలి?",
          },
          {
            label: "భోజనం ముందు లేదా తర్వాత?",
            prompt:
              "కొన్ని మందులను ఖాళీ కడుపుతో కాకుండా తిన్న తర్వాత ఎందుకు వేసుకోవాలి?",
          },
        ],
      },
    ],
    composerPlaceholder: "లక్షణాలు లేదా ప్రశ్న రాయండి...",
    composerHint: "పంపడానికి Enter · కొత్త లైన్ Shift+Enter",
    send: "పంపండి",
    micStart: "మాట్లాడండి",
    micStop: "ఆపండి",
    micListening: "వింటున్నాను...",
    micTranscribing: "మాటను టెక్స్ట్‌గా మారుస్తున్నాను...",
    micError:
      "వాయిస్ తీసుకోవడం సాధ్యం కాలేదు. దయచేసి టైప్ చేయండి లేదా మళ్లీ ప్రయత్నించండి.",
    micDenied:
      "మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది. బ్రౌజర్ సెట్టింగ్‌లలో అనుమతించండి.",
    thinking: "పరిశీలిస్తున్నాను...",
    stopResponse: "ఆపండి",
    responseStoppedToast: "సమాధానం ఆపబడింది",
    serverBusyError:
      "సర్వర్ స్పందించడానికి ఎక్కువ సమయం తీసుకుంది. దయచేసి మళ్లీ ప్రయత్నించండి.",
    retry: "మళ్లీ ప్రయత్నించండి",
    errorPrefix: "సమాధానం రాలేదు:",
    contextActiveLabel: "వివరాలు",
    contextAddPrompt: "వయస్సు, అలర్జీలు, మందులు జోడించండి",
    contextClearAction: "మార్చండి",
    contextYearsShort: "సం.",
    contextAllergiesShort: "అలర్జీలు",
    contextConditionsShort: "వ్యాధులు",
    contextMedsShort: "మందులు",
    triageSelfCare: "ఇంటి వద్ద జాగ్రత్తలు",
    triageConsultDoctor: "డాక్టర్‌ను సంప్రదించండి",
    triageUrgentCare: "తక్షణ వైద్య సహాయం అవసరం",
    cardSummary: "అవలోకనం",
    cardOtcTitle: "జెనరిక్ OTC ఎంపికలు",
    cardOtcNote: "ఫార్మసిస్ట్‌తో చర్చించడానికి సాల్ట్ పేరుతో ఇవ్వబడింది.",
    cardNoOtcNote: "వైద్యుని సలహా లేకుండా ఓటీసీ మందులు సూచించబడవు.",
    cardGenericLabel: "జెనరిక్ సాల్ట్",
    cardCautionLabel: "జాగ్రత్త",
    cardSafetyTitle: "భద్రతా తనిఖీలు / ఎప్పుడు వాడకూడదు",
    cardPrecautionsTitle: "జాగ్రత్తలు మరియు ఇంటి సంరక్షణ",
    cardReliefTitle: "ఉపశమనం వచ్చే సమయం",
    cardRedFlagsTitle: "ఈ లక్షణాలు ఉంటే వెంటనే డాక్టర్‌ను కలవండి",
    cardDisclaimer: "విద్యాపరమైన సూచనలు మాత్రమే. మోతాదును డాక్టర్‌తో నిర్ధారించుకోండి.",
    historyTitle: "తెలుగు చరిత్ర",
    historyEmpty: "మీ తెలుగు సంప్రదింపులు ఇక్కడ కనిపిస్తాయి.",
    historyNew: "కొత్త సంప్రదింపు",
    historyDelete: "తొలగించండి",
    historyDeleteConfirm: "నిర్ధారించండి",
    historyCancel: "రద్దు",
    historyClose: "చరిత్ర మూయండి",
    historyMessageCount: (n) => `${n} సందేశాలు`,
    contextTitle: "ఆరోగ్య వివరాలు",
    contextSubtitle: "ప్రతి భద్రతా తనిఖీకి ఈ ఐచ్ఛిక వివరాలు ఉపయోగించబడతాయి.",
    contextLocalNote: "ఈ పరికరంలో మాత్రమే స్థానికంగా సేవ్ అవుతాయి.",
    contextAgeLabel: "వయస్సు (సంవత్సరాలు)",
    contextAgePlaceholder: "ఉదా. 28",
    contextAgeError: "0 నుండి 120 మధ్య సరైన వయస్సు నమోదు చేయండి.",
    contextSexLabel: "లింగం",
    contextSexUnset: "చెప్పడానికి ఇష్టం లేదు",
    contextSexFemale: "స్త్రీ",
    contextSexMale: "పురుషుడు",
    contextSexOther: "ఇతర",
    contextPregnancyLabel: "గర్భం / తల్లిపాలు",
    contextPregnancyOptions: {
      not_applicable: "వర్తించదు",
      none: "కాదు",
      pregnant: "గర్భవతి",
      breastfeeding: "తల్లిపాలు ఇస్తున్నారు",
    },
    contextAllergiesLabel: "తెలిసిన అలర్జీలు",
    contextAllergiesPlaceholder: "ఉదా. ఐబుప్రోఫెన్, పెన్సిలిన్",
    contextConditionsLabel: "ఉన్న ఆరోగ్య సమస్యలు",
    contextConditionsPlaceholder: "ఉదా. ఆస్తమా, షుగర్, బీపీ",
    contextMedsLabel: "ప్రస్తుతం వాడుతున్న మందులు",
    contextMedsPlaceholder: "ఉదా. మెట్‌ఫార్మిన్ 500mg",
    contextNotesLabel: "అదనపు గమనికలు",
    contextNotesPlaceholder: "లివర్/కిడ్నీ సమస్యలు లేదా ఇతర వివరాలు",
    contextAddBtn: "జోడించు",
    contextSaveBtn: "సేవ్ చేయండి",
    contextClearBtn: "అన్నీ క్లియర్ చేయండి",
    contextSavedToast: "ఆరోగ్య వివరాలు సేవ్ అయ్యాయి",
    switchedLanguageToast: "తెలుగుకు మార్చబడింది — కొత్త పేజీ సిద్ధం",
    close: "మూయండి",
    youLabel: "మీరు",
    pranaLabel: "MedShelf",
    quickRepliesHint: "త్వరిత ఎంపికలు",
    speechLocale: "te-IN",
  },
  hi: {
    brand: "MedShelf",
    navConsultation: "परामर्श",
    navHistory: "इतिहास",
    navContext: "स्वास्थ्य जानकारी",
    newChat: "नई चैट",
    autoRead: "ऑटो-रीड",
    autoReadOn: "ऑटो-रीड चालू",
    autoReadOff: "ऑटो-रीड बंद",
    themeLight: "लाइट मोड",
    themeDark: "डार्क मोड",
    accentLabel: "थीम रंग",
    accentNames: {
      teal: "क्लिनिकल टील",
      sapphire: "ओशन ब्लू",
      emerald: "सेज ग्रीन",
      plum: "शांत प्लम",
    },
    listen: "सुनें",
    stopAudio: "रोकें",
    loadingAudio: "ऑडियो तैयार हो रहा है",
    audioError: "अभी ऑडियो तैयार नहीं हो सका। कृपया दोबारा प्रयास करें।",
    copyText: "कॉपी",
    copied: "कॉपी हो गया",
    copySummary: "सारांश कॉपी",
    followUpSimple: "सरल भाषा में",
    followUpHomeCare: "घरेलू उपाय",
    followUpSimplePrompt: "क्या आप इसे और सरल आम भाषा में समझा सकते हैं?",
    followUpHomeCarePrompt:
      "मुझे किन घरेलू देखभाल, खानपान और आराम की सावधानियों पर ध्यान देना चाहिए?",
    zeroEyebrow: "फार्मासिस्ट मार्गदर्शन",
    zeroTitle: "नमस्ते, मैं डॉ. क्लारा हूँ",
    zeroSubtitle: "लक्षण पूछें, दवा स्कैन करें, रिपोर्ट समझें या खुराक ट्रैक करें।",
    medicalNotice: "केवल जानकारी हेतु — यह डॉक्टर की सलाह का विकल्प नहीं है।",
    startersHeading: "त्वरित विषय",
    starterCategories: [
      {
        id: "common",
        label: "सामान्य",
        items: [
          {
            label: "बुखार और जुकाम",
            prompt: "कल से मुझे हल्का बुखार, जुकाम और बदन दर्द है।",
          },
          {
            label: "सूखी खाँसी और गला",
            prompt: "दो दिनों से मुझे सूखी खाँसी और गले में हल्की खराश है।",
          },
          {
            label: "एलर्जी और छींकें",
            prompt:
              "सुबह से लगातार छींकें आ रही हैं और आँखों में खुजली व पानी है।",
          },
          {
            label: "सिरदर्द और थकान",
            prompt: "आज सुबह से सिरदर्द और आँखों में थकान लग रही है।",
          },
        ],
      },
      {
        id: "stomach",
        label: "पेट और दर्द",
        items: [
          {
            label: "एसिडिटी और पेट जलन",
            prompt: "खाना खाने के बाद खट्टी डकारें और पेट में जलन हो रही है।",
          },
          {
            label: "दस्त और ORS",
            prompt: "आज 3 बार पतले दस्त हुए हैं और कमज़ोरी लग रही है। क्या करूँ?",
          },
          {
            label: "कमर या मांसपेशी दर्द",
            prompt: "भारी सामान उठाने के बाद मेरी कमर के निचले हिस्से में दर्द है।",
          },
          {
            label: "त्वचा पर हल्के चकत्ते",
            prompt: "बाहर से आने के बाद हाथ पर हल्की खुजली वाला लाल दाना दिख रहा है।",
          },
        ],
      },
      {
        id: "family",
        label: "परिवार और नींद",
        items: [
          {
            label: "बच्चे का बुखार",
            prompt:
              "मेरे 6 साल के बच्चे को शाम से 100.2°F बुखार और थोड़ी सुस्ती है।",
          },
          {
            label: "पीरियड्स का दर्द",
            prompt: "पीरियड के पहले दिन पेट के निचले हिस्से में काफी दर्द है।",
          },
          {
            label: "नींद न आना",
            prompt: "पिछले एक सप्ताह से मुझे रात में जल्दी नींद नहीं आ रही है।",
          },
          {
            label: "सफर में जी मिचलाना",
            prompt:
              "बस या कार से यात्रा करते समय उल्टी जैसा लगता है। क्या सावधानी रखें?",
          },
        ],
      },
      {
        id: "meds",
        label: "दवा सुरक्षा",
        items: [
          {
            label: "डुप्लीकेट सॉल्ट जाँच",
            prompt:
              "मैंने जुकाम की गोली ली है, क्या अब पैरासिटामोल लेना सुरक्षित है?",
          },
          {
            label: "बीपी और जुकाम की दवा",
            prompt:
              "मुझे हाई ब्लड प्रेशर है — जुकाम की किन दवाओं से बचना चाहिए?",
          },
          {
            label: "डायबिटीज और कफ सिरप",
            prompt:
              "मधुमेह के रोगी को कफ सिरप लेते समय किन बातों का ध्यान रखना चाहिए?",
          },
          {
            label: "खाने से पहले या बाद?",
            prompt:
              "कुछ दवाएँ खाली पेट के बजाय खाना खाने के बाद क्यों लेनी होती हैं?",
          },
        ],
      },
    ],
    composerPlaceholder: "लक्षण या सवाल लिखें...",
    composerHint: "भेजने को Enter · नई लाइन Shift+Enter",
    send: "भेजें",
    micStart: "बोलें",
    micStop: "रोकें",
    micListening: "सुन रहा हूँ...",
    micTranscribing: "आवाज़ को टेक्स्ट में बदल रहा हूँ...",
    micError:
      "आवाज़ रिकॉर्ड नहीं हो सकी। कृपया टाइप करें या दोबारा प्रयास करें।",
    micDenied:
      "माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र सेटिंग में इसे चालू करें।",
    thinking: "जाँच हो रही है...",
    stopResponse: "रोकें",
    responseStoppedToast: "जवाब रोका गया",
    serverBusyError:
      "सर्वर व्यस्त है। कृपया थोड़ी देर बाद दोबारा प्रयास करें।",
    retry: "दोबारा प्रयास करें",
    errorPrefix: "जवाब नहीं मिला:",
    contextActiveLabel: "प्रोफ़ाइल",
    contextAddPrompt: "उम्र, एलर्जी या दवाएँ जोड़ें",
    contextClearAction: "बदलें",
    contextYearsShort: "वर्ष",
    contextAllergiesShort: "एलर्जी",
    contextConditionsShort: "बीमारियाँ",
    contextMedsShort: "दवाएँ",
    triageSelfCare: "घरेलू देखभाल मार्गदर्शन",
    triageConsultDoctor: "डॉक्टर से मिलें",
    triageUrgentCare: "तुरंत चिकित्सकीय सहायता लें",
    cardSummary: "प्राथमिक आकलन",
    cardOtcTitle: "जेनेरिक OTC विकल्प",
    cardOtcNote: "फार्मासिस्ट से चर्चा के लिए जेनेरिक सॉल्ट नाम दिए गए हैं।",
    cardNoOtcNote:
      "बिना डॉक्टर की जांच के कोई भी ओवर-द-काउंटर दवा अनुशंसित नहीं है।",
    cardGenericLabel: "जेनेरिक सॉल्ट",
    cardCautionLabel: "सावधानी",
    cardSafetyTitle: "सुरक्षा जाँच और कब न लें",
    cardPrecautionsTitle: "सावधानियाँ और घरेलू देखभाल",
    cardReliefTitle: "राहत का अनुमानित समय",
    cardRedFlagsTitle: "तुरंत डॉक्टर को दिखाएँ यदि",
    cardDisclaimer: "केवल जानकारी हेतु। खुराक की पुष्टि डॉक्टर या फार्मासिस्ट से करें।",
    historyTitle: "हिन्दी इतिहास",
    historyEmpty: "आपके हिन्दी परामर्श यहाँ दिखाई देंगे।",
    historyNew: "नया परामर्श",
    historyDelete: "हटाएँ",
    historyDeleteConfirm: "हटाने की पुष्टि करें",
    historyCancel: "रद्द करें",
    historyClose: "इतिहास बंद करें",
    historyMessageCount: (n) => `${n} संदेश`,
    contextTitle: "स्वास्थ्य जानकारी",
    contextSubtitle: "हर सुरक्षा जाँच में लागू होने वाली वैकल्पिक जानकारी।",
    contextLocalNote: "यह केवल इसी डिवाइस पर सेव होती है।",
    contextAgeLabel: "उम्र (वर्ष)",
    contextAgePlaceholder: "जैसे 28",
    contextAgeError: "0 से 120 के बीच सही उम्र लिखें।",
    contextSexLabel: "लिंग",
    contextSexUnset: "बताना नहीं चाहते",
    contextSexFemale: "महिला",
    contextSexMale: "पुरुष",
    contextSexOther: "अन्य",
    contextPregnancyLabel: "गर्भावस्था / स्तनपान",
    contextPregnancyOptions: {
      not_applicable: "लागू नहीं",
      none: "नहीं",
      pregnant: "गर्भवती",
      breastfeeding: "स्तनपान करा रही हैं",
    },
    contextAllergiesLabel: "ज्ञात एलर्जी",
    contextAllergiesPlaceholder: "जैसे इबुप्रोफेन, पेनिसिलिन",
    contextConditionsLabel: "पुरानी स्वास्थ्य समस्याएँ",
    contextConditionsPlaceholder: "जैसे अस्थमा, मधुमेह, हाई बीपी",
    contextMedsLabel: "वर्तमान दवाएँ",
    contextMedsPlaceholder: "जैसे मेटफॉर्मिन 500mg",
    contextNotesLabel: "अतिरिक्त जानकारी",
    contextNotesPlaceholder: "लिवर/किडनी समस्या या कोई अन्य जानकारी",
    contextAddBtn: "जोड़ें",
    contextSaveBtn: "जानकारी सेव करें",
    contextClearBtn: "सब साफ करें",
    contextSavedToast: "स्वास्थ्य जानकारी सेव हुई",
    switchedLanguageToast: "हिन्दी में बदला गया — नया पेज तैयार है",
    close: "बंद करें",
    youLabel: "आप",
    pranaLabel: "MedShelf",
    quickRepliesHint: "त्वरित उत्तर",
    speechLocale: "hi-IN",
  },
};
