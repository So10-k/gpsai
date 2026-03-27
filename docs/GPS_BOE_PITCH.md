# GPS AI — Board of Education Presentation: Why GPS AI is the Right Choice for Greenwich

**Audience:** Greenwich Board of Education, district leadership, and community stakeholders  
**Purpose:** Provide a concise, evidence-oriented comparison between continuing third-party “school AI” subscriptions and deploying **GPS AI**, a district-aligned platform built for Greenwich Public Schools.

---

## Executive Summary

Greenwich should adopt **GPS AI** because it delivers a modern, teacher-friendly AI learning environment—including **supervised GPS Chat** that many commercial classroom AI products do not offer—while keeping **student data under contractual and operational control** aligned to GPS policies. GPS AI is designed for **FERPA-aligned oversight**, **Connecticut student privacy expectations**, and **Greenwich branding and curriculum alignment**, with infrastructure costs that are **predictable and an order of magnitude lower** than typical district-wide SaaS contracts at scale.

---

## The problem with third-party platforms for Greenwich

### Vendor distance and limited accountability

Many third-party learning AI vendors are built for national scale. That can mean **limited customization** for Greenwich curriculum maps, local norms, and GPS-specific acceptable use expectations.

### Cost trajectory

Per-seat or usage-based contracts often **grow with adoption**. As more teachers and students use AI tools, the district can face **compounding annual costs** without proportional increases in local control.

### Data processing outside the district’s architectural control

When a vendor routes student prompts through opaque backends, the district must rely on **vendor assurances** and **contractual terms** rather than **direct architectural visibility**. That increases procurement risk, especially when student conversations contain sensitive safety-related content.

### Roadmap risk

Districts frequently discover they have **limited influence** over product direction. A feature critical to Greenwich—such as **district-wide chat oversight** or **Connecticut standards tagging**—may never appear on the vendor roadmap.

### Transition risk

If a vendor changes pricing, sunsets a product line, or is acquired, GPS may face **disruptive migrations** and uncertain **data portability**.

### Missing capability: supervised general academic chat

Students increasingly expect a **ChatGPT-style academic assistant**. Many classroom AI products focus on walled “assignments” but do not provide a **district-supervised** general assistant with **full administrative visibility** designed into the product.

---

## GPS AI advantages — feature comparison

| Feature | SchoolAI (typical third-party) | GPS AI |
|---|---|---|
| AI Spaces / learning workspaces | Yes | Yes |
| Real-time teacher dashboard | Yes | Yes (Socket.io service) |
| Safety monitoring (multi-layer) | Partial / varies | Designed: blocklist + model classifier + routing + audit |
| Teacher AI assistant | Yes | Yes (Groq-powered) |
| Free-form student AI chat (GPS Chat) | Often no | Yes (supervised, logged) |
| District admin student chat profile view | Often limited | Yes (admin/district views) |
| Jailbreak detection & restriction workflow | Often limited | Yes (flags + locks + restrictions collection) |
| CT / GPS standards hooks | Generic | Designed for local standards alignment in generation tools |
| Google Workspace SSO (@greenwich.k12.ct.us) | Partial | Yes (with dev credential fallback) |
| CT PA 16-189 alignment support | Generic templates | District-tailored documentation package |
| Data control & residency posture | Vendor-defined | Atlas US-East-1 target architecture |
| District-wide AI policy knobs | Limited | Designed for district configuration layers |
| GPS branding | Vendor branding | Navy / gold / compass motif |
| Code ownership | Vendor | District repository |
| Vendor lock-in risk | High | Lower (open codebase, swappable inference provider) |

---

## Cost comparison (illustrative 3-year TCO)

> **Note:** SchoolAI pricing varies by contract tier, negotiation, and time. The table below uses **illustrative** third-party costs for discussion; finalize numbers with business office models.

| Cost item | Third-party (illustrative) | GPS AI (engineering estimate) |
|---|---|---|
| Annual platform subscription | $60,000–$180,000+ (varies) | $0 (no per-seat SaaS in this model) |
| MongoDB Atlas (M10-class) | N/A | ~$57/mo |
| Groq API | Bundled or opaque | ~$80–$150/mo (usage-dependent) |
| Vercel Pro | N/A | ~$20/mo |
| Railway (Socket.io) | N/A | ~$10/mo |
| Email + media + monitoring | N/A | ~$30/mo combined (illustrative) |
| **Approx. monthly operating subtotal** | **$5,000–$15,000/mo** (illustrative contract) | **~$300–$400/mo** |
| **3-year operating (illustrative)** | **$180,000–$540,000+** | **~$10,800–$14,400** |

**Interpretation:** Even accounting for **internal staff time** and **one-time implementation**, GPS AI’s operating envelope is designed to be **predictable** and **far smaller** than many enterprise K–12 AI contracts at ~8,500-student scale. Groq pricing has historically been competitive; the district benefits when inference costs fall.

---

## Data sovereignty — why it matters for Greenwich

- **Contractual control:** Atlas, keys, and data export paths are anchored in district-operated accounts.  
- **Transparency:** Administrative visibility into GPS Chat is a **first-class feature**, not an afterthought.  
- **Portability:** MongoDB exports and application-level export endpoints reduce **hostage data** scenarios.  
- **Provider substitution:** The inference integration is isolated such that changing providers is primarily an integration task—not a full product rewrite.

---

## GPS-specific customization advantage

- Connecticut Core Standards references in lesson/quiz generation workflows  
- Greenwich school structure reflected in RBAC and navigation patterns  
- District policy text can be embedded in system prompts and safety layers  
- Branding matches GPS identity: **navy (#003366)**, **gold (#F5A623)**, compass motif for GPS Chat  
- Professional learning can be scaffolded inside the teacher assistant experience

---

## GPS Chat — the capability many competitors lack

GPS Chat provides a **modern chat UX** (sidebar history, markdown + math rendering, streaming responses) with **explicit supervision**:

- System-level academic and safety policy injection  
- Pre-model screening and fast safety classification for students  
- Flag storage and administrative review surfaces  
- Restriction records for account-level enforcement (for example, spaces-only mode)

This is designed to build **AI literacy** responsibly rather than pushing students to unsupervised consumer tools.

---

## Implementation timeline (suggested)

| Phase | Weeks | Milestone |
|---|---:|---|
| Infrastructure + auth + database | 1–2 | SSO, seed data, RBAC |
| Spaces + streaming + safety pipeline | 3–4 | Student chat + alerts |
| Teacher dashboard + assistant | 4–6 | Socket.io + tools |
| GPS Chat + admin profiles | 5–6 | Full supervision story |
| Analytics + cron automation | 6–7 | Insights + retention jobs |
| Hardening + accessibility + review | 7–8 | QA, scans, counsel review |
| Pilot | 8–9 | Two schools |
| District rollout | 10+ | Scale and train |

---

## Risk mitigation

- **Open codebase:** GPS can maintain and extend the platform with local or contracted engineering.  
- **Provider flexibility:** Inference integrations can be swapped with controlled change management.  
- **Compliance-by-design:** Audit logs, COPPA fields, and retention jobs are part of the core architecture—not optional add-ons.  
- **Safety posture:** Multi-layer monitoring exceeds typical “keyword filter only” approaches.

---

## Call to action

1. Approve **monthly infrastructure budget** (~$400 operating envelope; refine with finance).  
2. Designate a **GPS technology liaison** for deployment and vendor DPA execution.  
3. Select **two pilot schools** for controlled rollout.  
4. Schedule a **Board demonstration** after pilot metrics are collected.  
5. Authorize the Superintendent (or designee) to execute **DPAs** for MongoDB Atlas and Groq consistent with counsel review.

---

## Closing

GPS AI is not merely a replacement UI for chat. It is a **district-intentional learning and safety platform** that matches how Greenwich should adopt AI: **transparent**, **supervised**, **economically rational**, and **aligned to Connecticut’s expectations** for student data stewardship.

---

## Appendix A — Questions the Board should ask any vendor (and GPS AI answers)

1. **Who can view student conversations?** GPS AI is designed so authorized staff access is **role-scoped** and **audited** for sensitive views.  
2. **Can the district export data on demand?** Yes—export paths are part of the engineering baseline (administrative export endpoints and database exports).  
3. **What happens if a student posts a safety concern?** Multi-layer screening routes high-severity content into **alert objects** and teacher-facing real-time signals (with Socket.io when running).  
4. **How does the district avoid “shadow IT” AI use?** By providing a **supervised** GPS Chat experience that is closer to what students seek—while preserving oversight.  
5. **Can policies change without a renegotiation cycle?** District staff can adjust prompts, restrictions, and operational policies in the codebase and configuration rather than waiting for vendor releases.

## Appendix B — Pilot success metrics (recommended)

- **Adoption:** active teachers, active students, sessions per week  
- **Safety:** time-to-review for critical alerts, false-positive rate sampling  
- **Instructional quality:** teacher survey + exemplar lesson artifacts produced via assistant  
- **Equity:** usage distribution across schools and grades  
- **Cost:** measured Groq token usage vs. budget envelope  

## Appendix C — Governance model

GPS AI works best when the district assigns:

- a **product owner** in curriculum/instruction,  
- a **security owner** in technology services, and  
- a **privacy counsel** reviewer for notices and DPAs.

This triad prevents “AI as IT-only” failures common in rushed rollouts.

Greenwich can therefore move quickly **without** sacrificing the governance rigor the community expects from a premier public school district.

---

## Revision history

| Version | Date | Notes |
|--------:|------|-------|
| 1.0 | 2026-03-27 | Initial Board-oriented narrative |
