# Abubakar Habib — Frontend Developer & Network Engineer

Personal developer portfolio, interactive engineering playground, and bilingual technical knowledge base built with React 19, TypeScript, Tailwind CSS v4, Three.js, and Firebase.

## Key Features

- **Interactive 3D Globe & Telemetry Map** — Custom Three.js globe visualization and lazy-loaded Leaflet map (`LocationCard`) with Haversine distance calculation from Bihar, India.
- **Dither Vector Canvas** — Custom high-DPI HTML5 `<canvas>` dithered vector field hero backdrop with theme-aware rendering and interactive controls.
- **Hinglish / English Tutorial Hub** — Editorial reading modal with instant Hinglish/English switching, dynamic table of contents, proportional text scaling, lightweight Prism syntax highlighting, and tactile zero-login progressive heart appreciation with Web Audio feedback.
- **Real-Time Firebase Metrics & Admin CMS** — Live Firestore view/like/unique-reader tracking protected by strict security rules, plus a role-gated `/admin` dashboard for managing articles, projects, and contact submissions.
- **Archived Shinobi Dossier (`/dossier`)** — Lazy-loaded interactive creative showcase with custom calibrated Kunai cursor, particle field, and scroll-linked motion.

## Tech Stack

- **Core:** React 19, TypeScript 5.8, Vite 6, React Router 7
- **Styling & Motion:** Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, Geist & Space Grotesk typography
- **Graphics & Mapping:** Three.js, Leaflet (`react-leaflet`), HTML5 Canvas, Web Audio API
- **Backend & Persistence:** Firebase Firestore & Firebase Auth (with hardened `firestore.rules`)

## Local Setup

**Prerequisites:** Node.js `>= 18.0.0` and npm.

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional)**
   Create a `.env.local` file in the project root if you want Web3Forms email delivery enabled alongside Firestore contact storage:
   ```env
   VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

4. **Type-check & build for production**
   ```bash
   npm run lint
   npm run build
   ```

## Architecture Overview

```text
src/
├── App.tsx                  # Root router with React.lazy route splitting & scroll management
├── sections/                # Portfolio landing sections (Hero, About, Skills, Experience, Projects, Articles, Contact, Footer)
├── pages/                   # Lazy-loaded routes: AdminPage (/admin) and NinjaProfilePage (/dossier)
├── components/
│   ├── tutorials/           # Lazy TutorialModal, TutorialLayout, TutorialArticle, BlockRenderer, PrismLight CodeBlock
│   ├── admin/               # Firestore-backed ContentManagerTab for CMS publishing
│   ├── ninja-card/          # Dossier visual identity & particle components
│   └── ui/                  # Shared primitives (TopicLikeButton, NetworkSignalArc, TonalWaveDivider, Button)
├── hooks/                   # Firestore content, engagement stats, active section observer, and custom cursor hooks
├── data/                    # Static fallback portfolio & bilingual tutorial seed data
└── firebase.ts              # Firebase App, Auth, and Firestore initialization
```

## Firestore security

The deployed rules are maintained in `firestore.rules`. Emulator-backed rules tests are in `firestore.rules.test.ts` and run with `npm run test:rules`.
