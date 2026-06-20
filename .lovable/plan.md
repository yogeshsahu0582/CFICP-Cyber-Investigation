
# Cyber Fraud Intelligence & Correlation Platform (CFICP) — Build Plan

## 1. Branding & Global Styling
- Project name everywhere: **Cyber Fraud Intelligence & Correlation Platform (CFICP)**.
- Use the uploaded magnifier image as the logo (upload via Lovable Assets, reuse in navbar, footer, loading screen, browser favicon, and OG image).
- Font family: **Calibri** (with system fallbacks: `"Calibri", "Carlito", "Segoe UI", sans-serif`).
- Color palette (Tailwind tokens in `src/styles.css`):
  - `--primary` neon green `#00E676`
  - `--background` black `#0A0A0A`
  - `--foreground` white `#FFFFFF`
  - Accents: dark green, charcoal, alert red.
- Global hover effects: green glow on buttons/links, scale + shadow on cards, animated underline on nav links.
- Smooth scrolling, accessible focus rings, responsive (mobile/tablet/desktop).

## 2. Startup Splash / Loader
- On first load of any route, a full-screen centered splash shows the logo with a pulsing glow + rotating scan-ring animation and the title "CFICP — Initializing Intelligence Grid…".
- Auto-dismisses after **3.5 seconds** (session-scoped so it doesn't re-trigger on every internal navigation).

## 3. Lovable Cloud (Backend)
Enable Lovable Cloud. Tables (with RLS + grants):

- `complaints` — id, created_at, victim_name, mobile, email, upi_id, website, account_number, transaction_amount, transaction_date, complaint_text, district, state, status, risk_score, fraud_category, classification_confidence, submitted_by.
- `entities` — id, complaint_id, type (`mobile|email|upi|domain|account`), value (indexed), normalized_value.
- `correlations` — id, complaint_id_a, complaint_id_b, shared_entity_type, shared_entity_value, similarity_score.
- `reports` — id, complaint_id, pdf_url, generated_at.
- `profiles` — id (auth.users), full_name, district, badge_id.
- `user_roles` — separate table with `app_role` enum (`investigator|district_admin|state_admin|super_admin`) + `has_role()` security-definer function (no roles on profiles).

Auth: email/password + Google sign-in via Lovable broker. Auto-create profile via trigger. Investigators sign in to access dashboard; landing/About/Contact are public.

## 4. Routes (TanStack Start, file-based)
Public:
- `/` Home / landing
- `/about` What is CFICP, problem/solution, architecture
- `/modules` 8 dynamic modules grid
- `/workflow` 7-step workflow + flowchart visualization
- `/contact` Contact form + embedded Google Maps iframe (no API key needed) + email/phone
- `/auth` Sign in / Sign up

Protected (`_authenticated/`):
- `/investigate` Step-wise complaint submission wizard (Start Investigation entry)
- `/dashboard` Investigator dashboard (stats, recent complaints, alerts, heatmap placeholder, trends chart)
- `/dashboard/complaints` List + filters (district, category, risk, date)
- `/dashboard/complaints/$id` Case detail: extracted entities, correlation list, fraud-network graph, risk score, timeline, "Generate PDF Report" button
- `/dashboard/network` Global fraud graph across all complaints
- `/dashboard/reports` Generated reports list

## 5. Investigation Flow (the 7 steps, fully working)
Implemented as server functions backed by Lovable Cloud, called from the wizard and case-detail pages.

1. **Submission** — Form (mobile, email, UPI, website, account, txn details, complaint text, district). Zod validation client + server.
2. **NLP Analysis** — Server fn runs keyword + pattern classifier across categories (Task Scam, Investment, KYC, OTP, Loan App, Romance, Job Fraud, Phishing, UPI Fraud, Crypto). Computes confidence from keyword density + regex hits. Stores `fraud_category` + `classification_confidence`.
3. **Entity Extraction** — Regex pipeline for Indian mobiles, emails, UPI IDs (`x@y`), domains, account numbers; inserts into `entities`, normalized (lowercase, strip spaces, +91 normalization).
4. **Correlation Engine** — For each extracted entity, find other complaints sharing it. Also Jaccard/token similarity on complaint text against last N complaints. Writes `correlations` rows with similarity score. Returns "X Similar Complaints Found".
5. **Fraud Graph** — Build nodes (victims, mobiles, UPIs, domains, emails) and edges from correlations. Rendered with a lightweight force-directed graph (`react-force-graph-2d` or custom SVG) — interactive zoom/pan, hover tooltips, color-coded by entity type.
6. **Risk Scoring** — Weighted formula: complaint_count_for_shared_entities × 6, distinct linked entities × 4, recency boost, prior history of victim's reported entities, domain-age heuristic (fallback default if WHOIS not available). Capped at 100. Color-coded badge (green/amber/red).
7. **Report Generation** — Client-side PDF via `jspdf` + `jspdf-autotable` (no native deps): fraud pattern summary, related cases table, indicators list, timeline, recommended actions, generated timestamp + officer name. Stored reference in `reports` table; user gets download.

Dashboard reflects all of this live (queries via TanStack Query + `useSuspenseQuery`).

## 6. Dashboard Widgets
- KPI cards: total complaints, open cases, networks detected, high-risk entities.
- Recent complaints table (clickable rows).
- Top fraud categories bar chart (Recharts).
- 30-day trend line.
- Heatmap-style district list (top 10 districts by complaint count) — placeholder for real geo heatmap (documented as Phase-2).
- Real-time alert panel: new high-risk (>80) complaints appear via Supabase Realtime subscription.

## 7. Contact Page
- Contact form (name, email, subject, message) with Zod validation, stored in `contact_messages` table.
- Embedded Google Maps `<iframe>` centered on **India / New Delhi** (no API key required). Note in plan: user didn't specify an address, so India-wide pin is used; easily editable later.
- Phone, email, office address (placeholder text the user can edit).

## 8. Security Posture (MVP-appropriate, called out clearly)
- RLS on every table; investigators see only assigned/district-scoped data; super_admin sees all (`has_role()` checks).
- Data masking helper for mobile/UPI in list views (`987XXXX210`); full reveal button gated by role.
- Audit log table `audit_events` (user_id, action, target_id, ip, ts) written from server functions for sensitive ops (view full PII, export, download report).
- All form inputs validated with Zod (length caps, regex).
- LOVABLE_API_KEY only ever used server-side (none in this MVP unless we wire AI later).
- Note (set expectations honestly): claims like "98% accuracy", "AES-256 at rest", "TLS 1.3", "ISO 27001", "air-gapped mode" are positioning content shown on the About/Architecture pages — the MVP implements rule-based + similarity NLP and standard Lovable Cloud security (Postgres RLS, TLS in transit, encrypted-at-rest managed storage). True government-grade certifications are out of scope for a web MVP.

## 9. Pages: Marketing Content
- About: Executive Summary, Existing Problem, Proposed Solution, Architecture diagram (rendered as styled SVG/ASCII-art block), Innovation, Advantages, Limitations, Government Use Cases, Final Vision.
- Modules: 8 cards (Complaint Mgmt, Fraud Classification AI, Entity Extraction, Network Analysis, Heatmap, OSINT, Report Generator, Real-Time Alerts).
- Workflow: 7-step vertical timeline + flowchart visualization.

## 10. Tech Choices
- TanStack Start + React 19 + Tailwind v4 (existing stack).
- shadcn/ui components (already installed).
- Recharts for charts.
- `react-force-graph-2d` for fraud network (lightweight, no WebGL native deps).
- `jspdf` + `jspdf-autotable` for PDFs.
- `zod` for validation.
- TanStack Query for all data reads.

## 11. Out of Scope for v1 (called out, easy to add later)
- Real WHOIS / domain-age lookup, OSINT external API integrations, multilingual NLP (Hindi/Marathi/Tamil), voice-to-text, true geo heatmap with India shapefile, inter-state federation, GenAI investigator chat, mobile app, ISO/STQC certifications, air-gapped deployment mode.

## 12. Delivery Order
1. Enable Lovable Cloud, migrations (tables + RLS + grants + roles + trigger).
2. Global theme (colors, Calibri, hover css), logo asset, splash loader, root layout + navbar/footer.
3. Public pages: Home (with "Start Investigation" CTA), About, Modules, Workflow, Contact.
4. Auth pages + protected layout.
5. Server functions: classify, extract entities, correlate, score risk, generate PDF.
6. Investigation wizard.
7. Dashboard + complaint detail + fraud graph + reports list.
8. Realtime alerts + audit logging.
9. SEO meta per route, OG image = logo.
10. Final QA: build, preview health, click through full flow.

Ready to switch to build mode on approval.
