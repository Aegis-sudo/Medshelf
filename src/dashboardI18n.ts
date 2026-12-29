import type { Language } from "./types";

export interface DashboardStrings {
  toolsHeading: string;
  recentHeading: string;
  searchLabel: string;
  collapseSidebar: string;
  openMenu: string;
  liveVoiceLabel: string;
  scanSub: string;
  docSub: string;
  medsSub: string;
  recoverySub: string;
}

export const DASHBOARD_COPY: Record<Language, DashboardStrings> = {
  en: {
    toolsHeading: "Health tools",
    recentHeading: "Recent",
    searchLabel: "Search history",
    collapseSidebar: "Toggle sidebar",
    openMenu: "Open menu",
    liveVoiceLabel: "Live voice",
    scanSub: "Strip salts & expiry",
    docSub: "Summary & flags",
    medsSub: "Daily dose tracker",
    recoverySub: "48h check-ins",
  },
  te: {
    toolsHeading: "ఆరోగ్య సాధనాలు",
    recentHeading: "ఇటీవలివి",
    searchLabel: "చరిత్ర వెతకండి",
    collapseSidebar: "సైడ్‌బార్ మార్చు",
    openMenu: "మెనూ తెరవండి",
    liveVoiceLabel: "లైవ్ వాయిస్",
    scanSub: "సాల్ట్ & గడువు",
    docSub: "సారాంశం & జాగ్రత్తలు",
    medsSub: "రోజువారీ డోసులు",
    recoverySub: "48 గం. ట్రాకర్",
  },
  hi: {
    toolsHeading: "हेल्थ टूल्स",
    recentHeading: "हाल के",
    searchLabel: "इतिहास खोजें",
    collapseSidebar: "साइडबार बदलें",
    openMenu: "मेनू खोलें",
    liveVoiceLabel: "लाइव वॉइस",
    scanSub: "साल्ट और एक्सपायरी",
    docSub: "सारांश और जाँच",
    medsSub: "दैनिक खुराक",
    recoverySub: "48 घंटे ट्रैकर",
  },
};
