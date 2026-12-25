# CyberShield Firestore Security Specification

## 1. Data Invariants
1. User PII (`email`, `consentAccepted`) is strictly isolated in `/users/{userId}/private/info` and readable/writable only by the owner or verified admin.
2. Public `/users/{userId}` documents never contain raw PII; list queries on `/users` are restricted to `leaderboardOptIn == true` or owner/admin.
3. All user-owned documents (`scans`, `fraudReports`, `upiReports`, `quizAttempts`, `notifications`) enforce `userId == request.auth.uid` on creation and prevent `userId` reassignment on update.
4. `fraudReports` cannot bypass review states: non-admin users can only create with `status` in `['Draft', 'Submitted to CyberShield']`, and can only update `Draft` documents (not submitted/reviewed/terminal reports).
5. `communityThreats` records created by non-admins must start with `verificationTier == 'user_submitted'` and `reportCount == 1`. Only verified admins can promote `verificationTier` to `'moderator_reviewed'` or `'officially_verified'`.
6. `adminAuditLogs` and `quizAttempts` are append-only; updates and deletes are denied.
7. Every timestamp (`createdAt`, `updatedAt`) is validated against `request.time`.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Scan**: Creating `/scans/s1` with `userId: "victim_uid"` while authenticated as `"attacker_uid"`.
2. **Self-Assigned Admin**: Creating `/admins/attacker_uid` as a regular user.
3. **Ghost Field Shadow Update**: Updating `/users/attacker_uid` with an extra undeclared field `isVerified: true`.
4. **Email Spoofing**: Accessing admin resources with `email: "prachi.12610118@vit.edu"` when `email_verified: false`.
5. **PII Leak Attempt**: Reading `/users/victim_uid/private/info` as `"attacker_uid"`.
6. **Unauthorized List Scraping**: Listing `/fraudReports` without `where('userId', '==', auth.uid)` as a non-admin.
7. **Status Shortcutting**: Creating `/fraudReports/r1` directly with `status: "Resolved"` as a regular user.
8. **Post-Submission Tampering**: Updating `moderationNote` or `status` on `/fraudReports/r1` after it is `'Submitted to CyberShield'` as a non-admin.
9. **Tier Escalation on Community Threat**: Creating `/communityThreats/t1` with `verificationTier: "officially_verified"` as a non-admin.
10. **ID Poisoning**: Creating `/scans/<200-char-invalid-id!@#>` violating `isValidId()`.
11. **Timestamp Forgery**: Creating `/fraudReports/r1` with a backdated `createdAt` not equal to `request.time`.
12. **Audit Log Tampering**: Updating or deleting `/adminAuditLogs/log1` even as an admin.
