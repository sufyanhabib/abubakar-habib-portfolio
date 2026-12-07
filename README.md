# Abubakar Habib — Portfolio

A personal portfolio for frontend development, networking, selected projects, and technical tutorials. The site includes an interactive hero experience, project and skills sections, bilingual tutorials, Firebase-backed engagement, and a contact form.

## Technology

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4
- Motion for interface animation
- Firebase Authentication and Cloud Firestore
- React Router

## Main areas

- **Portfolio:** Hero, About, Skills, Experience, Projects, Articles, and Contact.
- **Tutorials:** Article routes at `/articles/:slug`, with English and Hinglish reading modes.
- **Dossier:** The additional profile experience at `/dossier`.
- **Admin:** The content and contact-message dashboard at `/admin`. Access is controlled by Firebase Authentication and Firestore security rules; the UI alone is not an authorization boundary.

## Run locally

**Prerequisites:** Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Vite serves the development site on port 3000. To create and preview a production build:

```bash
npm run build
npm run preview
```

The repository includes `firebase-applet-config.json` for the client Firebase project configuration. Firebase web configuration is delivered to browsers; protect the project with narrowly scoped Firestore rules, appropriate API-key restrictions, and abuse controls.

Copy `.env.example` to `.env.local` only when enabling optional Web3Forms email forwarding. `VITE_WEB3FORMS_ACCESS_KEY` is a client-side value and is visible in the built application. Do not use it for private credentials.

## Firestore security

The deployed Firestore rules are maintained in `firestore.rules`. Review them whenever changing authentication, admin roles, public engagement, contact submission, or CMS behavior. The current `firestore.rules.test.ts` file is a collection of test-case fixtures; it is not an executable rules test suite. Run emulator-backed security tests before relying on a rules change in production.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run TypeScript's no-emit check (`tsc --noEmit`) |
