import type { Language, MedicationMealTiming, MedicationSlot } from "./types";

export interface MedsStrings {
  navMeds: string;
  pageEyebrow: string;
  pageTitle: string;
  pageSubtitle: string;
  statDue: string;
  statTaken: string;
  statRefill: string;
  addMedBtn: string;
  editMedTitle: string;
  addMedTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  dosageLabel: string;
  dosagePlaceholder: string;
  slotsLabel: string;
  slotLabels: Record<MedicationSlot, string>;
  mealTimingLabel: string;
  mealTimingLabels: Record<MedicationMealTiming, string>;
  remainingLabel: string;
  remainingPlaceholder: string;
  refillAtLabel: string;
  notesLabel: string;
  notesPlaceholder: string;
  saveBtn: string;
  updateBtn: string;
  cancelBtn: string;
  allergyAlertTitle: string;
  allergyAlertBody: (allergen: string) => string;
  todayScheduleTitle: string;
  allTakenBanner: string;
  emptyScheduleTitle: string;
  emptyScheduleBody: string;
  dueNowBadge: string;
  takenBadge: string;
  skippedBadge: string;
  markTaken: string;
  markSkipped: string;
  undoBtn: string;
  allMedsTitle: string;
  activeLabel: string;
  pausedLabel: string;
  pauseBtn: string;
  resumeBtn: string;
  editBtn: string;
  deleteBtn: string;
  confirmDeleteBtn: string;
  pillsLeft: (count: number) => string;
  lowStockLabel: string;
  outOfStockLabel: string;
  refillBtn: (amount: number) => string;
  last7DaysLabel: string;
  remindersTitle: string;
  remindersHint: string;
  testReminderBtn: string;
  reminderBannerTitle: (name: string, dosage: string) => string;
  reminderBannerSub: (slotLabel: string, time: string, mealLabel: string) => string;
  reminderTakeNow: string;
  reminderLater: string;
  quietPausedNote: string;
  notificationBody: (name: string, dosage: string, mealLabel: string) => string;
  addedToast: string;
  updatedToast: string;
  deletedToast: string;
  refilledToast: (name: string, count: number) => string;
  testTriggeredToast: string;
  doseTakenToast: (name: string) => string;
  nameRequired: string;
  slotRequired: string;
}

export const MEDS_COPY: Record<Language, MedsStrings> = {
  en: {
    navMeds: "Meds",
    pageEyebrow: "Daily medication tracker",
    pageTitle: "Medication schedule",
    pageSubtitle: "Daily doses, gentle reminders, and refill alerts.",
    statDue: "Due now",
    statTaken: "Taken today",
    statRefill: "Low stock",
    addMedBtn: "Add medication",
    editMedTitle: "Edit medication",
    addMedTitle: "Add a daily medication",
    nameLabel: "Medicine name",
    namePlaceholder: "e.g., Vitamin D3, Metformin, Paracetamol",
    dosageLabel: "Dosage (optional)",
    dosagePlaceholder: "e.g., 500 mg, 1 tablet, 5 ml",
    slotsLabel: "Daily times",
    slotLabels: {
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening",
      night: "Night",
    },
    mealTimingLabel: "When to take",
    mealTimingLabels: {
      before_food: "Before food",
      after_food: "After food",
      with_food: "With food",
      anytime: "Anytime",
    },
    remainingLabel: "Pills on hand (optional)",
    remainingPlaceholder: "e.g., 30",
    refillAtLabel: "Refill warning at",
    notesLabel: "Notes (optional)",
    notesPlaceholder: "e.g., Take with a full glass of water",
    saveBtn: "Save schedule",
    updateBtn: "Save changes",
    cancelBtn: "Cancel",
    allergyAlertTitle: "Allergy check notice",
    allergyAlertBody: (allergen) =>
      `Matches "${allergen}" listed in this profile's allergies. Confirm with your doctor or pharmacist before taking.`,
    todayScheduleTitle: "Today's doses",
    allTakenBanner: "All scheduled doses for today are logged.",
    emptyScheduleTitle: "No medications scheduled yet",
    emptyScheduleBody:
      "Add your daily tablets or supplements to track morning-to-night doses and get refill reminders.",
    dueNowBadge: "Due now",
    takenBadge: "Taken",
    skippedBadge: "Skipped",
    markTaken: "Take",
    markSkipped: "Skip",
    undoBtn: "Undo",
    allMedsTitle: "Your medications",
    activeLabel: "Active",
    pausedLabel: "Paused",
    pauseBtn: "Pause",
    resumeBtn: "Resume",
    editBtn: "Edit",
    deleteBtn: "Delete",
    confirmDeleteBtn: "Confirm",
    pillsLeft: (count) => `${count} left`,
    lowStockLabel: "Low stock — refill soon",
    outOfStockLabel: "Out of pills — refill now",
    refillBtn: (amount) => `+${amount} refill`,
    last7DaysLabel: "Last 7 days",
    remindersTitle: "Dose reminders",
    remindersHint: "Respects quiet hours.",
    testReminderBtn: "Test reminder",
    reminderBannerTitle: (name, dosage) =>
      `Time for ${name}${dosage ? ` (${dosage})` : ""}`,
    reminderBannerSub: (slotLabel, time, mealLabel) =>
      `${slotLabel} · ${time} · ${mealLabel}`,
    reminderTakeNow: "Mark taken",
    reminderLater: "Later",
    quietPausedNote: "Quiet hours active — reminders paused until morning",
    notificationBody: (name, dosage, mealLabel) =>
      `Time to take ${name}${dosage ? ` (${dosage})` : ""} — ${mealLabel}.`,
    addedToast: "Medication schedule added",
    updatedToast: "Medication schedule updated",
    deletedToast: "Medication removed",
    refilledToast: (name, count) => `${name} updated to ${count} pills`,
    testTriggeredToast: "Test dose reminder triggered",
    doseTakenToast: (name) => `${name} marked taken`,
    nameRequired: "Please enter a medicine name.",
    slotRequired: "Pick at least one time of day.",
  },
  te: {
    navMeds: "మందులు",
    pageEyebrow: "రోజువారీ మందుల ట్రాకర్",
    pageTitle: "మందుల షెడ్యూల్",
    pageSubtitle: "రోజువారీ మోతాదులు, రిమైండర్లు, రీఫిల్ అలర్ట్‌లు.",
    statDue: "ఇప్పుడు వేసుకోవాల్సినవి",
    statTaken: "ఈరోజు తీసుకున్నవి",
    statRefill: "తక్కువగా ఉన్నవి",
    addMedBtn: "మందు జోడించు",
    editMedTitle: "మందును సవరించండి",
    addMedTitle: "కొత్త రోజువారీ మందును జోడించండి",
    nameLabel: "మందు పేరు",
    namePlaceholder: "ఉదా., విటమిన్ D3, మెట్‌ఫార్మిన్, పారాసెటమాల్",
    dosageLabel: "మోతాదు (ఐచ్ఛికం)",
    dosagePlaceholder: "ఉదా., 500 mg, 1 టాబ్లెట్, 5 ml",
    slotsLabel: "రోజువారీ సమయాలు",
    slotLabels: {
      morning: "ఉదయం",
      afternoon: "మధ్యాహ్నం",
      evening: "సాయంత్రం",
      night: "రాత్రి",
    },
    mealTimingLabel: "ఎప్పుడు తీసుకోవాలి",
    mealTimingLabels: {
      before_food: "భోజనానికి ముందు",
      after_food: "భోజనం తర్వాత",
      with_food: "భోజనంతో పాటు",
      anytime: "ఎప్పుడైనా",
    },
    remainingLabel: "మిగిలిన మాత్రలు (ఐచ్ఛికం)",
    remainingPlaceholder: "ఉదా., 30",
    refillAtLabel: "రీఫిల్ అలర్ట్ సంఖ్య",
    notesLabel: "గమనికలు (ఐచ్ఛికం)",
    notesPlaceholder: "ఉదా., ఒక గ్లాసు నీటితో తీసుకోండి",
    saveBtn: "షెడ్యూల్ సేవ్ చేయండి",
    updateBtn: "మార్పులను సేవ్ చేయండి",
    cancelBtn: "రద్దు",
    allergyAlertTitle: "అలర్జీ జాగ్రత్త సూచన",
    allergyAlertBody: (allergen) =>
      `ఈ ప్రొఫైల్ అలర్జీలలో ఉన్న "${allergen}" తో సరిపోలుతోంది. తీసుకునే ముందు డాక్టర్ లేదా ఫార్మసిస్ట్‌ను సంప్రదించండి.`,
    todayScheduleTitle: "ఈరోజు మోతాదులు",
    allTakenBanner: "ఈరోజు వేసుకోవాల్సిన అన్ని మందులు నమోదయ్యాయి.",
    emptyScheduleTitle: "ఇంకా మందుల షెడ్యూల్ లేదు",
    emptyScheduleBody:
      "ఉదయం నుండి రాత్రి వరకు మోతాదులను ట్రాక్ చేయడానికి మరియు రీఫిల్ అలర్ట్‌ల కోసం మీ మందులను జోడించండి.",
    dueNowBadge: "సమయం అయింది",
    takenBadge: "తీసుకున్నారు",
    skippedBadge: "వదిలేశారు",
    markTaken: "తీసుకున్నాను",
    markSkipped: "స్కిప్",
    undoBtn: "వెనక్కి",
    allMedsTitle: "మీ మందులు",
    activeLabel: "యాక్టివ్",
    pausedLabel: "ఆపబడింది",
    pauseBtn: "పాజ్",
    resumeBtn: "కొనసాగించు",
    editBtn: "సవరించు",
    deleteBtn: "తొలగించు",
    confirmDeleteBtn: "నిర్ధారించు",
    pillsLeft: (count) => `${count} మిగిలాయి`,
    lowStockLabel: "తక్కువగా ఉన్నాయి — త్వరలో తెప్పించండి",
    outOfStockLabel: "మాత్రలు అయిపోయాయి — రీఫిల్ చేయండి",
    refillBtn: (amount) => `+${amount} రీఫిల్`,
    last7DaysLabel: "గత 7 రోజులు",
    remindersTitle: "మందుల రిమైండర్లు",
    remindersHint: "నిశ్శబ్ద సమయాన్ని పాటిస్తుంది.",
    testReminderBtn: "టెస్ట్ రిమైండర్",
    reminderBannerTitle: (name, dosage) =>
      `${name}${dosage ? ` (${dosage})` : ""} వేసుకునే సమయం`,
    reminderBannerSub: (slotLabel, time, mealLabel) =>
      `${slotLabel} · ${time} · ${mealLabel}`,
    reminderTakeNow: "తీసుకున్నాను",
    reminderLater: "తర్వాత",
    quietPausedNote: "నిశ్శబ్ద సమయం — ఉదయం వరకు అలర్ట్‌లు ఆపబడ్డాయి",
    notificationBody: (name, dosage, mealLabel) =>
      `${name}${dosage ? ` (${dosage})` : ""} తీసుకునే సమయం — ${mealLabel}.`,
    addedToast: "మందుల షెడ్యూల్ జోడించబడింది",
    updatedToast: "మందుల షెడ్యూల్ అప్‌డేట్ చేయబడింది",
    deletedToast: "మందు తొలగించబడింది",
    refilledToast: (name, count) => `${name} స్టాక్ ${count} కి అప్‌డేట్ అయింది`,
    testTriggeredToast: "టెస్ట్ మందుల రిమైండర్ చూపబడింది",
    doseTakenToast: (name) => `${name} తీసుకున్నట్లు నమోదైంది`,
    nameRequired: "దయచేసి మందు పేరును నమోదు చేయండి.",
    slotRequired: "కనీసం ఒక సమయాన్ని ఎంచుకోండి.",
  },
  hi: {
    navMeds: "दवाइयाँ",
    pageEyebrow: "दैनिक दवा ट्रैकर",
    pageTitle: "दवा शेड्यूल",
    pageSubtitle: "दैनिक खुराक, रिमाइंडर और रिफिल अलर्ट।",
    statDue: "अभी बाकी",
    statTaken: "आज ली गईं",
    statRefill: "कम स्टॉक",
    addMedBtn: "दवा जोड़ें",
    editMedTitle: "दवा संपादित करें",
    addMedTitle: "दैनिक दवा जोड़ें",
    nameLabel: "दवा का नाम",
    namePlaceholder: "जैसे, विटामिन D3, मेटफॉर्मिन, पैरासिटामोल",
    dosageLabel: "खुराक (वैकल्पिक)",
    dosagePlaceholder: "जैसे, 500 mg, 1 गोली, 5 ml",
    slotsLabel: "दैनिक समय",
    slotLabels: {
      morning: "सुबह",
      afternoon: "दोपहर",
      evening: "शाम",
      night: "रात",
    },
    mealTimingLabel: "कब लेनी है",
    mealTimingLabels: {
      before_food: "खाने से पहले",
      after_food: "खाने के बाद",
      with_food: "खाने के साथ",
      anytime: "किसी भी समय",
    },
    remainingLabel: "बची गोलियाँ (वैकल्पिक)",
    remainingPlaceholder: "जैसे, 30",
    refillAtLabel: "रिफिल अलर्ट सीमा",
    notesLabel: "नोट्स (वैकल्पिक)",
    notesPlaceholder: "जैसे, पूरे गिलास पानी के साथ लें",
    saveBtn: "शेड्यूल सेव करें",
    updateBtn: "बदलाव सेव करें",
    cancelBtn: "रद्द करें",
    allergyAlertTitle: "एलर्जी चेतावनी",
    allergyAlertBody: (allergen) =>
      `यह इस प्रोफाइल की एलर्जी "${allergen}" से मेल खाती है। लेने से पहले डॉक्टर या फार्मासिस्ट से सलाह लें।`,
    todayScheduleTitle: "आज की खुराकें",
    allTakenBanner: "आज की सभी निर्धारित खुराकें दर्ज हो गई हैं।",
    emptyScheduleTitle: "अभी कोई दवा शेड्यूल नहीं है",
    emptyScheduleBody:
      "सुबह से रात की खुराक ट्रैक करने और रिफिल अलर्ट पाने के लिए अपनी दवाइयाँ जोड़ें।",
    dueNowBadge: "समय हो गया",
    takenBadge: "ले ली",
    skippedBadge: "छोड़ दी",
    markTaken: "ले ली",
    markSkipped: "स्किप",
    undoBtn: "पूर्ववत करें",
    allMedsTitle: "आपकी दवाइयाँ",
    activeLabel: "सक्रिय",
    pausedLabel: "रोका गया",
    pauseBtn: "रोकें",
    resumeBtn: "चालू करें",
    editBtn: "संपादित करें",
    deleteBtn: "हटाएँ",
    confirmDeleteBtn: "पुष्टि करें",
    pillsLeft: (count) => `${count} बाकी`,
    lowStockLabel: "स्टॉक कम है — जल्द मँगवाएँ",
    outOfStockLabel: "गोलियाँ खत्म — रिफिल करें",
    refillBtn: (amount) => `+${amount} रिफिल`,
    last7DaysLabel: "पिछले 7 दिन",
    remindersTitle: "दवा रिमाइंडर",
    remindersHint: "शांत समय का ध्यान रखता है।",
    testReminderBtn: "टेस्ट रिमाइंडर",
    reminderBannerTitle: (name, dosage) =>
      `${name}${dosage ? ` (${dosage})` : ""} लेने का समय`,
    reminderBannerSub: (slotLabel, time, mealLabel) =>
      `${slotLabel} · ${time} · ${mealLabel}`,
    reminderTakeNow: "ले ली",
    reminderLater: "बाद में",
    quietPausedNote: "शांत समय सक्रिय — सुबह तक अलर्ट रुके हैं",
    notificationBody: (name, dosage, mealLabel) =>
      `${name}${dosage ? ` (${dosage})` : ""} लेने का समय — ${mealLabel}।`,
    addedToast: "दवा शेड्यूल जोड़ा गया",
    updatedToast: "दवा शेड्यूल अपडेट हुआ",
    deletedToast: "दवा हटाई गई",
    refilledToast: (name, count) => `${name} का स्टॉक ${count} पर अपडेट हुआ`,
    testTriggeredToast: "टेस्ट दवा रिमाइंडर दिखाया गया",
    doseTakenToast: (name) => `${name} दर्ज की गई`,
    nameRequired: "कृपया दवा का नाम दर्ज करें।",
    slotRequired: "कम से कम एक समय चुनें।",
  },
};
