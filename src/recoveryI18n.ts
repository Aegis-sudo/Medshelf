import type { FeelingLevel, Language } from "./types";

export interface RecoveryStrings {
  navRecovery: string;
  startFromCard: string;
  trackingActiveLabel: string;
  pageEyebrow: string;
  pageTitle: string;
  pageSubtitle: string;
  startCardTitle: string;
  startPlaceholder: string;
  startButton: string;
  startHint: string;
  statusActive: string;
  statusPaused: string;
  statusCompleted: string;
  statusRecovered: string;
  checkInsProgress: (done: number, max: number) => string;
  nextCheckInLabel: string;
  checkInDueNow: string;
  quietPausedNote: string;
  cycleEndsIn: string;
  autoStopNote: string;
  checkInNow: string;
  testPopup: string;
  pauseCycle: string;
  resumeCycle: string;
  markRecovered: string;
  endAndSummarize: string;
  deleteCycle: string;
  deleteConfirm: string;
  cancel: string;
  timelineTitle: string;
  timelineSlot: (n: number) => string;
  feelingLabels: Record<FeelingLevel, string>;
  notificationsTitle: string;
  notificationsEnabled: string;
  notificationsEnable: string;
  notificationsBlocked: string;
  notificationsUnsupported: string;
  notificationsHint: string;
  quietHoursTitle: string;
  quietHoursToggle: string;
  quietFrom: string;
  quietTo: string;
  quietHint: string;
  reminderBannerTitle: (condition: string) => string;
  reminderBannerSub: (slot: number, max: number) => string;
  reminderOpenBtn: string;
  reminderDismissBtn: string;
  modalTitle: string;
  modalSub: (slot: number, max: number, condition: string) => string;
  modalFeelingLabel: string;
  modalTempLabel: string;
  modalTempPlaceholder: string;
  modalNewSymptomsLabel: string;
  modalNewSymptomsPlaceholder: string;
  modalSymptomQuickAdds: string[];
  modalDoseLabel: string;
  modalNotesLabel: string;
  modalNotesPlaceholder: string;
  modalSubmit: string;
  modalSubmitting: string;
  modalFeedbackTitle: string;
  modalDone: string;
  logsTitle: string;
  logsEmpty: string;
  tempLabel: string;
  newSymptomsLabel: string;
  doseFollowedLabel: string;
  trendTitle: string;
  summaryTitle: string;
  summaryGenerateBtn: string;
  summaryGenerating: string;
  summaryTrendLabel: string;
  summaryObservationsLabel: string;
  summaryNextStepLabel: string;
  summaryDoctorBriefLabel: string;
  summaryDoctorBriefHint: string;
  copyBrief: string;
  copied: string;
  printSummary: string;
  pastCyclesTitle: string;
  cycleStartedToast: string;
  testTriggeredToast: string;
  cycleCompletedToast: string;
  notificationBody: (condition: string) => string;
}

export const RECOVERY_COPY: Record<Language, RecoveryStrings> = {
  en: {
    navRecovery: "Recovery",
    startFromCard: "Track 48-hr recovery",
    trackingActiveLabel: "Tracking active",
    pageEyebrow: "48-hour closed-loop care",
    pageTitle: "Recovery tracker",
    pageSubtitle: "6-hour check-ins for 48 hours with a doctor summary.",
    startCardTitle: "Start a new 48-hour check-in cycle",
    startPlaceholder: "Condition to track (e.g., Mild fever and cold)",
    startButton: "Start 48-hr tracking",
    startHint: "8 check-ins total · 1 every 6 hours · Auto-stops after 48 hours",
    statusActive: "Active",
    statusPaused: "Paused",
    statusCompleted: "Completed (48 hrs)",
    statusRecovered: "Recovered",
    checkInsProgress: (done, max) => `${done} / ${max} check-ins`,
    nextCheckInLabel: "Next check-in in",
    checkInDueNow: "Check-in due now",
    quietPausedNote: "Quiet hours active — reminders paused until morning",
    cycleEndsIn: "Auto-stops in",
    autoStopNote: "Automatically stops after 48 hours or 8 check-ins",
    checkInNow: "Check in now",
    testPopup: "Test check-in popup",
    pauseCycle: "Pause",
    resumeCycle: "Resume",
    markRecovered: "I feel recovered",
    endAndSummarize: "End & summarize",
    deleteCycle: "Delete",
    deleteConfirm: "Confirm delete",
    cancel: "Cancel",
    timelineTitle: "8-checkpoint recovery timeline",
    timelineSlot: (n) => `#${n}`,
    feelingLabels: {
      better: "Better",
      same: "Same",
      worse: "Worse",
    },
    notificationsTitle: "Mobile & browser alerts",
    notificationsEnabled: "Browser alerts enabled",
    notificationsEnable: "Enable browser alerts",
    notificationsBlocked: "Blocked in browser settings (in-app alerts active)",
    notificationsUnsupported: "In-app check-in alerts active",
    notificationsHint: "In-app banners show while MedShelf is open.",
    quietHoursTitle: "Quiet hours",
    quietHoursToggle: "Pause alerts overnight",
    quietFrom: "From",
    quietTo: "Until",
    quietHint: "Due reminders during quiet hours shift gently to morning.",
    reminderBannerTitle: (c) => `How are you feeling now? (${c})`,
    reminderBannerSub: (slot, max) => `Check-in #${slot} of ${max} is ready`,
    reminderOpenBtn: "Check in",
    reminderDismissBtn: "Later",
    modalTitle: "How are you feeling now?",
    modalSub: (slot, max, c) => `Check-in #${slot} of ${max} · ${c}`,
    modalFeelingLabel: "Overall feeling",
    modalTempLabel: "Temperature (optional)",
    modalTempPlaceholder: "e.g. 99.4",
    modalNewSymptomsLabel: "Any new symptoms? (optional)",
    modalNewSymptomsPlaceholder: "e.g., dry cough, rash, dizziness",
    modalSymptomQuickAdds: ["Cough", "Sore throat", "Rash", "Nausea", "Dizziness"],
    modalDoseLabel: "Followed rest, hydration, or OTC label precautions",
    modalNotesLabel: "Notes for MedShelf (optional)",
    modalNotesPlaceholder: "Anything that changed since the last check-in",
    modalSubmit: "Save check-in & get guidance",
    modalSubmitting: "Updating guidance...",
    modalFeedbackTitle: "MedShelf follow-up guidance",
    modalDone: "Done",
    logsTitle: "Check-in history",
    logsEmpty:
      "Your first check-in will appear here once you complete it or tap Check in now.",
    tempLabel: "Temp",
    newSymptomsLabel: "New symptoms",
    doseFollowedLabel: "Precautions followed",
    trendTitle: "Temperature trend",
    summaryTitle: "Doctor-ready recovery summary",
    summaryGenerateBtn: "Generate summary",
    summaryGenerating: "Preparing doctor-ready summary...",
    summaryTrendLabel: "Overall trend",
    summaryObservationsLabel: "Key observations",
    summaryNextStepLabel: "Recommended next step",
    summaryDoctorBriefLabel: "Doctor brief (English)",
    summaryDoctorBriefHint:
      "Ready to show directly to a licensed doctor or pharmacist.",
    copyBrief: "Copy brief",
    copied: "Copied",
    printSummary: "Print",
    pastCyclesTitle: "Previous cycles",
    cycleStartedToast: "48-hour recovery tracker started",
    testTriggeredToast: "Test 6-hour check-in triggered",
    cycleCompletedToast: "Recovery cycle finished — summary ready",
    notificationBody: (c) =>
      `How are you feeling now? Time for your 6-hour check-in for ${c}.`,
  },
  te: {
    navRecovery: "రికవరీ",
    startFromCard: "48 గం. రికవరీ ట్రాక్ చేయండి",
    trackingActiveLabel: "ట్రాకింగ్ నడుస్తోంది",
    pageEyebrow: "48-గంటల నిరంతర సంరక్షణ",
    pageTitle: "రికవరీ ట్రాకర్",
    pageSubtitle: "48 గంటల పాటు ప్రతి 6 గంటలకు చెక్-ఇన్.",
    startCardTitle: "కొత్త 48-గంటల చెక్-ఇన్ ప్రారంభించండి",
    startPlaceholder: "ట్రాక్ చేయాల్సిన సమస్య (ఉదా. జ్వరం మరియు జలుబు)",
    startButton: "ట్రాకింగ్ ప్రారంభించండి",
    startHint: "మొత్తం 8 చెక్-ఇన్లు · ప్రతి 6 గం. · 48 గం. తర్వాత ఆటో-స్టాప్",
    statusActive: "యాక్టివ్",
    statusPaused: "విరామంలో",
    statusCompleted: "పూర్తయింది (48 గం.)",
    statusRecovered: "కోలుకున్నారు",
    checkInsProgress: (done, max) => `${done} / ${max} చెక్-ఇన్లు`,
    nextCheckInLabel: "తదుపరి చెక్-ఇన్",
    checkInDueNow: "ఇప్పుడు చెక్-ఇన్ సమయం",
    quietPausedNote: "నిశ్శబ్ద సమయం — ఉదయం వరకు అలర్ట్‌లు ఆపబడ్డాయి",
    cycleEndsIn: "ఆటో-స్టాప్",
    autoStopNote: "48 గంటలు లేదా 8 చెక్-ఇన్ల తర్వాత ఆటోమేటిక్‌గా ఆగిపోతుంది",
    checkInNow: "ఇప్పుడే చెక్-ఇన్",
    testPopup: "టెస్ట్ పాపప్ చూడు",
    pauseCycle: "పాజ్ చేయండి",
    resumeCycle: "కొనసాగించండి",
    markRecovered: "నేను కోలుకున్నాను",
    endAndSummarize: "ముగించి సారాంశం చూడు",
    deleteCycle: "తొలగించండి",
    deleteConfirm: "నిర్ధారించండి",
    cancel: "రద్దు",
    timelineTitle: "8-దశల రికవరీ టైమ్‌లైన్",
    timelineSlot: (n) => `#${n}`,
    feelingLabels: {
      better: "మెరుగ్గా ఉంది",
      same: "అదే విధంగా",
      worse: "ఇంకా ఎక్కువ",
    },
    notificationsTitle: "మొబైల్ & బ్రౌజర్ అలర్ట్‌లు",
    notificationsEnabled: "బ్రౌజర్ అలర్ట్‌లు ఆన్ అయ్యాయి",
    notificationsEnable: "బ్రౌజర్ అలర్ట్‌లు ఆన్ చేయండి",
    notificationsBlocked: "బ్రౌజర్‌లో బ్లాక్ చేయబడింది (యాప్ అలర్ట్‌లు ఆన్)",
    notificationsUnsupported: "యాప్ లోపల అలర్ట్‌లు యాక్టివ్",
    notificationsHint: "యాప్ తెరిచి ఉన్నప్పుడు బ్యానర్ కనిపిస్తుంది.",
    quietHoursTitle: "నిశ్శబ్ద సమయం",
    quietHoursToggle: "రాత్రి అలర్ట్‌లను ఆపండి",
    quietFrom: "నుండి",
    quietTo: "వరకు",
    quietHint: "రాత్రి సమయం అలర్ట్‌లు ఉదయానికి మార్చబడతాయి.",
    reminderBannerTitle: (c) => `ఇప్పుడు మీరు ఎలా ఫీల్ అవుతున్నారు? (${c})`,
    reminderBannerSub: (slot, max) => `చెక్-ఇన్ #${slot} / ${max} సిద్ధంగా ఉంది`,
    reminderOpenBtn: "చెక్-ఇన్",
    reminderDismissBtn: "తర్వాత",
    modalTitle: "ఇప్పుడు మీరు ఎలా ఫీల్ అవుతున్నారు?",
    modalSub: (slot, max, c) => `చెక్-ఇన్ #${slot} / ${max} · ${c}`,
    modalFeelingLabel: "మొత్తం పరిస్థితి",
    modalTempLabel: "ఉష్ణోగ్రత (ఐచ్ఛికం)",
    modalTempPlaceholder: "ఉదా. 99.4",
    modalNewSymptomsLabel: "కొత్త లక్షణాలు ఏమైనా ఉన్నాయా?",
    modalNewSymptomsPlaceholder: "ఉదా. దగ్గు, గొంతు నొప్పి, దద్దుర్లు",
    modalSymptomQuickAdds: ["దగ్గు", "గొంతు నొప్పి", "దద్దుర్లు", "వికారం", "తలతిరగడం"],
    modalDoseLabel: "విశ్రాంతి, నీరు లేదా సూచించిన జాగ్రత్తలు పాటించాను",
    modalNotesLabel: "గమనికలు (ఐచ్ఛికం)",
    modalNotesPlaceholder: "చివరి చెక్-ఇన్ నుండి మారిన విషయాలు",
    modalSubmit: "సేవ్ చేసి సలహా పొందండి",
    modalSubmitting: "సలహా సిద్ధమవుతోంది...",
    modalFeedbackTitle: "MedShelf తదుపరి మార్గదర్శనం",
    modalDone: "పూర్తయింది",
    logsTitle: "చెక్-ఇన్ చరిత్ర",
    logsEmpty: "మీ మొదటి చెక్-ఇన్ పూర్తి చేయగానే ఇక్కడ కనిపిస్తుంది.",
    tempLabel: "జ్వరం",
    newSymptomsLabel: "కొత్త లక్షణాలు",
    doseFollowedLabel: "జాగ్రత్తలు పాటించారు",
    trendTitle: "ఉష్ణోగ్రత ట్రెండ్",
    summaryTitle: "డాక్టర్ కోసం రికవరీ సారాంశం",
    summaryGenerateBtn: "సారాంశం రూపొందించు",
    summaryGenerating: "సారాంశం సిద్ధమవుతోంది...",
    summaryTrendLabel: "మొత్తం మార్పు",
    summaryObservationsLabel: "ముఖ్య గమనికలు",
    summaryNextStepLabel: "తదుపరి సూచన",
    summaryDoctorBriefLabel: "డాక్టర్ బ్రీఫ్ (English)",
    summaryDoctorBriefHint: "డాక్టర్ లేదా ఫార్మసిస్ట్‌కు నేరుగా చూపించడానికి సిద్ధంగా ఉంది.",
    copyBrief: "కాపీ చేయండి",
    copied: "కాపీ అయింది",
    printSummary: "ప్రింట్",
    pastCyclesTitle: "మునుపటి సైకిల్స్",
    cycleStartedToast: "48-గంటల రికవరీ ట్రాకర్ ప్రారంభమైంది",
    testTriggeredToast: "టెస్ట్ చెక్-ఇన్ అలర్ట్ చూపబడింది",
    cycleCompletedToast: "రికవరీ సైకిల్ పూర్తయింది — సారాంశం సిద్ధం",
    notificationBody: (c) =>
      `ఇప్పుడు మీరు ఎలా ఫీల్ అవుతున్నారు? ${c} కోసం 6-గంటల చెక్-ఇన్ సమయం.`,
  },
  hi: {
    navRecovery: "रिकवरी",
    startFromCard: "48-घंटे रिकवरी ट्रैक करें",
    trackingActiveLabel: "ट्रैकिंग चालू है",
    pageEyebrow: "48-घंटे की निरंतर देखभाल",
    pageTitle: "रिकवरी ट्रैकर",
    pageSubtitle: "48 घंटे तक हर 6 घंटे में चेक-इन।",
    startCardTitle: "नया 48-घंटे का चेक-इन शुरू करें",
    startPlaceholder: "ट्रैक करने की समस्या (जैसे हल्का बुखार और जुकाम)",
    startButton: "ट्रैकिंग शुरू करें",
    startHint: "कुल 8 चेक-इन · हर 6 घंटे में 1 · 48 घंटे बाद ऑटो-स्टॉप",
    statusActive: "सक्रिय",
    statusPaused: "रुका हुआ",
    statusCompleted: "पूर्ण (48 घंटे)",
    statusRecovered: "ठीक हो गए",
    checkInsProgress: (done, max) => `${done} / ${max} चेक-इन`,
    nextCheckInLabel: "अगला चेक-इन",
    checkInDueNow: "चेक-इन का समय है",
    quietPausedNote: "शांत समय सक्रिय — सुबह तक अलर्ट रुके हैं",
    cycleEndsIn: "ऑटो-स्टॉप",
    autoStopNote: "48 घंटे या 8 चेक-इन के बाद अपने आप रुक जाता है",
    checkInNow: "अभी चेक-इन करें",
    testPopup: "टेस्ट पॉपअप देखें",
    pauseCycle: "रोकें",
    resumeCycle: "फिर से चालू करें",
    markRecovered: "मैं ठीक महसूस कर रहा हूँ",
    endAndSummarize: "समाप्त कर सारांश देखें",
    deleteCycle: "हटाएँ",
    deleteConfirm: "हटाने की पुष्टि करें",
    cancel: "रद्द करें",
    timelineTitle: "8-चेकपॉइंट रिकवरी टाइमलाइन",
    timelineSlot: (n) => `#${n}`,
    feelingLabels: {
      better: "बेहतर",
      same: "वैसा ही",
      worse: "ज़्यादा खराब",
    },
    notificationsTitle: "मोबाइल और ब्राउज़र अलर्ट",
    notificationsEnabled: "ब्राउज़र अलर्ट चालू हैं",
    notificationsEnable: "ब्राउज़र अलर्ट चालू करें",
    notificationsBlocked: "ब्राउज़र में बंद है (इन-ऐप अलर्ट चालू)",
    notificationsUnsupported: "इन-ऐप अलर्ट सक्रिय हैं",
    notificationsHint: "ऐप खुले रहने पर बैनर दिखता है।",
    quietHoursTitle: "शांत समय (Quiet hours)",
    quietHoursToggle: "रात में अलर्ट बंद रखें",
    quietFrom: "से",
    quietTo: "तक",
    quietHint: "रात के समय आने वाले अलर्ट सुबह को दिखाए जाते हैं।",
    reminderBannerTitle: (c) => `अब आप कैसा महसूस कर रहे हैं? (${c})`,
    reminderBannerSub: (slot, max) => `चेक-इन #${slot} / ${max} तैयार है`,
    reminderOpenBtn: "चेक-इन करें",
    reminderDismissBtn: "बाद में",
    modalTitle: "अब आप कैसा महसूस कर रहे हैं?",
    modalSub: (slot, max, c) => `चेक-इन #${slot} / ${max} · ${c}`,
    modalFeelingLabel: "कुल मिलाकर कैसा लग रहा है",
    modalTempLabel: "तापमान (वैकल्पिक)",
    modalTempPlaceholder: "जैसे 99.4",
    modalNewSymptomsLabel: "कोई नए लक्षण? (वैकल्पिक)",
    modalNewSymptomsPlaceholder: "जैसे खाँसी, दाने, चक्कर",
    modalSymptomQuickAdds: ["खाँसी", "गले में खराश", "दाने", "जी मिचलाना", "चक्कर"],
    modalDoseLabel: "आराम, पानी या लेबल सावधानियों का पालन किया",
    modalNotesLabel: "MedShelf के लिए नोट (वैकल्पिक)",
    modalNotesPlaceholder: "पिछले चेक-इन के बाद जो बदला हो",
    modalSubmit: "सेव करें और सलाह लें",
    modalSubmitting: "सलाह तैयार हो रही है...",
    modalFeedbackTitle: "MedShelf अनुवर्ती मार्गदर्शन",
    modalDone: "हो गया",
    logsTitle: "चेक-इन इतिहास",
    logsEmpty: "पहला चेक-इन पूरा करते ही वह यहाँ दिखाई देगा।",
    tempLabel: "तापमान",
    newSymptomsLabel: "नए लक्षण",
    doseFollowedLabel: "सावधानियाँ अपनाईं",
    trendTitle: "तापमान ट्रेंड",
    summaryTitle: "डॉक्टर के लिए रिकवरी सारांश",
    summaryGenerateBtn: "सारांश बनाएँ",
    summaryGenerating: "सारांश तैयार हो रहा है...",
    summaryTrendLabel: "कुल स्थिति",
    summaryObservationsLabel: "मुख्य बातें",
    summaryNextStepLabel: "अगला सुझाव",
    summaryDoctorBriefLabel: "डॉक्टर ब्रीफ (English)",
    summaryDoctorBriefHint:
      "सीधे किसी डॉक्टर या फार्मासिस्ट को दिखाने के लिए तैयार।",
    copyBrief: "कॉपी करें",
    copied: "कॉपी हो गया",
    printSummary: "प्रिंट",
    pastCyclesTitle: "पिछले चक्र",
    cycleStartedToast: "48-घंटे का रिकवरी ट्रैकर शुरू हुआ",
    testTriggeredToast: "टेस्ट चेक-इन पॉपअप चालू किया गया",
    cycleCompletedToast: "रिकवरी चक्र पूरा हुआ — सारांश तैयार",
    notificationBody: (c) =>
      `अब आप कैसा महसूस कर रहे हैं? ${c} के लिए 6-घंटे का चेक-इन।`,
  },
};
