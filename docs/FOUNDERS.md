# Founders checklist (AgentGuard)

**Not legal, tax, or financial advice.** This is a practical checklist for productizing a student/startup project. Rules vary by country and U.S. state. Talk to a lawyer, accountant, and (if under 18) a parent or guardian before signing contracts, opening business bank accounts, or collecting customer money.

---

## Under-18 / parent–guardian note

If a founder is a **minor** (under 18 in most U.S. states):

- Many contracts are **voidable** by the minor. Customers and Stripe often need an **adult** or a **formed company** with an authorized adult signatory.
- Have a **parent or guardian**:
  - Co-sign Terms, Order Forms, DPAs, and pilot agreements when needed  
  - Be the named adult on payment processor / bank KYC until you turn 18 or incorporate with proper officers  
  - Review school / employment conflicts if any  
- Prefer: form an entity with adult officers/members → entity signs with customers → minor builds product as founder/employee per counsel’s structure.

Do **not** invent signatures or pretend to be of age on KYC forms.

---

## Entity formation (high level)

1. **Pick a structure** — often a Delaware C-Corp (venture path) or LLC (simpler early ops). Confirm with counsel for your situation.  
2. **Choose a name** — check state availability and domain/trademark conflicts.  
3. **File formation docs** — certificate of incorporation / articles; pay filing fees.  
4. **EIN** — get an Employer Identification Number from the IRS (adult may need to apply).  
5. **Operating agreement / bylaws** — ownership, decision rights, IP assignment from founders to the company.  
6. **Founder IP assignment** — assign AgentGuard code, trademarks, and docs to the company *before* big customers or investors.  
7. **Registered agent** — required in the formation state.  
8. **Foreign qualification** — if you operate primarily in another state.  
9. **Business licenses** — local requirements as applicable.

Placeholder company language in legal docs: **AgentGuard, Inc.** — replace everywhere when the real entity exists.

---

## Banking and payments (basics)

- Open a **business bank account** in the company name (adult KYC for minors).  
- Never mix personal and company funds.  
- Set up **Stripe** (or similar) under the company; use env vars only — see `docs/BILLING.md`.  
- Track revenue, refunds, and sales tax / VAT obligations with an accountant.  
- Keep invoices and pilot agreements in one folder (Drive/Notion + signed PDFs).

---

## Insurance (basics)

Early startups often consider:

- **General liability**  
- **Cyber / tech E&O** (errors & omissions) once you have paying B2B customers  
- **Directors & officers (D&O)** later if you raise or form a board  

Ask a broker what is reasonable for a pre-seed SaaS MVP; pilots may proceed with clear limitation-of-liability language first (still not a substitute for insurance).

---

## Productization docs map

| Doc | Purpose |
|-----|---------|
| `docs/legal/TERMS.md` | Terms of Service |
| `docs/legal/PRIVACY.md` | Privacy Policy |
| `docs/legal/DPA.md` | B2B processing addendum template |
| `docs/BILLING.md` | Stripe Checkout setup |
| `docs/PILOT.md` | One-page pilot offer to send to companies |
| `docs/gtm/PLAYBOOK.md` | Weekly client-acquisition operating system |
| `docs/gtm/ICP.md` | Ideal customer profile + disqualify list |
| `docs/gtm/OFFER.md` | Design-partner pilot offer (14-day trade → Pro) |
| `docs/USE_CASES.md` | Agency / SMB / internal pitch framing |
| `docs/landing.md` | External marketing page outline |
| Dashboard `/pricing` | Free / Pro / Business marketing tiers |
| Full index | [`README.md`](README.md) |

---

## Before first paid customer

- [ ] Entity + EIN + bank account (or guardian-backed interim plan)  
- [ ] Lawyer-reviewed Terms, Privacy, DPA  
- [ ] Stripe live mode + price IDs in env (no secrets in git)  
- [ ] Support / security contact emails that actually inbox  
- [ ] Signed pilot or Order Form + success metrics (`docs/PILOT.md`)  
- [ ] Clear data retention story matching Privacy Policy  

Replace placeholder emails (`legal@`, `privacy@`, `security@agentguard.example`) with real addresses when you go live.
