# User Flows

**Project:** Silenced Voices

**Version:** 1.0

**Last Updated:** 2026-07-27

---

# Purpose

This document describes how users move through the application to complete important tasks.

Unlike the User Journey document, which focuses on emotions and goals, User Flows describe the sequence of actions users take inside the application.

These flows will guide UI design, backend APIs, testing, and future development.

---

# Flow 1 – User Registration

## Goal

Create an anonymous account.

```
Launch App
      │
      ▼
Welcome Screen
      │
      ▼
Select "Create Account"
      │
      ▼
Read Community Guidelines
      │
      ▼
Accept Community Pledge
      │
      ▼
Generate Anonymous Username
      │
      ▼
Create Password
      │
      ▼
Account Created
      │
      ▼
Enter Home Screen
```

**Expected Result**

- User has an anonymous identity.
- No real name is collected.
- User can access the platform.

---

# Flow 2 – User Login

## Goal

Access an existing anonymous account.

```
Launch App
      │
      ▼
Login Screen
      │
      ▼
Enter Anonymous Username
      │
      ▼
Enter Password
      │
      ▼
Credentials Valid?
      │
 ┌────┴────┐
 │         │
Yes        No
 │         │
 ▼         ▼
Home     Show Error
```

**Expected Result**

- Registered users enter the application.
- Invalid users remain on the login page.

---

# Flow 3 – Share a Story

## Goal

Allow users to express themselves anonymously.

```
Home Screen
      │
      ▼
Tap "Share Story"
      │
      ▼
Choose Content Type
(Text / Voice / Drawing / Images)
      │
      ▼
Create Content
      │
      ▼
Optional:
Category
Trigger Warning
      │
      ▼
Submit Story
      │
      ▼
Content Moderation Check
      │
 ┌────┴────┐
 │         │
Pass      Fail
 │         │
 ▼         ▼
Published  Ask User To Edit
```

**Expected Result**

- Safe content is published.
- Harmful content is blocked before publishing.

---

# Flow 4 – Read and Support Stories

## Goal

Allow users to support others safely.

```
Open Feed
      │
      ▼
Browse Stories
      │
      ▼
Select Story
      │
      ▼
Read Story
      │
      ▼
Choose Action
      │
 ┌────┼──────────┐
 │    │          │
Like Comment Report
 │    │          │
 ▼    ▼          ▼
Saved Post  Submit Support  Report Content
```

**Expected Result**

- Users interact respectfully.
- Harmful posts can be reported.

---

# Flow 5 – Report Content

## Goal

Protect the community.

```
View Story
      │
      ▼
Open Options
      │
      ▼
Select Report
      │
      ▼
Choose Reason
      │
      ▼
Submit Report
      │
      ▼
Store Report
      │
      ▼
Moderator Review
```

**Expected Result**

- Report is recorded.
- Moderators can review it later.

---

# Flow 6 – Emotional Sanctuary

## Goal

Help users privately express emotions.

```
Home
      │
      ▼
Open Emotional Sanctuary
      │
      ▼
Choose Activity
      │
 ┌──────────────┬──────────────┐
 │              │
Letter to...    Letter to Unknown
 │              │
 ▼              ▼
Write Letter
      │
      ▼
Finish Writing
      │
      ▼
Choose Action
      │
 ┌────┴─────────────┐
 │                  │
Release Letter      Save for Monthly Exchange
```

**Expected Result**

- Users safely express emotions.
- Personal reflection is encouraged.

---

# Flow 7 – Emergency Support

## Goal

Provide immediate access to help.

```
Home Screen
      │
      ▼
Open Calculator Icon
      │
      ▼
Emergency Support
      │
      ▼
Choose Country / Region
      │
      ▼
View Resources
      │
 ┌─────────────┬──────────────┐
 │             │
Call Helpline  Read Guidance
```

**Expected Result**

- Users quickly access emergency resources.
- No unnecessary personal information is collected.

---

# Flow 8 – Settings

## Goal

Manage personal preferences.

```
Home
      │
      ▼
Settings
      │
      ▼
Choose Option
      │
 ┌─────────────┬─────────────┐
 │             │
Muted Users    Logout
 │             │
 ▼             ▼
Manage List    End Session
```

**Expected Result**

- Users maintain control over their account.

---

# Flow Relationships

```
Launch App
      │
      ▼
Authentication
      │
      ▼
Home
      │
 ┌────┼────────────┬───────────────┬─────────────┐
 ▼    ▼            ▼               ▼             ▼
Feed Share Story Sanctuary Emergency Settings
 │        │
 ▼        ▼
Support  Publish
```

---

# Future User Flows (Not Part of MVP)

The following flows will be documented after the MVP is complete:

- Learn With Love
- Sisterhood Space
- Love From Sisters
- Moderator Dashboard
- Notifications
- Search
- Backend Synchronization