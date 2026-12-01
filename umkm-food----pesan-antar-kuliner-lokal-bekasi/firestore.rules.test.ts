/**
 * Security rules specification tests for UMKM FOOD Firestore rules.
 * Covers the Dirty Dozen adversarial payloads against firestore.rules.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  { id: 1, name: 'Spoofed User Profile UID', collectionPath: 'users/victimUid', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Shadow Field Injection on Profile', collectionPath: 'users/attackerUid', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified Email Write', collectionPath: 'orders/ord_1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Cross-User Address Read', collectionPath: 'users/victimUid/addresses/addr_1', operation: 'get', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Oversized Document ID Poisoning', collectionPath: 'orders/' + 'x'.repeat(200), operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Cart Price/Quantity Tampering', collectionPath: 'users/attackerUid/cart/item_1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Order Empty Items / Negative Total', collectionPath: 'orders/ord_2', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Blanket List Scraping on Orders', collectionPath: 'orders', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Terminal State Revert on Completed Order', collectionPath: 'orders/ord_completed', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Forged Client Timestamp', collectionPath: 'orders/ord_3', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Orphan or Foreign Order Review', collectionPath: 'reviews/rev_1', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Out-of-Range Rating & Oversized Comment', collectionPath: 'reviews/rev_2', operation: 'create', expected: 'PERMISSION_DENIED' }
];
