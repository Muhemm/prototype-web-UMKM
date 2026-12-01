# UMKM FOOD Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Isolation (PII)**: User profiles (`/users/{userId}`), delivery addresses (`/users/{userId}/addresses/{addressId}`), shopping cart items (`/users/{userId}/cart/{cartItemId}`), chat messages (`/users/{userId}/chats/{chatId}/messages/{messageId}`), and orders (`/orders/{orderId}`) contain PII (`email`, `phone`, `deliveryAddress`) and are readable/writable strictly by the authenticated verified owner (`request.auth.uid == userId` / `resource.data.userId == request.auth.uid`) or verified admin.
2. **Order Ownership & Terminal Locking**: An order cannot be created with another user's `userId`. Once an order reaches a terminal state (`status == 'completed'` or `status == 'expired'`), its core status cannot be reverted, and only `hasReview` can transition from `false` to `true` when submitting a review (or via admin).
3. **Review Integrity**: A review in `/reviews/{reviewId}` cannot exist without a valid existing parent order in `/orders/{orderId}` owned by `request.auth.uid` whose status is `'completed'`.
4. **Master Gate on Subcollections**: Writes to `addresses`, `cart`, and `chats/.../messages` verify parent `/users/{userId}` ownership.
5. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time`; `createdAt`, `userId`, `uid`, and `orderCode` are immutable after creation.

## 2. The "Dirty Dozen" Payloads
1. **Spoofed User Profile UID**: `create /users/victimUid` with `{ uid: "attackerUid", ... }` -> DENIED (path/payload mismatch + non-owner).
2. **Shadow Field Injection on Profile**: `create /users/me` with `{ ..., isAdmin: true }` -> DENIED (`keys().hasOnly(...)`).
3. **Unverified Email Write**: Authenticated user with `email_verified: false` writing to `/orders/ord1` -> DENIED (`email_verified == true` gate).
4. **Cross-User Address Read**: User A calling `get /users/userB/addresses/addr1` -> DENIED (PII isolation).
5. **Oversized Document ID Poisoning**: `create /orders/<200-char-id>` -> DENIED (`isValidId` <= 128 chars).
6. **Cart Quantity / Price Tampering**: `create /users/me/cart/item1` with `{ price: -5000, quantity: 0 }` -> DENIED (`price >= 0 && quantity >= 1 && quantity <= 99`).
7. **Order Total Poisoning**: `create /orders/ord1` with `{ totalAmount: -100, items: [] }` -> DENIED (`items.size() >= 1 && items.size() <= 25 && totalAmount >= 0`).
8. **Blanket List Query Scraping**: User A calling `list /orders` without `where('userId', '==', 'userA')` -> DENIED (`resource.data.userId == request.auth.uid`).
9. **Terminal State Revert**: Updating an order where `existing().status == 'completed'` back to `status: 'paid'` -> DENIED (terminal state lock).
10. **Forged Timestamp**: `create /orders/ord1` with client-supplied `createdAt` not matching `request.time` -> DENIED (`incoming().createdAt == request.time`).
11. **Orphan Review Creation**: `create /reviews/rev1` referencing a non-existent `orderId` or someone else's `orderId` -> DENIED (`get()` parent order verification).
12. **Out-of-Range Rating / Oversized Comment**: `create /reviews/rev1` with `{ rating: 99, comment: "<1000 chars>" }` -> DENIED (`rating >= 1 && rating <= 5 && comment.size() <= 500`).
