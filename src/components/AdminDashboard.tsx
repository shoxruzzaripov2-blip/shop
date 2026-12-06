import { User, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Check,
  Copy,
  Globe,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Truck,
  UserPlus,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  CAKE_GALLERY_IMAGES,
  PASTDARGOM_VALUE,
  STARTER_CAKES,
  formatUzs,
  formatWeight,
  getCakeTitle,
} from '../data/starterCakes';
import { Translations } from '../i18n/translations';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  AdminEntry,
  BannedAccountRecord,
  BannedIpRecord,
  Cake,
  CakeCategory,
  CustomerWarning,
  DetectedSessionItem,
  FulfillmentType,
  Language,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  ServerBehaviorAlert,
} from '../types/store';

interface AdminDashboardProps {
  lang: Language;
  t: Translations;
  user: User | null;
  isAdmin: boolean;
  isOwner: boolean;
  cakes: Cake[];
  hasFirestoreCakes: boolean;
  deliveryEnabled: boolean;
  onBackToStore: () => void;
  onGoToLogin: () => void;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: 'text-blue-700 bg-blue-50 border-blue-200',
  preparing: 'text-amber-800 bg-amber-50 border-amber-200',
  out_for_delivery: 'text-violet-800 bg-violet-50 border-violet-200',
  ready: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  delivered: 'text-emerald-900 bg-emerald-50 border-emerald-300',
  cancelled: 'text-rose-700 bg-rose-50 border-rose-200',
};

const ALL_STATUSES: OrderStatus[] = [
  'new',
  'preparing',
  'out_for_delivery',
  'ready',
  'delivered',
  'cancelled',
];

function formatCustomerInitial(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Customer';
  if (parts.length === 1) return parts[0].slice(0, 30);
  return `${parts[0].slice(0, 24)} ${parts[1][0].toUpperCase()}.`;
}

function toIpKeyClient(ip: string): string {
  const cleaned = ip.trim().replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_');
  return cleaned ? `ip_${cleaned}`.slice(0, 80) : '';
}

function getNextOrderStatus(order: OrderRecord): OrderStatus | null {
  switch (order.status) {
    case 'new':
      return 'preparing';
    case 'preparing':
      return order.fulfillmentType === 'pickup' ? 'ready' : 'out_for_delivery';
    case 'out_for_delivery':
    case 'ready':
      return 'delivered';
    default:
      return null;
  }
}

export function AdminDashboard({
  lang,
  t,
  user,
  isAdmin,
  isOwner,
  cakes,
  hasFirestoreCakes,
  deliveryEnabled,
  onBackToStore,
  onGoToLogin,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'cakes' | 'admins' | 'security'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [adminEntries, setAdminEntries] = useState<AdminEntry[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | OrderStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [orderActionError, setOrderActionError] = useState('');
  const [togglingDelivery, setTogglingDelivery] = useState(false);
  const [deliveryToggleError, setDeliveryToggleError] = useState('');

  const [seeding, setSeeding] = useState(false);
  const [cakeModalOpen, setCakeModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add Cake form state
  const [titleEn, setTitleEn] = useState('');
  const [titleRu, setTitleRu] = useState('');
  const [titleUz, setTitleUz] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descRu, setDescRu] = useState('');
  const [descUz, setDescUz] = useState('');
  const [priceUzs, setPriceUzs] = useState('280000');
  const [weightGrams, setWeightGrams] = useState('1500');
  const [category, setCategory] = useState<CakeCategory>('signature');
  const [imageUrl, setImageUrl] = useState(CAKE_GALLERY_IMAGES[0].url);
  const [savingCake, setSavingCake] = useState(false);
  const [cakeError, setCakeError] = useState('');

  // Owner Admin Management state
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminEntry | null>(null);
  const [adminName, setAdminName] = useState('');
  const [adminPhone, setAdminPhone] = useState('+998 ');
  const [adminEmail, setAdminEmail] = useState('');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [adminFormError, setAdminFormError] = useState('');
  const [confirmRemoveAdminId, setConfirmRemoveAdminId] = useState<string | null>(null);

  // Owner Security, Warnings & Bans state
  const [customerWarnings, setCustomerWarnings] = useState<CustomerWarning[]>([]);
  const [bannedAccounts, setBannedAccounts] = useState<BannedAccountRecord[]>([]);
  const [bannedAccountsByEmail, setBannedAccountsByEmail] = useState<BannedAccountRecord[]>([]);
  const [bannedIps, setBannedIps] = useState<BannedIpRecord[]>([]);
  const [serverAlerts, setServerAlerts] = useState<ServerBehaviorAlert[]>([]);
  const [detectedSessions, setDetectedSessions] = useState<DetectedSessionItem[]>([]);
  const [loadingSecurity, setLoadingSecurity] = useState(false);
  const [securityToast, setSecurityToast] = useState('');

  // Warn Modal state
  const [warnTarget, setWarnTarget] = useState<{
    uid: string;
    email: string;
    name: string;
    ipAddress: string;
    ipKey: string;
  } | null>(null);
  const [warnReason, setWarnReason] = useState('');
  const [sendingWarning, setSendingWarning] = useState(false);
  const [warnError, setWarnError] = useState('');

  // Manual Ban Form & Confirmation state
  const [banName, setBanName] = useState('');
  const [banEmail, setBanEmail] = useState('');
  const [banUid, setBanUid] = useState('');
  const [banIpAddress, setBanIpAddress] = useState('');
  const [banReason, setBanReason] = useState('');
  const [banningCustomer, setBanningCustomer] = useState(false);
  const [banError, setBanError] = useState('');
  const [confirmBanKey, setConfirmBanKey] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isAdmin) {
      setOrders([]);
      return;
    }

    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: OrderRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const createdTs = d.createdAt?.toMillis
            ? d.createdAt.toMillis()
            : Date.now();
          const rawStatus = String(d.status ?? 'new');
          const normalizedStatus: OrderStatus =
            rawStatus === 'completed'
              ? 'delivered'
              : ALL_STATUSES.includes(rawStatus as OrderStatus)
              ? (rawStatus as OrderStatus)
              : 'new';

          return {
            id: docSnap.id,
            customerName: String(d.customerName ?? ''),
            phone: String(d.phone ?? ''),
            country: 'Uzbekistan',
            city: 'Samarkand',
            district: String(d.district ?? ''),
            address: String(d.address ?? ''),
            canPickupFromStore: Boolean(d.canPickupFromStore ?? true),
            pickupDate: String(d.pickupDate ?? ''),
            pickupTime: String(d.pickupTime ?? ''),
            fulfillmentType:
              (d.fulfillmentType as FulfillmentType) || 'pickup',
            paymentMethod: (d.paymentMethod as PaymentMethod) || 'cash',
            deliveryFeeUzs: Number(d.deliveryFeeUzs ?? 0),
            notes: String(d.notes ?? ''),
            items: Array.isArray(d.items) ? d.items : [],
            totalUzs: Number(d.totalUzs ?? 0),
            language: (d.language as Language) || 'en',
            status: normalizedStatus,
            customerUid: String(d.customerUid ?? ''),
            customerEmail: String(d.customerEmail ?? ''),
            clientIp: String(d.clientIp ?? ''),
            clientIpKey: String(d.clientIpKey ?? ''),
            cancelReason: d.cancelReason ? String(d.cancelReason) : '',
            cancelledBy:
              d.cancelledBy === 'customer' || d.cancelledBy === 'admin'
                ? d.cancelledBy
                : undefined,
            createdAtMs: createdTs,
          };
        });
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return () => unsub();
  }, [user, isAdmin]);

  useEffect(() => {
    if (!user || !isAdmin) {
      setAdminEntries([]);
      return;
    }

    const q = query(collection(db, 'adminsByEmail'), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: AdminEntry[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            phone: String(d.phone ?? ''),
            email: String(d.email ?? docSnap.id),
            role: 'admin',
            createdAtMs: d.createdAt?.toMillis
              ? d.createdAt.toMillis()
              : Date.now(),
          };
        });
        setAdminEntries(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'adminsByEmail');
      }
    );

    return () => unsub();
  }, [user, isAdmin]);

  // Owner-only Firestore listeners for warnings and bans
  useEffect(() => {
    if (!user || !isOwner) {
      setCustomerWarnings([]);
      setBannedAccounts([]);
      setBannedAccountsByEmail([]);
      setBannedIps([]);
      return;
    }

    const unsubWarnings = onSnapshot(
      query(collection(db, 'customerWarnings'), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        setCustomerWarnings(
          snap.docs.map((dSnap) => {
            const d = dSnap.data();
            return {
              id: dSnap.id,
              customerUid: String(d.customerUid ?? ''),
              customerEmail: String(d.customerEmail ?? ''),
              customerName: String(d.customerName ?? ''),
              ipAddress: String(d.ipAddress ?? ''),
              ipKey: String(d.ipKey ?? ''),
              reason: String(d.reason ?? ''),
              source: d.source === 'auto' ? 'auto' : 'owner',
              acknowledged: Boolean(d.acknowledged ?? false),
              createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
            };
          })
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customerWarnings');
      }
    );

    const unsubAcc = onSnapshot(
      query(collection(db, 'bannedAccounts'), limit(100)),
      (snap) => {
        setBannedAccounts(
          snap.docs.map((dSnap) => {
            const d = dSnap.data();
            return {
              id: dSnap.id,
              uid: String(d.uid ?? dSnap.id),
              email: String(d.email ?? ''),
              customerName: String(d.customerName ?? ''),
              ipAddress: String(d.ipAddress ?? ''),
              reason: String(d.reason ?? ''),
              bannedBy: String(d.bannedBy ?? ''),
              createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
            };
          })
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bannedAccounts');
      }
    );

    const unsubAccEmail = onSnapshot(
      query(collection(db, 'bannedAccountsByEmail'), limit(100)),
      (snap) => {
        setBannedAccountsByEmail(
          snap.docs.map((dSnap) => {
            const d = dSnap.data();
            return {
              id: dSnap.id,
              uid: String(d.uid ?? ''),
              email: String(d.email ?? dSnap.id),
              customerName: String(d.customerName ?? ''),
              ipAddress: String(d.ipAddress ?? ''),
              reason: String(d.reason ?? ''),
              bannedBy: String(d.bannedBy ?? ''),
              createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
            };
          })
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bannedAccountsByEmail');
      }
    );

    const unsubIps = onSnapshot(
      query(collection(db, 'bannedIps'), limit(100)),
      (snap) => {
        setBannedIps(
          snap.docs.map((dSnap) => {
            const d = dSnap.data();
            return {
              id: dSnap.id,
              ipKey: String(d.ipKey ?? dSnap.id),
              ipAddress: String(d.ipAddress ?? ''),
              customerName: String(d.customerName ?? ''),
              customerEmail: String(d.customerEmail ?? ''),
              reason: String(d.reason ?? ''),
              bannedBy: String(d.bannedBy ?? ''),
              createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
            };
          })
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bannedIps');
      }
    );

    return () => {
      unsubWarnings();
      unsubAcc();
      unsubAccEmail();
      unsubIps();
    };
  }, [user, isOwner]);

  const fetchServerSecurity = useCallback(async () => {
    if (!user || !isOwner) return;
    setLoadingSecurity(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/owner/security', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          alerts?: ServerBehaviorAlert[];
          sessions?: DetectedSessionItem[];
        };
        if (Array.isArray(data.alerts)) {
          setServerAlerts(data.alerts);
        }
        if (Array.isArray(data.sessions)) {
          setDetectedSessions(data.sessions);
        }
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingSecurity(false);
    }
  }, [user, isOwner]);

  useEffect(() => {
    if (user && isOwner) {
      void fetchServerSecurity();
    }
  }, [user, isOwner, activeTab, fetchServerSecurity]);

  // Keep Express server ban state synchronized with Firestore
  useEffect(() => {
    if (!user || !isOwner) return;
    if (
      bannedIps.length === 0 &&
      bannedAccounts.length === 0 &&
      bannedAccountsByEmail.length === 0
    ) {
      return;
    }

    let cancelled = false;
    const sync = async () => {
      try {
        const token = await user.getIdToken();
        if (cancelled) return;
        await fetch('/api/owner/sync-bans', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ips: bannedIps.map((i) => ({
              ipKey: i.ipKey,
              ipAddress: i.ipAddress,
              reason: i.reason,
            })),
            accounts: [
              ...bannedAccounts.map((a) => ({ uid: a.uid, email: a.email })),
              ...bannedAccountsByEmail.map((a) => ({ uid: a.uid, email: a.email })),
            ],
          }),
        });
      } catch {
        // Ignore transient sync error
      }
    };
    void sync();

    return () => {
      cancelled = true;
    };
  }, [user, isOwner, bannedIps, bannedAccounts, bannedAccountsByEmail]);

  useEffect(() => {
    if (!user || !isAdmin) {
      onGoToLogin();
    }
  }, [user, isAdmin, onGoToLogin]);

  if (!user || !isAdmin) {
    return null;
  }

  const handleSignOut = async () => {
    await signOut(auth);
    setSelectedOrder(null);
    onBackToStore();
  };

  const handleToggleDelivery = async () => {
    setDeliveryToggleError('');
    setTogglingDelivery(true);
    try {
      await setDoc(doc(db, 'storeSettings', 'general'), {
        deliveryEnabled: !deliveryEnabled,
        updatedBy: (user.email || ADMIN_BOOTSTRAP_EMAIL).slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    } catch {
      setDeliveryToggleError(t.admin.deliveryToggleErr);
    } finally {
      setTogglingDelivery(false);
    }
  };

  const handleStatusChange = async (order: OrderRecord, status: OrderStatus) => {
    setOrderActionError('');
    setUpdatingOrderId(order.id);
    try {
      const updatePayload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (status === 'cancelled' && !order.cancelReason) {
        updatePayload.cancelledBy = 'admin';
      }

      await updateDoc(doc(db, 'orders', order.id), updatePayload);

      if (status === 'delivered') {
        try {
          const cakeSummary =
            order.items
              .map((i) => `${i.name} ×${i.quantity}`)
              .join(', ')
              .slice(0, 160) || 'Artisan Cake';
          const safeDistrict = order.district.trim().slice(0, 60) || PASTDARGOM_VALUE;
          const safeDate =
            order.pickupDate.trim().slice(0, 20) ||
            new Date().toISOString().slice(0, 10);
          await setDoc(doc(db, 'recentDeliveries', order.id), {
            customerInitial: formatCustomerInitial(order.customerName),
            cakeSummary: cakeSummary.length >= 2 ? cakeSummary : 'Artisan Cake',
            district: safeDistrict.length >= 2 ? safeDistrict : PASTDARGOM_VALUE,
            fulfillmentType: order.fulfillmentType,
            paymentMethod: order.paymentMethod,
            deliveredDate: safeDate.length >= 4 ? safeDate : '2026-01-01',
            createdAt: serverTimestamp(),
          });
        } catch {
          // Showcase write failure should not block order status progression
        }
      } else if (order.status === 'delivered') {
        try {
          await deleteDoc(doc(db, 'recentDeliveries', order.id));
        } catch {
          // Ignore if no recent delivery summary exists
        }
      }

      if (selectedOrder?.id === order.id) {
        setSelectedOrder({
          ...selectedOrder,
          status,
          ...(status === 'cancelled' && !selectedOrder.cancelReason
            ? { cancelledBy: 'admin' }
            : {}),
        });
      }
    } catch {
      setOrderActionError(t.admin.orderUpdateErr);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleCopyPhone = async (orderId: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhoneId(orderId);
      setTimeout(() => setCopiedPhoneId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSeedStarterCakes = async () => {
    setSeeding(true);
    try {
      for (const cake of STARTER_CAKES) {
        await setDoc(doc(db, 'cakes', cake.id), {
          slug: cake.slug,
          category: cake.category,
          priceUzs: cake.priceUzs,
          weightGrams: cake.weightGrams,
          imageUrl: cake.imageUrl,
          available: cake.available,
          titleEn: cake.titleEn,
          titleRu: cake.titleRu,
          titleUz: cake.titleUz,
          descEn: cake.descEn,
          descRu: cake.descRu,
          descUz: cake.descUz,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'cakes');
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateCake = async (e: FormEvent) => {
    e.preventDefault();
    setCakeError('');

    const fallbackTitle = titleEn.trim() || titleUz.trim() || titleRu.trim();
    const fallbackDesc = descEn.trim() || descUz.trim() || descRu.trim();
    const price = Math.round(Number(priceUzs));
    const weight = Math.round(Number(weightGrams));

    if (fallbackTitle.length < 2) {
      setCakeError('Enter at least one cake title.');
      return;
    }
    if (fallbackDesc.length < 2) {
      setCakeError('Enter a short cake description.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setCakeError('Enter a valid price in UZS.');
      return;
    }
    if (!Number.isFinite(weight) || weight < 100) {
      setCakeError('Weight must be at least 100 grams.');
      return;
    }

    setSavingCake(true);
    const baseSlug =
      fallbackTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'custom-cake';
    const cakeId = `${baseSlug}-${Date.now().toString(36)}`;

    try {
      await setDoc(doc(db, 'cakes', cakeId), {
        slug: cakeId,
        category,
        priceUzs: price,
        weightGrams: weight,
        imageUrl: imageUrl.trim() || CAKE_GALLERY_IMAGES[0].url,
        available: true,
        titleEn: (titleEn.trim() || fallbackTitle).slice(0, 100),
        titleRu: (titleRu.trim() || fallbackTitle).slice(0, 100),
        titleUz: (titleUz.trim() || fallbackTitle).slice(0, 100),
        descEn: (descEn.trim() || fallbackDesc).slice(0, 400),
        descRu: (descRu.trim() || fallbackDesc).slice(0, 400),
        descUz: (descUz.trim() || fallbackDesc).slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitleEn('');
      setTitleRu('');
      setTitleUz('');
      setDescEn('');
      setDescRu('');
      setDescUz('');
      setCakeModalOpen(false);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `cakes/${cakeId}`);
      } catch {
        setCakeError('Could not save cake. Check your permissions.');
      }
    } finally {
      setSavingCake(false);
    }
  };

  const handleToggleCakeAvailable = async (cake: Cake) => {
    if (cake.isLocalStarter) return;
    try {
      await updateDoc(doc(db, 'cakes', cake.id), {
        available: !cake.available,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `cakes/${cake.id}`);
    }
  };

  const handleDeleteCake = async (cakeId: string) => {
    try {
      await deleteDoc(doc(db, 'cakes', cakeId));
      setConfirmDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cakes/${cakeId}`);
    }
  };

  const openAddAdminModal = () => {
    setEditingAdmin(null);
    setAdminName('');
    setAdminPhone('+998 ');
    setAdminEmail('');
    setAdminFormError('');
    setAdminModalOpen(true);
  };

  const openEditAdminModal = (entry: AdminEntry) => {
    setEditingAdmin(entry);
    setAdminName(entry.name);
    setAdminPhone(entry.phone);
    setAdminEmail(entry.email);
    setAdminFormError('');
    setAdminModalOpen(true);
  };

  const handleSaveAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAdminFormError('');

    const cleanName = adminName.trim();
    const cleanPhone = adminPhone.trim();
    const cleanEmail = adminEmail.trim().toLowerCase();

    if (cleanName.length < 2) {
      setAdminFormError('Enter admin name.');
      return;
    }
    if (cleanPhone.length < 7) {
      setAdminFormError('Enter phone number.');
      return;
    }
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      setAdminFormError('Enter a valid Gmail address.');
      return;
    }
    if (cleanEmail === ADMIN_BOOTSTRAP_EMAIL) {
      setAdminFormError('Primary owner already has full access.');
      return;
    }

    setSavingAdmin(true);
    try {
      if (editingAdmin && editingAdmin.id === cleanEmail) {
        await updateDoc(doc(db, 'adminsByEmail', cleanEmail), {
          name: cleanName.slice(0, 80),
          phone: cleanPhone.slice(0, 24),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'adminsByEmail', cleanEmail), {
          name: cleanName.slice(0, 80),
          phone: cleanPhone.slice(0, 24),
          email: cleanEmail.slice(0, 120),
          role: 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (editingAdmin && editingAdmin.id !== cleanEmail) {
          await deleteDoc(doc(db, 'adminsByEmail', editingAdmin.id));
        }
      }
      setAdminModalOpen(false);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `adminsByEmail/${cleanEmail}`);
      } catch {
        setAdminFormError('Could not save admin entry.');
      }
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (adminId: string) => {
    try {
      await deleteDoc(doc(db, 'adminsByEmail', adminId));
      setConfirmRemoveAdminId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `adminsByEmail/${adminId}`);
    }
  };

  const showToast = (msg: string) => {
    setSecurityToast(msg);
    setTimeout(() => {
      setSecurityToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  const openWarnModal = (target: {
    uid: string;
    email: string;
    name: string;
    ipAddress: string;
    ipKey: string;
  }) => {
    setWarnTarget(target);
    setWarnReason(t.security.defaultWarnReason);
    setWarnError('');
  };

  const handleSendWarning = async (e: FormEvent) => {
    e.preventDefault();
    if (!warnTarget || !isOwner || !user) return;
    const cleanReason = warnReason.trim();
    if (cleanReason.length < 3) {
      setWarnError('Enter a warning message.');
      return;
    }

    setSendingWarning(true);
    setWarnError('');
    const warnId = `warn-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const cleanUid = warnTarget.uid.trim().slice(0, 128);
    const cleanEmail = warnTarget.email.trim().toLowerCase().slice(0, 120);
    const cleanName = warnTarget.name.trim().slice(0, 80);
    const cleanIp = warnTarget.ipAddress.trim().slice(0, 64);
    const resolvedIpKey = (
      warnTarget.ipKey || toIpKeyClient(warnTarget.ipAddress)
    ).slice(0, 80);

    try {
      await setDoc(doc(db, 'customerWarnings', warnId), {
        customerUid: cleanUid,
        customerEmail: cleanEmail,
        customerName: cleanName,
        ipAddress: cleanIp,
        ipKey: resolvedIpKey,
        reason: cleanReason.slice(0, 300),
        source: 'owner',
        acknowledged: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      try {
        const token = await user.getIdToken();
        await fetch('/api/owner/warn', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id: warnId,
            uid: cleanUid,
            email: cleanEmail,
            ipAddress: cleanIp,
            ipKey: resolvedIpKey,
            customerName: cleanName,
            reason: cleanReason.slice(0, 300),
          }),
        });
      } catch {
        // Firestore warning already persisted
      }

      setWarnTarget(null);
      showToast(t.security.warningSentSuccess);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `customerWarnings/${warnId}`);
      } catch {
        setWarnError('Could not send warning.');
      }
    } finally {
      setSendingWarning(false);
    }
  };

  const executeBanCustomerAndIp = async (params: {
    uid: string;
    email: string;
    ipAddress: string;
    ipKey: string;
    customerName: string;
    reason: string;
  }) => {
    if (!user || !isOwner) return;

    const cleanUid = params.uid.trim().slice(0, 128);
    const cleanEmail = params.email.trim().toLowerCase().slice(0, 120);
    const cleanIp = params.ipAddress.trim().slice(0, 64);
    const resolvedIpKey = (params.ipKey || toIpKeyClient(cleanIp)).slice(0, 80);
    const cleanName = params.customerName.trim().slice(0, 80);
    const cleanReason =
      params.reason.trim().slice(0, 300) || t.security.defaultBanReason;

    if (cleanEmail === ADMIN_BOOTSTRAP_EMAIL) {
      setBanError('Cannot ban primary store owner.');
      return;
    }
    if (!cleanUid && !cleanEmail && !resolvedIpKey) {
      setBanError('Provide at least a customer UID, email, or IP address.');
      return;
    }

    setBanningCustomer(true);
    setBanError('');
    try {
      const token = await user.getIdToken();
      await fetch('/api/owner/ban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          uid: cleanUid,
          email: cleanEmail,
          ipAddress: cleanIp,
          ipKey: resolvedIpKey,
          reason: cleanReason,
        }),
      });

      const bannedBy = (user.email || ADMIN_BOOTSTRAP_EMAIL).slice(0, 120);
      if (cleanUid && /^[a-zA-Z0-9_-]+$/.test(cleanUid)) {
        await setDoc(doc(db, 'bannedAccounts', cleanUid), {
          uid: cleanUid,
          email: cleanEmail,
          customerName: cleanName,
          ipAddress: cleanIp,
          reason: cleanReason,
          bannedBy,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (
        cleanEmail &&
        /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)
      ) {
        await setDoc(doc(db, 'bannedAccountsByEmail', cleanEmail), {
          uid: cleanUid,
          email: cleanEmail,
          customerName: cleanName,
          ipAddress: cleanIp,
          reason: cleanReason,
          bannedBy,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (resolvedIpKey && cleanIp.length >= 2) {
        await setDoc(doc(db, 'bannedIps', resolvedIpKey), {
          ipKey: resolvedIpKey,
          ipAddress: cleanIp,
          customerName: cleanName,
          customerEmail: cleanEmail,
          reason: cleanReason,
          bannedBy,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setConfirmBanKey(null);
      showToast(t.security.bannedSuccess);
      await fetchServerSecurity();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'bannedAccounts');
      } catch {
        setBanError('Could not complete ban action.');
      }
    } finally {
      setBanningCustomer(false);
    }
  };

  const handleManualBanSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await executeBanCustomerAndIp({
      uid: banUid,
      email: banEmail,
      ipAddress: banIpAddress,
      ipKey: toIpKeyClient(banIpAddress),
      customerName: banName,
      reason: banReason || t.security.defaultBanReason,
    });
    if (!banError) {
      setBanName('');
      setBanEmail('');
      setBanUid('');
      setBanIpAddress('');
      setBanReason('');
    }
  };

  const handleUnbanAccount = async (record: BannedAccountRecord) => {
    if (!user || !isOwner) return;
    try {
      const token = await user.getIdToken();
      await fetch('/api/owner/unban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ uid: record.uid, email: record.email }),
      });

      if (record.uid && /^[a-zA-Z0-9_-]+$/.test(record.uid)) {
        await deleteDoc(doc(db, 'bannedAccounts', record.uid));
      }
      if (
        record.email &&
        /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(record.email.toLowerCase())
      ) {
        await deleteDoc(
          doc(db, 'bannedAccountsByEmail', record.email.toLowerCase())
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'bannedAccounts');
    }
  };

  const handleUnbanIp = async (record: BannedIpRecord) => {
    if (!user || !isOwner) return;
    try {
      const token = await user.getIdToken();
      await fetch('/api/owner/unban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ipKey: record.ipKey }),
      });
      await deleteDoc(doc(db, 'bannedIps', record.ipKey));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `bannedIps/${record.ipKey}`);
    }
  };

  const mergedBannedAccounts = useMemo(() => {
    const map = new Map<string, BannedAccountRecord>();
    for (const acc of bannedAccounts) {
      const key = acc.email ? acc.email.toLowerCase() : acc.uid;
      map.set(key, acc);
    }
    for (const acc of bannedAccountsByEmail) {
      const key = acc.email.toLowerCase();
      if (!map.has(key)) {
        map.set(key, acc);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [bannedAccounts, bannedAccountsByEmail]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter === 'active') {
        if (!['new', 'preparing', 'out_for_delivery', 'ready'].includes(o.status)) {
          return false;
        }
      } else if (statusFilter !== 'all' && o.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.district.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q) ||
        o.fulfillmentType.toLowerCase().includes(q) ||
        t.cart.fulfillmentShort[o.fulfillmentType].toLowerCase().includes(q) ||
        (o.clientIp || '').toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery, t.cart.fulfillmentShort]);

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'delivered').length;
  const totalVolumeUzs = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalUzs, 0);

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8">
      {/* Admin top context row */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.admin.backToStore}</span>
          </button>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            {t.admin.panelTitle}
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-500">
            {t.admin.signedInAs}: {user.email} ·{' '}
            <span className="font-sans font-semibold text-blue-700">
              {isOwner ? t.admin.ownerBadge : t.admin.adminRoleBadge}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.admin.ordersTab} ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cakes')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'cakes'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.admin.cakesTab} ({cakes.length})
            </button>
            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('admins')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'admins'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.admin.adminsTab} ({adminEntries.length + 1})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('security')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'security'
                      ? 'bg-rose-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>
                    {t.security.securityTab} ({serverAlerts.length + customerWarnings.length})
                  </span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-stone-50 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>
      </div>

      {/* Delivery Service On / Off Control */}
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-stone-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              deliveryEnabled
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                {t.admin.deliveryToggleLabel}
              </span>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  deliveryEnabled
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {deliveryEnabled ? t.admin.deliveryOnBadge : t.admin.deliveryOffBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              {deliveryEnabled
                ? t.admin.deliveryToggleHintOn
                : t.admin.deliveryToggleHintOff}
            </p>
            {deliveryToggleError && (
              <p className="mt-1 text-xs font-medium text-rose-700">
                {deliveryToggleError}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={deliveryEnabled}
          disabled={togglingDelivery}
          onClick={() => void handleToggleDelivery()}
          className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap ${
            deliveryEnabled
              ? 'border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
              : 'bg-emerald-700 text-white hover:bg-emerald-800'
          }`}
        >
          <span>
            {deliveryEnabled
              ? t.admin.deliveryTurnOffBtn
              : t.admin.deliveryTurnOnBtn}
          </span>
        </button>
      </div>

      {/* 5-Column KPI Summary Strip */}
      <div className="mt-4 grid grid-cols-2 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">{t.admin.totalOrdersStat}</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {orders.length}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">{t.admin.newOrdersStat}</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-blue-700">
            {newOrdersCount}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveTab('orders');
            setStatusFilter((curr) => (curr === 'delivered' ? 'all' : 'delivered'));
          }}
          className={`p-4 text-left transition-colors hover:bg-stone-50 sm:p-5 ${
            statusFilter === 'delivered' ? 'bg-emerald-50/50' : ''
          }`}
        >
          <div className="text-xs text-slate-500">
            {t.admin.deliveredOrdersStat}
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {deliveredOrdersCount}
          </div>
        </button>
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">{t.admin.revenueStat}</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
            {formatUzs(totalVolumeUzs, lang)}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500">{t.admin.activeCakesStat}</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {cakes.filter((c) => c.available).length}
          </div>
        </div>
      </div>

      {activeTab === 'orders' && (
        <section className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.searchOrders}
                className="h-10 w-full rounded-lg border border-stone-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-stone-200 bg-white p-1">
              {(['all', 'active', ...ALL_STATUSES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'all'
                    ? t.admin.allStatuses
                    : st === 'active'
                    ? t.admin.activeFilterLabel
                    : t.admin.statuses[st]}
                </button>
              ))}
            </div>
          </div>

          {orderActionError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
            >
              <span>{orderActionError}</span>
              <button
                type="button"
                onClick={() => setOrderActionError('')}
                className="text-rose-700 hover:text-rose-950"
                aria-label="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {filteredOrders.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white px-6 py-12 text-center text-sm text-slate-500 space-y-3">
              <div>{t.admin.noOrders}</div>
              {(statusFilter !== 'all' || searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100"
                >
                  {t.admin.resetFilterBtn}
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-slate-500">
                    <th className="py-3 pl-4 pr-3">{t.admin.colCustomer}</th>
                    <th className="px-3 py-3">{t.admin.colPhone}</th>
                    <th className="px-3 py-3">{t.admin.colAddress}</th>
                    <th className="px-3 py-3">{t.admin.colFulfillment}</th>
                    <th className="px-3 py-3">{t.admin.colPayment}</th>
                    <th className="px-3 py-3">{t.admin.colTime}</th>
                    <th className="px-3 py-3 text-right">{t.admin.colTotal}</th>
                    <th className="py-3 pl-3 pr-4 text-right">{t.admin.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredOrders.map((order) => {
                    const nextStatus = getNextOrderStatus(order);
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className="cursor-pointer transition-colors hover:bg-stone-50/90"
                      >
                        <td className="py-3.5 pl-4 pr-3">
                          <div className="font-semibold text-slate-900">
                            {order.customerName}
                          </div>
                          <div className="font-mono text-xs text-slate-400">
                            {order.items
                              .map((i) => `${i.name} ×${i.quantity}`)
                              .join(', ')}
                          </div>
                          {isOwner && order.clientIp && (
                            <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                              IP: {order.clientIp}
                            </div>
                          )}
                          {order.status === 'cancelled' && order.cancelReason && (
                            <div className="mt-1 text-[11px] font-medium text-rose-700">
                              {t.admin.cancelReasonColLabel}: {order.cancelReason}
                            </div>
                          )}
                        </td>

                        <td
                          className="px-3 py-3.5 font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`tel:${order.phone.replace(/\s+/g, '')}`}
                              className="hover:text-blue-700 hover:underline"
                            >
                              {order.phone}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(order.id, order.phone)}
                              className="rounded p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
                              title={t.admin.copyPhone}
                              aria-label={t.admin.copyPhone}
                            >
                              {copiedPhoneId === order.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="max-w-[220px] px-3 py-3.5 text-xs text-slate-700">
                          <div className="font-medium text-slate-900">
                            {order.district}
                          </div>
                          <div className="truncate text-slate-500">
                            {order.address}
                          </div>
                          {order.district !== PASTDARGOM_VALUE &&
                            order.fulfillmentType === 'pickup' && (
                              <div className="mt-0.5 text-[11px] font-medium text-blue-700">
                                {t.admin.farFromStoreTag}
                              </div>
                            )}
                        </td>

                        <td className="px-3 py-3.5 text-xs whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              order.fulfillmentType === 'uzum_tezkor'
                                ? 'text-violet-700'
                                : 'text-slate-800'
                            }`}
                          >
                            {t.cart.fulfillmentShort[order.fulfillmentType]}
                          </span>
                        </td>

                        <td className="px-3 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                          {t.cart.paymentShort[order.paymentMethod]}
                        </td>

                        <td className="px-3 py-3.5 font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                          <div>{order.pickupDate}</div>
                          <div className="text-slate-500">{order.pickupTime}</div>
                        </td>

                        <td className="px-3 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                          {formatUzs(order.totalUzs, lang)}
                        </td>

                        <td
                          className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              aria-label={`Status for ${order.customerName}`}
                              disabled={updatingOrderId === order.id}
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  order,
                                  e.target.value as OrderStatus
                                )
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none disabled:opacity-60 ${STATUS_STYLE[order.status]}`}
                            >
                              {ALL_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {t.admin.statuses[st]}
                                </option>
                              ))}
                            </select>

                            {nextStatus && (
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={() => void handleStatusChange(order, nextStatus)}
                                title={t.admin.statuses[nextStatus]}
                                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-stone-100 disabled:opacity-60"
                              >
                                {t.admin.advanceStatusBtn}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'cakes' && (
        <section className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {!hasFirestoreCakes ? (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedStarterCakes}
                className="rounded-lg border border-blue-700 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-60"
              >
                {seeding ? t.admin.seeding : t.admin.seedCakesBtn}
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => setCakeModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              <span>{t.admin.addCakeBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cakes.map((cake) => {
              const title = getCakeTitle(cake, lang);
              return (
                <div
                  key={cake.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-stone-200 bg-white"
                >
                  <div>
                    <div className="aspect-[4/3] bg-stone-100">
                      <img
                        src={cake.imageUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs text-slate-500">
                            {t.catalog.categories[cake.category]} ·{' '}
                            {formatWeight(cake.weightGrams, lang)}
                          </div>
                          <h3 className="mt-0.5 font-semibold text-slate-900">
                            {title}
                          </h3>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                          {formatUzs(cake.priceUzs, lang)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-stone-100 px-4 py-3">
                    {cake.isLocalStarter ? (
                      <span className="text-xs text-slate-400">
                        Starter preview
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleCakeAvailable(cake)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                            cake.available
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-stone-200 bg-stone-100 text-slate-600'
                          }`}
                        >
                          {cake.available
                            ? t.admin.cakeAvailable
                            : t.admin.cakeSoldOut}
                        </button>

                        {confirmDeleteId === cake.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteCake(cake.id)}
                              className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              {t.admin.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-stone-100"
                            >
                              {t.admin.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(cake.id)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{t.admin.deleteCake}</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Owner-Only Admins Management Tab */}
      {activeTab === 'admins' && isOwner && (
        <section className="mt-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {t.admin.adminsTitle}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {t.admin.adminsSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddAdminModal}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              <span>{t.admin.addAdminBtn}</span>
            </button>
          </div>

          <div className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
            {/* Primary Store Owner Row */}
            <div className="flex flex-col justify-between gap-2 bg-stone-50/70 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {t.admin.ownerLabel}
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-500">
                  {ADMIN_BOOTSTRAP_EMAIL}
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-blue-700">
                {t.admin.ownerBadge}
              </span>
            </div>

            {adminEntries.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                {t.admin.noExtraAdmins}
              </div>
            ) : (
              adminEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {entry.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500">
                      <span>{entry.phone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditAdminModal(entry)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{t.admin.editBtn}</span>
                    </button>

                    {confirmRemoveAdminId === entry.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRemoveAdmin(entry.id)}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          {t.admin.confirmDelete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveAdminId(null)}
                          className="rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:bg-stone-100"
                        >
                          {t.admin.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveAdminId(entry.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.admin.removeBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Owner-Only Security, Warnings & IP Ban Controls Tab */}
      {activeTab === 'security' && isOwner && (
        <section className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {t.security.ownerCommandTitle}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {t.security.ownerCommandSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchServerSecurity()}
              disabled={loadingSecurity}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingSecurity ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {securityToast && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
              {securityToast}
            </div>
          )}

          {/* Manual Ban Account & IP Form */}
          <form
            onSubmit={handleManualBanSubmit}
            className="rounded-xl border border-stone-200 bg-white p-5 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Ban className="h-4 w-4 text-rose-600" />
              <span>{t.security.manualBanTitle}</span>
            </div>

            {banError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {banError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.admin.colCustomer}
                </label>
                <input
                  type="text"
                  value={banName}
                  onChange={(e) => setBanName(e.target.value)}
                  placeholder="Customer name"
                  className="h-9 w-full rounded-lg border border-stone-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.security.banEmailLabel}
                </label>
                <input
                  type="email"
                  value={banEmail}
                  onChange={(e) => setBanEmail(e.target.value)}
                  placeholder="customer@gmail.com"
                  className="h-9 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.security.banUidLabel}
                </label>
                <input
                  type="text"
                  value={banUid}
                  onChange={(e) => setBanUid(e.target.value)}
                  placeholder="Firebase UID"
                  className="h-9 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.security.banIpLabel}
                </label>
                <input
                  type="text"
                  value={banIpAddress}
                  onChange={(e) => setBanIpAddress(e.target.value)}
                  placeholder="203.0.113.10"
                  className="h-9 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.security.banReasonLabel}
                </label>
                <input
                  type="text"
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder={t.security.banReasonPlaceholder}
                  className="h-9 w-full rounded-lg border border-stone-200 px-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!banUid.trim() && !banEmail.trim() && !banIpAddress.trim()) {
                      setBanError('Provide at least a customer UID, email, or IP address.');
                      return;
                    }
                    setBanError('');
                    openWarnModal({
                      uid: banUid.trim(),
                      email: banEmail.trim(),
                      name: banName.trim(),
                      ipAddress: banIpAddress.trim(),
                      ipKey: toIpKeyClient(banIpAddress),
                    });
                    if (banReason.trim().length >= 3) {
                      setWarnReason(banReason.trim());
                    }
                  }}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>{t.security.sendWarningBtn}</span>
                </button>
                <button
                  type="submit"
                  disabled={banningCustomer}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>{t.security.banAccountAndIpBtn}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Live Detected Customer IPs */}
          <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
            <div className="border-b border-stone-200 bg-stone-50 px-5 py-3.5 flex items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Globe className="h-4 w-4 text-blue-700" />
                  <span>
                    {t.security.detectedIpsTitle} ({detectedSessions.length})
                  </span>
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {t.security.detectedIpsSubtitle}
                </p>
              </div>
            </div>

            {detectedSessions.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                {t.security.noDetectedIps}
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {detectedSessions.map((sess) => {
                  const confirmId = `sess-${sess.ipKey}`;
                  return (
                    <div
                      key={sess.ipKey || sess.ipAddress}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-slate-900">
                            {sess.ipAddress}
                          </span>
                          {sess.customerName && (
                            <span className="font-semibold text-slate-800">
                              {sess.customerName}
                            </span>
                          )}
                          {sess.customerEmail && (
                            <span className="font-mono text-slate-500">
                              {sess.customerEmail}
                            </span>
                          )}
                          {sess.phone && (
                            <span className="font-mono text-slate-600">
                              {sess.phone}
                            </span>
                          )}
                          {sess.district && (
                            <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] text-slate-600">
                              {sess.district}
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {sess.lastAction} · {t.security.requestsLabel}:{' '}
                          {sess.requestCount}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openWarnModal({
                              uid: sess.customerUid,
                              email: sess.customerEmail,
                              name: sess.customerName,
                              ipAddress: sess.ipAddress,
                              ipKey: sess.ipKey,
                            })
                          }
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          {t.security.sendWarningBtn}
                        </button>

                        {confirmBanKey === confirmId ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={banningCustomer}
                              onClick={() =>
                                void executeBanCustomerAndIp({
                                  uid: sess.customerUid,
                                  email: sess.customerEmail,
                                  ipAddress: sess.ipAddress,
                                  ipKey: sess.ipKey,
                                  customerName: sess.customerName,
                                  reason: t.security.defaultBanReason,
                                })
                              }
                              className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                            >
                              {t.admin.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmBanKey(null)}
                              className="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:bg-stone-100"
                            >
                              {t.admin.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmBanKey(confirmId)}
                            className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                          >
                            {t.security.banAccountAndIpBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sudden Behavior Alerts & Warnings */}
          <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
            <div className="border-b border-stone-200 bg-stone-50 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                {t.security.alertsSectionTitle}
              </h3>
            </div>

            {serverAlerts.length === 0 && customerWarnings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500">
                {t.security.noAlerts}
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {serverAlerts.map((alert) => {
                  const confirmId = `alert-${alert.id}`;
                  return (
                    <div
                      key={alert.id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
                            <AlertTriangle className="h-3 w-3" />
                            <span>{alert.reasonCode}</span>
                          </span>
                          <span className="text-sm font-semibold text-slate-900">
                            {alert.customerName || 'Guest'}
                          </span>
                          {alert.customerEmail && (
                            <span className="font-mono text-xs text-slate-500">
                              {alert.customerEmail}
                            </span>
                          )}
                          <span className="font-mono text-xs text-slate-700">
                            IP: {alert.ipAddress}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{alert.reason}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openWarnModal({
                              uid: alert.customerUid,
                              email: alert.customerEmail,
                              name: alert.customerName,
                              ipAddress: alert.ipAddress,
                              ipKey: alert.ipKey,
                            })
                          }
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          {t.security.sendWarningBtn}
                        </button>

                        {confirmBanKey === confirmId ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={banningCustomer}
                              onClick={() =>
                                void executeBanCustomerAndIp({
                                  uid: alert.customerUid,
                                  email: alert.customerEmail,
                                  ipAddress: alert.ipAddress,
                                  ipKey: alert.ipKey,
                                  customerName: alert.customerName,
                                  reason: alert.reason || t.security.defaultBanReason,
                                })
                              }
                              className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                            >
                              {t.admin.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmBanKey(null)}
                              className="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:bg-stone-100"
                            >
                              {t.admin.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmBanKey(confirmId)}
                            className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                          >
                            {t.security.banAccountAndIpBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {customerWarnings.map((warn) => (
                  <div
                    key={warn.id}
                    className="flex flex-col justify-between gap-2 bg-stone-50/40 px-5 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-900">
                          {warn.customerName || warn.customerEmail || warn.customerUid || 'Customer'}
                        </span>
                        {warn.customerEmail && (
                          <span className="font-mono text-slate-500">{warn.customerEmail}</span>
                        )}
                        {warn.ipAddress && (
                          <span className="font-mono text-slate-600">IP: {warn.ipAddress}</span>
                        )}
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            warn.acknowledged
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {warn.acknowledged ? 'Acknowledged' : 'Active Warning'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{warn.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Banned Accounts & Banned IPs Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
              <div className="border-b border-stone-200 bg-stone-50 px-5 py-3.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.security.bannedAccountsTitle} ({mergedBannedAccounts.length})
                </h3>
              </div>
              {mergedBannedAccounts.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-slate-500">
                  {t.security.noBannedAccounts}
                </div>
              ) : (
                <div className="divide-y divide-stone-200">
                  {mergedBannedAccounts.map((acc) => (
                    <div
                      key={`${acc.uid}-${acc.email}`}
                      className="flex items-start justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="space-y-0.5 text-xs">
                        <div className="font-semibold text-slate-900">
                          {acc.customerName || acc.email || acc.uid}
                        </div>
                        {acc.email && (
                          <div className="font-mono text-slate-600">{acc.email}</div>
                        )}
                        {acc.uid && (
                          <div className="font-mono text-[11px] text-slate-400">
                            UID: {acc.uid}
                          </div>
                        )}
                        {acc.ipAddress && (
                          <div className="font-mono text-[11px] text-slate-500">
                            IP: {acc.ipAddress}
                          </div>
                        )}
                        <p className="pt-0.5 text-slate-600">{acc.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleUnbanAccount(acc)}
                        className="shrink-0 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                      >
                        {t.security.unbanBtn}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
              <div className="border-b border-stone-200 bg-stone-50 px-5 py-3.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.security.bannedIpsTitle} ({bannedIps.length})
                </h3>
              </div>
              {bannedIps.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-slate-500">
                  {t.security.noBannedIps}
                </div>
              ) : (
                <div className="divide-y divide-stone-200">
                  {bannedIps.map((ipRec) => (
                    <div
                      key={ipRec.ipKey}
                      className="flex items-start justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="space-y-0.5 text-xs">
                        <div className="font-mono text-sm font-semibold text-rose-800">
                          {ipRec.ipAddress}
                        </div>
                        {(ipRec.customerName || ipRec.customerEmail) && (
                          <div className="text-slate-600">
                            {ipRec.customerName}{' '}
                            {ipRec.customerEmail ? `(${ipRec.customerEmail})` : ''}
                          </div>
                        )}
                        <p className="pt-0.5 text-slate-600">{ipRec.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleUnbanIp(ipRec)}
                        className="shrink-0 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                      >
                        {t.security.unbanBtn}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          onClick={() => setSelectedOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label={t.admin.orderDetailsTitle}
        >
          <div
            className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-start justify-between border-b border-stone-200 pb-4">
                <div>
                  <span className="font-mono text-xs text-slate-400">
                    {selectedOrder.id}
                  </span>
                  <h2 className="mt-0.5 font-display text-2xl font-semibold text-slate-900">
                    {selectedOrder.customerName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-stone-100 hover:text-slate-700"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-stone-200 px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Phone className="h-4 w-4" />
                    <span>{t.admin.colPhone}</span>
                  </span>
                  <a
                    href={`tel:${selectedOrder.phone.replace(/\s+/g, '')}`}
                    className="font-mono font-semibold text-blue-700 hover:underline"
                  >
                    {selectedOrder.phone}
                  </a>
                </div>

                <div className="rounded-lg border border-stone-200 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{t.admin.colAddress}</span>
                  </div>
                  <div className="mt-1 font-medium text-slate-900">
                    {selectedOrder.district} · {selectedOrder.city},{' '}
                    {selectedOrder.country}
                  </div>
                  <div className="mt-0.5 text-slate-600">
                    {selectedOrder.address}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-stone-200 px-3.5 py-2.5">
                    <div className="text-xs text-slate-500">
                      {t.admin.colFulfillment}
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {t.cart.fulfillmentShort[selectedOrder.fulfillmentType]}
                    </div>
                  </div>
                  <div className="rounded-lg border border-stone-200 px-3.5 py-2.5">
                    <div className="text-xs text-slate-500">
                      {t.admin.colPayment}
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {t.cart.paymentShort[selectedOrder.paymentMethod]}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-stone-200 px-3.5 py-2.5">
                  <span className="text-slate-500">{t.admin.colTime}</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {selectedOrder.pickupDate} · {selectedOrder.pickupTime}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold text-slate-500">
                  {t.admin.itemsOrdered}
                </h3>
                <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 text-sm">
                  {selectedOrder.items.map((item, idx) => (
                    <li
                      key={`${item.cakeId}-${idx}`}
                      className="flex items-center justify-between px-3.5 py-2.5"
                    >
                      <span>
                        {item.name} ×{' '}
                        <span className="font-mono">{item.quantity}</span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-800">
                        {formatUzs(item.priceUzs * item.quantity, lang)}
                      </span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between px-3.5 py-2 text-xs text-slate-600">
                    <span>{t.admin.deliveryFeeRow}</span>
                    <span className="font-mono tabular-nums">
                      {selectedOrder.deliveryFeeUzs === 0
                        ? t.cart.freeLabel
                        : formatUzs(selectedOrder.deliveryFeeUzs, lang)}
                    </span>
                  </li>
                  <li className="flex items-center justify-between bg-stone-50 px-3.5 py-2.5 font-semibold">
                    <span>{t.admin.colTotal}</span>
                    <span className="font-mono tabular-nums">
                      {formatUzs(selectedOrder.totalUzs, lang)}
                    </span>
                  </li>
                </ul>
              </div>

              {selectedOrder.notes && (
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 text-sm">
                  <div className="text-xs font-semibold text-slate-500">
                    {t.admin.customerNote}
                  </div>
                  <p className="mt-1 text-slate-800">{selectedOrder.notes}</p>
                </div>
              )}

              {selectedOrder.status === 'cancelled' &&
                (selectedOrder.cancelReason || selectedOrder.cancelledBy) && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm">
                    <div className="text-xs font-semibold text-rose-800">
                      {t.admin.cancelReasonColLabel} ·{' '}
                      {selectedOrder.cancelledBy === 'customer'
                        ? t.admin.cancelledByCustomer
                        : t.admin.cancelledByAdmin}
                    </div>
                    {selectedOrder.cancelReason && (
                      <p className="mt-1 text-rose-950">
                        {selectedOrder.cancelReason}
                      </p>
                    )}
                  </div>
                )}

              {isOwner && (selectedOrder.clientIp || selectedOrder.customerEmail || selectedOrder.customerUid) && (
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 text-xs space-y-1">
                  <div className="font-semibold text-slate-700">
                    {t.security.customerIpLabel}
                  </div>
                  {selectedOrder.clientIp && (
                    <div className="font-mono text-slate-800">
                      IP: {selectedOrder.clientIp}
                    </div>
                  )}
                  {selectedOrder.customerEmail && (
                    <div className="font-mono text-slate-600">
                      Email: {selectedOrder.customerEmail}
                    </div>
                  )}
                  {selectedOrder.customerUid && (
                    <div className="font-mono text-[11px] text-slate-500">
                      UID: {selectedOrder.customerUid}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-stone-200 pt-4">
              {orderActionError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {orderActionError}
                </div>
              )}
              <div>
                <label
                  htmlFor="detail-status"
                  className="mb-1.5 block text-xs font-medium text-slate-500"
                >
                  {t.admin.colStatus}
                </label>
                <select
                  id="detail-status"
                  disabled={updatingOrderId === selectedOrder.id}
                  value={selectedOrder.status}
                  onChange={(e) =>
                    handleStatusChange(selectedOrder, e.target.value as OrderStatus)
                  }
                  className="h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm font-semibold text-slate-900 disabled:opacity-60"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {t.admin.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>

              {isOwner &&
                selectedOrder.customerEmail?.toLowerCase() !== ADMIN_BOOTSTRAP_EMAIL && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        openWarnModal({
                          uid: selectedOrder.customerUid,
                          email: selectedOrder.customerEmail || '',
                          name: selectedOrder.customerName,
                          ipAddress: selectedOrder.clientIp || '',
                          ipKey: selectedOrder.clientIpKey || '',
                        })
                      }
                      className="flex-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
                    >
                      {t.security.sendWarningBtn}
                    </button>

                    {confirmBanKey === `order-${selectedOrder.id}` ? (
                      <div className="flex flex-1 items-center gap-1.5">
                        <button
                          type="button"
                          disabled={banningCustomer}
                          onClick={() =>
                            void executeBanCustomerAndIp({
                              uid: selectedOrder.customerUid,
                              email: selectedOrder.customerEmail || '',
                              ipAddress: selectedOrder.clientIp || '',
                              ipKey: selectedOrder.clientIpKey || '',
                              customerName: selectedOrder.customerName,
                              reason: t.security.defaultBanReason,
                            })
                          }
                          className="flex-1 rounded-lg bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 whitespace-nowrap"
                        >
                          {t.admin.confirmDelete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmBanKey(null)}
                          className="rounded-lg px-2 py-2 text-xs text-slate-500 hover:bg-stone-100"
                        >
                          {t.admin.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmBanKey(`order-${selectedOrder.id}`)}
                        className="flex-1 rounded-lg bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 whitespace-nowrap"
                      >
                        {t.security.banAccountAndIpBtn}
                      </button>
                    )}
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Add New Cake Modal */}
      {cakeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
          onClick={() => setCakeModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.admin.cakeModalTitle}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                {t.admin.cakeModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setCakeModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCake} className="mt-5 space-y-4">
              {cakeError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {cakeError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeNameUz}
                  </label>
                  <input
                    type="text"
                    value={titleUz}
                    onChange={(e) => setTitleUz(e.target.value)}
                    placeholder="Napoleon"
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeNameRu}
                  </label>
                  <input
                    type="text"
                    value={titleRu}
                    onChange={(e) => setTitleRu(e.target.value)}
                    placeholder="Наполеон"
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeNameEn}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="Napoleon"
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeDescUz}
                  </label>
                  <input
                    type="text"
                    value={descUz}
                    onChange={(e) => setDescUz(e.target.value)}
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeDescRu}
                  </label>
                  <input
                    type="text"
                    value={descRu}
                    onChange={(e) => setDescRu(e.target.value)}
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeDescEn}
                  </label>
                  <input
                    type="text"
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakePrice}
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={priceUzs}
                    onChange={(e) => setPriceUzs(e.target.value)}
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeWeight}
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={weightGrams}
                    onChange={(e) => setWeightGrams(e.target.value)}
                    className="h-9 w-full rounded-lg border border-stone-200 px-2.5 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {t.admin.cakeCategory}
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as CakeCategory)
                    }
                    className="h-9 w-full rounded-lg border border-stone-200 bg-white px-2 text-sm"
                  >
                    {(
                      ['classic', 'signature', 'chocolate', 'fruit'] as CakeCategory[]
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {t.catalog.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-700">
                  {t.admin.cakeImage}
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {CAKE_GALLERY_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`overflow-hidden rounded-lg border-2 ${
                        imageUrl === img.url
                          ? 'border-blue-700'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setCakeModalOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-stone-100"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingCake}
                  className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {t.admin.saveCake}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner Add / Edit Admin Modal */}
      {adminModalOpen && isOwner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
          onClick={() => setAdminModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={
            editingAdmin ? t.admin.editAdminTitle : t.admin.addAdminBtn
          }
        >
          <div
            className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                {editingAdmin ? t.admin.editAdminTitle : t.admin.addAdminBtn}
              </h2>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdmin} className="mt-5 space-y-4">
              {adminFormError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {adminFormError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.admin.adminNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Malika Xolidova"
                  className="h-10 w-full rounded-lg border border-stone-200 px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.admin.adminPhoneLabel}
                </label>
                <input
                  type="tel"
                  required
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="h-10 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.admin.adminEmailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  className="h-10 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setAdminModalOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-stone-100"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {t.admin.saveAdminBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner Send Warning Modal */}
      {warnTarget && isOwner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
          onClick={() => setWarnTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label={t.security.warnModalTitle}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                {t.security.warnModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setWarnTarget(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSendWarning} className="mt-4 space-y-4">
              <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-slate-700 space-y-0.5">
                <div className="font-semibold text-slate-900">
                  {warnTarget.name || warnTarget.email || warnTarget.uid || 'Customer'}
                </div>
                {warnTarget.email && <div className="font-mono">{warnTarget.email}</div>}
                {warnTarget.ipAddress && (
                  <div className="font-mono">IP: {warnTarget.ipAddress}</div>
                )}
              </div>

              {warnError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {warnError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {t.security.warnMessageLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={warnReason}
                  onChange={(e) => setWarnReason(e.target.value)}
                  placeholder={t.security.warnMessagePlaceholder}
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setWarnTarget(null)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-stone-100"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={sendingWarning}
                  className="rounded-lg bg-amber-700 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                >
                  {t.security.sendWarningBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
