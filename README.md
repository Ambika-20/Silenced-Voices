# 🌺 Silenced Voices

> *"A world where your voice matters. A sisterhood of silent warriors."*

**Silenced Voices** is a safe, anonymous, and healing digital platform for women and girls who have been silenced by society, culture, or circumstance. It exists to make them feel safe, loved, and protected — a space built purely on love, where sisters from across the world can share their stories and find comfort by connecting with others who share the same feelings.

---

## 📋 Table of Contents

- [Mission Statement](#-mission-statement)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Screens Overview](#-screens-overview)
- [Security & Privacy](#-security--privacy)
- [Future Roadmap](#-future-roadmap)
- [License](#-license)

---

## 💜 Mission Statement

To create a safe, anonymous, and healing digital platform for women and girls who have been silenced by society, culture, or circumstance. This is a place for sisters who live across the world — a digital sisterhood built on **love**, **privacy**, **healing**, and **purpose**.

---

## ✨ Features

### 1. 🏠 Home Page — *The Sanctuary Entrance*
- Soft animated visuals with floating petals symbolizing rebirth, flow, and hope
- **User Signup** with auto-generated anonymous IDs (no real name required)
- **User Login** with anonymous ID for returning sisters
- Community safety pledge before entry
- Optional emotional background selection (Seeking Support, To Heal, Connection, To Share)
- Randomized positive affirmations that change on every refresh
- **3-Tier Gender Verification System:**
  - **Tier 1 — Identity Checkbox:** Users must confirm they identify as female and accept the safety pledge
  - **Tier 2 — Knowledge-Based Questions:** 5 randomized questions drawn from a pool of 20 (covering feminine health, hygiene, anatomy). Questions and options are shuffled per session to prevent memorization. Users must score at least 3/5 to proceed. Failed attempts re-shuffle entirely new questions
  - **Tier 3 — Voice Verification:** Users read a randomly selected empowerment passage aloud. The recording is analyzed using **Web Audio API pitch detection** (autocorrelation algorithm) to verify a female voice frequency range (>155 Hz). Passages rotate to prevent pre-recording forgery
- Step-by-step progress bar with labeled stages (Identity → Questions → Voice → Welcome)

### 2. 📖 Anonymous Story Sharing
- Welcoming page with warm, supportive visuals
- **Multiple sharing formats:**
  - ✍️ Written stories with a rich text composer
  - 🎙️ Real voice recording via device microphone (using `expo-av`)
  - 🎨 Custom SVG drawing canvas (using `react-native-svg` + `PanResponder`)
  - 🖼️ Image uploads from camera roll (using `expo-image-picker`)
- Writing prompts to inspire sharing (*"The day I felt invisible..."*)
- Heart reactions and supportive comment threads
- AI content moderation (hate speech filtering)
- **Delete** your own posts
- **Mute** other users (their content is hidden from your view only)
- Report harmful content to moderation team

### 3. 📚 Learn With Love — *Secret Learning Space*
- Peer-to-peer educational content sharing
- **Categories:** Self-Love, Self-Defense, Psychology, Human Rights, Law & Rights for Women
- **Formats:** Text guides, voice messages (masked), video (face blurred)
- Users can both teach and learn (voluntary)
- AI moderation for inappropriate uploads

### 4. 🚨 Emergency Support Access
- Disguised as a "Calculator" icon for safety
- Manual region/location selection (no auto-detection for privacy)
- Instant access to NGO shelters, legal aid, and 24/7 mental health helplines
- **Interactive emergency chatbot** that suggests helplines and guides users through options
- Direct call functionality for emergency contacts
- No data stored unless user gives explicit consent

### 5. 👯 Sisterhood Space — *Themed Voice Rooms*
- Voice-only rooms for emotional safety
- **Room Themes:**
  - 🧒 Teen's Talk — Girls 13–19 sharing teenage life struggles
  - 👩 Mother's Healing Circle — Mothers healing from trauma
  - 💫 Girls Who Dream — Sharing goals and dreams
  - 💪 Women for Women — Adult women sharing wisdom
- Active user count per room
- Automated audio scanners for safety
- User reporting and moderator review

### 6. 💝 Love From Sisters — *Mutual Aid*
- Anonymous, respectful requests in a virtual letter box
- Open for one week each month (to prevent overload)
- Request examples: *"I need a sanitary kit"*, *"I want to learn online but can't afford books"*
- Platform verifies requests privately with user consent
- Secure payment gateway for donations
- Privacy-first logistics

### 7. 🕊️ Emotional Sanctuary
- **Letter to Unknown:** Write anonymous letters on the 1st of each month; shuffled and sent to another user on the last day
- **Letter to...** (not saved, deleted after writing):
  - God, Future Self, Past Self, Someone You Miss, Someone in Heaven, Anyone who holds a space in your heart
- A sacred space to let go, cry, laugh, forgive, or confess

### 8. ⚙️ Settings & Privacy
- View and manage muted users
- Unmute users at any time
- Privacy-first design — muting is local-only and invisible to the muted user

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | [React Native](https://reactnative.dev/) | Cross-platform mobile & web app |
| **Platform** | [Expo SDK 57](https://expo.dev/) | Build toolchain, dev server, OTA updates |
| **Navigation** | [React Navigation 7](https://reactnavigation.org/) | Stack-based screen navigation |
| **State Management** | React Context API | Global app state (user, stories, muted users, letters) |
| **Persistence** | [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Local device storage for offline data |
| **Audio Recording** | [expo-av](https://docs.expo.dev/versions/latest/sdk/av/) | Real microphone recording & playback |
| **Image Picker** | [expo-image-picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/) | Camera roll image uploads |
| **Drawing Canvas** | [react-native-svg](https://github.com/software-mansion/react-native-svg) + PanResponder | Custom SVG touch-drawing |
| **Animations** | React Native Animated API | Entrance animations, petal effects, pulse verification |
| **Icons** | [@expo/vector-icons (Ionicons)](https://icons.expo.fyi/) | 900+ icons across the UI |
| **Haptics** | [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) | Tactile feedback on interactions |
| **Linking** | [expo-linking](https://docs.expo.dev/versions/latest/sdk/linking/) | Direct phone calls from emergency support |
| **Safe Area** | [react-native-safe-area-context](https://github.com/th3rdwave/react-native-safe-area-context) | Notch/status bar safe rendering |
| **Web Support** | [react-native-web](https://necolas.github.io/react-native-web/) | Run the app in any web browser |

---

## 📁 Project Structure

```
silenced-voices/
├── App.js                          # Root component with navigation stack
├── app.json                        # Expo configuration
├── package.json                    # Dependencies and scripts
├── index.js                        # Entry point
├── assets/                         # App icons, splash screens
├── src/
│   ├── context/
│   │   └── AppContext.js           # Global state (user, stories, mutedUsers, letters, requests)
│   ├── theme/
│   │   └── colors.js               # Design system color palette
│   ├── screens/
│   │   ├── LoginScreen.js          # Signup/Login with AI verification modal
│   │   ├── HomeScreen.js           # Dashboard with module cards & affirmations
│   │   ├── StorySharingScreen.js   # Story feed, voice, drawing, image, mute/delete
│   │   ├── SisterhoodSpaceScreen.js# Voice rooms with themes
│   │   ├── LearnWithLoveScreen.js  # Educational content hub
│   │   ├── EmergencySupportScreen.js# Disguised emergency access + chatbot
│   │   ├── LoveFromSistersScreen.js# Mutual aid letterbox
│   │   ├── EmotionalSanctuaryScreen.js# Letter writing sanctuary
│   │   ├── LetterWritingScreen.js  # Individual letter composer
│   │   └── SettingsScreen.js       # Muted users management
│   ├── components/                 # Reusable UI components
│   ├── navigation/                 # Navigation configuration
│   └── assets/                     # In-app assets
└── dist/                           # Production web build output
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- [Expo Go](https://expo.dev/go) app on your phone (optional, for mobile testing)

### Installation

```bash
# 1. Clone or navigate to the project
cd C:\Users\ASUS\.gemini\antigravity\scratch\silenced-voices

# 2. Install dependencies
npm install

# 3. Start the development server
npx expo start
```

### Running the App

| Platform | Command | Notes |
|----------|---------|-------|
| **Web Browser** | Press `w` after `npx expo start` | Opens in your default browser |
| **Android** | Press `a` or scan QR with Expo Go | Requires Expo Go app |
| **iOS** | Press `i` or scan QR with Camera | Requires Expo Go app |
| **Android Emulator** | Press `a` | Requires Android Studio |

---

## 📱 Screens Overview

| # | Screen | File | Description |
|---|--------|------|-------------|
| 1 | Login / Signup | `LoginScreen.js` | Anonymous entry with AI verification |
| 2 | Home Dashboard | `HomeScreen.js` | Module cards, affirmations, emergency access |
| 3 | Story Sharing | `StorySharingScreen.js` | Multi-format anonymous stories |
| 4 | Sisterhood Space | `SisterhoodSpaceScreen.js` | Themed voice-only rooms |
| 5 | Learn With Love | `LearnWithLoveScreen.js` | Peer-to-peer education hub |
| 6 | Emergency Support | `EmergencySupportScreen.js` | Disguised help access + chatbot |
| 7 | Love From Sisters | `LoveFromSistersScreen.js` | Mutual aid request system |
| 8 | Emotional Sanctuary | `EmotionalSanctuaryScreen.js` | Letter writing sanctuary |
| 9 | Letter Writing | `LetterWritingScreen.js` | Individual letter composer |
| 10 | Settings | `SettingsScreen.js` | Muted users management |

---

## 🔒 Security & Privacy

| Feature | Implementation |
|---------|---------------|
| **Anonymous Identity** | Auto-generated IDs like *BraveRose42*, *HealingMoon7831* — no real names |
| **3-Tier Gender Verification** | Tier 1: Identity checkbox → Tier 2: Knowledge questions (5 from pool of 20, shuffled, 60% pass rate) → Tier 3: Voice pitch analysis via Web Audio API |
| **Anti-Forgery Measures** | Questions and answer options are shuffled per session; voice passages rotate randomly; failed attempts regenerate entirely new question sets |
| **Voice Pitch Detection** | Autocorrelation algorithm analyzes recorded audio; female voice range (>155 Hz) must be detected to pass |
| **Content Moderation** | Automated keyword filtering for hate speech and harmful content |
| **Voice Masking** | Voice recordings in stories are anonymized to preserve identity |
| **No Auto-Location** | Users manually choose their region for emergency services |
| **Local-First Muting** | Muted user lists are stored locally; muted users are never notified |
| **No Personal Data** | No photos, real names, or identifiable information required |
| **Community Safety Pledge** | Users must agree to protect privacy and report unsafe content |
| **Report System** | Every post and room has a report button for moderation review |
| **Ephemeral Letters** | "Letter to..." entries are deleted immediately after writing |

---

## 🗺️ Future Roadmap

- [ ] Backend server with database (Firebase / Supabase) for persistent multi-user data
- [ ] Real-time voice rooms with WebRTC
- [ ] Push notifications for new letters and community updates
- [ ] Multi-language support (Hindi, Spanish, Arabic, French, and more)
- [ ] AI-powered sentiment analysis for emotional support suggestions
- [ ] Professional counselor integration for crisis intervention
- [ ] End-to-end encryption for all communications
- [ ] Mobile app deployment to Google Play Store and Apple App Store
- [ ] Volunteer management dashboard for "Love From Sisters" aid fulfillment
- [ ] Accessibility improvements (screen reader support, high contrast mode)

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.

---

<p align="center">
  <strong>🌸 You're not alone anymore. 🌸</strong><br>
  <em>Silenced Voices — A digital sisterhood built on love, privacy, healing, and purpose.</em>
</p>
