# Security Specification — Zafaron Samarkand Cake Store

## 1. Data Invariants
- **Samarkand-Only Fulfillment**: Every order MUST specify `country == "Uzbekistan"`, `city == "Samarkand"`, and `fulfillmentType == "pickup"` because delivery is not yet available.
- **PII Isolation**: Customer phone numbers, street addresses, and pickup times in `/orders/{orderId}` are strictly protected. Only verified admins (or the signed-in customer who created the order) may read an order; `list` on `/orders` never permits blanket reads.
- **Admin Privilege Boundary**: Admin access is determined solely via verified Google Auth email (`email_verified == true && email == 'shoxruzzaripov2@gmail.com'`) or `/admins/{uid}` existence. Client payloads cannot self-escalate roles.
- **Temporal & Schema Integrity**: `createdAt` and `updatedAt` are validated against `request.time`. All strings enforce explicit `.size()` caps and document IDs match `^[a-zA-Z0-9_-]+$`.

## 2. Dirty Dozen Adversarial Payloads
1. **Non-Samarkand City Injection**: `{ "city": "Tashkent", "country": "Uzbekistan", ... }` on `/orders/{id}` -> `PERMISSION_DENIED`.
2. **Delivery Bypass Attempt**: `{ "fulfillmentType": "delivery", ... }` on `/orders/{id}` -> `PERMISSION_DENIED`.
3. **Status Shortcutting on Create**: `{ "status": "completed", ... }` on `/orders/{id}` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Order**: `{ ..., "isPaid": true }` on `/orders/{id}` -> `PERMISSION_DENIED`.
5. **Unauthenticated Order List Scraping**: `list /orders` as unauthenticated or non-admin user -> `PERMISSION_DENIED`.
6. **Unverified Admin Email Spoof**: Request with `email == 'shoxruzzaripov2@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
7. **Customer UID Spoofing**: Signed-in user A submits order with `customerUid == "userB"` -> `PERMISSION_DENIED`.
8. **1MB String Poisoning in ID**: `create /orders/<2000-char-id>` -> `PERMISSION_DENIED`.
9. **Non-Admin Cake Price Tampering**: Non-admin attempts `update /cakes/medovik` with `priceUzs: 1` -> `PERMISSION_DENIED`.
10. **Order CreatedAt Backdating**: Order payload with custom `createdAt` timestamp != `request.time` -> `PERMISSION_DENIED`.
11. **Non-Admin Status Mutation**: Customer attempts `update /orders/{id}` to set `status: "ready"` -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Non-admin attempts `create /admins/{uid}` -> `PERMISSION_DENIED`.
