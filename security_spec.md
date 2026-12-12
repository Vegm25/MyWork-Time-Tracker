# MyWork Time Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner & Verified Identity**: Every `/users/{userId}` document and subcollection document (`/users/{userId}/records/{recordId}`, `/users/{userId}/config/{configId}`) belongs strictly to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. **Master Gate Parent Coupling**: `WorkRecord` and `UserSettings` cannot be created or modified unless the parent `/users/{userId}` document already exists.
3. **Strict Schema & Bounds**: Every document enforces exact required and allowed field sets (`hasAll` + `hasOnly`), string length caps (`maxLength` matching `firebase-blueprint.json`), numeric range checks, and bounded arrays (`teaBreaks.size() <= 10`, `workDaysOfWeek.size() <= 7`).
4. **Immutable Ownership & Creation Time**: `ownerId`, `uid`, `id`, `workDate`, and `createdAt` cannot be modified after creation.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time` (server timestamps).
6. **PII Isolation & Query Enforcement**: `/users` list is denied (`allow list: if false;`), and `/users/{userId}/records` list enforces `resource.data.ownerId == request.auth.uid`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: `request.auth == null` reading or writing `/users/{uid}/records/rec_2026-12-12`.
2. **Cross-User Spoofing (Read/Write)**: User B (`uidB`) writing to `/users/{uidA}/records/rec_2026-12-12` even with `ownerId: uidB`.
3. **OwnerId Hijack**: User A creating a `WorkRecord` under `/users/{uidA}/records/rec_2026-12-12` with `ownerId: "victimUid"`.
4. **Unverified Email Write**: User A with `email_verified: false` attempting to create `UserProfile` or `WorkRecord`.
5. **Shadow / Ghost Field Injection**: User A adding `"isAdmin": true` or `"extraField": "x"` to `WorkRecord` or `UserProfile`.
6. **Oversized String Poisoning (DoW)**: User A passing a 1,000-char `notes` field (`> 500`) or 300-char `companyName` (`> 120`).
7. **ID Poisoning**: Creating document with `recordId` containing invalid characters (`rec$bad/id`) or > 128 chars.
8. **Client-Spoofed Timestamp**: Passing an arbitrary ISO string or backdated `Timestamp` instead of `request.time` for `createdAt`/`updatedAt`.
9. **Immutable Field Mutation**: Updating `workDate` or `ownerId` or `createdAt` on an existing `WorkRecord`.
10. **Unbounded Array / Invalid TeaBreak Element**: Providing 11+ items in `teaBreaks` or setting `teaBreaks[0]` to a string instead of a validated map.
11. **Invalid Enum Value**: Setting `dayType: "holiday_hack"` or `theme: "rainbow"`.
12. **Blanket User Enumeration / Collection Scrape**: Calling `list` on `/users` or `list` on `/users/{uidB}/records`.
