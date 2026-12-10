# UniExpert

### AI-Powered Expert Discovery and Academic Collaboration Platform

[![Notion Workspace](https://img.shields.io/badge/Notion-Project%20Workspace-000000?style=for-the-badge&logo=notion&logoColor=white)](https://app.notion.com/p/3f63c6f2b87f8081bd58fd99ca8f2ca0?source=copy_link)
[![GitHub Repository](https://img.shields.io/badge/GitHub-zafor2002%2FUniExpert-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/zafor2002/UniExpert)
[![Course](https://img.shields.io/badge/Course-SE%20331%20Capstone-blue?style=for-the-badge)](https://github.com/zafor2002/UniExpert)
[![Semester](https://img.shields.io/badge/Semester-Fall%202026-orange?style=for-the-badge)](https://github.com/zafor2002/UniExpert)

---

## 📌 Project Overview

**UniExpert** is an intelligent, AI-powered academic discovery and collaboration platform engineered to break down institutional silos in higher education. University students undertaking final-year capstone projects, theses, and innovative research consistently face friction in identifying, evaluating, and contacting specialized researchers, faculty advisors, and industry mentors.

UniExpert replaces rigid keyword directories with a **problem-first discovery engine**:
1. Students submit unstructured, natural-language project statements.
2. The AI inference engine extracts domain classifications and prerequisite skills with a rule-based keyword taxonomy.
3. Candidate experts are compared with the project text using TF-IDF and cosine similarity (scikit-learn).
4. Matches are ranked using a multi-criteria hybrid scoring engine integrating domain relevance, skill overlap, research alignment, credential verification, and calendar availability.
5. Every recommendation provides Explainable AI (XAI) justifications.
6. A set-cover optimizer detects multidisciplinary team skill gaps ($\Delta \mathcal{K}$).
7. Inbound solicitations are mediated through an auditable Finite State Machine (FSM) with anti-burnout faculty quotas.

---

## 🔗 Project Spaces & Notion Integration

| Platform | Resource Link | Description |
| :--- | :--- | :--- |
| **Notion** | [UniExpert Notion Workspace](https://app.notion.com/p/3f63c6f2b87f8081bd58fd99ca8f2ca0?source=copy_link) | Central capstone workspace, task management, sprint logs, and research notes. |
| **GitHub** | [zafor2002/UniExpert](https://github.com/zafor2002/UniExpert) | Official source repository, documentation, LaTeX specifications, and codebase. |

### How to Connect Git & Notion
1. **In Notion:** Open the [UniExpert Notion Page](https://app.notion.com/p/3f63c6f2b87f8081bd58fd99ca8f2ca0?source=copy_link), type `/github`, and choose **GitHub Synced Database** or **Paste as Preview** using `https://github.com/zafor2002/UniExpert`.
2. **In GitHub:** Go to **Settings** $\rightarrow$ **Integrations** or use GitHub Actions to trigger updates in Notion databases whenever commits, PRs, or issues are opened.
3. **Commit Linking:** Tag Notion task IDs in commit messages (e.g., `git commit -m "feat(nlp): add entity extractor #task-id"`).

---

## 👥 Academic Team & Supervision

- **Course:** `SE 331 — Software Engineering Design Capstone Project`
- **Department:** Department of Software Engineering, Faculty of Science & Information Technology
- **Academic Term:** Fall 2026 (October — December 2026, 12 Weeks)
- **Date of Submission:** October 14, 2026
- **Agile Development Journal:** [**`JOURNAL.md`**](./JOURNAL.md) (Chronological Daily Activity Log)
- **Project Kanban Board:** [**`KANBAN.md`**](./KANBAN.md) (Synced with Notion Tasks & Feature Readiness Trackers)

### 👨‍💻 Student Engineering Team & Contribution Breakdown

| Team Member | Academic ID & Role | Core Engineering Responsibilities & Modules Delivered | BAETE Criteria Ownership |
| :--- | :--- | :--- | :--- |
| **Abu Zafor**<br/>`@zafor2002` | **ID:** `232-35-331`<br/>*Team Lead & System Architect* | • **Project Architecture & LaTeX Specifications:** Authored formal Proposal, SRS (IEEE 830), and Final Documentation (64 pages).<br/>• **AI Matchmaking Formulation:** Designed mathematical model $\mathcal{S}(u, e) = \sum w_i S_i$, rule-based entity extractor, and complexity metric.<br/>• **Explainable AI (XAI) Engine:** Formulated multi-axis radar decomposition ($S_{\text{domain}}, S_{\text{capacity}}, S_{\text{citation}}$) and feature attribution.<br/>• **Set-Cover Co-Advisor Optimizer:** Implemented greedy approximation for multidisciplinary team skill deficits ($\Delta\mathcal{K}$).<br/>• **FSM Lifecycle Design:** Defined 7-state proposal state machine, SLA timers, and supervisor review policies.<br/>• **Notion & Sprint Management:** Continuous synchronization with DIU Capstone Command Center. | **Criterion 4 (P1–P4):**<br/>Complex Problem Formulation, Mathematical Modeling & Systemic Analysis |
| **Anamul Haque**<br/>`@smanamulhaque` | **ID:** `232-35-285`<br/>*Full-Stack & Systems Lead* | • **Local AI Pipeline:** TF-IDF and cosine-similarity matching that runs on a normal CPU at no cost.<br/>• **Full-Duplex WebSockets (RFC 6455):** Built Team Chat with multi-tab session isolation, typing indicators and presence.<br/>• **Live Video Consultation Room:** Developed interactive meeting canvas, media state toggles (mic/cam/share), hand-raising queue, and collaborative live agenda checkoffs.<br/>• **Audit Ledger:** Engineered append-only SHA-256 hash chain (`merkle_tree.py`, `/api/audit/verify`) with live non-repudiation proof.<br/>• **Supervision Report (PDF/CSV):** Built a pure-Python ReportLab export of advisor workload and the audit chain.<br/>• **Supervisor Contribution Endorsement:** Created grading & endorsement modal sealed on the hash chain.<br/>• **Docker Stack & Testing:** Multi-container orchestration and automated multi-tab WebSocket test harness. | **Criterion 5 (Modern Tools):**<br/>FastAPI, scikit-learn, WebSockets, SHA-256 hash chain, ReportLab, Docker |

#### 🤝 Collaborative Engineering & Pair Programming
- **Weekly Advisory Syncs:** Joint bi-weekly consultation meetings with faculty supervisor **Md. Shohel Arman**.
- **Cross-Module Integration:** End-to-end integration between frontend React components and backend FastAPI asynchronous services.
- **Continuous Quality Assurance:** Automated regression testing, TypeScript compilation verification, and continuous Git attribution.
- **Activity & Sprint Tracking:** Comprehensive daily sprint logs documented in [**`JOURNAL.md`**](./JOURNAL.md).

### 👨‍🏫 Faculty Supervision
- **Md. Shohel Arman** — Assistant Professor, Department of Software Engineering

---

## 📄 Formal Deliverables

| Document | Source File | Compiled Deliverable | Edition | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Capstone Proposal (Full)** | [`uniexpert_proposal.tex`](./uniexpert_proposal.tex) | [**UniExpert_Proposal_Fall2026.pdf**](./UniExpert_Proposal_Fall2026.pdf) | Comprehensive (17 Pages) | Complete 11-section capstone proposal with comprehensive models, work breakdown, and architecture. |
| **Capstone Proposal (Minimalist)** | [`uniexpert_proposal_minimal.tex`](./uniexpert_proposal_minimal.tex) | [**UniExpert_Proposal_Minimal.pdf**](./UniExpert_Proposal_Minimal.pdf) | Minimalist (5 Pages) | High-density 5-page executive proposal with mathematical models, TikZ architecture, tech stack, MoSCoW matrix, and timeline. |
| **Software Requirements Specification (Full)** | [`uniexpert_srs.tex`](./uniexpert_srs.tex) | [**UniExpert_SRS.pdf**](./UniExpert_SRS.pdf) | Comprehensive (24 Pages) | Formal IEEE 830 / ISO 29148 specification with 20 requirement cards, context diagram, ER models, and RTM. |
| **Software Requirements Specification (Minimalist)** | [`uniexpert_srs_minimal.tex`](./uniexpert_srs_minimal.tex) | [**UniExpert_SRS_Minimal.pdf**](./UniExpert_SRS_Minimal.pdf) | Minimalist (8 Pages) | Streamlined 8-page IEEE 830 baseline with minimalist title page, context diagram, consolidated 20-FR matrix, NFR benchmarks, data dictionary, RTM, and committee sign-off. |
| **Capstone Final Documentation (Full)** | [`uniexpert_final_documentation.tex`](./uniexpert_final_documentation.tex) | [**UniExpert_Report.pdf**](./UniExpert_Report.pdf) / [**UniExpert_Documentation.pdf**](./UniExpert_Documentation.pdf) | Publication-Grade (Times New Roman, 64 Pages) | Official Daffodil International University (DIU) Capstone Final Documentation format in Times New Roman (`newtxtext`, `newtxmath`): Chapters 1--5 with Concise Introduction, Objectives, 10 Crisp Key Features, 6 Scenarios, 6 Stakeholders, 5 User Profiles (12-row cards), 10 Scope areas, 5 Feasibility aspects, 5 Block Diagrams, 26 FRs, 21 NFRs (7 categories), Minimalist Zero-Overlap Use Case Diagram (5 Subsystem Packages), 25 Use Case Descriptions (dedicated tables), Zero-Intersection DFD Level-0 \& Level-1, 6 Sequence Diagrams, 6 State Diagrams, 3x3 Topological ERD, and 3-Tier UML Class Diagram. All orphaned pages and empty gaps completely eliminated. |

---

## 🏗️ Full-Stack Project Architecture

The project is structured into dedicated, decoupled directories:

```
SE 331 capstone project/
├── frontend/                       # React 18 + TypeScript + Vite + Tailwind CSS 
├── backend/                        # FastAPI Python 3.11 Backend (REST + WebSockets + AI)
├── docker-compose.yml              # Multi-container orchestration (Postgres, Qdrant, Backend, Frontend)
├── SCREENS_EXPLANATION.md          # Original screen designs
└── ...
```

---

## 💻 Frontend Application (React + TypeScript)

A publication-grade, interactive **React 18 + TypeScript + Tailwind CSS** frontend is located in the [`frontend/`](./frontend) directory.

### Quick Start
```bash
# Navigate to frontend folder
cd frontend

# Install dependencies (if not already installed)
npm install

# Start Vite dev server (runs on port 5173 with backend proxy)
npm run dev
# -> Local: http://localhost:5173/
```

---

## ⚙️ Backend Application (FastAPI + SQLite / PostgreSQL)

The Python FastAPI backend is located in the [`backend/`](./backend) directory.

### Quick Start (Local Python)
```bash
# Navigate to backend folder
cd backend

# Create virtual environment & install requirements
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Run FastAPI dev server
uvicorn app.main:app --reload --port 8000
# -> Interactive Swagger API Docs: http://localhost:8000/docs
```

An empty database is filled with test accounts on first start. Their emails, the password and three sample project descriptions are in [`DEMO_ACCOUNTS.txt`](./DEMO_ACCOUNTS.txt). Change or delete these accounts before real users join.

### Quick Start (Docker Compose - Recommended)
```bash
# Start all 4 services (PostgreSQL, Qdrant, Backend API, Frontend)
docker-compose up --build
```

### What each role can do
1. **Visitor:** landing page, registration with a university email, and sign-in (locked for a while after repeated failures).
2. **Student:** profile; problem statement and skill review; ranked advisors with score explanation and comparison; skill gap and co-advisor suggestion; send, revise and withdraw proposals; report a problem; book consultation times (with `.ics` file); project workspace with milestones, links and team chat; video meeting room; endorsements and final evaluation.
3. **Faculty advisor and industry mentor:** profile and publications; accept, decline or ask for changes; team limit and an "accepting new teams" switch; publish office hours; workspace, chat and endorsements.
4. **Coordinator:** supervision load and unmatched students; faculty tier verification (Tier 1 is the highest); quota per tier; disputes.
5. **Administrator:** skill list and search index; user roles and account status; system health.
6. **Auditor:** hash-chained audit trail with verification and CSV export; supervision report as PDF or CSV.

Not built yet: email verification, multi-factor sign-in, CV and file uploads (the workspace stores links), publication import from Google Scholar / ORCID, and date-range leave settings.

> 📖 **Screen designs:** for the original design of the screens (some features there are not built), see [**`SCREENS_EXPLANATION.md`**](./SCREENS_EXPLANATION.md).

---

## 💻 Vue.js Minimalist Prototype

A full-featured, high-fidelity **Vue 3 + Vite + Tailwind CSS** prototype is included in the [`prototype/`](./prototype) directory.

### Quick Start
```bash
# Navigate to prototype folder
cd prototype

# Install dependencies (already prepared)
npm install

# Start Vite dev server
npm run dev
# -> Local: http://localhost:5173/
```

### Minimalist, Role-Based Interface Architecture:
The prototype features an ultra-clean, monochromatic academic layout where navigation and capabilities strictly adapt to the selected role:

1. 🎓 **Student Lead Workspace (`Abu Zafor - 232-35-331`, Team *BioShield AI*):**
   - **AI Matchmaking:** Problem ingestion, rule-based entity extraction, multi-criteria weight tuning sliders ($w_1, w_2, w_3, w_4$), ranked matches, and Explainable AI (XAI) modal ($S_{\text{final}} = S_{\text{tier}} \cdot \sum w_i S_i$).
   - **Skill Gap Optimizer ($\Delta\mathcal{K}$):** Visual competency readiness bar, deficit detection ($\Delta\mathcal{K} = \mathcal{K}_{\text{project}} \setminus \bigcup \mathcal{K}_m$), and set-cover cross-department co-advisor suggestions.
   - **My Applications (FSM):** 4-stage lifecycle tracking (`DRAFT` $\rightarrow$ `SUBMITTED` $\rightarrow$ `UNDER_REVIEW` $\rightarrow$ `ACCEPTED` / `DECLINED`) and collaborative milestone notes.
   - **Book Office Hours:** Direct atomic reservation of faculty consultation slots with `.ics` calendar sync.

2. 👨‍🏫 **Faculty Advisor Workspace (`Md. Shohel Arman`):**
   - **Advisory Inbox:** Actionable queue of student proposals with 1-click **Accept** (auto-decrements quota), **Decline with Reason**, or **Request Scope Revision**.
   - **Supervisory Capacity:** Anti-burnout quota meter (max 5 teams/semester cap) and custom 30-min office hours slot manager.
   - **Active Supervised Groups:** Direct management of accepted capstone teams and milestone review tracking.

3. 🏛️ **Department Coordinator Workspace (`Prof. Dr. Syed Akhter Hossain`):**
   - **Faculty Load Heatmap:** Department-wide supervisory load-balancing grid (SWE, CSE, CIS) with overload alerts.
   - **Co-Advisory Endorsements:** Formal review and sign-off queue for cross-departmental supervision agreements.
   - **Allocation Analytics:** Real-time departmental metrics (124 students, 36 teams, 88.9% allocation rate).

4. 👔 **Industry Mentor Workspace (`Engr. Tanvir Ahmed`, Principal AI Architect):**
   - **Mentorship Inquiries:** Evaluation queue for industry co-supervision proposals.
   - **Office Hours & Sync:** Evening/weekend practitioner consultation slots.
   - **Technical Reviews:** Architectural and code quality attestation stamps for student Git repositories.

5. 🔍 **Compliance Auditor Workspace (`DIU Quality Assurance Cell`):**
   - **Cryptographic Audit Ledger:** Append-only SHA-256 Merkle chained event blocks with role and keyword filters.
   - **Accreditation Reports:** One-click official BAETE (Criterion 4 & 5) compliance audit dossier export (CSV).
   - **Merkle Chain Verification:** Live automated hash-chain validation tool.

---

## 🚀 Deployment (Vercel & Cloud Hosting)

UniExpert is optimized for modern cloud deployment:

### 1. Deploying the Frontend to Vercel
The frontend is built with React 19, TypeScript, and Vite. Both root and frontend configurations are included for 1-click Vercel deployment:

1. Go to [Vercel Dashboard](https://vercel.com/new) and click **"Add New..."** $\to$ **"Project"**.
2. Select your imported GitHub repository: `zafor2002/UniExpert`.
3. **Project Settings:**
   - **Framework Preset:** Vite
   - **Root Directory:** `./` (or `frontend` if deploying frontend alone)
   - **Build Command:** `npm --prefix frontend run build` (auto-detected via `vercel.json`)
   - **Output Directory:** `frontend/dist` (auto-detected via `vercel.json`)
4. **Environment Variables (Optional):**
   - `VITE_API_BASE_URL`: URL of your deployed backend (e.g., `https://uniexpert-backend.onrender.com/api`).
   - *Note:* The frontend needs the backend. Without a reachable API, sign-in and data screens do not work.
5. Click **"Deploy"**. Your application will be live globally in under 60 seconds with SSL and SPA routing.

---

## 🏛️ System Architecture

```mermaid
graph TD
    Client["Web application (React / TypeScript / Vite)"]
    API["FastAPI backend (REST, WebSocket, JWT)"]

    subgraph Services["Backend services"]
        Match["Matching: keyword taxonomy, TF-IDF, hybrid score"]
        Life["Proposals, quota, endorsements"]
        Audit["SHA-256 audit chain, PDF / CSV report"]
        Live["Chat and meeting signalling"]
    end

    DB[("SQLite by default, PostgreSQL with Docker")]

    Client --> API
    API --> Match
    API --> Life
    API --> Audit
    API --> Live
    Match --> DB
    Life --> DB
    Audit --> DB
    Live --> DB
```

Docker Compose also starts a Qdrant container for a planned vector search; the code does not use it yet.

---

## 📐 Mathematical Formulation

### 1. Hybrid Multi-Criteria Matchmaking
$$S = 0.40\,S_{sem} + 0.25\,S_{skill} + 0.15\,S_{pub} + 0.10\,S_{load} + 0.10\,S_{tier}$$
Each part is on a 0–100 scale:
- $S_{sem}$: TF-IDF cosine similarity between the project text and the expert profile, rescaled.
- $S_{skill}$: share of the required skills the expert has (weighted by the importance the student sets).
- $S_{pub}$: logarithm of a citation estimate based on h-index.
- $S_{load}$: share of free supervision slots.
- $S_{tier}$: fixed value per credential tier.

### 2. Team Skill Gap
$$\Delta K = K_{req} \setminus (K_{team} \cup K_{primary})$$
Co-advisors are ranked mainly by how much of $\Delta K$ they cover.

---

## 🛠️ LaTeX Compilation

To compile the LaTeX deliverables locally:

```powershell
# ==========================================
# Comprehensive Editions
# ==========================================
# Capstone Proposal (Comprehensive, 17 Pages)
pdflatex -interaction=nonstopmode -jobname=UniExpert_Proposal_Fall2026 uniexpert_proposal.tex
pdflatex -interaction=nonstopmode -jobname=UniExpert_Proposal_Fall2026 uniexpert_proposal.tex

# Software Requirements Specification (SRS) (Comprehensive, 24 Pages)
pdflatex -interaction=nonstopmode -jobname=UniExpert_SRS uniexpert_srs.tex
pdflatex -interaction=nonstopmode -jobname=UniExpert_SRS uniexpert_srs.tex

# ==========================================
# Minimalist Editions
# ==========================================
# Capstone Proposal (Minimalist, 5 Pages)
pdflatex -interaction=nonstopmode -jobname=UniExpert_Proposal_Minimal uniexpert_proposal_minimal.tex
pdflatex -interaction=nonstopmode -jobname=UniExpert_Proposal_Minimal uniexpert_proposal_minimal.tex

# Software Requirements Specification (SRS) (Minimalist, 8 Pages)
pdflatex -interaction=nonstopmode -jobname=UniExpert_SRS_Minimal uniexpert_srs_minimal.tex
pdflatex -interaction=nonstopmode -jobname=UniExpert_SRS_Minimal uniexpert_srs_minimal.tex
```

---

## 📜 License
This project is developed for academic evaluation in **SE 331: Software Engineering Design Capstone Project** at the Department of Software Engineering.
