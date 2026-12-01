# UniExpert — Project Kanban Board

> **Synced With:** [UniExpert Capstone Command Center (Notion)](https://app.notion.com/p/3f63c6f2b87f8081bd58fd99ca8f2ca0)  
> **Course:** `SE 331 — Software Engineering Design Capstone Project` (Fall 2026)  
> **Team:** Abu Zafor (`232-35-331`, `@zafor2002`) & Anamul Haque (`232-35-285`, `@smanamulhaque`)  
> **Faculty Supervisor:** Md. Shohel Arman (Assistant Professor, Dept. of Software Engineering, DIU)  
> **Related Log:** [`JOURNAL.md`](./JOURNAL.md)

---

## 📊 Board Summary

| Tracker | 📋 To Do / Not Started | 🚧 In Progress | ✅ Completed | Total |
| :--- | :---: | :---: | :---: | :---: |
| **Capstone Tasks & Deliverables** | 4 | 0 | 12 | **16** |
| **Feature & Readiness Tracker** | 2 | 1 | 19 | **22** |

---

## 🗂️ Capstone Tasks & Deliverables (Kanban)

### 📋 To Do
| Task | Category | Priority | BAETE Criterion | Due Date | Notion |
| :--- | :--- | :---: | :--- | :---: | :---: |
| Implement TOTP 2FA Secret Generation & Validation | Backend & ML | High | Criterion 5 (Modern Tools) | 2026-11-22 | [View](https://app.notion.com/p/41b3c6f2b87f816d8716d424b6396084) |
| Build Faculty Google Scholar & BibTeX Ingestion Worker | Backend & ML | Medium | Criterion 5 (Modern Tools) | 2026-11-30 | [View](https://app.notion.com/p/41b3c6f2b87f81aa8571ee573c932166) |
| Implement Department Load Balancing & Overload Alerts | Frontend | Medium | Criterion 4 (Complex Problem) | 2026-12-07 | [View](https://app.notion.com/p/41b3c6f2b87f81f59b36d78719d23467) |
| Final Oral Defense Slide Deck & Prototype Walkthrough | Defense Prep | High | Criterion 4 (Complex Problem) | 2026-12-18 | [View](https://app.notion.com/p/41b3c6f2b87f81b4ab09fa06045032a9) |

### 🚧 In Progress
*No tasks currently in progress.*

### ✅ Completed
| Task | Category | Priority | BAETE Criterion | Due Date | Artifact / Notion |
| :--- | :--- | :---: | :--- | :---: | :--- |
| Qdrant Vector Embedding & Matching Engine | Backend & ML | Medium | Criterion 5 (Modern Tools) | 2026-11-05 | [Notion](https://app.notion.com/p/41b3c6f2b87f81e2916ac77622900327) |
| SRS & Technical Architecture Document | BAETE Deliverable | High | Criterion 4 (Complex Problem) | 2026-11-15 | [SRS Docx](./UniExpert_Software_Requirements_Specification.docx) · [Notion](https://app.notion.com/p/41b3c6f2b87f81548c3ddf625fe2b433) |
| Decouple Frontend & Backend Repositories | Backend & ML | High | Criterion 5 (Modern Tools) | 2026-11-17 | [Commit `a55d75d`](https://github.com/zafor2002/UniExpert/commit/a55d75d) · [Notion](https://app.notion.com/p/41b3c6f2b87f81e981fdd2bdc79bb835) |
| Weekly Advisory Sync (Md. Shohel Arman) | Advisor Consultation | High | Not Applicable | 2026-11-21 | [Notion](https://app.notion.com/p/41b3c6f2b87f81f2a533de2bb9232029) |
| BAETE Criterion 4 & 5 Defense Dossier | Defense Prep | High | Criterion 4 (Complex Problem) | 2026-11-22 | [Notion](https://app.notion.com/p/41b3c6f2b87f8121b036de037137a43e) |
| Vercel Cloud Deployment & SPA Routing | Frontend | High | Criterion 5 (Modern Tools) | 2026-11-23 | [`vercel.json`](./vercel.json) · [Notion](https://app.notion.com/p/4213c6f2b87f81139894d35715677636) |
| Wire Real-Time WebSocket Channel for Live Team Chat | Frontend | High | Criterion 5 (Modern Tools) | 2026-11-24 | [Notion](https://app.notion.com/p/41b3c6f2b87f81eeb698eae0497311af) |
| Deploy Local Qdrant Vector Collection & Semantic Index | Backend & ML | High | Criterion 5 (Modern Tools) | 2026-11-28 | [Notion](https://app.notion.com/p/41b3c6f2b87f818aa208ecd756edad4f) |
| Connect Advisor Discovery & XAI Radar to Live Matching API | Frontend | High | Criterion 4 (Complex Problem) | 2026-12-02 | [Notion](https://app.notion.com/p/41b3c6f2b87f81ab86cbcbc6480e1195) |
| Wire Faculty Incoming Proposals Review Actions | Frontend | Medium | Not Applicable | 2026-12-05 | [Notion](https://app.notion.com/p/41b3c6f2b87f81879d25c81d20dbec1a) |
| Implement SHA-256 Merkle Chain Integrity Verification | Backend & ML | High | Criterion 4 (Complex Problem) | 2026-12-10 | [Notion](https://app.notion.com/p/41b3c6f2b87f81b98003d3739b7674cc) |
| Automate BAETE Criterion 4 & 5 PDF Export Engine | BAETE Deliverable | High | Criterion 4 (Complex Problem) | 2026-12-12 | [Notion](https://app.notion.com/p/41b3c6f2b87f81d6b957db6597d6839b) |

---

## 🧩 Feature & Readiness Tracker (Kanban)

### ⏳ Not Started
| Feature / Component | Module / Layer | Type | Progress | Notes |
| :--- | :--- | :--- | :---: | :--- |
| [Multi-Factor Authentication (TOTP 2FA)](https://app.notion.com/p/41b3c6f2b87f812c9a49fec293713470) | Public & Identity | Backend API | 10% | TOTP 6-digit verification via Google Authenticator for Coordinator and Auditor roles. |
| [Google Scholar & BibTeX Ingestion Pipeline](https://app.notion.com/p/41b3c6f2b87f8186b090e290eab0cdc0) | Faculty Advisor | Backend API | 20% | Automated scraping and BibTeX parsing to populate faculty publication vector embeddings. |

### 🚧 In Progress
| Feature / Component | Module / Layer | Type | Progress | Notes |
| :--- | :--- | :--- | :---: | :--- |
| [Unresponsive Advisor SLA Dispute Mediation](https://app.notion.com/p/41b3c6f2b87f8126a563f462cd719c80) | Department Coordinator | Full-Stack Feature | 50% | Escalation timer and arbitration modal to reassign stalled student groups. |

### ✅ Completed
| Feature / Component | Module / Layer | Type | Progress | Notes |
| :--- | :--- | :--- | :---: | :--- |
| [Authentication & Brute-Force Lockout Protection](https://app.notion.com/p/41b3c6f2b87f81af8ebadcede0f330b4) | Public & Identity | Full-Stack Feature | 100% | JWT/HMAC auth, 5-attempt lockout, instant post-login hydration, `GET /api/auth/me` + `POST /api/auth/logout`, token expiry enforcement, MFA pending-state isolation, cross-tab sync. |
| [User Registration & Academic Domain Filter](https://app.notion.com/p/41b3c6f2b87f819495a6d282249408cf) | Public & Identity | Full-Stack Feature | 100% | Enforces `@diu.edu.bd` institutional domain, password entropy check, and user persistence. |
| [Student Proposal Formulation & Submission](https://app.notion.com/p/41b3c6f2b87f81ad997cf6cf61e33e58) | Student Lead | Full-Stack Feature | 100% | Natural language problem statement input stored in backend SQLite and proposal feed. |
| [Advisor Discovery & Semantic Fit UI](https://app.notion.com/p/41b3c6f2b87f81228354ed35236669e5) | Student Lead | Frontend UI | 100% | Full 50 faculty profiles live-synced from SQLite `/api/matching/faculty` with hybrid vector & skill re-ranking. |
| [Explainable AI (XAI) Attribution Radar](https://app.notion.com/p/41b3c6f2b87f812bb006d56be08dcdcd) | Student Lead | Frontend UI | 100% | Multi-axis radar chart wired with `/api/matching/xai` showing domain overlap, capacity, and citations. |
| [Co-Advisor Optimization (Set-Cover)](https://app.notion.com/p/41b3c6f2b87f817d9508ca312d8ea5d0) | Student Lead | Full-Stack Feature | 100% | Greedy set-cover algorithm in `set_cover_optimizer.py` wired to live API and frontend. |
| [In-App Team Chat (REST & WebSockets)](https://app.notion.com/p/41b3c6f2b87f8178b583eb4103dc38df) | Student Lead | Full-Stack Feature | 100% | Bidirectional WebSocket streaming, typing indicators, peer presence, SQLite persistence, and Live Video Consultation Room. |
| [Milestone & Contribution Heatmap Tracker](https://app.notion.com/p/41b3c6f2b87f813f8f81cb48066e1785) | Student Lead | Frontend UI | 100% | Supervisor-evaluated individual contribution rubric sealed on append-only SHA-256 Merkle audit trail. |
| [Faculty Incoming Proposals Review Queue](https://app.notion.com/p/41b3c6f2b87f811fbd37c70e717ae70a) | Faculty Advisor | Full-Stack Feature | 100% | Proposal queue switching, Accept/Decline/Negotiate actions wired to `PUT /api/proposals/{id}/status`, quota decrements, Merkle logging. |
| [Faculty Capacity & Anti-Burnout Meter](https://app.notion.com/p/41b3c6f2b87f817f8d86f3bc6eb77ec7) | Faculty Advisor | Full-Stack Feature | 100% | Dynamic supervisory quota decrementing in SQLite, BAETE anti-burnout limits, auto-divert alerts, Merkle audit logging. |
| [Department Supervision Heatmap & Allocation](https://app.notion.com/p/41b3c6f2b87f81338f54dfbaaf88b478) | Department Coordinator | Frontend UI | 100% | Load balancing grid across SWE faculty with overload alerts and 60-second live auto-refresh. |
| [Append-Only SHA-256 Merkle Audit Ledger](https://app.notion.com/p/41b3c6f2b87f81b3b43efa21ef948a23) | Auditor & BAETE | Full-Stack Feature | 100% | Immutable block hashing on state transitions, `/api/audit/verify`, tamper detection simulation, and `AuditTrail.tsx`. |
| [Automated BAETE Criterion 4 & 5 Dossier Export](https://app.notion.com/p/41b3c6f2b87f8143afa8fff116bce224) | Auditor & BAETE | Full-Stack Feature | 100% | Pure-Python ReportLab PDF & CSV engine compiling Criterion 4 (CEP P1–P7) and Criterion 5 (Modern Tools). |
| [Qdrant Vector Semantic Search Engine](https://app.notion.com/p/41b3c6f2b87f81d1b671cf3921503ed0) | Backend & AI | Backend API | 100% | Indexed 50 faculty & mentor profiles across 9 departments; 25/25 benchmark queries verified (<29 ms). |
| [FastAPI Core Service & SQLite Auto-Fallback](https://app.notion.com/p/41b3c6f2b87f814da5dbf75c5986f6a6) | Backend & AI | Backend API | 100% | FastAPI REST endpoints with zero-config `uniexpert.db` SQLite fallback. |
| [37 Screen UI Prototype Suite](https://app.notion.com/p/41b3c6f2b87f81208cbdf5a1d09d0866) | Architecture & Setup | Frontend UI | 100% | All 37 screens across 7 personas unified onto the slate/cobalt/emerald design system. |
| [Resilient API Client with Offline Mock Fallback](https://app.notion.com/p/41b3c6f2b87f81118c05c094ae8cb7ba) | Architecture & Setup | Full-Stack Feature | 100% | `frontend/src/api/client.ts` gracefully falls back to mock states when backend is offline. |
| [Frontend / Backend Architecture Decoupling](https://app.notion.com/p/41b3c6f2b87f8195b875c9be85ca92f1) | Architecture & Setup | DevOps & Docs | 100% | Clean separation into `frontend/` and `backend/` directories with isolated configs and scripts. |
| [Docker Compose Multi-Service Stack](https://app.notion.com/p/41b3c6f2b87f810fb78cdbbc679c1dda) | Architecture & Setup | DevOps & Docs | 100% | `docker-compose.yml`, `backend/Dockerfile`, and `frontend/Dockerfile` verified for 4-service stack. |

---

## 🔄 Workflow Protocol
1. Move cards across **To Do → In Progress → Completed** here and in Notion when implementing or modifying features.
2. Reference the task or feature name in Git commit messages (e.g., `feat(auth): ...` or `docs(kanban): ...`).
