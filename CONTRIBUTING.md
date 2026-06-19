# Contributing to MindMap AI 🧠

Thank you for considering contributing! MindMap AI is open source and we welcome contributions of all kinds — code, design, documentation, and ideas.

## Getting Started

### Prerequisites
- Node.js 20+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your phone (for testing)
- A Supabase account (free tier works)
- An Anthropic API key

### Local Setup

```bash
# 1. Fork and clone the repo
git clone https://github.com/YOUR_USERNAME/mindmap-ai.git
cd mindmap-ai

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local with your keys

# 4. Set up Supabase
# Run supabase/schema.sql in your Supabase project SQL editor

# 5. Start the dev server
npm start
# Scan the QR code with Expo Go
```

## Development Workflow

1. **Create a branch** from `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feat/your-feature-name
   ```

2. **Make your changes** following the code style (ESLint + Prettier enforced)

3. **Test your changes** on both iOS and Android (use Expo Go)

4. **Commit** using conventional commits:
   ```
   feat: add breathing exercise timer
   fix: mood chart not rendering on Android
   docs: update README setup steps
   refactor: extract MoodCard component
   ```

5. **Open a Pull Request** to `develop` with a clear description

## Code Style

- TypeScript strictly typed — no `any`
- Components in `components/` are presentational; logic in `hooks/`
- Store mutations only through Zustand actions
- All API calls go through `services/`
- Styles always in `StyleSheet.create()` at the bottom of the file

## What to Contribute

Check the [Issues](../../issues) tab for:
- 🐛 `bug` — Something broken that needs fixing
- ✨ `enhancement` — New features on the roadmap
- 📖 `documentation` — Docs that need improvement
- 🎨 `design` — UI/UX improvements

## Design Principles

MindMap AI should feel like a trusted friend, not a clinical app:
- Warm and grounded, never preachy
- Privacy-first — user data stays with the user
- Accessible — minimum WCAG AA contrast ratios
- Fast — < 100ms interactions, optimistic UI updates

## Questions?

Open a [Discussion](../../discussions) or join our community Discord (link in README).
