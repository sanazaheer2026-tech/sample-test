/**
 * Security Rules Specification & Verification Matrix for SANA'S
 * Tests the Dirty Dozen adversarial payloads against firestore.rules invariants.
 */

export interface AdversarialTestCase {
  id: string;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_CASES: AdversarialTestCase[] = [
  {
    id: 'DD-01',
    name: 'Shadow Field Injection on User Profile',
    collection: 'users/user123',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects role or isAdmin shadow fields via data.keys().hasOnly(...).',
  },
  {
    id: 'DD-02',
    name: 'Client Write to Admin Registry',
    collection: 'admins/attacker123',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects all client-side writes to /admins collection.',
  },
  {
    id: 'DD-03',
    name: 'Unverified Email Spoofing Admin',
    collection: 'products/prod-1',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects admin email when request.auth.token.email_verified != true.',
  },
  {
    id: 'DD-04',
    name: 'Cross-User PII Read',
    collection: 'users/otherUser',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Blocks reading another customer profile or saved addresses.',
  },
  {
    id: 'DD-05',
    name: 'Unscoped Order List Query',
    collection: 'orders',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Blocks list queries missing where("userId", "==", auth.uid) for non-admins.',
  },
  {
    id: 'DD-06',
    name: 'Order Identity Spoofing',
    collection: 'orders/ord-999',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects creating an order with userId != request.auth.uid.',
  },
  {
    id: 'DD-07',
    name: 'Order Payment Status Shortcutting',
    collection: 'orders/ord-999',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects creating an order directly with paymentStatus: "paid" or status: "Delivered".',
  },
  {
    id: 'DD-08',
    name: 'Non-Admin Catalog Price Tampering',
    collection: 'products/prod-1',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects product price/stock edits by non-admin accounts.',
  },
  {
    id: 'DD-09',
    name: 'Oversized Document ID Poisoning',
    collection: 'orders/' + 'x'.repeat(200),
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects IDs longer than 128 chars or containing invalid characters.',
  },
  {
    id: 'DD-10',
    name: 'Client-Forged Order Timestamp',
    collection: 'orders/ord-1000',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Rejects orders where createdAt != request.time.',
  },
  {
    id: 'DD-11',
    name: 'Non-Admin Coupon Enumeration',
    collection: 'coupons',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Allows exact-code get lookup only; blocks list scraping for non-admins.',
  },
  {
    id: 'DD-12',
    name: 'Oversized Contact Message Payload',
    collection: 'contactMessages/msg-1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Blocks contact messages exceeding 2000 characters.',
  },
];
