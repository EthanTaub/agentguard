# AgentGuard Data Processing Addendum (Template)

**Version:** 0.1 (MVP template)  
**Parties:** AgentGuard, Inc. (“Processor” / “AgentGuard”) and the customer entity identified in an Order Form or pilot agreement (“Controller” / “Customer”).

> **Not legal advice.** Short B2B template for early pilots. Replace placeholders, attach SCCs if needed for EU/UK transfers, and have counsel review before countersignature.

---

## 1. Scope and roles

1.1 This Data Processing Addendum (“DPA”) forms part of the AgentGuard Terms of Service or other master agreement between the parties (the “Agreement”).

1.2 Customer is the **Controller** of Personal Data contained in Customer Content submitted to the Service. AgentGuard is the **Processor** and will process that Personal Data only to provide the Service and as otherwise documented in the Agreement and this DPA.

1.3 “Personal Data,” “Controller,” “Processor,” “Processing,” and related terms have the meanings in applicable data-protection law (including GDPR where applicable).

## 2. Details of processing

| Item | Description |
|------|-------------|
| Subject matter | Hosting and processing of prompts, agent metadata, policies, and audit logs for AI guardrail evaluation |
| Duration | Term of the Agreement plus deletion/return period in §7 |
| Nature / purpose | Provide evaluation API, logging, policy storage, security, and support |
| Types of Personal Data | May include identifiers in prompts, agent IDs, emails in support tickets, IP/usage metadata — as submitted by Customer |
| Data subjects | Customer’s end users, employees, or other individuals whose data Customer submits |
| Special categories | Not intended; Customer must not submit unless expressly agreed in writing |

## 3. Processor obligations

AgentGuard will:

- Process Personal Data only on documented instructions from Customer (including via configuration of the Service), unless required by law  
- Ensure persons authorized to process Personal Data are bound by confidentiality  
- Implement appropriate technical and organizational measures for the Service’s risk profile  
- Not engage subprocessors without (a) general authorization via this DPA and (b) a public or shared subprocessor list; Customer may object on reasonable grounds within 14 days of notice of a material change  
- Assist Customer, taking into account the nature of processing, with data-subject requests, security incidents, and DPIAs where reasonably feasible  
- Notify Customer without undue delay after becoming aware of a Personal Data breach affecting Customer Personal Data  
- Make available information reasonably necessary to demonstrate compliance and allow audits as agreed in writing (remote questionnaires preferred for MVP)  

## 4. Customer obligations

Customer will:

- Have a lawful basis to submit Personal Data to the Service  
- Configure retention and policies appropriately for its risk  
- Not instruct AgentGuard to process data in violation of law  
- Remain responsible for the accuracy and content of Customer Content  

## 5. Subprocessors

Customer authorizes AgentGuard to use infrastructure, payment, email, and monitoring providers as subprocessors under written terms imposing data-protection obligations no less protective than this DPA. A current list is available on request (placeholder: cloud host, Stripe, email provider).

## 6. International transfers

Where Personal Data is transferred from the EEA, UK, or Switzerland to a country not deemed adequate, the parties will rely on Standard Contractual Clauses (or successor mechanisms) as Exhibit A (to be attached when EU/UK customers go live).

## 7. Return and deletion

Upon termination of the Agreement, AgentGuard will, at Customer’s choice and within a commercially reasonable period (target: 30 days), delete or return Personal Data in Customer Content, except copies retained as required by law or contained in encrypted backups until rotated.

## 8. Liability

Liability under this DPA is subject to the limitations in the Agreement, except where prohibited by applicable data-protection law.

## 9. Order of precedence

If there is a conflict between this DPA and the Agreement regarding Processing of Personal Data, this DPA controls.

## 10. Signatures (placeholder)

| | AgentGuard, Inc. | Customer |
|--|------------------|----------|
| Signature | ________________ | ________________ |
| Name / title | ________________ | ________________ |
| Date | ________________ | ________________ |

**Note for under-18 founders:** commercial DPAs and Order Forms should be signed by a parent/guardian or by a properly formed entity with an authorized adult signatory. See `docs/FOUNDERS.md`.

**Related (non-contractual):** Privacy [`PRIVACY.md`](PRIVACY.md) · Terms [`TERMS.md`](TERMS.md) · Business pilot path [`../PILOT.md`](../PILOT.md) · plan notes [`../BILLING.md`](../BILLING.md)
