<div align="center">
  <img src="./assets/images/hane.png" alt="Hane Logo" width="120" />
  <h1>Hane Mobile</h1>
  <p><strong>Where your thoughts take shape.</strong></p>
  <p>The native mobile companion for <strong>Hane</strong> — a fast, dark-first note-taking workspace with flexible boards, real-time labels, and an AI Note Assistant.</p>

  <p>
    <img src="https://img.shields.io/badge/Expo-58-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo 58" />
    <img src="https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React Native 0.88" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Clerk-Auth-6C47FF?style=flat-square&logo=clerk&logoColor=white" alt="Clerk Auth" />
    <img src="https://img.shields.io/badge/TanStack_Query-v5-FF4154?style=flat-square&logo=reactquery&logoColor=white" alt="TanStack Query" />
  </p>
</div>

---

## Overview

**Hane Mobile** brings the Hane workspace to Android, iOS, and Web using React Native and Expo Router. Designed around a seamless, zero-friction dark interface, it syncs your notes, labels, colors, and AI-generated content in real time with optimistic updates and background API synchronization.

---

## Screenshots

| Sign In | Notes Board | Labels Sidebar |
| :---: | :---: | :---: |
| <img src="./assets/screenshots/sign-in.jpg" alt="Sign In" width="240" /> | <img src="./assets/screenshots/list-board.jpg" alt="Notes Board" width="240" /> | <img src="./assets/screenshots/labels-sidebar.jpg" alt="Labels Sidebar" width="240" /> |

| Note Actions | AI Note Assistant | AI PDF to Note |
| :---: | :---: | :---: |
| <img src="./assets/screenshots/note-actions.jpg" alt="Note Actions" width="240" /> | <img src="./assets/screenshots/ai-assistant.jpg" alt="AI Note Assistant" width="240" /> | <img src="./assets/screenshots/ai-pdf-note.jpg" alt="AI PDF to Note" width="240" /> |

---

## Features

- **Google OAuth Authentication** — Seamless sign-in via Clerk SSO (`expo-auth-session` + `expo-web-browser`) with hybrid backend JWT syncing and encrypted native token storage (`expo-secure-store`).
- **Gallery & List Boards** — Switch smoothly between a 2-column masonry Gallery board and a single-column List view from the animated bottom floating dock.
- **Instant Search & Infinite Scroll** — Debounced keyword search with paginated loading and pull-to-refresh.
- **Auto-Saving Note Editor** — Edit notes without a manual save button; changes auto-save on a 500ms debounce and flush automatically on close, with 16 preset card colors.
- **Real-Time Labels & Sidebar** — Slide-out left labels drawer with drag-to-close gestures, instant label creation and deletion, note filtering, and bookmark-ribbon label badges on note cards.
- **Interactive Note Actions Drawer** — Finger-tracking bottom sheet to change note colors, create or toggle labels optimistically, edit, archive, or move notes to Bin.
- **AI Note Assistant** — Persistent full-screen AI chat drawer that converts prompts and attached documents (`expo-document-picker`) into structured notes, saved straight to your board without losing chat state when navigating to notes.

---

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Framework** | Expo SDK 58, React Native 0.88, React 19, Expo Router |
| **Language** | TypeScript (strict mode) |
| **Data & Networking** | TanStack Query v5, Axios (JWT interceptors & auto-refresh) |
| **Authentication** | `@clerk/expo`, `expo-auth-session`, `expo-secure-store` |
| **Animations & Gestures** | `react-native-reanimated`, `react-native-gesture-handler`, `PanResponder` |
| **UI & Icons** | `lucide-react-native`, `expo-image`, `react-native-svg`, `react-native-safe-area-context` |
| **Files & Media** | `expo-document-picker` |
| **Build & Distribution** | EAS Build (`development`, `preview`, `production` profiles) |

---

## Project Structure

```text
src/
├── app/                     # Expo Router screens & protected layouts
│   ├── _layout.tsx          # Providers (Clerk, Query, User, AI Chat) & route guards
│   ├── sign-in.tsx          # Dedicated Google OAuth sign-in screen
│   ├── sso-callback.tsx     # OAuth redirect callback handler
│   └── (tabs)/              # Main authenticated workspace
├── components/              # Shared themed UI primitives
├── constants/               # API endpoints & dark theme color tokens
├── features/
│   ├── ai/                  # AI Note Assistant drawer, input bar, previews & hook
│   ├── auth/                # Google OAuth hook, sign-in card & profile menu
│   ├── home/                # Workspace header, animated dock, boards & labels sidebar
│   └── notes/               # Note cards, ribbon labels, actions drawer, editor & hooks
├── hooks/                   # Theme & color-scheme hooks
├── lib/                     # Axios client & secure token storage
├── providers/               # QueryProvider, UserProvider & AiChatProvider
└── types/                   # Strict TypeScript definitions (notes, users, AI)
```

---

## Environment Variables

Create a `.env.local` file in the project root with:

```env
EXPO_PUBLIC_BASE_URL=https://your-backend-api-url
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key
```

> Make sure your Clerk dashboard has the native redirect URI (`haneapp://sso-callback`) allowlisted for mobile OAuth.

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npx expo start
   ```

   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Press `w` for Web preview

3. **Build an Android APK with EAS**

   - **Development build** (with `expo-dev-client`):
     ```bash
     npx eas-cli@latest build --platform android --profile development
     ```
   - **Standalone preview APK** (installable without Metro):
     ```bash
     npx eas-cli@latest build --platform android --profile preview
     ```

---

## Roadmap

- [ ] Spatial Whiteboard view
- [ ] Archive & Bin management screens
- [ ] Light / Dark theme switcher
- [ ] Rich text formatting & inline media attachments
