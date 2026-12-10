# Campus Workspace

**CSE-2340 Software Development I, Mini Project 5-6 (MP5 React SPA + MP6 Firebase Authentication and Firestore)**

A lightweight online workspace where students sign in with a verified institutional email
(`@ac.bd`, including subdomains such as `student@iiuc.ac.bd`) and keep private notes. This
version extends the earlier Secure Login Portal and Notes project: it reuses the same Firebase
project (`my-first-40b15`) and its authentication and core login idea, and builds on them with
React Router navigation, a landing page, a protected dashboard, ShadCN/ui components, email
verification, Firestore note storage and Firestore Security Rules.

- **Live site:** https://my-first-40b15.web.app
- **Repository:** https://github.com/akib956070/campus-workspace

## Features

**MP5 (React SPA)**
- Vite + React with React Router: `/` Home, `/login`, `/register`, `/dashboard`, `/notes`, and a `*` Not Found fallback
- Shared layout (`AppLayout`) with a responsive navbar: active-page highlighting (`aria-current="page"`), current user's email, sign-out, mobile menu
- Reusable components: `Navbar`, `PageHeading`, `SummaryCard`, `NoteForm`, `NoteItem`, `ProtectedRoute`, `VerifyEmailGate`
- Props carry data and event handlers (e.g. `NoteForm onSubmit`, `NoteItem onUpdate/onDelete`); React state drives the interactive behaviour
- ShadCN/ui components used: `Button`, `Card`, `Input`, `Label`, `Textarea`, `Alert`, `Dialog`
- Responsive from phone to desktop (Tailwind CSS)

**MP6 (Firebase)**
- Email/password registration and login; the `@ac.bd` rule is checked in the UI and again in the Security Rules
- Verification email sent at registration; unverified users are shown a verification screen instead of the private pages
- Session restored on refresh (the app waits for Firebase before deciding), unauthenticated users are redirected to `/login`, sign-out locks the private pages again
- Firestore collection `notes` only, with `title`, `content`, `userId`, `createdAt`; create, list (real-time), edit, delete, scoped to the signed-in user's UID
- Security Rules in `firestore.rules`; Firebase config in environment variables

## Design choices where the brief left a decision open

| Decision | Choice | Reason |
|---|---|---|
| Google sign-in (optional) | **Not implemented** | Keeps the only sign-in path fully covered by the domain and verification checks |
| After registering | Verification email is sent, the user is signed out and sent to `/login` | Makes verification an explicit step |
| Signed in but unverified | Private routes show a verification screen (resend / "I have verified" / sign out) at the same URL | Keeps the required route list unchanged |
| Hosting | Firebase Hosting with an SPA rewrite | Same console as Auth/Firestore; deep links such as `/notes` work after refresh |
| Note ordering | Sorted in the browser, not with `orderBy` | `where(userId)` + `orderBy(createdAt)` would need a composite index |
| Component library | ShadCN/ui (JavaScript, Tailwind v3) | Satisfies the "three ShadCN components" requirement |
| Session storage | Firebase SDK default persistence | The app itself never writes passwords or tokens to Firestore or localStorage |

## Project structure

```
src/
  main.jsx, App.jsx           entry point and route table
  components/                 AppLayout, Navbar, ProtectedRoute, VerifyEmailGate,
                              PageHeading, SummaryCard, NoteForm, NoteItem
  components/ui/              ShadCN/ui: button, card, input, label, textarea, alert, dialog
  context/AuthContext.jsx     auth state, register/login/logout, email verification
  hooks/useNotes.js           real-time notes subscription
  services/notesService.js    Firestore CRUD for the `notes` collection
  lib/                        firebase.js (env config), validation.js (@ac.bd rule), utils.js
  pages/                      Home, Login, Register, Dashboard, Notes, NotFound
firestore.rules               Security Rules
firebase.json, .firebaserc    Hosting + rules deployment
.env.example                  placeholder config (copy to .env)
```

## Installation

Requires Node.js 18+.

```bash
npm install
cp .env.example .env      # on Windows: copy .env.example .env, then fill in your values
npm run dev               # opens on http://localhost:5173 (or the next free port)
npm run build             # production build in dist/
```

## Firebase setup

1. In the [Firebase console](https://console.firebase.google.com) create a project (this project uses `my-first-40b15`).
2. **Build > Authentication > Get started > Sign-in method:** enable **Email/Password**.
3. **Build > Firestore Database > Create database** (production mode).
4. **Project settings > General > Your apps:** add a **Web app** and copy its config values.
5. **Authentication > Settings > Authorized domains:** make sure `localhost` and the deployed domain (`my-first-40b15.web.app`) are listed (Hosting domains are added automatically).
6. Optional: **Authentication > Templates** to customise the verification email.

## Environment variables

Firebase web configuration is read from `import.meta.env` in `src/lib/firebase.js`.

| Variable | Where to find it |
|---|---|
| `VITE_FIREBASE_API_KEY` | Web app config `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

`.env.example` holds placeholders and is committed. The real `.env` is in `.gitignore` and must
not be committed or included in the ZIP. Vite inlines these values at **build time**, so rebuild
after changing them.

## Firestore Security Rules

The rules live in `firestore.rules`. They require, for every operation on `notes/{noteId}`:

1. the user is authenticated,
2. `request.auth.token.email_verified == true`,
3. the token email matches `ac.bd` or any `*.ac.bd` subdomain,
4. ownership: `userId` equals the caller's UID (checked on the stored document for read, update and delete, and on the incoming data for create).

Additionally, notes must contain exactly `title`, `content`, `userId`, `createdAt` with the right
types and length limits; `createdAt` must equal the server time on create; `userId` and
`createdAt` cannot be changed on update. Every other path is denied by default.

Publish them with `firebase deploy --only firestore:rules`, or paste the file into
**Firestore Database > Rules** and press **Publish**.

## Deployment (Firebase Hosting)

```bash
npm install -g firebase-tools
firebase login
# in .firebaserc set the project ID (here: my-first-40b15)
npm run build
firebase deploy --only hosting,firestore:rules
```

`firebase.json` rewrites every path to `index.html`, so `/login`, `/notes`, etc. work on refresh.
The `.env` file is only needed on the machine that runs `npm run build`; it is never uploaded.

### Live-site test script (run on the deployed URL)

1. Register with a non-`@ac.bd` address: it is rejected.
2. Register with an `@ac.bd` address: a verification email arrives.
3. Before verifying, sign in: `/dashboard` and `/notes` show the verification screen.
4. Click the link in the email, then **I have verified my email**: the dashboard opens.
5. Refresh the page on `/notes`: you stay signed in.
6. Create, edit and delete a note; confirm the dashboard count changes.
7. Sign out, then open `/notes` directly: you are sent to `/login`.
8. Open a made-up URL such as `/nope`: the Not Found page appears.

## Submission ZIP

The ZIP contains the source code without `node_modules`, `dist`, `.firebase` and the real `.env`
file (only `.env.example` is included).

## Known limitation

Firebase Authentication on the free plan cannot reject a sign-up from another domain on the
server. The app blocks it in the interface, and the Security Rules give any such account no access
to data. Blocking at account creation needs Identity Platform blocking functions (paid plan).