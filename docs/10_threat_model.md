# Threat Model

**Project:** Silenced Voices

**Version:** 1.0

**Last Updated:** 2026-08-01

---

# Purpose

Silenced Voices is designed to be a safe, anonymous platform where women can express emotions, seek support, and heal without fear of judgment or exposure.

Because the platform handles emotionally sensitive content, protecting users is the highest priority.

This document identifies possible threats, evaluates their impact, and defines strategies to reduce risk.

---

# Security Objectives

The platform should always strive to:

- Protect user anonymity.
- Protect emotional safety.
- Prevent harassment and abuse.
- Prevent unauthorized access.
- Minimize personal data collection.
- Build trust within the community.

---

# Assets to Protect

The following assets are considered sensitive.

## User Information

- Anonymous username
- Password
- Login session

---

## User Content

- Stories
- Voice recordings
- Drawings
- Images
- Letters
- Comments

---

## Emergency Resources

- Helpline information
- NGO contacts
- Safety guidance

---

## Platform Integrity

- Community trust
- Moderation system
- User reports

---

# Threat Actors

## TA-01 Malicious User

Someone who joins only to harass or disturb others.

Possible actions

- Posting abusive comments
- Trolling
- Sharing explicit content
- Pretending to need help
- Creating multiple fake accounts

---

## TA-02 Stalker

Someone attempting to identify another user's real identity.

Possible actions

- Looking for personal details
- Analyzing writing style
- Asking identifying questions
- Encouraging users to reveal information

---

## TA-03 External Attacker

Someone attempting to compromise the application.

Possible actions

- Account theft
- Data extraction
- API abuse
- Automated attacks

---

## TA-04 Insider Misuse (Future)

A moderator or administrator abusing platform privileges.

Possible actions

- Viewing sensitive information
- Ignoring reports
- Removing content unfairly

---

# Threat Analysis

---

## TM-01 Identity Exposure

### Risk

Users accidentally reveal personal information.

### Impact

High

### Mitigation

- Encourage anonymous usernames.
- Warn users before publishing.
- Provide guidance about avoiding personal identifiers.
- Allow editing or deleting posts.

---

## TM-02 Harassment

### Risk

Users post hateful or abusive content.

### Impact

High

### Mitigation

- Rule-based moderation.
- Reporting system.
- User muting.
- Moderator review.

---

## TM-03 Impersonation

### Risk

Someone pretends to be another user.

### Impact

Medium

### Mitigation

- Unique anonymous usernames.
- Registered accounts.
- Session authentication.

---

## TM-04 Fake Support Requests

### Risk

Someone abuses community kindness.

### Impact

Medium

### Mitigation

- No financial assistance in MVP.
- Future verification process for assistance requests.

---

## TM-05 Privacy Leakage

### Risk

Sensitive stories become accessible to unauthorized people.

### Impact

Critical

### Mitigation

- Collect minimal personal data.
- Encrypt sensitive data in future versions.
- Use secure authentication.
- Avoid storing unnecessary information.

---

## TM-06 Emergency Information Becomes Outdated

### Risk

Users rely on incorrect emergency contacts.

### Impact

Critical

### Mitigation

- Clearly state information source.
- Regularly review emergency resources.
- Display last updated date.
- Encourage verification with official services.

---

## TM-07 Harmful Educational Content

### Risk

Users upload misleading or dangerous advice.

### Impact

High

### Mitigation

- Community reporting.
- Moderator review.
- Educational content guidelines.

---

## TM-08 Spam

### Risk

Bots or users flood the platform.

### Impact

Medium

### Mitigation

Future improvements may include:

- Rate limiting
- CAPTCHA
- Abuse detection

---

## TM-09 Account Theft

### Risk

Unauthorized access to user accounts.

### Impact

High

### Mitigation

Future implementation:

- Password hashing
- Secure session management
- HTTPS
- Token expiration

---

## TM-10 Data Loss

### Risk

User stories disappear because of storage failures.

### Impact

Medium

### Mitigation

Future cloud backups.

Reliable backend storage.

---

# Risk Matrix

| Threat | Likelihood | Impact | Priority |
|---------|------------|---------|----------|
| Identity Exposure | Medium | High | High |
| Harassment | High | High | Critical |
| Privacy Leakage | Medium | Critical | Critical |
| Fake Support Requests | Medium | Medium | Medium |
| Emergency Information Errors | Low | Critical | High |
| Spam | High | Medium | Medium |
| Account Theft | Medium | High | High |
| Data Loss | Low | Medium | Medium |

---

# Privacy Principles

Silenced Voices follows the principle of collecting the minimum amount of information necessary.

The platform should avoid requesting:

- Real names
- Phone numbers
- Home addresses
- Government IDs
- Social media accounts

unless a future feature explicitly requires them and users provide informed consent.

---

# Security Assumptions

Current MVP assumes:

- Local device storage.
- Single-device usage.
- Trusted development environment.
- Manual moderation.

Future versions should assume:

- Internet-facing deployment.
- Multiple concurrent users.
- Dedicated backend.
- Cloud database.
- Secure authentication.

---

# Open Security Decisions

The following decisions remain under discussion.

| ID | Decision | Status |
|----|----------|--------|
| SD-01 | User verification approach | Open |
| SD-02 | Password hashing strategy | Future |
| SD-03 | Cloud database selection | Future |
| SD-04 | File storage security | Future |
| SD-05 | Moderator permissions | Future |
| SD-06 | Content encryption | Future |

---

# Future Security Enhancements

The following improvements are planned after the MVP.

- Password hashing using bcrypt or Argon2.
- HTTPS for all communication.
- Secure authentication tokens.
- Role-based access control.
- Audit logs for moderation actions.
- Cloud backup and recovery.
- Encrypted file storage.
- Automated abuse detection.
- Security testing before production.

---

# Threat Model Review

This document should be reviewed whenever:

- A major feature is added.
- Authentication changes.
- A backend is introduced.
- User data collection changes.
- A security incident occurs.
- The application is prepared for public release.

Security is an ongoing process, not a one-time task.