/**
 * Phase 0 Payload-First Security Test Suite (Dirty Dozen Verifier)
 * Validates the 12 adversarial payloads against the exact schema and invariant checks
 * mirrored in `firebase-blueprint.json` and `firestore.rules`.
 */

export interface MockAuthContext {
  uid: string;
  emailVerified: boolean;
  email: string;
}

export interface DirtyDozenCase {
  name: string;
  targetPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  auth: MockAuthContext | null;
  payload?: Record<string, unknown>;
  expectedAllowed: boolean;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    name: '1. Unauthenticated access to records',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'get',
    auth: null,
    expectedAllowed: false,
  },
  {
    name: '2. Cross-user write attempt',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userB', emailVerified: true, email: 'b@example.com' },
    payload: { ownerId: 'userB', workDate: '2026-12-12' },
    expectedAllowed: false,
  },
  {
    name: '3. OwnerId hijack inside own subcollection',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { ownerId: 'userB', workDate: '2026-12-12' },
    expectedAllowed: false,
  },
  {
    name: '4. Unverified email account write blocked',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: false, email: 'a@example.com' },
    payload: { ownerId: 'userA', workDate: '2026-12-12' },
    expectedAllowed: false,
  },
  {
    name: '5. Shadow / ghost field injection blocked',
    targetPath: '/users/userA',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { uid: 'userA', email: 'a@example.com', displayName: 'A', isAdmin: true },
    expectedAllowed: false,
  },
  {
    name: '6. Oversized notes string (>500 chars) blocked',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { ownerId: 'userA', notes: 'x'.repeat(501) },
    expectedAllowed: false,
  },
  {
    name: '7. Invalid recordId pattern blocked',
    targetPath: '/users/userA/records/invalid$id!',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { id: 'invalid$id!', ownerId: 'userA' },
    expectedAllowed: false,
  },
  {
    name: '8. Client-spoofed timestamp rejected (must match request.time)',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { ownerId: 'userA', createdAt: '1999-01-01T00:00:00Z' },
    expectedAllowed: false,
  },
  {
    name: '9. Immutable workDate mutation on update blocked',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'update',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { workDate: '2026-12-13' },
    expectedAllowed: false,
  },
  {
    name: '10. Unbounded teaBreaks list (>10) blocked',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { ownerId: 'userA', teaBreaks: new Array(11).fill({}) },
    expectedAllowed: false,
  },
  {
    name: '11. Invalid dayType enum blocked',
    targetPath: '/users/userA/records/rec_2026-12-12',
    operation: 'create',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    payload: { ownerId: 'userA', dayType: 'unauthorized_type' },
    expectedAllowed: false,
  },
  {
    name: '12. Collection-wide /users list scraping blocked',
    targetPath: '/users',
    operation: 'list',
    auth: { uid: 'userA', emailVerified: true, email: 'a@example.com' },
    expectedAllowed: false,
  },
];
