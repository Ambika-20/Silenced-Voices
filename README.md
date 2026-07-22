# 🌺 Silenced Voices

[![Version](https://img.shields.io/badge/version-1.1.0-e8c5e5.svg)](package.json)
[![Expo](https://img.shields.io/badge/Expo-SDK_57-d4b2d8.svg)](https://expo.dev)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> *"A world where your voice matters. A sisterhood of silent warriors."*

**Silenced Voices** is an anonymous, privacy-focused digital sanctuary designed for women and girls to share stories, access educational resources, and find peer support in a safe, moderated environment.

---

## 🌟 Key Features

* **3-Tier Anonymized Verification**: Ensures platform safety through identity pledges, feminine health knowledge checks, and Web Audio API voice-pitch validation (>155 Hz).
* **Multi-Media Story Sharing**: Share stories via text, voice notes, custom canvas drawings, and swipeable multi-image carousels.
* **AI-Powered Comment Moderation**: Real-time toxicity filtering, leetspeak decoding, and threat detection strictly enforced on comment threads.
* **Instagram-Style Comments Sheet**: Interactive slide-up bottom sheet for comment interactions with a sticky composer.
* **Learn With Love**: Curated educational modules covering legal rights, self-defense, psychology, and personal safety.
* **Love From Sisters**: Mutual aid letterbox allowing anonymous peer-to-peer support and resource requests.
* **Disguised Emergency Support**: Quick-access crisis contacts with a discreet calculator interface toggle.
* **Privacy & Local State Control**: Account registration verification, session management, and client-side muting.

---

## 🛠️ Tech Stack

* **Core Framework**: React Native (Expo SDK 57) / React Native Web
* **State & Persistence**: React Context API, `@react-native-async-storage/async-storage`
* **Navigation**: `@react-navigation/native-stack`
* **Media & Canvas**: `expo-image-picker`, `expo-audio`, `react-native-svg`
* **Icons & Styling**: `@expo/vector-icons`, Custom Theme System

---

## 🚀 Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/) (v18 or higher)
* [Expo Go](https://expo.dev/go) app on mobile (optional)

### Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/silenced-voices.git
   cd silenced-voices
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npx expo start
   ```

---

## 📁 Project Structure

```
silenced-voices/
├── App.js                   # Main navigator & app entry point
├── package.json             # Project dependencies & scripts
└── src/
    ├── context/             # AppContext & storage state handlers
    ├── theme/               # Colors & design tokens
    └── screens/             # UI Screen components
        ├── LoginScreen.js
        ├── HomeScreen.js
        ├── StorySharingScreen.js
        ├── SisterhoodSpaceScreen.js
        ├── LearnWithLoveScreen.js
        ├── EmotionalSanctuaryScreen.js
        ├── EmergencySupportScreen.js
        ├── LoveFromSistersScreen.js
        ├── LetterWritingScreen.js
        └── SettingsScreen.js
```

---

## 🔒 Security & Privacy

* **Zero PII Collection**: No real names, emails, or precise location data required.
* **Anonymous Identifiers**: System-generated pseudonyms (e.g., *BraveRose42*).
* **Local-First Safety**: Muted users, session tokens, and navigation states managed locally.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.

---

<p align="center">
  <strong>🌸 You're not alone anymore. 🌸</strong><br>
  <em>Silenced Voices — A digital sisterhood built on love, privacy, healing, and purpose.</em>
</p>
