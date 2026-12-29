# MedShelf — Multilingual AI Health Companion

**MedShelf** is a calm, multilingual health companion featuring **Dr. Clara**, built to help families understand symptoms, medicines, and lab reports in **English, Telugu (తెలుగు), and Hindi (हिन्दी)**.

- **Live App:** https://medshelf-care-00.ai.studio
- **Full Documentation PDF:** https://medshelf-care-00.ai.studio Medshelf_Complete_Documentation.pdf (also saved at `public/Medshelf_Complete_Documentation.pdf`)

> **Medical Disclaimer:** MedShelf provides educational health and pharmacist guidance only. It does not diagnose medical conditions, prescribe prescription-only medicines, or replace a licensed doctor or emergency services.

---

## Features

- **Dr. Clara Consultation Chat:** Structured Guidance Cards with home care steps, generic active salts, allergy/safety notes, relief timelines, and red-flag warnings.
- **Voice & Live Calling:** Speech-to-text dictation, natural spoken replies (TTS), auto-read toggle, and real-time hands-free voice sessions (`/live`).
- **Tablet & Medicine Strip Scanner:** Upload or capture medicine photos (up to 60 MB) to inspect active salts, usage, expiry details, and allergy cross-checks.
- **Lab Report & Document Analyzer:** Upload PDF, DOCX, XLSX, or PPTX medical reports (up to 25 MB) for plain-language breakdowns and doctor follow-up questions.
- **Medication Schedule & Reminders:** Track daily dose slots, meal timing, pill stock refills, 7-day adherence dots, allergy alerts, and quiet-hours notifications.
- **48-Hour Recovery Tracker:** Guided symptom and temperature check-ins every 6 hours with progress summaries.
- **Printable Doctor Visit Brief:** One-tap clinic summary combining active allergies, medications, and recovery history with an English print view.
- **Smart History Search (`Cmd/Ctrl + K`):** Instant keyword search plus semantic meaning search across visits, chats, recovery cycles, and medications.
- **Family Profiles & Cloud Sync:** Manage separate family profiles with Google Sign-In, or use guest mode seamlessly with local browser storage.
- **Comfort-First UI:** Gemini-style workspace with glare-free Light & Dark modes, 4 switchable accent themes, and script-tuned Telugu/Hindi typography.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express, WebSockets (`ws`)
- **AI Integration:** `@google/genai` SDK (text, vision, TTS, transcription, grounding, semantic embeddings, and real-time live audio)
- **Auth & Database:** Firebase Authentication (Google Sign-In) & Cloud Firestore Enterprise
- **Security Tooling:** `@firebase/eslint-plugin-security-rules`

---

## Security & Privacy

- **Server-Side API Key Isolation:** `GEMINI_API_KEY` stays strictly on the server and is never bundled into the client.
- **Zero-IAM Token Verification:** Backend verifies Firebase ID tokens using RS256 against Google's public JWKS certificates with issuer, audience, and expiry checks.
- **Hardened Firestore Rules:** Default-deny rules enforcing verified, non-anonymous owner isolation, strict schema bounds, immutable messages, and relational ownership checks.
- **Ephemeral Media Processing:** Tablet photos, lab reports, live voice audio, and search embeddings are processed in RAM only and discarded immediately after the response.
- **Rate Limiting & Safe Logging:** Global and route-specific rate limiters with sanitized error logs that never leak health text or credentials.

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   APP_URL="http://localhost:3000"
   REQUIRE_AUTH_FOR_AI="false"
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Useful Commands

```bash
npm run dev                  # Start Express + Vite dev server on port 3000
npm run lint                 # Type-check with TypeScript (tsc --noEmit)
npm run build                # Build production frontend bundle into dist/
npm start                    # Start production server
npx eslint firestore.rules   # Validate Firestore security rules
```

---

## Deployment

MedShelf uses a single persistent Node/Express server for both the React frontend and backend routes (including the `/live` WebSocket bridge and large file scans), so deploy it on a persistent Node host such as **Google Cloud Run** (via AI Studio Publish), **Render**, or **Railway**.

After deploying to a new domain, add that domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works smoothly.
