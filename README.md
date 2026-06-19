<div align="center">

# 🧠 MindMap AI

### *Your personal mental wellness companion, powered by AI*

[![React Native](https://img.shields.io/badge/React_Native-0.74-61DAFB?logo=react)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-51-000020?logo=expo)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase)](https://supabase.com)
[![Claude AI](https://img.shields.io/badge/Claude-AI_Powered-D97706)](https://anthropic.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-violet)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](CONTRIBUTING.md)

**[Download](#download) · [Features](#features) · [Roadmap](#roadmap) · [Contributing](CONTRIBUTING.md)**

</div>

---

MindMap AI helps you understand your emotional patterns over time. Unlike generic mood trackers, it uses Claude AI to generate **personalized insights**, not just graphs. Log how you feel, journal your thoughts, and chat with Mira — an empathetic AI companion that learns to recognize *your* patterns.

> "Most mental health apps give you a graph. MindMap AI gives you understanding."

---

## ✨ Features

### 📊 Intelligent Mood Tracking
- One-tap daily mood logging with emoji scale
- Tag entries with context (work, sleep, social, etc.)
- **AI-generated insights** after each log — not generic tips, but responses tailored to your note and history

### 📝 AI-Powered Journaling
- Free-form journal with automatic word count
- After saving, Claude reflects back key themes, emotional tone, and growth moments
- Streak tracking to build the habit

### 🤖 Chat with Mira
- Real-time streaming AI companion powered by Claude Sonnet
- Trained to listen, reflect, and suggest — never diagnose
- Responds in your language automatically

### 📈 Pattern Insights *(v1.5)*
- Weekly emotional summaries
- Pattern detection: "You tend to feel better on days you exercise"
- Actionable focus areas for the coming week

### 🔒 Privacy First
- All data stored in your own Supabase instance
- Biometric lock support (Face ID / fingerprint)
- No ads, no data selling, ever

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native + Expo (iOS & Android) |
| Routing | Expo Router (file-based) |
| AI | Anthropic Claude Sonnet 4.6 |
| Backend | Supabase (Auth + PostgreSQL + Realtime) |
| State | Zustand |
| Animations | React Native Reanimated + Lottie |
| CI/CD | GitHub Actions + EAS Build |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- [Expo Go](https://expo.dev/go) on your phone
- A [Supabase](https://supabase.com) project (free)
- An [Anthropic API key](https://console.anthropic.com)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/mindmap-ai.git
cd mindmap-ai

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase and Anthropic keys

# Set up the database
# Copy supabase/schema.sql and run it in your Supabase SQL editor

# Start development
npm start
```

Scan the QR code with **Expo Go** to run on your device.

---

## 📋 Roadmap

### v1.0 — Foundation ✅
- [x] Mood tracking with AI insights
- [x] Journaling with AI reflection
- [x] Mira chat companion
- [x] Supabase auth + data storage
- [x] Streak tracking

### v1.5 — Intelligence 🔨
- [ ] Weekly pattern analysis report
- [ ] Breathing exercise with animated timer
- [ ] Push notification reminders (customizable time)
- [ ] Mood calendar view
- [ ] Journal search

### v2.0 — Depth 🔭
- [ ] Long-term pattern recognition ("You've been more stressed on Mondays")
- [ ] Mood correlation insights (sleep ↔ mood, exercise ↔ mood)
- [ ] Export data as PDF report
- [ ] Widget support (iOS 16+, Android 12+)

### v3.0 — Community 🌱
- [ ] Anonymous community space ("Others feeling the same today")
- [ ] Wearable sync (Apple Health, Google Fit)
- [ ] Therapist sharing mode (optional, opt-in)

---

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup instructions, code style, and how to open a pull request.

**Good first issues** are tagged with `good first issue` in the Issues tab.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ❤️ and a commitment to mental wellness

*If you're struggling, please reach out to a mental health professional.*
*In Indonesia: [Into The Light](https://www.intothelightid.org/) — (021) 7884-5555*

</div>
