# AI-Assisted Development Log: Mini Project 5-6

**Name:** Muhammad Akib Akbar  **ID:** C253064  **Section:** 3AM  **Date:** 10 December 2026

## 1. Task understanding
The brief asks for a Campus Workspace web app in two parts. MP5 is a React single-page app built with Vite and React Router, with the routes `/`, `/login`, `/register`, `/dashboard`, `/notes` and a not-found fallback, a shared layout, reusable components, at least three ShadCN/ui components, a responsive design, and a deployed site. MP6 connects it to Firebase: email/password login limited to verified `@ac.bd` addresses, protected routes, sign-out, and one Firestore collection called `notes` (`title`, `content`, `userId`, `createdAt`) where each user can only access their own notes. It also requires Firestore Security Rules, Firebase configuration in environment variables, and a final deployment.

The parts I found hardest were the email verification flow and the Security Rules, because the rules depend on the verified-email and domain checks working together with the app. This version extends my earlier Secure Login Portal and Notes project. I reused the same Firebase project (`my-first-40b15`) and its authentication and core login idea, and added routing, a landing page, a dashboard, ShadCN/ui, email verification, Firestore notes and the Security Rules.

## 2. AI assistance used
| Tool | What I asked for | What I kept / changed / rejected |
|---|---|---|
| Claude | The full project idea : Vite + React structure, routing, shared layout, reusable components, ShadCN/ui components, Firebase auth and Firestore code, Security Rules, `.env.example`, README, and this log template | I set up my own Firebase project values in `.env`, created the Firestore database, published the rules, deployed it, and tested it myself. I decided not to implement the optional Google sign-in. |
| Claude | Step-by-step help with setup, deployment, Git and GitHub | Followed the steps and reported the errors I got (see section 5 and the notes in section 6). |

## 3. Implementation decisions
- **`onAuthStateChanged` plus a `loading` state:** Firebase restores a saved session asynchronously. While it checks, the app shows "Checking your session" instead of redirecting, so refreshing the page does not wrongly sign out a valid user.
- **Verification enforced in both the UI and the rules:** the interface hides the private pages from unverified users, but anyone can call Firestore directly. The Security Rules check `email_verified` and the `ac.bd` domain, so the data stays protected even if the UI is bypassed.
- **Notes filtered by `userId` in the query:** Firestore rules are not filters. A list request is only allowed if the query itself is limited to the user's own documents, so the query uses `where("userId", "==", uid)` and the rules check ownership as a second layer.
- **Notes sorted in the browser:** combining `where(userId)` with `orderBy(createdAt)` needs a composite index. Sorting the small list in the browser avoids that extra setup.
- **Google sign-in not implemented:** it is optional in the brief, and skipping it keeps the single sign-in path fully covered by the domain and verification checks.
- **After registering, the user is signed out and sent to login:** this makes email verification an explicit step before entering the workspace.
- **Firebase Hosting with a rewrite to `index.html`:** this keeps all Firebase services in one place, and routes such as `/notes` still work when refreshed.
- **Reused my existing Firebase project and created Firestore in production mode:** production mode means no public access. I skipped the optional scheduled backups, which would have required upgrading to the paid Blaze plan.

## 4. Testing performed
Tested on the deployed site at https://my-first-40b15.web.app (after first testing locally).

| Test (on the deployed site) | Expected | Result |
|---|---|---|
| Register with non-@ac.bd email | Rejected | Pass |
| Register with @ac.bd email | Verification email sent | Pass |
| Open /notes before verifying | Verification screen | Pass |
| Login after verifying | Dashboard opens | Pass |
| Refresh on /notes | Still signed in | Pass |
| Add / edit / delete a note | Saved, updated, removed | Pass |
| Second account | Cannot see first account's notes | Not tested on the live site; enforced by the ownership check in the Security Rules |
| Sign out, open /notes | Redirected to /login | Pass |
| Open a made-up URL such as /nope | Not Found page | Pass |

## 5. One error investigated and fixed
**Symptom:** after I staged my project in Git to upload it to GitHub, `git status` listed all my files but `.env.example` was not among them. The brief requires `.env.example` to be submitted.

**Investigation:** I read the staged file list and noticed `.env.example` was missing, while `.env` was correctly absent because of `.gitignore`. I ran `dir -Force .env*` in the terminal to see which files actually existed. Only `.env` was listed, so the placeholder file was gone.

**Root cause:** when I set up my Firebase values, I had renamed `.env.example` to `.env` instead of copying it, so the placeholder file no longer existed.

**Fix:** I created a new `.env.example` containing only placeholders (no real keys), kept my real `.env` untouched, and ran `git add .env.example`.

**Confirmation:** `dir -Force .env*` then showed both files, `git status` listed `.env.example` as a new file with `.env` still absent, and after pushing I checked the GitHub repository page to confirm `.env.example` was there and `.env` was not.

## 6. Personal reflection
This project taught me that a login page is only the visible part of security. The real protection comes from checking things in several places: the form, the protected routes and the Firestore Security Rules. I also learned that Firestore rules do not filter data. The query has to be limited to the user's own notes, and the rules then check it again.

Other problems along the way were useful too. `npm run dev` failed with "'vite' is not recognized" until I ran `npm install` in the project folder. Firestore did not exist in my project, so I had to create it before publishing the rules. My first `git push` was rejected because GitHub had a commit I did not have locally, and `git pull --rebase` fixed it. Keeping the real `.env` out of Git while still submitting `.env.example` taught me to check `git status` before every commit.

If I did it again, I would test with a second account on the live site, and I would try the optional Google sign-in with the same domain and verification checks. I used AI for most of the code, so I made sure I could explain the important files myself: the authentication context, the protected route, the notes service and the Security Rules. I checked the AI's output by running it, testing it on the live site and reading the rules before publishing them.