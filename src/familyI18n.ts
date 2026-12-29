import type { Language, ProfileRelation } from "./types";

export interface FamilyStrings {
  signIn: string;
  signingIn: string;
  signOut: string;
  signedInAs: string;
  syncedLabel: string;
  localOnlyLabel: string;
  syncingLabel: string;
  syncErrorToast: string;
  signInPromptTitle: string;
  signInPromptDesc: string;
  signInButton: string;
  signInFailed: string;
  authUnverifiedWarning: string;
  quotaExceededToast: string;
  navFamily: string;
  switcherLabel: string;
  drawerTitle: string;
  drawerSubtitle: string;
  addMember: string;
  editMember: string;
  deleteMember: string;
  deleteConfirm: string;
  cancel: string;
  saveMember: string;
  saving: string;
  defaultLabel: string;
  setDefault: string;
  activeMember: string;
  switchToMember: string;
  memberNameLabel: string;
  memberNamePlaceholder: string;
  memberNameError: string;
  relationLabel: string;
  relationNames: Record<ProfileRelation, string>;
  safetyMemoryTitle: string;
  safetyMemoryEmpty: string;
  memoryCarryNote: string;
  importLocalTitle: string;
  importLocalDesc: string;
  importLocalBtn: string;
  importing: string;
  importDoneToast: string;
  profileSavedToast: string;
  profileDeletedToast: string;
  switchedProfileToast: (name: string) => string;
  cloudHistoryLabel: string;
  noMembersYet: string;
  forMemberLabel: (name: string) => string;
  allergiesCount: (n: number) => string;
  conditionsCount: (n: number) => string;
  medsCount: (n: number) => string;
  lastUpdated: string;
  accountSectionTitle: string;
  guestCardTitle: string;
  guestCardDesc: string;
  close: string;
}

export const FAMILY_COPY: Record<Language, FamilyStrings> = {
  en: {
    signIn: "Sign in",
    signingIn: "Signing in...",
    signOut: "Sign out",
    signedInAs: "Signed in",
    syncedLabel: "Synced",
    localOnlyLabel: "This device",
    syncingLabel: "Syncing...",
    syncErrorToast: "Could not sync with cloud right now. Changes stay safe locally.",
    signInPromptTitle: "Save family profiles across visits",
    signInPromptDesc:
      "Sign in with Google to keep allergies, ongoing medications, consultations, and 48-hour recovery history synced for your whole household.",
    signInButton: "Continue with Google",
    signInFailed: "Sign-in was cancelled or blocked. Please try again.",
    authUnverifiedWarning:
      "Please use a verified Google account email to sync profiles securely.",
    quotaExceededToast:
      "Daily free cloud limit reached — resets tomorrow at midnight Pacific.",
    navFamily: "Family",
    switcherLabel: "Active profile",
    drawerTitle: "Family profiles & memory",
    drawerSubtitle:
      "Each family member keeps their own allergies, ongoing medications, chat history, and 48-hour recovery timeline.",
    addMember: "Add family member",
    editMember: "Edit profile",
    deleteMember: "Delete",
    deleteConfirm: "Confirm delete",
    cancel: "Cancel",
    saveMember: "Save profile",
    saving: "Saving...",
    defaultLabel: "Default",
    setDefault: "Set default",
    activeMember: "Active",
    switchToMember: "Switch",
    memberNameLabel: "Name",
    memberNamePlaceholder: "e.g. Amma, Aarav, Myself",
    memberNameError: "Enter a name (1–60 characters).",
    relationLabel: "Relationship",
    relationNames: {
      self: "Self",
      spouse: "Spouse",
      child: "Child",
      parent: "Parent",
      sibling: "Sibling",
      other: "Other",
    },
    safetyMemoryTitle: "Active safety memory",
    safetyMemoryEmpty: "No allergies, conditions, or ongoing meds saved yet.",
    memoryCarryNote:
      "MedShelf carries this member's profile, recent chats, and active recovery check-ins into every visit.",
    importLocalTitle: "Import existing device history",
    importLocalDesc:
      "Move the health details, chats, and recovery cycles already saved on this browser into your account.",
    importLocalBtn: "Import to cloud",
    importing: "Importing...",
    importDoneToast: "Device history imported to your account",
    profileSavedToast: "Family profile saved",
    profileDeletedToast: "Family profile removed",
    switchedProfileToast: (name) => `Switched to ${name}'s profile`,
    cloudHistoryLabel: "Cloud history",
    noMembersYet: "Create a profile to keep safety memory personalized.",
    forMemberLabel: (name) => `For ${name}`,
    allergiesCount: (n) => `${n} ${n === 1 ? "allergy" : "allergies"}`,
    conditionsCount: (n) => `${n} ${n === 1 ? "condition" : "conditions"}`,
    medsCount: (n) => `${n} ${n === 1 ? "med" : "meds"}`,
    lastUpdated: "Synced",
    accountSectionTitle: "Account & sync",
    guestCardTitle: "Guest mode (saved on this device)",
    guestCardDesc:
      "Sign in with Google to save multiple family profiles and carry chat & recovery memory across devices.",
    close: "Close",
  },
  te: {
    signIn: "సైన్ ఇన్",
    signingIn: "సైన్ ఇన్ అవుతోంది...",
    signOut: "సైన్ అవుట్",
    signedInAs: "సైన్ ఇన్ అయ్యారు",
    syncedLabel: "సింక్ అయింది",
    localOnlyLabel: "ఈ పరికరంలో",
    syncingLabel: "సింక్ అవుతోంది...",
    syncErrorToast: "క్లౌడ్ సింక్ విఫలమైంది. మీ డేటా ఈ పరికరంలో సురక్షితంగా ఉంది.",
    signInPromptTitle: "కుటుంబ ప్రొఫైళ్లను సేవ్ చేయండి",
    signInPromptDesc:
      "అలర్జీలు, వాడుతున్న మందులు, చాట్ చరిత్ర మరియు 48-గంటల రికవరీ రికార్డులను ప్రతి కుటుంబ సభ్యునికి సేవ్ చేయడానికి Google తో సైన్ ఇన్ చేయండి.",
    signInButton: "Google తో కొనసాగండి",
    signInFailed: "సైన్ ఇన్ రద్దు చేయబడింది లేదా నిరోధించబడింది. మళ్లీ ప్రయత్నించండి.",
    authUnverifiedWarning:
      "సురక్షిత సింక్ కోసం ధృవీకరించబడిన Google ఖాతాను ఉపయోగించండి.",
    quotaExceededToast:
      "రోజువారీ ఉచిత క్లౌడ్ పరిమితి పూర్తయింది — రేపు మళ్లీ రీసెట్ అవుతుంది.",
    navFamily: "కుటుంబం",
    switcherLabel: "యాక్టివ్ ప్రొఫైల్",
    drawerTitle: "కుటుంబ ప్రొఫైళ్లు & మెమరీ",
    drawerSubtitle:
      "ప్రతి కుటుంబ సభ్యునికి ప్రత్యేక అలర్జీలు, మందులు, చాట్ మరియు రికవరీ టైమ్‌లైన్ ఉంటాయి.",
    addMember: "కొత్త సభ్యుని జోడించు",
    editMember: "మార్చండి",
    deleteMember: "తొలగించండి",
    deleteConfirm: "నిర్ధారించండి",
    cancel: "రద్దు",
    saveMember: "సేవ్ చేయండి",
    saving: "సేవ్ అవుతోంది...",
    defaultLabel: "డిఫాల్ట్",
    setDefault: "డిఫాల్ట్‌గా పెట్టు",
    activeMember: "యాక్టివ్",
    switchToMember: "మారండి",
    memberNameLabel: "పేరు",
    memberNamePlaceholder: "ఉదా. అమ్మ, ఆరవ్, నేను",
    memberNameError: "పేరు నమోదు చేయండి (1–60 అక్షరాలు).",
    relationLabel: "సంబంధం",
    relationNames: {
      self: "నేను",
      spouse: "భార్య/భర్త",
      child: "పిల్లలు",
      parent: "తల్లి/తండ్రి",
      sibling: "సోదరుడు/సోదరి",
      other: "ఇతరులు",
    },
    safetyMemoryTitle: "యాక్టివ్ భద్రతా మెమరీ",
    safetyMemoryEmpty: "అలర్జీలు, వ్యాధులు లేదా మందులు ఇంకా జోడించలేదు.",
    memoryCarryNote:
      "MedShelf ఈ సభ్యుని వివరాలు, మునుపటి చాట్‌లు మరియు రికవరీ స్థితిని ప్రతి సంప్రదింపులో గుర్తుంచుకుంటుంది.",
    importLocalTitle: "ఈ పరికరంలోని డేటాను దిగుమతి చేయండి",
    importLocalDesc:
      "ఈ బ్రౌజర్‌లో ఇప్పటికే ఉన్న ఆరోగ్య వివరాలు, చాట్‌లు మరియు రికవరీ చరిత్రను మీ ఖాతాకు సేవ్ చేయండి.",
    importLocalBtn: "క్లౌడ్‌కు దిగుమతి చేయి",
    importing: "దిగుమతి అవుతోంది...",
    importDoneToast: "పరికర డేటా మీ ఖాతాలోకి సేవ్ అయింది",
    profileSavedToast: "కుటుంబ ప్రొఫైల్ సేవ్ అయింది",
    profileDeletedToast: "ప్రొఫైల్ తొలగించబడింది",
    switchedProfileToast: (name) => `${name} ప్రొఫైల్‌కు మార్చబడింది`,
    cloudHistoryLabel: "క్లౌడ్ చరిత్ర",
    noMembersYet: "వ్యక్తిగత భద్రతా మెమరీ కోసం ప్రొఫైల్‌ను సృష్టించండి.",
    forMemberLabel: (name) => `${name} కోసం`,
    allergiesCount: (n) => `${n} అలర్జీలు`,
    conditionsCount: (n) => `${n} వ్యాధులు`,
    medsCount: (n) => `${n} మందులు`,
    lastUpdated: "సింక్ అయింది",
    accountSectionTitle: "ఖాతా & సింక్",
    guestCardTitle: "గెస్ట్ మోడ్ (ఈ పరికరంలో సేవ్ అవుతుంది)",
    guestCardDesc:
      "అనేక కుటుంబ ప్రొఫైళ్లు మరియు చరిత్రను అన్ని పరికరాలలో సేవ్ చేయడానికి Google తో సైన్ ఇన్ చేయండి.",
    close: "మూయండి",
  },
  hi: {
    signIn: "साइन इन",
    signingIn: "साइन इन हो रहा है...",
    signOut: "साइन आउट",
    signedInAs: "साइन इन हैं",
    syncedLabel: "सिंक हुआ",
    localOnlyLabel: "इस डिवाइस पर",
    syncingLabel: "सिंक हो रहा है...",
    syncErrorToast: "क्लाउड से सिंक नहीं हो सका। आपका डेटा इस डिवाइस पर सुरक्षित है।",
    signInPromptTitle: "परिवार की प्रोफ़ाइल सेव करें",
    signInPromptDesc:
      "पूरे परिवार की एलर्जी, चल रही दवाइयाँ, चैट इतिहास और 48-घंटे की रिकवरी हिस्ट्री सेव रखने के लिए Google से साइन इन करें।",
    signInButton: "Google से जारी रखें",
    signInFailed: "साइन इन रद्द हो गया या ब्लॉक हो गया। कृपया दोबारा प्रयास करें।",
    authUnverifiedWarning:
      "सुरक्षित सिंक के लिए कृपया सत्यापित Google खाते का उपयोग करें।",
    quotaExceededToast:
      "दैनिक मुफ्त क्लाउड सीमा पूरी हो गई — कल फिर रीसेट होगी।",
    navFamily: "परिवार",
    switcherLabel: "सक्रिय प्रोफ़ाइल",
    drawerTitle: "परिवार प्रोफ़ाइल और मेमोरी",
    drawerSubtitle:
      "हर सदस्य की अलग एलर्जी, नियमित दवाइयाँ, चैट इतिहास और 48-घंटे का रिकवरी रिकॉर्ड रहता है।",
    addMember: "नया सदस्य जोड़ें",
    editMember: "संपादित करें",
    deleteMember: "हटाएँ",
    deleteConfirm: "हटाने की पुष्टि करें",
    cancel: "रद्द करें",
    saveMember: "प्रोफ़ाइल सेव करें",
    saving: "सेव हो रहा है...",
    defaultLabel: "डिफ़ॉल्ट",
    setDefault: "डिफ़ॉल्ट सेट करें",
    activeMember: "सक्रिय",
    switchToMember: "बदलें",
    memberNameLabel: "नाम",
    memberNamePlaceholder: "जैसे माँ, आरव, स्वयं",
    memberNameError: "कृपया नाम लिखें (1–60 अक्षर)।",
    relationLabel: "रिश्ता",
    relationNames: {
      self: "स्वयं",
      spouse: "जीवनसाथी",
      child: "बच्चा",
      parent: "माता/पिता",
      sibling: "भाई/बहन",
      other: "अन्य",
    },
    safetyMemoryTitle: "सक्रिय सुरक्षा मेमोरी",
    safetyMemoryEmpty: "अभी कोई एलर्जी, बीमारी या नियमित दवा सेव नहीं है।",
    memoryCarryNote:
      "MedShelf इस सदस्य की प्रोफ़ाइल, पिछली चैट और सक्रिय रिकवरी स्थिति हर परामर्श में याद रखता है।",
    importLocalTitle: "इस डिवाइस का डेटा इंपोर्ट करें",
    importLocalDesc:
      "इस ब्राउज़र में पहले से मौजूद स्वास्थ्य जानकारी, चैट और रिकवरी रिकॉर्ड को अपने खाते में जोड़ें।",
    importLocalBtn: "क्लाउड में इंपोर्ट करें",
    importing: "इंपोर्ट हो रहा है...",
    importDoneToast: "डिवाइस का डेटा आपके खाते में सेव हुआ",
    profileSavedToast: "परिवार प्रोफ़ाइल सेव हुई",
    profileDeletedToast: "प्रोफ़ाइल हटाई गई",
    switchedProfileToast: (name) => `${name} की प्रोफ़ाइल सक्रिय हुई`,
    cloudHistoryLabel: "क्लाउड इतिहास",
    noMembersYet: "व्यक्तिगत सुरक्षा मेमोरी के लिए प्रोफ़ाइल बनाएँ।",
    forMemberLabel: (name) => `${name} के लिए`,
    allergiesCount: (n) => `${n} एलर्जी`,
    conditionsCount: (n) => `${n} बीमारियाँ`,
    medsCount: (n) => `${n} दवाएँ`,
    lastUpdated: "सिंक हुआ",
    accountSectionTitle: "खाता और सिंक",
    guestCardTitle: "गेस्ट मोड (इस डिवाइस पर सेव)",
    guestCardDesc:
      "अनेक परिवार प्रोफ़ाइल और मेमोरी को हर डिवाइस पर रखने के लिए Google से साइन इन करें।",
    close: "बंद करें",
  },
};
