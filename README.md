# Handshake Proof — *Show how you think*

> **Prototype with made-up data.** A clickable concept feature for Handshake showing how students can turn coursework into credible evidence of judgment directly inside a job application.

**Submission pitch:** *Handshake Proof* helps students turn coursework into evidence of professional judgment. Students make a decision using their project data, respond when new information challenges their assumptions, and attach their reasoning directly to a job application. As AI makes polished applications easier to produce, Proof gives students a way to show employers how they actually think.

---

## 1. What it does and how to run it

### The problem
> *Everyone can write “data-driven problem solver.” How do I prove it when I've never had an internship?*

As AI makes résumés and cover letters effortless to polish, early-career students lose the ability to stand out through wording alone. Handshake Proof adds a single, optional **Show how you think** flow inside a job application:

1. **Decide (`01`):** Review a real-feeling A/B test from a student's class project (*Campus Events Redesign*). Click metrics on the chart to cite evidence, choose a recommendation, and optionally write why.
2. **Reconsider (`02`):** An engineering update arrives: **a check-in bug flagged 36 potentially missing one-tap RSVP records.** Drag the slider from `0` to `36` to watch attendance adjust live and discover the exact break-even threshold (`21` ties at `210`, `22+` puts one-tap RSVP ahead). Choose to keep or change your recommendation while preserving the original call.
3. **Share (`03`):** Toggle between **Résumé bullet** and **Handshake Proof** to see the contrast immediately. Disclose AI usage transparently, inspect the supporting dataset drawer, and attach the Proof card to the Juniper *Product Analyst Intern* application.

### Running locally

```bash
npm install
npm run dev
```

### Tests & production build

```bash
npm test
npm run build
npm run preview
```

This is a static client-side app (React + TypeScript + Vite + Tailwind CSS + Framer Motion + Lucide React + Vitest) with no backend, login, or API keys required. State persists in `localStorage`.

---

## 2. How I worked with AI

- **Product & concept direction:** Used **Astra (`gpt-6.3-astra`)** to stress-test several Handshake feature ideas and commit decisively to a single AI-era problem—*signal collapse*—rather than building another résumé keyword checker, swipe queue, or ghosting tracker.
- **Implementation & polish:** Used AI to scaffold the Vite + TypeScript app, implement the event-driven reducer and derived selectors, build the native SVG animated comparison chart, and generate unit tests for the crossover math.
- **Human/editorial refinement:** Kept the prototype strictly scoped to one screen/flow, avoided speculative AI-detection claims in favor of self-reported AI disclosure, clearly labeled demo sample responses, and tuned visual tokens (`#F7F8F5` canvas, `#202321` charcoal ink, `#D3FB52` Handshake lime accent) so it feels native to Handshake.

---

## 3. One choice in my code

### An event-driven decision history backed by a typed reducer

Instead of storing only a student's final answer, the entire flow is powered by a typed `proofReducer` ([`src/state/proofReducer.ts`](src/state/proofReducer.ts)) that records meaningful events as they happen:

- `RECOMMENDATION_SELECTED`
- `EVIDENCE_CITED`
- `NEW_EVIDENCE_REVEALED`
- `ASSUMPTION_EXPLORED`
- `RECOMMENDATION_RECONSIDERED`
- `FINAL_EXPLANATION_SUBMITTED`
- `AI_DISCLOSURE_UPDATED`
- `PROOF_ATTACHED`

From that single source of truth, pure selectors ([`src/state/selectors.ts`](src/state/selectors.ts)) compute the live SVG chart values, the break-even threshold (`210 - 189 = 21`), whether the student kept or revised their original recommendation, and the employer-facing Proof card.

**Why it matters:** The product's core promise is preserving *how* someone arrived at a decision—not just what they clicked last. Modeling state as an auditable decision history aligns the architecture directly with the product thesis.

---

## 4. Assumptions I made

- Employers find a concise, structured reasoning sample useful when evaluating early-career applicants with little or no internship history.
- Students can share selected coursework summaries and synthetic/anonymized data with appropriate permission.
- In a production version, scenarios could be generated or tailored from individual projects and job requirements; this prototype uses one curated scenario so it works deterministically with zero API dependency.
- AI assistance disclosures are **self-reported**. Handshake does not claim to detect AI-generated text or certify authorship.
- The Proof artifact is meant to spark a better interview conversation—not serve as an automated candidate score or ranking.
- Participation is optional, and students control what gets attached to an application.
