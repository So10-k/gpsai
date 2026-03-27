# GPS AI — Policy & Certification Compliance

**Document title:** GPS AI — Policy & Certification Compliance  
**Audience:** Greenwich Public Schools (GPS) leadership, legal counsel, technology office, and data protection stakeholders  
**Note:** This document describes the **intended** design and operational posture of the GPS AI platform. District counsel should review and adapt language before adoption in board materials or contracts.

---

## 1. Purpose and scope

GPS AI is a district-controlled educational technology platform that provides AI-assisted learning spaces, teacher oversight tools, and GPS Chat (a supervised, general-purpose academic assistant). This document summarizes how the system is architected to align with federal and Connecticut student privacy frameworks, accessibility expectations for public education technology, and common security assurance language used in K–12 procurement.

---

## 2. FERPA compliance architecture

### 2.1 Education records and the school official exception

Under the Family Educational Rights and Privacy Act (FERPA), many data elements processed by GPS AI—including instructional interactions, safety flags tied to identifiable students, and administrative audit trails—may constitute **education records** when they are maintained by the district or its agent on the district’s behalf. GPS AI is designed to operate under the **school official** framework: the platform performs an institutional service for which the district would otherwise use its own staff, is under the **direct control** of the district with regard to the use and maintenance of education records, and is subject to requirements that it **not redisclose** personally identifiable information from education records except as permitted under FERPA.

### 2.2 Legitimate educational interest and role-based access

Access to student-level data is enforced through **role-based access control** aligned to legitimate educational interest:

- **Teachers** can access conversations and analytics for students assigned to their spaces and under their instructional responsibility.  
- **School administrators** can access school-scoped student profiles, including GPS Chat history where enabled by district policy, for oversight, safety, and operational administration.  
- **District administrators** can access district-wide profiles for policy enforcement, compliance monitoring, and aggregated reporting.  
- **Parents** (where enabled) receive **summaries** rather than raw transcripts, consistent with a parent-facing communication model that minimizes unnecessary exposure of peer-related context.

The application layer is structured so queries are **scoped by school and district identifiers** tied to the authenticated user’s organization, reducing the risk of horizontal privilege escalation.

### 2.3 Audit logging (access accountability)

FERPA’s accountability model benefits from technical controls that record **who accessed which student information, when, and from what administrative context**. GPS AI implements an `audit_logs` collection and server-side audit writes on sensitive reads (for example, administrative views of student GPS Chat transcripts and FERPA export actions). Audit entries are intended to support investigations, annual privacy reviews, and demonstration of reasonable safeguards.

### 2.4 Data minimization and purpose limitation

The platform is designed around **educational purposes**: facilitating instruction, enabling teacher supervision, supporting student safety workflows, and producing operational analytics for the district. Configuration options (for example, space settings, retention jobs, and chat restrictions) are intended to reduce collection and retention to what is necessary for those purposes.

### 2.5 Retention and deletion

A **data retention** job is defined to support policy-aligned purging of routine conversation logs while **preserving** records that are implicated in safety workflows. District counsel should align automated retention schedules with board policy, state records retention requirements, and any litigation hold process. The platform also supports **student data export** to assist with parental inspection requests and portability workflows.

### 2.6 Parent and eligible student rights (inspection, amendment, correction)

FERPA provides parents and eligible students with rights to **inspect** education records, seek **amendment** where appropriate, and understand disclosures. GPS AI supports operational workflows through export endpoints and administrative correction pathways (for example, updating certain directory-like fields under district policy). Final legal interpretation, timelines, and communication templates should be owned by the district’s FERPA office.

### 2.7 Annual notification alignment

Districts must provide annual FERPA notification. GPS AI should be listed in the district’s directory of **school officials / service providers** where applicable, with a plain-language description of categories of data processed and the educational purposes for processing.

---

## 3. COPPA compliance posture

### 3.1 Age gating and parental consent

For students under 13, COPPA generally requires **verifiable parental consent** before certain online data practices. GPS AI includes a **COPPA consent object** on student accounts and a gating pathway that blocks full use until consent is recorded, consistent with a school-based consent model where the district acts as the consenting party in many contexts. Counsel should confirm the district’s chosen consent mechanism (school consent vs. direct parental consent flow) and document it in district procedures.

### 3.2 Data collection boundaries for younger students

The system is designed to avoid behavioral advertising, cross-site tracking, and unnecessary telemetry. Student-facing experiences prioritize **instructional content** and **operational logging** required for safety and oversight.

### 3.3 Cookies and session technologies

Authentication uses industry-standard **HTTP-only** session cookies with conservative lifetimes aligned to a school day model. The district should ensure cookie disclosures in its broader online services privacy notice are updated to include GPS AI.

---

## 4. Connecticut Public Act 16-189 and related student data privacy expectations

Connecticut’s student data privacy framework (commonly associated with **Public Act 16-189**) emphasizes obligations on operators regarding **sale prohibitions**, **limits on targeted advertising**, **data security**, **deletion**, and **contractual transparency**. GPS AI is architected so that:

- Student data is processed for **educational purposes** under district direction.  
- The district retains **contractual leverage** because the codebase and operational environment are intended to be district-aligned (self-hosted logic on Vercel/Railway with district-controlled Atlas and keys).  
- Operator-style obligations are documented in privacy and security materials to support **district operator agreements** and RFP compliance.

Counsel should map statutory citations (including Connecticut General Statutes provisions commonly referenced in district student data privacy programs) to the district’s final agreement templates.

---

## 5. WCAG 2.1 Level AA accessibility

Public sector educational platforms are increasingly expected to meet **WCAG 2.1 AA** expectations. GPS AI uses a component library with keyboard-focusable controls, semantic headings, and contrast-oriented theming (including dark mode). The district should run periodic scans (for example, **axe-core** in QA pipelines and manual screen reader checks on critical flows: login, student chat, teacher dashboard, and admin profile review).

---

## 6. CIPA alignment (district network context)

The Children’s Internet Protection Act (CIPA) imposes requirements on districts receiving E-Rate funding, typically implemented through **filtering and safety policies** on district networks. GPS AI complements district programs by providing **layered safety controls** (pre-LLM screening, model-based classification, escalation workflows). CIPA compliance remains a district-wide program; GPS AI is one component within that program.

---

## 7. SOC 2 Type II readiness (mapping, not a certification)

SOC 2 Type II is an attestation issued by an independent auditor over a period of time. GPS AI’s control design aligns with common Trust Services Criteria themes:

- **Security:** RBAC, audit logging, secret management, encryption in transit, least-privilege database access patterns.  
- **Availability:** Stateless app tier on Vercel with separate Socket.io service sizing on Railway; monitoring hooks (Sentry, Axiom) for operational visibility.  
- **Confidentiality:** Access boundaries for student transcripts; administrative views logged.

Districts pursuing SOC 2 should engage an auditor and formalize change management, backup, and incident response runbooks beyond software defaults.

---

## 8. Encryption and data residency

### 8.1 Encryption in transit and at rest

Traffic is protected with **TLS** between clients and services. MongoDB Atlas provides **encryption at rest** when enabled on the cluster (district responsibility during Atlas provisioning).

### 8.2 US residency

The reference architecture targets **US-East-1** (AWS) for MongoDB Atlas to support a US data residency posture. Final residency guarantees depend on Atlas configuration and subprocessor choices.

---

## 9. Groq API configuration and “no training” posture

Groq processes prompts and completions to return model outputs. District counsel should maintain a **Data Processing Agreement** with Groq and configure API usage consistent with district policy. The implementation should pass parameters consistent with vendor guidance for **non-retention** where available, and district administrators should verify current Groq contractual terms at deployment time.

---

## 10. MongoDB Atlas configuration

Atlas should be deployed with:

- Encryption at rest enabled  
- Least-privilege database users for application services  
- IP access lists or private connectivity consistent with district security standards  
- Backup policies aligned to recovery objectives

---

## 11. GPS Chat monitoring, flags, and administrative visibility

GPS Chat is explicitly designed to be **supervised**: conversations are stored for oversight, safety classification runs on student messages, and administrative interfaces can review histories where permitted by district policy. Jailbreak attempts are classified and can trigger **conversation locks** and restriction records (`gps_chat_restrictions`).

---

## 12. Legal basis for district administrative access to chat histories

District administrative access to student chat content should be framed under district policy as part of the district’s **educational and safety responsibilities**, consistent with FERPA’s school official and legitimate educational interest framework, and documented in board-approved acceptable use and monitoring policies.

---

## 13. Incident response (summary)

A practical incident response program includes:

1. **Detection** via monitoring, user reports, and vendor alerts  
2. **Containment** (credential rotation, access revocation, feature toggles)  
3. **Notification** to the district technology office within a **72-hour** internal escalation target for many district cyber programs (legal notification to individuals varies by fact and law)  
4. **Post-incident review** and corrective actions  

GPS AI logging is intended to support timeline reconstruction.

---

## 14. Annual compliance review checklist (suggested)

- Update privacy notices and AUP references to include GPS AI  
- Review RBAC mappings and admin roster accuracy  
- Validate retention jobs against board policy  
- Test audit log export and review procedures  
- Re-validate vendor DPAs (Atlas, Groq, Vercel, Resend, Cloudflare)  
- Run accessibility scans on critical flows  
- Conduct tabletop exercise for safety escalation and mandated reporter workflows  

---

## 15. Revision history

| Version | Date | Notes |
|--------:|------|-------|
| 1.0 | 2026-03-27 | Initial engineering-aligned compliance overview for GPS AI |
