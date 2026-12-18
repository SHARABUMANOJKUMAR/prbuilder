# PR Builder — Firebase & Vercel API Backend Architecture

PR Builder uses **Firebase** and **Vercel Serverless Functions** for authentication, database, storage, payments, and AI:

- **Authentication:** Firebase Authentication (Email/Password & Google Sign-In)
- **Database:** Cloud Firestore Enterprise (`pr-builders-db`, `asia-south1`)
- **Security Rules & Indexes:** [firestore.rules](../firestore.rules) & [firestore.indexes.json](../firestore.indexes.json) configured via [firebase.json](../firebase.json)
- **Storage:** Firebase Storage (`avatars/`, `project-images/`)
- **Serverless APIs (`/api/*`):**
  - `api/cashfree-order.js` — Cashfree v3 order creation
  - `api/cashfree-verify.js` — Cashfree payment verification
  - `api/gemini.js` — Google Gemini career assistant
  - `api/_rateLimit.js` — Per-IP sliding-window rate limiter

## Verification & Deployment

```bash
# Verify Firebase & API backend configuration
npm run backend:verify

# Deploy Firestore security rules & composite indexes
npx -y firebase-tools@latest deploy --only firestore --project pr-builders
```
