# YEA Microgrant — Submit Checklist

**Program page:** [https://www.yeaentrepreneur.org/programs/microgrant-program](https://www.yeaentrepreneur.org/programs/microgrant-program)

**Process:** Apply online → Review (viability + impact) → Pitch session (finalists) → Funding (up to $5,000 within ~30 days if approved)  
**Terms:** No equity · No repayment · Ages **14–24** · US-based student or recent graduate

---

## Before you apply

### Eligibility

- [ ] Confirm you are **14–24** and a **US student** (or recent grad if that matches your status on the form)
- [ ] Confirm AgentGuard is presented as a **viable early-stage startup** (MVP built—not idea-only)
- [ ] Confirm willingness to **pitch** if selected and to **report progress** after funding

### Package in this folder

| File | Use |
|------|-----|
| [`BUSINESS_SUMMARY.md`](./BUSINESS_SUMMARY.md) | Attach or paste if they ask for a plan / summary |
| [`APPLICATION_ANSWERS.md`](./APPLICATION_ANSWERS.md) | Copy into online form fields |
| [`PITCH_SCRIPT.md`](./PITCH_SCRIPT.md) | Practice for finalist pitch session |
| This checklist | Submission + guardian logistics |

### Links to include on the form

- [ ] Live API: https://agentguard-b449.onrender.com  
- [ ] GitHub: https://github.com/EthanTaub/agentguard  
- [ ] Optional: warm the API with `/healthz` before a live demo (Render free tier may cold-start 30–60+ seconds)

### Honesty pass

- [ ] No invented revenue, customers, or pilot logos  
- [ ] Stage language = **productized MVP seeking first pilots**  
- [ ] Use-of-funds total **≤ $5,000** and matches `BUSINESS_SUMMARY.md`

---

## How to apply (steps)

1. Open the [Microgrant Program](https://www.yeaentrepreneur.org/programs/microgrant-program) page and find **Apply** / application CTA (site navigation may also list Microgrants from the home page).  
2. Create or sign into whatever account the form requires.  
3. Paste answers from `APPLICATION_ANSWERS.md` (trim for character limits).  
4. Attach or link `BUSINESS_SUMMARY.md` if the form allows uploads / URL fields.  
5. Enter ask amount **$5,000** (or the exact amount you choose ≤ $5K).  
6. Submit and **save confirmation** (screenshot + email).  
7. Calendar a reminder to practice the pitch (`PITCH_SCRIPT.md`) in case you become a finalist.

> If the live form fields differ from the headings in `APPLICATION_ANSWERS.md`, map by intent (idea → problem → customers → progress → team → funding). Do not invent new traction to fill empty boxes.

---

## Parent / guardian notes (under 18)

Ethan is **16**. Treat the grant and any follow-on commercial activity as **guardian-supervised**.

### Why a guardian is required

- Many contracts with minors are **voidable**; B2B customers and payment processors usually need an **adult** or a **company with an adult authorized signer**.  
- Stripe, banks, and EIN/entity filings typically need **adult KYC**.  
- YEA disbursement may require a parent/guardian for minors—confirm with YEA if/when awarded.  
- See repo guidance: `docs/FOUNDERS.md`.

### Ask your parent/guardian to:

- [ ] Read `BUSINESS_SUMMARY.md` (especially use of funds and under-18 risks)  
- [ ] Agree to be the **adult contact** for grant paperwork if YEA requests it  
- [ ] Co-sign pilot agreements / Terms when customers require it (`docs/PILOT.md`)  
- [ ] Help open **bank / Stripe / entity** only with truthful KYC (never falsify age)  
- [ ] Join a short call for the **legal consult** budgeted in the grant ($1,500 line)  
- [ ] Keep grant funds **segregated** for the stated categories (hosting/DB, domain, legal/Stripe, marketing demos)—not personal spending  

### Suggested guardian one-pager email

> I’m applying to Young Entrepreneurs of America’s Microgrant (up to $5,000, no equity) for AgentGuard, the AI agent security product I’ve built. If selected, I may need you as parent/guardian on paperwork, banking, and Stripe. The grant would pay for reliable hosting/database, a domain, a legal consult we’d do together, and demo/marketing materials—not salaries. There is no equity given to YEA. Can you review the business summary and be available if they advance me to a pitch or funding?

---

## If selected as a finalist (pitch)

- [ ] Rehearse `PITCH_SCRIPT.md` aloud 3+ times (phone timer 3:00 and 5:00)  
- [ ] Prepare demo: `/healthz` + one allow + one block (or pre-recorded Loom backup if Wi-Fi fails)  
- [ ] Open GitHub README on a second tab  
- [ ] Know the **$5K breakdown** cold  
- [ ] Dress neat / quiet background; have guardian reachable by phone if committee asks about disbursement  
- [ ] After pitch: send thank-you note; attach one-pager summary if requested  

---

## If funded

- [ ] Confirm disbursement instructions with YEA (account ownership for minors)  
- [ ] Track spend against the four budget lines; keep receipts  
- [ ] Upgrade hosting/DB first so demos stop depending on free-tier sleep  
- [ ] Schedule legal consult with guardian before live Stripe charges  
- [ ] Start pilot outreach using `docs/PILOT.md`  
- [ ] Send YEA progress updates as required (use honest metrics from `APPLICATION_ANSWERS.md` §8)

---

## If not funded / waitlisted

- [ ] Ask for feedback if offered  
- [ ] Keep shipping on free tier; continue guardian legal path at smaller scale  
- [ ] Reuse this package for other youth grants or pitch leagues (update dates/traction only when true)  
- [ ] Consider YEA mentorship / other programs listed on [yeaentrepreneur.org](https://www.yeaentrepreneur.org/)  

---

## Quick reference — pitch angle (for form “elevator” fields)

1. **Real product, not a deck** — live API + SDK + dashboard + GitHub.  
2. **Agent security wedge** — evaluate → block → audit in minutes.  
3. **Honest stage** — MVP done; $0 revenue; hunting first pilots.  
4. **$5K unlocks pilots** — always-on infra + guardian-ready legal/Stripe + demos.  
5. **Youth + responsibility** — 16-year-old builder with adult co-sign path, no equity ask.
