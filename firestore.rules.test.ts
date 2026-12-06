/**
 * Security Rules Specification Verification Tests
 * Validates Dirty Dozen adversarial payloads against Zafaron Samarkand Cake Store rules.
 */
export const DIRTY_DOZEN_PAYLOADS = [
  { name: 'Non-Samarkand City Injection', field: 'city', value: 'Tashkent', expected: 'PERMISSION_DENIED' },
  { name: 'Delivery Bypass Attempt', field: 'fulfillmentType', value: 'delivery', expected: 'PERMISSION_DENIED' },
  { name: 'Status Shortcutting on Create', field: 'status', value: 'completed', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow Field Injection', field: 'isPaid', value: true, expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated Order List Scraping', action: 'list /orders', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified Admin Email Spoof', claim: { email: 'shoxruzzaripov2@gmail.com', email_verified: false }, expected: 'PERMISSION_DENIED' },
  { name: 'Customer UID Spoofing', field: 'customerUid', value: 'other-uid', expected: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning (1.5KB ID)', idLength: 1500, expected: 'PERMISSION_DENIED' },
  { name: 'Non-Admin Cake Price Tampering', action: 'update /cakes/medovik', expected: 'PERMISSION_DENIED' },
  { name: 'Order CreatedAt Backdating', field: 'createdAt', value: '2020-01-01', expected: 'PERMISSION_DENIED' },
  { name: 'Non-Admin Order Status Mutation', action: 'update /orders/123', expected: 'PERMISSION_DENIED' },
  { name: 'Self-Assigned Admin Escalation', action: 'create /admins/attacker', expected: 'PERMISSION_DENIED' },
];
