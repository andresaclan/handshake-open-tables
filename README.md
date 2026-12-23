# Handshake Open Tables — Redesigning Events

> **Prototype with made-up data.** A student-first redesign of Handshake's **Events** page built around small, high-signal conversations with people hiring, people who've been there, and peers figuring it out alongside you.

**Submission thesis:** *AI made it easier to apply to hundreds of jobs. It didn't make it easier to meet one person who could help you understand them.* One seat gets you two conversations and five potential connections.

---

## 1. What it does and how to run it

### The problem
Attending a 400-person recruiting webinar and actually *meeting somebody* are two completely different things. Handshake's current Events directory optimizes for passive registrations—leaving students with zero connections and no honest signal on who is actually hiring.

### The redesign: **Open Tables**
Every Open Table seats **6 students**, **1 former intern or recent alum**, and **1 guest** (a hiring manager, recruiter, or product lead—clearly labeled so nothing is misleading).

- **① The honest take (15 min):** Start with a former intern or alum. No managers in the room yet.
- **② Meet the guest (15 min):** The insider leaves the guest chair and the hiring manager (or clearly labeled recruiter / exploration lead) slides into the same spot. **Every student stays seated.**
- **③ Just students (10 min):** Guests step out, the table pulls closer together, and peers who opted in can compare notes or say hi.
- **No awkward cold walk-in:** After reserving a seat, students see a low-pressure prompt (*"Want to walk in together? Maya is looking for someone to meet outside Room 204."*).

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

---

## 2. How I worked with AI

- **Challenging the first idea:** My first pass (*Handshake Proof*) asked students to complete an interactive case study inside an application. After stepping back, it had two clear flaws: it felt like **another unpaid hoop in an employer's market**, and a **computer-use agent could finish it in seconds**.
- **Pivoting with Astra (`gpt-6.3-astra`):** Used Astra to rethink the challenge around **real human surface area**—making employers accessible to students and focusing on what agents can't consume for you (live small-group conversations, campus relationships, and walking into an event with a peer).
- **Implementation & testing:** Used AI to scaffold the React + TypeScript + Vite prototype, tune the Framer Motion seating transitions, write derived-state tests, and refine the Handshake visual tokens (`#F7F8F5`, `#202321`, `#D3FB52`).

---

## 3. One choice in my code

### A single derived model for people, rounds, and seats

I modeled each table around stable participant identities and three conversation rounds ([`src/data/events.ts`](src/data/events.ts)). A single pure helper, `deriveTableView` ([`src/state/eventsState.ts`](src/state/eventsState.ts)), computes the active guest, seated students, remaining capacity, reservation state, and opt-in peer list from that same source of truth.

In [`src/components/TablePreview.tsx`](src/components/TablePreview.tsx), Framer Motion uses stable keys and layout transitions so students stay visually anchored around the table while guests rotate in and out—and your own avatar slides directly into the lime-outlined seat when you reserve. The animation communicates the central promise of the feature: *you stay with your group, and the people you came to meet come to you.*

---

## 4. Assumptions I made

- Honest labels matter: **Hiring manager attending**, **Recruiter attending**, and **Career exploration · No current opening** are distinguished explicitly so students don't waste time guessing.
- Zero applications, quizzes, attendance scores, or hidden rankings are attached to reserving a seat.
- Peer introductions and walk-in pairings are strictly opt-in.
- In production, seat hoarding by bots/agents would be mitigated with single-concurrent-reservation caps, attendance reconfirmation 2 hours prior, automatic waitlist promotion, and campus check-in.
- All participants, openings, and schedules in this prototype are fictional and saved locally in `localStorage`.
