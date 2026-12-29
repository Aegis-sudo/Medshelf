import type { Language } from "./types";

export type ClaraMood =
  | "idle"
  | "happy"
  | "listening"
  | "thinking"
  | "speaking"
  | "caring"
  | "urgent";

export interface ClaraStrings {
  name: string;
  role: string;
  labelInChat: string;
  tapHint: string;
  thinkingText: string;
  moods: Record<ClaraMood, string>;
  greetings: string[];
  popoverPrompt: string;
  askClaraBtn: string;
  checkInPrompt: string;
}

export const CLARA_COPY: Record<Language, ClaraStrings> = {
  en: {
    name: "Dr. Clara",
    role: "AI Doctor",
    labelInChat: "Dr. Clara",
    tapHint: "Tap Dr. Clara",
    thinkingText: "Reviewing...",
    moods: {
      idle: "Ready",
      happy: "Happy to help!",
      listening: "Listening",
      thinking: "Thinking",
      speaking: "Speaking",
      caring: "Here for you",
      urgent: "Seek urgent care",
    },
    greetings: [
      "What can I help you check today?",
      "Type or speak in English, Telugu, or Hindi.",
      "Need a quick safety check on a medicine?",
      "Drink water & take a calm breath.",
    ],
    popoverPrompt: "How are you feeling right now?",
    askClaraBtn: "Talk to Dr. Clara",
    checkInPrompt: "Hi Dr. Clara, I'd like to check in on how I'm feeling today.",
  },
  te: {
    name: "డా. క్లారా",
    role: "AI డాక్టర్",
    labelInChat: "డా. క్లారా",
    tapHint: "డా. క్లారాను తాకండి",
    thinkingText: "చూస్తున్నాను...",
    moods: {
      idle: "సిద్ధం",
      happy: "సంతోషం!",
      listening: "వింటున్నాను",
      thinking: "ఆలోచిస్తున్నాను",
      speaking: "మాట్లాడుతున్నాను",
      caring: "మీతోనే ఉన్నాను",
      urgent: "వెంటనే డాక్టర్",
    },
    greetings: [
      "ఈరోజు మీకు ఏ సహాయం కావాలి?",
      "టైప్ చేయండి లేదా మాట్లాడండి.",
      "మందుల భద్రత తనిఖీ చేయాలా?",
      "నీళ్లు తాగి కాస్త విశ్రాంతి తీసుకోండి.",
    ],
    popoverPrompt: "ఇప్పుడు ఎలా అనిపిస్తోంది?",
    askClaraBtn: "డా. క్లారాతో మాట్లాడండి",
    checkInPrompt: "హాయ్ డా. క్లారా, ఈరోజు నా ఆరోగ్యం గురించి మాట్లాడాలనుకుంటున్నాను.",
  },
  hi: {
    name: "डॉ. क्लारा",
    role: "AI डॉक्टर",
    labelInChat: "डॉ. क्लारा",
    tapHint: "डॉ. क्लारा को टैप करें",
    thinkingText: "देख रही हूँ...",
    moods: {
      idle: "तैयार",
      happy: "खुशी हुई!",
      listening: "सुन रही हूँ",
      thinking: "सोच रही हूँ",
      speaking: "बोल रही हूँ",
      caring: "आपके साथ",
      urgent: "तुरंत डॉक्टर",
    },
    greetings: [
      "आज मैं आपकी क्या मदद कर सकती हूँ?",
      "लिखें या बोलकर बताएं।",
      "किसी दवा की सुरक्षा जाँचनी है?",
      "थोड़ा पानी पीकर आराम करें।",
    ],
    popoverPrompt: "अभी कैसा लग रहा है?",
    askClaraBtn: "डॉ. क्लारा से बात करें",
    checkInPrompt: "नमस्ते डॉ. क्लारा, आज मैं अपनी तबीयत के बारे में बात करना चाहता हूँ।",
  },
};
