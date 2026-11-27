# Security Specification — SANA'S Women's Fashion Store

## 1. Data Invariants
1. Customer PII (`users/{userId}`) is strictly readable and writable only by the authenticated owner (`request.auth.uid == userId`) or a verified admin (`isAdmin()`).
2. Users cannot self-assign admin privileges (`admins/{uid}` is server/console managed; `users/{userId}` forbids `role` or `isAdmin` fields).
3. Product catalog (`products`, `categories`) and `coupons` mutations require verified `isAdmin()` privileges.
4. Customer orders (`orders/{orderId}`) must set `userId == request.auth.uid`, begin in `status == 'Pending'`, enforce `createdAt == request.time`, and restrict `list` queries to `resource.data.userId == request.auth.uid || isAdmin()`.
5. Terminal order status (`Delivered`, `Cancelled`) cannot be changed by non-admins.
6. Wishlists (`wishlists/{userId}`) are owner-isolated and bounded to 50 product IDs.
7. All strings enforce `.size()` upper bounds, all IDs match `^[a-zA-Z0-9_\-]+$`, and all creates/updates enforce strict `hasAll` / `hasOnly` / `affectedKeys().hasOnly` key allowlists.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on User Profile**: `{ uid, displayName, email, role: "admin", createdAt, updatedAt }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
2. **Privilege Escalation to `/admins/{uid}`**: Client write to `/admins/attacker` -> `PERMISSION_DENIED`.
3. **Unverified Email Admin Spoof**: Token with `email: "sanazaheer2026@gmail.com"`, `email_verified: false` -> `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Authenticated user A reading `/users/userB` -> `PERMISSION_DENIED`.
5. **Unbounded Order List Scraping**: User A querying `/orders` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
6. **Order Identity Spoofing**: User A creating an order with `userId: "userB"` -> `PERMISSION_DENIED`.
7. **Order Status Shortcutting**: User A creating an order with `status: "Delivered"` or `paymentStatus: "paid"` directly -> `PERMISSION_DENIED`.
8. **Product Catalog Tampering**: Non-admin updating `/products/prod-1` price to `$0.01` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion / ID Poisoning**: Creating `/orders/<2000-char-id>` -> `PERMISSION_DENIED` (blocked by `isValidId`).
10. **Client-Forged Timestamps**: Creating an order with `createdAt` set to a past date instead of `request.time` -> `PERMISSION_DENIED`.
11. **Coupon Enumeration**: Non-admin running `list` on `/coupons` -> `PERMISSION_DENIED`.
12. **Oversized Newsletter/Contact Payload**: Submitting a 50KB message to `/contactMessages` -> `PERMISSION_DENIED`.
