export type Language = 'uz' | 'ru' | 'en';

export type CakeCategory = 'classic' | 'signature' | 'chocolate' | 'fruit';

export type FulfillmentType = 'pickup' | 'local_delivery' | 'uzum_tezkor';

export type PaymentMethod = 'cash' | 'card';

export type OrderStatus =
  | 'new'
  | 'preparing'
  | 'out_for_delivery'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export interface Cake {
  id: string;
  slug: string;
  category: CakeCategory;
  priceUzs: number;
  weightGrams: number;
  imageUrl: string;
  available: boolean;
  titleEn: string;
  titleRu: string;
  titleUz: string;
  descEn: string;
  descRu: string;
  descUz: string;
  isLocalStarter?: boolean;
}

export interface CartItem {
  cake: Cake;
  quantity: number;
}

export interface OrderLineItem {
  cakeId: string;
  name: string;
  priceUzs: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  country: 'Uzbekistan';
  city: 'Samarkand';
  district: string;
  address: string;
  canPickupFromStore: boolean;
  pickupDate: string;
  pickupTime: string;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  deliveryFeeUzs: number;
  notes: string;
  items: OrderLineItem[];
  totalUzs: number;
  language: Language;
  status: OrderStatus;
  customerUid: string;
  customerEmail?: string;
  clientIp?: string;
  clientIpKey?: string;
  cancelReason?: string;
  cancelledBy?: 'customer' | 'admin';
  createdAtMs: number;
}

export interface OrderConfirmation {
  orderId: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  pickupDate: string;
  pickupTime: string;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  deliveryFeeUzs: number;
  totalUzs: number;
  items: OrderLineItem[];
}

export interface RecentDelivery {
  id: string;
  customerInitial: string;
  cakeSummary: string;
  district: string;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  deliveredDate: string;
}

export interface AdminEntry {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'admin';
  createdAtMs: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  address: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  lastIp?: string;
  lastIpKey?: string;
}

export interface CustomerWarning {
  id: string;
  customerUid: string;
  customerEmail: string;
  customerName: string;
  ipAddress: string;
  ipKey: string;
  reason: string;
  source: 'owner' | 'auto';
  acknowledged: boolean;
  createdAtMs: number;
}

export interface BannedAccountRecord {
  id: string;
  uid: string;
  email: string;
  customerName: string;
  ipAddress: string;
  reason: string;
  bannedBy: string;
  createdAtMs: number;
}

export interface BannedIpRecord {
  id: string;
  ipKey: string;
  ipAddress: string;
  customerName: string;
  customerEmail: string;
  reason: string;
  bannedBy: string;
  createdAtMs: number;
}

export interface ServerBehaviorAlert {
  id: string;
  ipAddress: string;
  ipKey: string;
  customerUid: string;
  customerEmail: string;
  customerName: string;
  phone: string;
  reasonCode: string;
  reason: string;
  createdAtMs: number;
}

export interface DetectedSessionItem {
  ipAddress: string;
  ipKey: string;
  customerUid: string;
  customerEmail: string;
  customerName: string;
  phone: string;
  district: string;
  lastAction: string;
  requestCount: number;
  lastSeenMs: number;
}

export interface StoreSettings {
  deliveryEnabled: boolean;
}
