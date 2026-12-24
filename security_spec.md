# Trimoorty Racing Team — Firestore Security Spec

## 1. Data Invariants
1. **Admin Authority**: Only the verified bootstrapped owner email (`atharva41499@gmail.com` with `email_verified == true`) or a UID present in `/admins/{uid}` is recognized as an admin. Clients can never write to `/admins/{uid}`.
2. **PII Isolation (`/inquiries/{inquiryId}`)**: Public visitors can only `create` a new inquiry with `status == 'new'` and `createdAt == request.time`. Only admins can `get`, `list`, `update` (`status` / `updatedAt` only), or `delete` inquiries.
3. **Analytics Integrity (`/siteVisits`, `/contactClicks`)**: Public visitors can only `create` valid anonymous events stamped with `createdAt == request.time`. Only admins can `get`, `list`, or `delete` them.
4. **Published Content (`/milestones`, `/siteContent`)**: Public visitors can read milestones (`list`/`get`) and read allowlisted content docs (`fleet`, `records`, `about`). Only admins can create, update, or delete content, and every write must pass strict schema validation and `updatedAt == request.time`.
5. **Default Deny**: Every unmatched path is denied (`allow read, write: if false`).

## 2. The "Dirty Dozen" Malicious Payloads
1. Unauthenticated `list` on `/inquiries` → `PERMISSION_DENIED`.
2. Non-admin authenticated `get` on `/inquiries/{id}` → `PERMISSION_DENIED`.
3. Inquiry `create` with spoofed `status: "booked"` → `PERMISSION_DENIED`.
4. Inquiry `create` with ghost shadow field `isVerified: true` → `PERMISSION_DENIED`.
5. Inquiry `create` with client-forged `createdAt` (not `request.time`) → `PERMISSION_DENIED`.
6. Inquiry `create` with 5000-character `name` or invalid `phone` regex → `PERMISSION_DENIED`.
7. Inquiry `create` with invalid document ID (`"bad/id$!@"` or >128 chars) → `PERMISSION_DENIED`.
8. Non-admin attempting `create` on `/admins/{uid}` to self-promote → `PERMISSION_DENIED`.
9. Spoofed admin token with `email: "atharva41499@gmail.com"` and `email_verified: false` → `PERMISSION_DENIED`.
10. Non-admin attempting `write` on `/milestones/{id}` or `/siteContent/fleet` → `PERMISSION_DENIED`.
11. `siteVisits` `create` with invalid `date: "2026-99-99-extra"` or shadow field `ip: "1.2.3.4"` → `PERMISSION_DENIED`.
12. Admin `update` on `/inquiries/{id}` attempting to alter immutable `createdAt` or `name` → `PERMISSION_DENIED`.
