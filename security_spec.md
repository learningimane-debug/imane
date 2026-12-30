# Security Specification — Sakina (سكينة)

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}/...` belongs solely to the verified user whose `request.auth.uid == userId` and whose `ownerId` field equals `request.auth.uid`.
2. **Email Verification**: All reads and writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Zero Cross-User Access**: No user may read, list, create, update, or delete another user's `settings`, `dailyLogs`, `rewards`, or `redemptions`.
4. **Immutable Ownership & Timestamps**: `ownerId`, `dateKey`, `createdAt`, and `redeemedAt` cannot be modified after creation. `createdAt`, `updatedAt`, and `redeemedAt` must equal `request.time`.
5. **Strict Key & Type Bounds**: Every string has a strict `.size()` cap matching `firebase-blueprint.json`. Every integer counter (`istighfarCount`, `tajDhikrCount`, `salawatCount`, `pointsEarned`, `cost`) is bounded to valid ranges.
6. **Redemption Integrity**: Creating a `RedemptionRecord` requires that the referenced `/users/{userId}/rewards/{rewardId}` document exists, belongs to the same owner, and matches the recorded `cost` and `rewardTitle`.
7. **Immutable Redemptions**: `redemptions` documents cannot be updated once created.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-user read/write**: User B reads `/users/userA/dailyLogs/2026-12-29` -> DENIED.
2. **Unverified email write**: Token with `email_verified: false` writes to `dailyLogs` -> DENIED.
3. **Identity spoofing**: Create `DailyLog` with `ownerId: "someoneElse"` -> DENIED.
4. **Shadow field injection**: Create `DailyLog` with extra key `isAdmin: true` -> DENIED.
5. **Counter overflow**: Update `istighfarCount` to `999999` -> DENIED.
6. **Points tampering**: Update `pointsEarned` to `50000` -> DENIED.
7. **String exhaustion**: Update `intentionText` with a 5000-character string -> DENIED.
8. **Invalid enum**: Set `gheebahStatus: "hacked"` or `intentionOutcome: "cheat"` -> DENIED.
9. **ID poisoning**: Create `dailyLogs/invalid..id..1234` -> DENIED.
10. **Forged timestamp**: Create `DailyLog` with client-chosen past `createdAt` -> DENIED.
11. **Mutating immutable key**: Update `dailyLogs/2026-12-29` changing `dateKey` or `ownerId` -> DENIED.
12. **Fake reward redemption**: Create `RedemptionRecord` referencing non-existent `rewardId` or altered `cost: 10` when reward costs `200` -> DENIED.
