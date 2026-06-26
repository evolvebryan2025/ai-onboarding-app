# AI Tech App — Product Spec & Build Focus

**Client:** AI Tech Solutions (Juan Martinez)
**Owner:** Bryan (build)
**Created:** 2026-06-25
**Source calls:** [2026-06-25 Juan x Bryan](../Meeting-Notes/2026-06-25-Juan-onboarding-app.md) · [2026-06-12 Juan x Bryan](../Meeting-Notes/2026-06-12-Juan.md)
**Status:** ACTIVE — onboarding app is the immediate focus (2-week deadline)

---

## The product in one line

A white-label SaaS that lets a business log in, talk to a conversational onboarding agent, tell it what they need, and have their marketing systems built for them. Sold as a two-app system: a low-ticket **Onboarding App** as the entry point and a **Fulfillment App** that builds everything.

---

## Two-app architecture

| | App 1 — Onboarding App | App 2 — Fulfillment App |
|---|---|---|
| **Role** | Entry / low-ticket. Collects what the client needs and produces the starter assets. | Builds everything (funnels, campaigns, automations) via the agent teams. |
| **Client value** | Talk to an agent, get a complete breakdown of your ICP, offer, and copy. | Hands-off build of the full backend system. |
| **Deadline** | **2 weeks** (web-first, launched with the webinar) | **~30 days, end of July** |
| **Status** | FOCUS NOW | Phase 2 |

> Juan, 06-25: "the onboarding app is going to be the entry, the lower ticket ... once we get people onboarded on the onboarding app, now they need everything to be built. So that's where we have the fulfillment app."

---

# APP 1 — ONBOARDING APP (focus, 2 weeks)

## What it is

A web app (computer-first, mobile later) where each client logs in, talks to a conversational onboarding agent, tells it what they want it for, and gets their starter assets plus a dashboard. The differentiator versus everyone else is that onboarding is a **conversation, not a form**.

## Core features (must-have for v1)

1. **Per-client login** — like any SaaS tool.
2. **Conversational onboarding** — the client talks to the onboarding agent. No form. The agent asks what services they provide and what they need, then collects business, offer, location, and ICP.
3. **Use-case selection** — the agent asks what the client wants it for (onboard clients, interview salespeople, other) and adapts. Not every client uses it the same way.
4. **Prompt playground** — the client can change the agent's behavior in plain English:
   - Two editable areas: **persona** (company background) and **onboarding-agent prompt** (a template they tweak).
   - The client types what they want in plain English; the system rewrites the prompt and updates the **knowledge base + voice-agent system prompt** without them touching the raw system prompt.
   - Provider choice: **OpenAI or OpenRouter**, using the **client's own credentials** (so AI Tech is not charged for usage).
5. **Custom dashboard** — analytics, data collected, generated email copy, templates, and campaign analytics, so non-techie clients never have to open GHL directly. (GHL is overwhelming for new clients.)
6. **Generated starter assets** — from the collected data, produce: FB/ad copy, email copy, voice-agent copy, landing-page prompt, graphics/images, and the returnable breakdown the prospect receives.

## Promo funnel (ships with the app)

- BSL auto-plays when the visitor lands.
- After ~30–60 seconds, a **pop-up form** appears; the visitor enters their info to keep watching (high conversion, ~80% per Juan).
- Purpose of this funnel version: **promote the app and collect leads** for the webinar.

## Onboarding agent rework

- The current agent is built for AI Tech's own use. v1 must generalize it to **different client use cases**.
- Behavior is driven by the playground (persona + prompt + knowledge base), per client.

## Out of scope for App 1 v1

- Mobile app (web first).
- Fully automated live build of the backend systems (that is App 2).
- Jarvis / Zoe OS integration (phase 3).

## Proposed tech approach (to confirm)

- **Web app:** Next.js + Tailwind, deployed to Vercel (matches existing workspace stack).
- **Auth + per-client data:** Supabase (login, client records, collected data, saved prompts).
- **Agent layer:** voice/chat onboarding agent wired to OpenAI/OpenRouter with the client's key; system prompt + knowledge base stored per client.
- **Asset generation:** reuse the existing AI-Team agent chains and the NAN backend that already produces copy/templates.
- **GHL:** stays as the execution backend; the dashboard surfaces its analytics so clients don't log into GHL.

---

# APP 2 — FULFILLMENT APP (phase 2, end of July)

## What it is

The app that actually **builds everything** automatically. The 100-agent white-label teams (six human leads, each running ~100 AI agents) plug into the existing NAN backend fulfillment and produce the funnels, campaigns, landing pages, graphics, and automations that today are built manually.

## Notes

- Juan: "which is going to create everything." Bryan: "two weeks is not enough for that one ... we'll get there by July, end of July."
- The hard part is **testing**, not building — expect back-and-forth.
- Humans on the white-label team **delegate, customize, and fix** (tech support + quality control + security), not manual building.

## Possible phase-3 add-on — Jarvis / Zoe OS

- Evaluate white-labeling **Zoe OS** (a rebranded Jarvis) as a bundled add-on that connects APIs and integrations for clients.
- Competitors sell Jarvis on a ~$100/mo subscription plus tech-support upsell. AI Tech's edge is offering the **two purpose-built apps** plus this as support.

---

## Timeline

| Milestone | Target |
|---|---|
| Upgrade Claude to Max, start build | 2026-06-25 / next day |
| Onboarding app draft for Juan | ~1 week (by 2026-07-02) |
| Onboarding app + webinar live | 2 weeks (by ~2026-07-09) |
| Fulfillment app | End of July 2026 |

## Cadence & ops

- **Trello** is the system of record: daily communication, documents, tool logins, webinar kit.
- **Monday + Friday** recap meetings with Kristen (East Coast morning). Bryan + Juan keep night meetings.
- Bryan earns a **sales commission** on top of salary once selling starts.

---

## Open questions to confirm with Juan

1. **Pricing** for the onboarding app (Juan: "We have to test it" — TBD).
2. **Voice vs chat** for the onboarding agent in the app (current is a voice agent; confirm the in-app modality).
3. Confirm the **tech stack** above (Next.js + Supabase + Vercel) before scaffolding.
4. Does the dashboard pull GHL analytics **live via API**, or display a synced snapshot?
5. Which **asset types** are in-scope for App 1 v1 vs deferred to App 2 (landing page and graphics generation were flagged as still-missing pieces).

---

## Related docs

- Earlier orchestration-brain design (now folded into App 2's auto-build): [docs/superpowers/specs/2026-06-25-onboarding-build-brain-design.md](../../../docs/superpowers/specs/2026-06-25-onboarding-build-brain-design.md)
- VSL script (promo funnel BSL): [Meeting-Notes/Juan x Bryan -06-13/VSL-SCRIPT-onboarding-agent.md](../Meeting-Notes/Juan%20x%20Bryan%20-06-13/VSL-SCRIPT-onboarding-agent.md)
- VSL + ad video package: [Meeting-Notes/Juan x Bryan -06-13/BSL-VSL-Higgsfield-Package.md](../Meeting-Notes/Juan%20x%20Bryan%20-06-13/BSL-VSL-Higgsfield-Package.md)
