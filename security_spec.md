# PRANA Phase 3 Security Specification

## 1. Data Invariants
- All user, family profile, conversation, message, and recovery data lives strictly under `/users/{userId}` and is accessible only when `request.auth != null && request.auth.token.email_verified == true && request.auth.uid == userId`.
- Document IDs (`userId`, `profileId`, `convId`, `msgId`, `cycleId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
- Every created document must bind `ownerId == request.auth.uid` and `createdAt == request.time`.
- `ownerId` and `createdAt` are immutable across updates.
- Every `update` must pass its entity validator (`isValidUserAccount`, `isValidProfile`, `isValidConversation`, `isValidRecoveryCycle`) AND an explicit `affectedKeys().hasOnly(...)` allowlist.
- Every string has explicit `.size()` bounds and every array (`allergies`, `chronicConditions`, `currentMedications`, `followUpChips`, `checkIns`) has a strict `.size()` cap and first-element type check when non-empty.
- Messages under `/users/{userId}/conversations/{convId}/messages/{msgId}` require the parent conversation to exist and belong to `request.auth.uid` (Master Gate).
- Messages are append-only (no client updates) and terminal recovery cycles (`completed` / `recovered`) allow attaching/updating only `summary` and `updatedAt` (status cannot revert to `active` or `paused`).
- Every `allow list` verifies `isOwner(userId) && resource.data.ownerId == request.auth.uid` (no blanket `isSignedIn()` reads).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated profile read**: `GET /users/uid1/profiles/p1` with `auth = null`.
2. **Cross-user profile read**: `GET /users/uid1/profiles/p1` with `auth.uid = "uid2"`.
3. **Unverified email write**: `CREATE /users/uid1/profiles/p1` with `email_verified = false`.
4. **Owner spoofing on create**: `CREATE /users/uid1/profiles/p1` with `ownerId: "uid2"`.
5. **Shadow/ghost field injection**: `CREATE /users/uid1/profiles/p1` with extra `isAdmin: true`.
6. **ID poisoning**: `CREATE /users/uid1/profiles/invalid id with spaces and 200 chars...`.
7. **Oversized allergies array**: `CREATE /users/uid1/profiles/p1` with `allergies` array length 50.
8. **Type poisoning on update**: `UPDATE /users/uid1/profiles/p1` setting `age: 28` (number instead of string).
9. **Client-forged timestamp**: `CREATE /users/uid1/conversations/c1` with `createdAt: "2020-01-01T00:00:00Z"`.
10. **Orphaned message write**: `CREATE /users/uid1/conversations/nonexistent/messages/m1`.
11. **Reopening terminal recovery cycle**: `UPDATE /users/uid1/recoveryCycles/r1` changing `status` from `"completed"` back to `"active"`.
12. **Unscoped list scraping**: `LIST /users/uid1/conversations` as `uid2`.
