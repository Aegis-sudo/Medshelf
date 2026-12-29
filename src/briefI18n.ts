import type { Language } from "./types";

export interface BriefStrings {
  toolbarBtn: string;
  modalTitle: string;
  modalSubtitle: string;
  closeLabel: string;
  includeProfile: string;
  includeMeds: string;
  includeRecovery: string;
  includeVisits: string;
  englishForDoctor: string;
  currentLangLabel: string;
  copyTextBtn: string;
  copiedBtn: string;
  downloadBtn: string;
  printPdfBtn: string;
  docTitle: string;
  generatedLabel: string;
  patientLabel: string;
  ageLabel: string;
  sexLabel: string;
  pregnancyLabel: string;
  allergiesLabel: string;
  noAllergies: string;
  conditionsLabel: string;
  ongoingMedsLabel: string;
  notesLabel: string;
  noneRecorded: string;
  sectionProfile: string;
  sectionMeds: string;
  sectionRecovery: string;
  sectionVisits: string;
  sectionQuestions: string;
  questionsPlaceholder: string;
  questionsHint: string;
  emptySection: string;
  colMedicine: string;
  colSchedule: string;
  colTiming: string;
  colStock: string;
  colStatus: string;
  stockLeft: (n: number) => string;
  daysTaken7: (n: number) => string;
  activeStatus: string;
  pausedStatus: string;
  checkInsLabel: (done: number, max: number) => string;
  latestLabel: string;
  doctorNoteLabel: string;
  footerDisclaimer: string;
  downloadedToast: string;
  copiedToast: string;
  relationLabels: Record<string, string>;
  sexLabels: Record<string, string>;
  pregnancyLabels: Record<string, string>;
}

export const BRIEF_COPY: Record<Language, BriefStrings> = {
  en: {
    toolbarBtn: "Brief",
    modalTitle: "Doctor visit brief",
    modalSubtitle:
      "A clean, printable summary ready for your next clinic or pharmacy visit.",
    closeLabel: "Close",
    includeProfile: "Profile & allergies",
    includeMeds: "Daily meds",
    includeRecovery: "Recovery tracker",
    includeVisits: "Recent visits",
    englishForDoctor: "English (clinic)",
    currentLangLabel: "English",
    copyTextBtn: "Copy text",
    copiedBtn: "Copied",
    downloadBtn: "Download .txt",
    printPdfBtn: "Print / Save PDF",
    docTitle: "MedShelf · Patient Visit Brief",
    generatedLabel: "Prepared",
    patientLabel: "Patient",
    ageLabel: "Age",
    sexLabel: "Sex",
    pregnancyLabel: "Pregnancy / feeding",
    allergiesLabel: "Known allergies",
    noAllergies: "No known allergies recorded",
    conditionsLabel: "Ongoing conditions",
    ongoingMedsLabel: "Ongoing medications (profile)",
    notesLabel: "Health notes",
    noneRecorded: "None recorded",
    sectionProfile: "1. Patient overview & allergies",
    sectionMeds: "2. Daily medication schedule",
    sectionRecovery: "3. Recent 48-hour recovery cycles",
    sectionVisits: "4. Recent consultation topics",
    sectionQuestions: "5. Questions & notes for the doctor",
    questionsPlaceholder:
      "Write any symptoms, questions, or concerns you want to mention at your visit...",
    questionsHint: "Included automatically when you print, copy, or download.",
    emptySection: "No records added yet.",
    colMedicine: "Medicine",
    colSchedule: "Schedule",
    colTiming: "Meal timing",
    colStock: "Stock",
    colStatus: "7-day / Status",
    stockLeft: (n) => `${n} pills left`,
    daysTaken7: (n) => `${n}/7 days`,
    activeStatus: "Active",
    pausedStatus: "Paused",
    checkInsLabel: (done, max) => `${done}/${max} check-ins`,
    latestLabel: "Latest",
    doctorNoteLabel: "Clinical summary",
    footerDisclaimer:
      "Patient-prepared summary from MedShelf to assist discussion with a licensed doctor or pharmacist. Not a medical diagnosis or prescription.",
    downloadedToast: "Doctor brief downloaded",
    copiedToast: "Doctor brief copied to clipboard",
    relationLabels: {
      self: "Self",
      spouse: "Spouse",
      child: "Child",
      parent: "Parent",
      sibling: "Sibling",
      other: "Family member",
    },
    sexLabels: {
      female: "Female",
      male: "Male",
      other: "Other",
      "": "Not specified",
    },
    pregnancyLabels: {
      pregnant: "Pregnant",
      breastfeeding: "Breastfeeding",
      none: "Not pregnant",
      not_applicable: "Not applicable",
    },
  },
  te: {
    toolbarBtn: "బ్రీఫ్",
    modalTitle: "డాక్టర్ విజిట్ బ్రీఫ్",
    modalSubtitle:
      "మీ తదుపరి డాక్టర్ లేదా ఫార్మసిస్ట్ విజిట్ కోసం ప్రింట్ చేయగల స్పష్టమైన ఆరోగ్య సారాంశం.",
    closeLabel: "మూసివేయండి",
    includeProfile: "ప్రొఫైల్ & అలర్జీలు",
    includeMeds: "రోజువారీ మందులు",
    includeRecovery: "రికవరీ ట్రాకర్",
    includeVisits: "ఇటీవలి సంప్రదింపులు",
    englishForDoctor: "English (క్లినిక్ కోసం)",
    currentLangLabel: "తెలుగు",
    copyTextBtn: "కాపీ చేయండి",
    copiedBtn: "కాపీ అయింది",
    downloadBtn: ".txt డౌన్‌లోడ్",
    printPdfBtn: "ప్రింట్ / PDF సేవ్",
    docTitle: "MedShelf · డాక్టర్ విజిట్ బ్రీఫ్",
    generatedLabel: "రూపొందించిన సమయం",
    patientLabel: "పేషెంట్",
    ageLabel: "వయస్సు",
    sexLabel: "లింగం",
    pregnancyLabel: "గర్భధారణ / తల్లిపాలు",
    allergiesLabel: "తెలిసిన అలర్జీలు",
    noAllergies: "తెలిసిన అలర్జీలు నమోదు కాలేదు",
    conditionsLabel: "దీర్ఘకాలిక సమస్యలు",
    ongoingMedsLabel: "వాడుతున్న మందులు (ప్రొఫైల్)",
    notesLabel: "ఆరోగ్య గమనికలు",
    noneRecorded: "ఏమీ నమోదు కాలేదు",
    sectionProfile: "1. పేషెంట్ వివరాలు & అలర్జీలు",
    sectionMeds: "2. రోజువారీ మందుల షెడ్యూల్",
    sectionRecovery: "3. ఇటీవలి 48-గంటల రికవరీ వివరాలు",
    sectionVisits: "4. ఇటీవలి చర్చా అంశాలు",
    sectionQuestions: "5. డాక్టర్‌ను అడగాల్సిన ప్రశ్నలు / గమనికలు",
    questionsPlaceholder:
      "విజిట్‌లో డాక్టర్‌తో చెప్పాల్సిన లక్షణాలు లేదా ప్రశ్నలను ఇక్కడ రాయండి...",
    questionsHint: "ప్రింట్, కాపీ లేదా డౌన్‌లోడ్ చేసినప్పుడు ఇవి ఆటోమేటిక్‌గా చేర్చబడతాయి.",
    emptySection: "ఇంకా రికార్డులు ఏమీ లేవు.",
    colMedicine: "మందు",
    colSchedule: "సమయాలు",
    colTiming: "భోజన సమయం",
    colStock: "స్టాక్",
    colStatus: "7-రోజులు / స్థితి",
    stockLeft: (n) => `${n} మిగిలాయి`,
    daysTaken7: (n) => `${n}/7 రోజులు`,
    activeStatus: "యాక్టివ్",
    pausedStatus: "ఆపబడింది",
    checkInsLabel: (done, max) => `${done}/${max} చెక్-ఇన్లు`,
    latestLabel: "తాజా పరిస్థితి",
    doctorNoteLabel: "డాక్టర్ సారాంశం",
    footerDisclaimer:
      "డాక్టర్ లేదా ఫార్మసిస్ట్‌తో చర్చించడానికై MedShelf నుండి రూపొందించిన సారాంశం. ఇది వైద్య నిర్ధారణ లేదా ప్రిస్క్రిప్షన్ కాదు.",
    downloadedToast: "డాక్టర్ బ్రీఫ్ డౌన్‌లోడ్ అయింది",
    copiedToast: "డాక్టర్ బ్రీఫ్ కాపీ అయింది",
    relationLabels: {
      self: "నేను",
      spouse: "జీవిత భాగస్వామి",
      child: "పిల్లలు",
      parent: "తల్లిదండ్రులు",
      sibling: "సోదరుడు/సోదరి",
      other: "కుటుంబ సభ్యులు",
    },
    sexLabels: {
      female: "స్త్రీ",
      male: "పురుషుడు",
      other: "ఇతర",
      "": "పేర్కొనబడలేదు",
    },
    pregnancyLabels: {
      pregnant: "గర్భవతి",
      breastfeeding: "తల్లిపాలు ఇస్తున్నారు",
      none: "కాదు",
      not_applicable: "వర్తించదు",
    },
  },
  hi: {
    toolbarBtn: "ब्रीफ",
    modalTitle: "डॉक्टर विज़िट ब्रीफ",
    modalSubtitle:
      "आपकी अगली डॉक्टर या फार्मासिस्ट विज़िट के लिए प्रिंट करने योग्य स्वास्थ्य सारांश।",
    closeLabel: "बंद करें",
    includeProfile: "प्रोफाइल व एलर्जी",
    includeMeds: "दैनिक दवाइयाँ",
    includeRecovery: "रिकवरी ट्रैकर",
    includeVisits: "हाल की बातचीत",
    englishForDoctor: "English (क्लिनिक के लिए)",
    currentLangLabel: "हिन्दी",
    copyTextBtn: "कॉपी करें",
    copiedBtn: "कॉपी हो गया",
    downloadBtn: ".txt डाउनलोड",
    printPdfBtn: "प्रिंट / PDF सेव",
    docTitle: "MedShelf · डॉक्टर विज़िट ब्रीफ",
    generatedLabel: "तैयार किया गया",
    patientLabel: "रोगी",
    ageLabel: "उम्र",
    sexLabel: "लिंग",
    pregnancyLabel: "गर्भावस्था / स्तनपान",
    allergiesLabel: "ज्ञात एलर्जी",
    noAllergies: "कोई ज्ञात एलर्जी दर्ज नहीं",
    conditionsLabel: "चल रही स्वास्थ्य समस्याएँ",
    ongoingMedsLabel: "नियमित दवाइयाँ (प्रोफाइल)",
    notesLabel: "स्वास्थ्य नोट्स",
    noneRecorded: "कुछ दर्ज नहीं",
    sectionProfile: "1. रोगी विवरण और एलर्जी",
    sectionMeds: "2. दैनिक दवा शेड्यूल",
    sectionRecovery: "3. हाल के 48-घंटे रिकवरी चक्र",
    sectionVisits: "4. हाल के परामर्श विषय",
    sectionQuestions: "5. डॉक्टर से पूछने वाले प्रश्न / नोट्स",
    questionsPlaceholder:
      "विज़िट में बताने के लिए लक्षण, चिंताएँ या सवाल यहाँ लिखें...",
    questionsHint: "प्रिंट, कॉपी या डाउनलोड करते समय ये अपने आप जुड़ जाएँगे।",
    emptySection: "अभी कोई रिकॉर्ड नहीं है।",
    colMedicine: "दवा",
    colSchedule: "समय",
    colTiming: "खाने का समय",
    colStock: "स्टॉक",
    colStatus: "7-दिन / स्थिति",
    stockLeft: (n) => `${n} गोलियाँ बाकी`,
    daysTaken7: (n) => `${n}/7 दिन`,
    activeStatus: "सक्रिय",
    pausedStatus: "रोका गया",
    checkInsLabel: (done, max) => `${done}/${max} चेक-इन`,
    latestLabel: "नवीनतम",
    doctorNoteLabel: "क्लीनिकल सारांश",
    footerDisclaimer:
      "डॉक्टर या फार्मासिस्ट से चर्चा में सहायता हेतु MedShelf द्वारा तैयार रोगी सारांश। यह चिकित्सीय निदान या प्रिस्क्रिप्शन नहीं है।",
    downloadedToast: "डॉक्टर ब्रीफ डाउनलोड हो गया",
    copiedToast: "डॉक्टर ब्रीफ कॉपी हो गया",
    relationLabels: {
      self: "स्वयं",
      spouse: "जीवनसाथी",
      child: "बच्चा",
      parent: "माता-पिता",
      sibling: "भाई/बहन",
      other: "परिवार सदस्य",
    },
    sexLabels: {
      female: "महिला",
      male: "पुरुष",
      other: "अन्य",
      "": "उल्लेखित नहीं",
    },
    pregnancyLabels: {
      pregnant: "गर्भवती",
      breastfeeding: "स्तनपान करा रही हैं",
      none: "नहीं",
      not_applicable: "लागू नहीं",
    },
  },
};
