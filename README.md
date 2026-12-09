# COSMOS Journal — Fresh MERN Application

A new MERN implementation for **COSMOS – Bi-Annual Refereed Journal**. This repository was created from scratch. The original COSMOS archive was used only as a source for journal wording, policy information, contact details and selected brand artwork; no previous application source code or dashboard implementation was reused.

## Stack
- MongoDB + Mongoose
- Express.js / Node.js REST API
- React 18 + Vite
- JWT authentication and bcrypt password hashing
- Multer manuscript upload (PDF, DOC, DOCX; 20 MB limit) and combined legacy-archive PDF upload (PDF; 100 MB limit)

## Separate portals
- Author: `/author/login`, `/author/register`, `/author/dashboard`
- Admin: `/admin/login`, `/admin/dashboard` (sidebar sections for manuscript management, journal issues, reviewer accounts and pre-2025 archives)
- Reviewer: `/reviewer/login`, `/reviewer/dashboard`

Author registration always creates an `author` account. The administrator portal accepts only accounts whose database role is `admin`. There is no public admin registration.

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas

## Setup
1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI`, a long random `JWT_SECRET`, and a strong `ADMIN_PASSWORD` (at least 12 characters).
3. In a terminal:
   ```bash
   cd server
   npm install
   npm run seed:admin
   npm run dev
   ```
4. In another terminal:
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173`.

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

## Main API
- `POST /api/auth/register` — author registration
- `POST /api/auth/author/login` — author-only login
- `POST /api/auth/admin/login` — admin-only login
- `POST /api/submissions` — author manuscript submission
- `GET /api/submissions/mine` — author's own submissions
- `GET /api/articles`, `GET /api/issues` — public published content
- `GET /api/admin/stats`, `GET /api/admin/submissions` — admin/editor views
- `PATCH /api/admin/submissions/:id/status` — editorial status decision
- `POST /api/admin/submissions` — admin-created manuscript (multipart form with `manuscript` file)
- `POST /api/admin/issues` — create a volume/issue
- `POST /api/admin/archives/legacy` — upload a single combined pre-2025 archive PDF (multipart form with `archivePdf` file)
- `GET /api/archives/legacy` and `GET /api/archives/legacy/:id/download` — public legacy archive list and PDF download
- `POST /api/admin/reviewers` — create reviewer accounts (admin only)
- `POST /api/admin/submissions/:id/assign-reviewer` — assign a reviewer
- `GET /api/reviewer/assignments`, `POST /api/reviewer/submissions/:id/review` — reviewer workspace
- `POST /api/admin/submissions/:id/publish` — publish accepted article into an issue
- `POST /api/admin/submissions/:id/deposit-doi` — submit metadata to Crossref

## MongoDB collections
`users`, `submissions`, `issues`, and `legacyarchives`. Submissions contain manuscript metadata, author list, file reference, editorial status, reviewer assignment records, issue link and DOI field.

## Journal content
The public site retains COSMOS journal identity and source content about the journal overview, Commerce and Management focus, aims, scope, research areas, author instructions, double-blind peer review, publication ethics, open access, bi-annual frequency, editorial contact and publisher institution.

## Important deployment notes
- Configure HTTPS, secure secrets and a production MongoDB database before deployment.
- Uploaded files are stored under `server/uploads`. Render and similar hosts may use ephemeral disks; attach a persistent disk at this path or configure durable object storage before accepting real manuscripts or legacy PDFs. Back up this directory and the MongoDB database. Add antivirus scanning for production.
- Configure SMTP if email notifications/OTP are required; this starter currently uses email + password authentication.
- Crossref DOI registration requires a valid Crossref account, DOI prefix, ISSN, publisher/depositor metadata and a public article landing-page URL. Crossref deposit code is included. The administrator can submit a published article for deposit from the Admin Dashboard once the verified Crossref credentials, DOI prefix, ISSN and public URL are configured. Crossref must accept/process the deposit before the DOI resolves publicly.
- The original COSMOS source includes policy statements such as the review duration and fee information. Confirm current journal policy with the editorial office before public launch.
- Run `npm run build --prefix client` to create the production frontend build.
