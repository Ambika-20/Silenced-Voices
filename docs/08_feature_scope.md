# Feature Scope

**Project:** Silenced Voices

**Version:** 1.0

**Last Updated:** 2026-07-30

---

# Purpose

This document defines the scope of the Minimum Viable Product (MVP) for Silenced Voices.

The primary objective is to build a usable, privacy-first, anonymous support platform before expanding into advanced functionality.

Features are prioritized using the **MoSCoW prioritization framework**.

---

# Must Have (MVP)

These features are essential for the first usable version of the application.

Without them, Silenced Voices cannot fulfill its core purpose.

| Feature | Why It Is Required | Dependencies | Status |
|----------|-------------------|--------------|--------|
| Anonymous Registration | Users need a private identity | None | ✅ Completed |
| Login & Authentication | Secure access to user accounts | Registration | ✅ Completed |
| Anonymous Story Sharing | Core purpose of the platform | Authentication | ✅ Completed |
| Text Stories | Primary communication method | Story Sharing | ✅ Completed |
| Voice Stories | Alternative emotional expression | Story Sharing | ✅ Completed |
| Drawing Support | Creative emotional expression | Story Sharing | ✅ Completed |
| Image Upload | Additional storytelling medium | Story Sharing | ✅ Completed |
| Story Feed | Users need to discover stories | Story Sharing | ✅ Completed |
| Comments | Community support | Story Feed | ✅ Completed |
| Reactions (Hearts) | Lightweight encouragement | Story Feed | ✅ Completed |
| Trigger Warnings | Emotional safety | Story Sharing | ✅ Completed |
| Category Tags | Organize stories | Story Sharing | ✅ Completed |
| Report Content | Community protection | Story Feed | ✅ Completed |
| Mute Users | Personal safety | Story Feed | ✅ Completed |
| Rule-Based Content Moderation | Reduce harmful content | Story Sharing | ✅ Completed |
| Settings | Account management | Authentication | ✅ Completed |

---

# Should Have (Post-MVP)

These features significantly improve the platform but are not required for the first release.

| Feature | Reason | Dependencies | Status |
|----------|--------|--------------|--------|
| Emotional Sanctuary | Encourages reflection and healing | Authentication | 🟡 Planned |
| Learn With Love | Educational resources | Authentication | 🟡 Planned |
| Sisterhood Space | Community voice spaces | Authentication | 🟡 Planned |
| Emergency Support | Safety resources | Authentication | 🟡 Planned |
| Search Stories | Easier content discovery | Story Feed | 🔵 Future |
| User Notifications | Improve engagement | Backend | 🔵 Future |

---

# Could Have (Future Enhancements)

These features improve the experience but should not delay the MVP.

| Feature | Reason |
|----------|--------|
| Story Bookmarks | Save stories for later |
| Dark Mode | Accessibility and comfort |
| Multi-language Support | Reach a wider audience |
| Story Drafts | Save unfinished stories |
| User Blocking | Additional safety controls |
| Advanced Search Filters | Better navigation |
| Offline Reading | Improved accessibility |
| Accessibility Settings | Larger fonts, contrast modes |

---

# Won't Have (Current Version)

The following features are intentionally excluded from Version 1.

| Feature | Reason |
|----------|--------|
| Donation Platform (Love From Sisters) | Requires legal compliance, payment processing, fraud prevention, and operational support |
| Real-Time Chat | High moderation complexity |
| Direct Messaging | Privacy and abuse concerns |
| Follower System | Encourages popularity over healing |
| Public User Profiles | Reduces anonymity |
| Trending Stories | Encourages engagement metrics instead of emotional support |
| Advertisements | Conflicts with project values |
| Gamification (Badges, Streaks) | Not aligned with emotional well-being |

---

# Technical Scope

## Frontend

Included:

- React Native (Expo)
- React Navigation
- React Context
- AsyncStorage
- Story Feed
- Anonymous Authentication
- Media Upload
- Canvas Drawing
- Content Moderation UI

Excluded:

- Native platform-specific optimizations
- Tablet-specific layouts
- Desktop-first interface

---

## Backend

Current MVP:

- Local storage only

Future:

- User authentication server
- Cloud database
- File storage
- API layer
- Moderation backend

---

## Security Scope

Included:

- Anonymous usernames
- Local session persistence
- Community reporting
- Rule-based moderation

Planned Later:

- Password hashing
- Secure authentication tokens
- Encryption at rest
- Server-side moderation
- Audit logging

---

# Out of Scope

The following ideas belong to the long-term vision but are intentionally excluded from the MVP.

- NGO administration portal
- Volunteer management system
- Payment processing
- Real-time voice communities
- AI-powered moderation
- Recommendation algorithms
- Machine learning personalization
- Advanced analytics dashboard

---

# Scope Boundaries

A new feature should only be added if it satisfies at least one of the following:

- Improves emotional safety.
- Improves user privacy.
- Supports anonymous self-expression.
- Strengthens community support.
- Enhances accessibility.
- Solves a clearly identified user problem.

If a proposed feature does not meet these criteria, it should not be added without revisiting the project's goals and principles.

---

# MVP Definition

Silenced Voices Version 1.0 will be considered complete when:

- All **Must Have** features are fully functional.
- Documentation is complete.
- Core user flows have been tested.
- Major usability issues have been resolved.
- The application demonstrates the project's mission of providing a safe, anonymous, and compassionate platform for women.

Version 1.0 is not intended to be feature-complete—it is intended to validate the core product vision.