# Product Requirements Document (PRD)
## AI-Powered Tech Recruitment & Resume Screening Automation

### 1. Document Overview
- **Product Name:** RecruiterPilot (AI Tech Recruitment Automation Pipeline)
- **Target User:** Technical Recruiters and Talent Acquisition Specialists
- **Core Objective:** Automate resume parsing, deep technical skill mapping, candidate-to-job matching, and workflow orchestration using AI models and workflow tools (e.g., Antigravity & Orca) to reduce time-to-hire and manual screening overhead.
- **Document Status:** Active Implementation (v1.0)

### 2. Problem Statement
Tech recruiters are overwhelmed by high volumes of inbound applications filled with dense, unstructured technical jargon. Manual resume review, tracking tech stack alignment (e.g., matching microservices vs. simple scripts), and coordinating initial outreach consume up to 70% of a recruiter's workday. This leads to slow response times, missed top-tier engineering talent, and administrative burnout.

### 3. Goals and Success Metrics
- **Reduce Screening Time:** Cut initial resume review and scoring time by 75% per candidate.
- **Improve Matching Accuracy:** Eliminate false positives caused by simple keyword scraping through contextual architectural and stack evaluation.
- **Accelerate Time-to-Outreach:** Reduce the time from application submission to initial recruiter contact or interview coordination to under 24 hours.

### 4. User Persona & Workflow Context
- **Persona:** Sarah, a Senior Tech Recruiter managing 5–10 active engineering roles simultaneously. She spends hours reading GitHub links, checking complex system architectures on resumes, and manually syncing status updates across applicant tracking systems (ATS).
- **Environment:** Works between email/ATS inbound streams, orchestration workflows (Orca), and evaluation engines (Antigravity).

### 5. Functional Requirements

#### 5.1. Intelligent Resume Parsing (The Ingestion Layer)
- **Multi-Format Support:** The system must accept PDF, DOCX, and TXT resume formats.
- **Structured Data Extraction:** Automatically extract and structure data into a standardized JSON schema containing:
  - Contact Information (Name, Email, LinkedIn, GitHub/Portfolio)
  - Total Years of Professional Engineering Experience (computed via employment history timelines)
  - Core Tech Stack (Languages, Frameworks, Databases, Cloud & Infrastructure tools)
  - Notable Projects & Scale indicators (e.g., handling high-throughput traffic, microservices)

#### 5.2. Contextual Match Evaluation & Scoring
- **Job Description (JD) Mapping:** Allow recruiters to input or select active JDs.
- **Semantic & Contextual Evaluation:** Go beyond simple keyword matching to evaluate how a technology was used (e.g., production deployment vs. tutorial project).
- **Tiered Scoring System:** Categorize candidates into objective tiers:
  - **Tier A (Strong Fit):** Meets or exceeds core stack and seniority requirements.
  - **Tier B (Moderate Fit):** Transferable skills; requires minor validation.
  - **Tier C (Poor Fit):** Does not meet foundational tech stack or experience criteria.
- **Justification Summaries:** Generate a 2-3 sentence AI summary explaining why the candidate received their specific score.

#### 5.3. Workflow Orchestration & Action Triggers (The Orca Layer)
- **Automated Batch Processing:** Automatically trigger parsing and scoring upon receipt of new applications.
- **Hiring Manager Hand-off:** For Tier A candidates, automatically generate a structured summary card and push notifications to hiring managers.
- **Communication Staging:** Auto-draft personalized outreach emails or technical assessment invites based on the candidate's specific tech stack profile.

### 6. Non-Functional Requirements
- **Data Privacy & Compliance:** Ensure compliance with data privacy regulations (e.g., GDPR/CCPA) by securely handling PII and offering retention/deletion controls.
- **Performance:** Resume parsing and scoring must complete within 15 seconds per document.
- **Usability:** Clean, minimalist dashboard interface requiring zero technical setup for recruiters.

### 7. Future Roadmap / Out of Scope (v2.0)
- Automated technical code evaluation (sandbox execution of code snippets).
- Fully autonomous calendar scheduling (direct sync with recruiter and candidate calendars without human-in-the-loop approval).
