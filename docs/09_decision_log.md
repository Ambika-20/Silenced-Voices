# Decision Log

**Project:** Silenced Voices

**Version:** 1.0

**Last Updated:** 2026-07-31

---

# Purpose

This document records significant product, design, and technical decisions made during the development of Silenced Voices.

Each decision includes:

- The problem being solved.
- The decision that was made.
- The reasoning behind it.
- The trade-offs accepted.
- Whether the decision is still valid.

Recording decisions ensures future changes are intentional and well understood.

---

# Decision Template

Every future decision should follow this format.

## Decision ID

DL-XXX

## Date

YYYY-MM-DD

## Category

Product / Design / Architecture / Security / Technology / UX

## Status

Proposed / Accepted / Rejected / Superseded

## Problem

What problem are we trying to solve?

## Decision

What was decided?

## Reasoning

Why was this decision chosen?

## Trade-offs

Advantages

Disadvantages

## Future Review

Should this decision be revisited later?

---

# Decision Records

---

## DL-001

### Title

Anonymous Identity Instead of Real Profiles

### Date

2026-07-30

### Category

Product

### Status

Accepted

### Problem

Users may hesitate to share deeply personal experiences if they are required to reveal their real identity.

### Decision

Silenced Voices will use automatically generated anonymous usernames instead of requiring real names or public profiles.

### Reasoning

The mission of the platform is emotional safety and privacy.

Anonymous identities reduce fear of judgment and encourage honest self-expression.

### Trade-offs

Advantages

- Better privacy.
- Lower fear of sharing.
- Easier onboarding.

Disadvantages

- Harder to build long-term reputation.
- Higher possibility of anonymous misuse.

### Future Review

Continue using anonymous identities while strengthening moderation tools.

---

## DL-002

### Title

Privacy Before Social Engagement

### Category

Product

### Status

Accepted

### Problem

Traditional social platforms encourage popularity through followers, public profiles, and engagement metrics.

### Decision

Silenced Voices will prioritize healing instead of popularity.

Follower counts, trending pages, and popularity-based ranking will not be included in Version 1.

### Reasoning

The platform exists to support emotional healing rather than maximize engagement.

### Trade-offs

Advantages

- Reduces social comparison.
- Encourages genuine sharing.
- Aligns with project values.

Disadvantages

- Lower opportunities for viral growth.
- Less conventional social interaction.

### Future Review

Reconsider only if community needs evolve.

---

## DL-003

### Title

Rule-Based Content Moderation

### Category

Technology

### Status

Accepted

### Problem

The platform requires protection against abusive or harmful content.

### Decision

Implement a multi-layer rule-based moderation system for the MVP.

The system includes:

- Keyword detection
- Phrase matching
- Leetspeak decoding
- Symbol stripping
- Pattern matching

### Reasoning

A rule-based solution is practical for the MVP and does not require a backend or machine learning infrastructure.

### Trade-offs

Advantages

- Fast.
- Transparent.
- Easy to understand.
- Works offline.

Disadvantages

- Can miss sophisticated abuse.
- Requires manual updates.
- Does not learn automatically.

### Future Review

Evaluate server-side moderation after backend implementation.

---

## DL-004

### Title

React Context Instead of Redux

### Category

Architecture

### Status

Accepted

### Problem

The application needs shared state across multiple screens.

### Decision

Use React Context with AsyncStorage for state management.

### Reasoning

The current application size does not justify the additional complexity of Redux.

### Trade-offs

Advantages

- Simpler architecture.
- Less boilerplate.
- Easier learning curve.

Disadvantages

- May become harder to manage as the application grows.

### Future Review

Evaluate Redux or Zustand if application state becomes significantly larger.

---

## DL-005

### Title

Local Storage Before Backend

### Category

Architecture

### Status

Accepted

### Problem

Should the project start with a backend or first validate the product experience?

### Decision

The MVP will use AsyncStorage for local persistence before introducing a cloud backend.

### Reasoning

This allows rapid prototyping and validates the user experience before investing in backend infrastructure.

### Trade-offs

Advantages

- Faster development.
- Simpler architecture.
- Easier debugging.

Disadvantages

- Data exists only on one device.
- No synchronization.
- No real multi-user functionality.

### Future Review

Replace with a cloud database after MVP validation.

---

## DL-006

### Title

Media-Rich Storytelling

### Category

Product

### Status

Accepted

### Problem

Not everyone expresses emotions through writing.

### Decision

Allow users to communicate through multiple formats including text, voice, drawings, and images.

### Reasoning

Different users process and express emotions differently.

Supporting multiple formats makes the platform more inclusive.

### Trade-offs

Advantages

- Greater accessibility.
- Richer emotional expression.
- Increased engagement.

Disadvantages

- More complex moderation.
- Larger storage requirements.

### Future Review

Consider additional creative formats after the MVP.

---

## DL-007

### Title

Emergency Support Hidden Behind Calculator Icon

### Category

Security

### Status

Accepted

### Problem

Some users may need to access emergency resources without drawing attention.

### Decision

Emergency Support will be accessible through a disguised calculator icon.

### Reasoning

This design helps users in potentially unsafe environments access support more discreetly.

### Trade-offs

Advantages

- Improved user safety.
- Increased privacy.

Disadvantages

- May reduce discoverability for new users.

### Future Review

Conduct usability testing to ensure users can still find the feature when needed.

---

## DL-008

### Title

Love From Sisters Deferred

### Category

Scope

### Status

Accepted

### Problem

The original vision includes anonymous donations and assistance between users.

### Decision

The feature will not be included in Version 1.

### Reasoning

Handling financial transactions introduces legal, operational, and security responsibilities beyond the scope of the MVP.

### Trade-offs

Advantages

- Keeps development focused.
- Reduces project risk.
- Simplifies compliance.

Disadvantages

- One part of the long-term vision is delayed.

### Future Review

Revisit after the platform has a stable backend and clear governance model.

---

## Pending Decisions

The following decisions require further discussion before implementation.

| ID | Topic | Status |
|----|-------|--------|
| DL-009 | User verification approach | Pending |
| DL-010 | Backend technology (Supabase vs Firebase vs Custom) | Pending |
| DL-011 | Database design | Pending |
| DL-012 | Authentication strategy | Pending |
| DL-013 | Notification system | Pending |
| DL-014 | Deployment platform | Pending |

---

# Decision Guidelines

Before implementing any major feature, ask:

1. What problem does this solve?
2. Is this consistent with our project principles?
3. What alternatives were considered?
4. What trade-offs are we accepting?
5. Should this decision be reviewed in the future?

If the answer changes the product, architecture, or user experience, it should be recorded in this document.