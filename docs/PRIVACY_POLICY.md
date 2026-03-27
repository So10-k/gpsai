# GPS AI Privacy Policy & Student Data Use

**Effective date:** March 27, 2026  
**Applies to:** Greenwich Public Schools users of the GPS AI platform (the “Service”)  
**Controller:** Greenwich Public Schools, acting through its authorized administrators  
**Operator / Processor roles:** Depending on deployment, certain infrastructure vendors process data solely under district instruction. This policy explains what the Service is designed to collect and how it is used.

> **Important:** This is a **template-style** policy for district adoption. It must be reviewed and finalized by **district legal counsel** and coordinated with existing GPS notices (FERPA annual notification, district website privacy postings, and Google Workspace terms).

---

## 1. Introduction

GPS AI provides AI-assisted learning spaces, teacher tools, safety monitoring, and GPS Chat. This policy describes categories of information associated with the Service, how that information is used, who may access it, retention expectations, and rights available to families and students under applicable law.

---

## 2. What data we collect

Depending on your role and features enabled by the district, GPS AI may process:

### 2.1 Account and directory information

- Name and school email address  
- Role (student, teacher, school administrator, district administrator, parent)  
- School and district identifiers  
- Grade level (students), where applicable  
- Authentication identifiers from Google Workspace for Education (for example, Google subject identifier)

### 2.2 Instructional and chat content

- Messages and attachments permitted by space settings  
- AI-generated responses  
- Metadata such as timestamps, session identifiers, message counts, and derived engagement signals used for educational insights

### 2.3 Safety and compliance records

- Safety classifications and flags associated with messages  
- Safety alerts and administrative review notes  
- Restrictions applied to student accounts (for example, suspension of GPS Chat)

### 2.4 Audit logs

- Administrative actions and sensitive reads (for example, access to certain student transcripts by authorized staff)  
- Technical metadata such as IP address and user agent where recorded for security investigations

### 2.5 COPPA consent records (under-13 workflows)

Where applicable, records that parental consent was obtained and the method and date of consent collection.

### 2.6 What we do **not** intentionally collect for advertising

GPS AI is **not** designed to collect:

- Behavioral advertising profiles across unrelated websites  
- Precise geolocation from student devices  
- Biometric identifiers  
- Contact lists unrelated to district educational purposes  
- Third-party marketing pixels on student experiences

---

## 3. How we use data (educational purposes)

Data is used to:

- Deliver and improve instructional experiences inside assigned spaces  
- Provide teacher dashboards and school/district oversight tools  
- Detect and respond to safety concerns consistent with district policy  
- Generate permitted analytics and reports for educators and administrators  
- Meet legal obligations and support recordkeeping aligned to district policy

**GPS Chat data:** GPS Chat conversations may be stored and reviewed by authorized school and district staff consistent with district acceptable use policies and safety programs.

---

## 4. How data is stored and protected

The reference deployment stores primary records in **MongoDB Atlas** in the United States (configuration-dependent). Data is protected using **encryption in transit (TLS)** and **encryption at rest** when enabled on the database cluster. Access is limited by authentication, authorization, and least-privilege database credentials.

---

## 5. Who has access

Access is limited by role:

- **Teachers:** students and content within their assigned instructional responsibilities.  
- **School administrators:** broader school-level access for operations and safety oversight, as permitted by district policy.  
- **District administrators:** district-wide access for policy enforcement, compliance, and reporting, as permitted by district policy.  
- **Parents (if enabled):** summary views and communications; not raw peer chat content.  

The district determines which staff roles are appropriate for each access tier.

---

## 6. Groq API data handling

Groq processes prompts to generate model outputs. The district should maintain contractual terms with Groq governing processing and retention. District administrators should configure API usage consistent with vendor documentation and the district’s DPA.

---

## 7. MongoDB Atlas data handling

MongoDB Atlas hosts application data in a cluster operated under the district’s (or its designee’s) Atlas account. Network controls, backups, and encryption settings are configured at deployment time.

---

## 8. COPPA-related disclosures

Where students are under 13, the district’s COPPA program governs consent and parental rights. Parents may have rights to review certain information, request correction where appropriate, and request deletion consistent with law and legitimate district recordkeeping needs.

---

## 9. FERPA-related disclosures

GPS AI supports district compliance with FERPA by enabling access controls and audit logging. Parents and eligible students retain FERPA rights to inspect education records, seek amendment under FERPA procedures, and understand disclosures, as described in the district’s annual FERPA notice.

---

## 10. Connecticut student data privacy disclosures

The district’s student data privacy program (including Connecticut’s student data privacy statutes and regulations as applicable) addresses prohibitions on sale of student data and limits on targeted advertising in educational contexts. GPS AI is intended to be used consistent with those commitments.

---

## 11. Data retention schedule (illustrative—align to board policy)

| Data category | Suggested default (engineering baseline) | Notes |
|---|---|---|
| Routine Space/GPS Chat logs | 1 school year | Adjust per board policy; preserve if safety-implicated |
| Safety flags and incident documentation | Up to 7 years | Align to district legal guidance |
| Audit logs | Up to 7 years | Align to district security policy |
| COPPA consent records | Enrollment + 3 years (example) | Confirm with counsel |

---

## 12. Data deletion and portability

Deletion and export requests should be routed through the district’s **Data Privacy Office / technology office** (see Section 15). The platform includes export-oriented API endpoints for authorized administrators; families should use district-established request channels.

---

## 13. No advertising policy

GPS AI does not serve third-party advertisements to students and does not use student data to build advertising profiles.

---

## 14. No sale of student data

GPS AI does not sell student personal information.

---

## 15. Data breach notification

If a confirmed breach affects student information, the district will follow its incident response plan, including notifications required under FERPA, Connecticut law, and other applicable requirements, based on the facts and counsel guidance.

---

## 16. How to submit requests or complaints

**Data Privacy Officer (placeholder):** Greenwich Public Schools Technology Office  
**Email (placeholder):** privacy@greenwich.k12.ct.us  

Use this contact for:

- Access requests  
- Correction requests  
- Deletion requests (subject to legal exceptions)  
- Questions about this policy  

---

## 17. Policy updates

The district may update this policy when features change or legal requirements evolve. Material updates should be communicated through normal district communication channels.

---

## 18. International transfers

The reference architecture targets **United States** hosting for primary databases. If the district enables subprocessors with international presence, counsel should review transfer mechanisms and update public disclosures accordingly.

## 19. Subprocessors (illustrative)

Depending on configuration, subprocessors may include:

- **Vercel** (application hosting)  
- **Railway** (real-time Socket.io service)  
- **MongoDB Atlas** (database)  
- **Groq** (model inference)  
- **Cloudflare R2** (optional media objects)  
- **Resend** (optional email)  
- **Sentry / Axiom** (optional error and log telemetry)

The district should maintain an authoritative **subprocessor list** with links to vendor privacy terms.

## 20. Student and parent communications

The district should publish **acceptable use** expectations for GPS Chat and Spaces, including that authorized staff may review conversations for **safety** and **educational oversight**. Clear communication reduces misunderstanding and supports community trust.

## 21. Retention of de-identified analytics

Where the district chooses to retain **aggregated** analytics that do not reasonably identify individuals, such data may be retained longer for program evaluation. Counsel should confirm thresholds for “de-identified” status under applicable law and district policy.

## 22. Revision history

| Version | Date | Description |
|--------:|------|-------------|
| 1.0 | 2026-03-27 | Initial publication template |
| 1.1 | 2026-03-27 | Expanded subprocessors and transfer language |
