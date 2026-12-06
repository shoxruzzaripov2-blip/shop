import { User, signInWithPopup } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { formatUzs } from '../data/starterCakes';
import { Translations } from '../i18n/translations';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  FulfillmentType,
  Language,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  RecentDelivery,
} from '../types/store';

export const GUEST_ORDERS_STORAGE_KEY = 'xolidova.guestOrders.v1';

export interface GuestOrderSnapshot {
  orderId: string;
  cakeSummary: string;
  totalUzs: number;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  pickupDate: string;
  pickupTime: string;
  createdAtMs: number;
}

export function saveGuestOrderLocally(entry: GuestOrderSnapshot) {
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
    const list: GuestOrderSnapshot[] = raw ? JSON.parse(raw) : [];
    const next = [
      entry,
      ...list.filter((item) => item.orderId !== entry.orderId),
    ].slice(0, 10);
    localStorage.setItem(GUEST_ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage error
  }
}

interface CustomerOrdersPanelProps {
  lang: Language;
  t: Translations;
  user: User | null;
  clientIp?: string;
  embedded?: boolean;
  onBehaviorWarning: (reason: string) => void;
  onBannedDetected: (reason: string) => void;
  onBackToStore?: () => void;
}

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  new: 'text-blue-700 bg-blue-50 border-blue-200',
  preparing: 'text-amber-800 bg-amber-50 border-amber-200',
  out_for_delivery: 'text-violet-800 bg-violet-50 border-violet-200',
  ready: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  delivered: 'text-emerald-900 bg-emerald-50 border-emerald-300',
  cancelled: 'text-rose-700 bg-rose-50 border-rose-200',
};

const VALID_STATUSES: OrderStatus[] = [
  'new',
  'preparing',
  'out_for_delivery',
  'ready',
  'delivered',
  'cancelled',
];

function getStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'new':
      return 0;
    case 'preparing':
      return 1;
    case 'out_for_delivery':
    case 'ready':
      return 2;
    case 'delivered':
      return 3;
    default:
      return -1;
  }
}

export function CustomerOrdersPanel({
  lang,
  t,
  user,
  embedded = false,
  onBehaviorWarning,
  onBannedDetected,
  onBackToStore,
}: CustomerOrdersPanelProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'delivered' | 'cancelled'
  >('all');
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const [guestOrders, setGuestOrders] = useState<
    Array<GuestOrderSnapshot & { delivered?: RecentDelivery | null }>
  >([]);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    const q = query(
      collection(db, 'orders'),
      where('customerUid', '==', user.uid),
      limit(50)
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: OrderRecord[] = snapshot.docs
          .map((docSnap) => {
            const d = docSnap.data();
            const createdTs = d.createdAt?.toMillis
              ? d.createdAt.toMillis()
              : Date.now();
            const rawStatus = String(d.status ?? 'new');
            const normalizedStatus: OrderStatus =
              rawStatus === 'completed'
                ? 'delivered'
                : VALID_STATUSES.includes(rawStatus as OrderStatus)
                ? (rawStatus as OrderStatus)
                : 'new';

            return {
              id: docSnap.id,
              customerName: String(d.customerName ?? ''),
              phone: String(d.phone ?? ''),
              country: 'Uzbekistan' as const,
              city: 'Samarkand' as const,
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
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (user) return;
    let cancelled = false;

    const loadGuestStatuses = async () => {
      try {
        const raw = localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
        const list: GuestOrderSnapshot[] = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(list) || list.length === 0) {
          setGuestOrders([]);
          return;
        }

        const enriched = await Promise.all(
          list.slice(0, 6).map(async (item) => {
            try {
              const snap = await getDoc(doc(db, 'recentDeliveries', item.orderId));
              if (snap.exists()) {
                const d = snap.data();
                return {
                  ...item,
                  delivered: {
                    id: snap.id,
                    customerInitial: String(d.customerInitial ?? ''),
                    cakeSummary: String(d.cakeSummary ?? item.cakeSummary),
                    district: String(d.district ?? ''),
                    fulfillmentType:
                      (d.fulfillmentType as FulfillmentType) || item.fulfillmentType,
                    paymentMethod:
                      (d.paymentMethod as PaymentMethod) || item.paymentMethod,
                    deliveredDate: String(d.deliveredDate ?? item.pickupDate),
                  },
                };
              }
            } catch {
              // Ignore single-doc fetch issue
            }
            return { ...item, delivered: null };
          })
        );

        if (!cancelled) {
          setGuestOrders(enriched);
        }
      } catch {
        if (!cancelled) setGuestOrders([]);
      }
    };

    void loadGuestStatuses();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      if (statusFilter === 'active') {
        return (
          ord.status === 'new' ||
          ord.status === 'preparing' ||
          ord.status === 'out_for_delivery' ||
          ord.status === 'ready'
        );
      }
      if (statusFilter === 'delivered') {
        return ord.status === 'delivered';
      }
      if (statusFilter === 'cancelled') {
        return ord.status === 'cancelled';
      }
      return true;
    });
  }, [orders, statusFilter]);

  const counts = useMemo(() => {
    let active = 0;
    let delivered = 0;
    let cancelled = 0;
    for (const o of orders) {
      if (o.status === 'delivered') delivered += 1;
      else if (o.status === 'cancelled') cancelled += 1;
      else active += 1;
    }
    return { all: orders.length, active, delivered, cancelled };
  }, [orders]);

  const handleOpenCancel = (orderId: string) => {
    setCancellingOrderId(orderId);
    setCancelReason('');
    setCancelError('');
  };

  const handleConfirmCancel = async (e: FormEvent, order: OrderRecord) => {
    e.preventDefault();
    const cleanReason = cancelReason.trim();
    if (cleanReason.length < 3) {
      setCancelError(t.ordersTracker.errCancelReason);
      return;
    }

    setSubmittingCancel(true);
    setCancelError('');

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      try {
        const checkRes = await fetch('/api/activity/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            action: 'cancel',
            uid: user?.uid ?? '',
            email: user?.email ?? '',
            name: order.customerName,
            phone: order.phone,
            district: order.district,
          }),
        });
        const checkData = (await checkRes.json()) as {
          banned?: boolean;
          reason?: string;
          warning?: { reason: string } | null;
        };
        if (checkRes.status === 403 || checkData.banned) {
          onBannedDetected(checkData.reason || t.security.bannedScreenSubtitle);
          setSubmittingCancel(false);
          return;
        }
        if (checkData.warning?.reason) {
          onBehaviorWarning(checkData.warning.reason);
        }
      } finally {
        clearTimeout(timeout);
      }
    } catch {
      // Non-blocking activity check
    }

    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'cancelled',
        cancelReason: cleanReason.slice(0, 300),
        cancelledBy: 'customer',
        updatedAt: serverTimestamp(),
      });
      setCancellingOrderId(null);
      setCancelReason('');
    } catch {
      setCancelError(t.ordersTracker.errCancelSubmit);
    } finally {
      setSubmittingCancel(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // Ignore user popup cancel
    } finally {
      setSigningIn(false);
    }
  };

  const content = (
    <section
      className={
        embedded
          ? 'mt-8 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8'
          : 'rounded-2xl border border-stone-200 bg-white p-6 sm:p-8'
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-800">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 sm:text-3xl">
              {t.ordersTracker.pageTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.ordersTracker.pageSubtitle}
            </p>
          </div>
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 p-1">
            {(
              [
                ['all', t.ordersTracker.filterAll, counts.all],
                ['active', t.ordersTracker.filterActive, counts.active],
                ['delivered', t.ordersTracker.filterDelivered, counts.delivered],
                ['cancelled', t.ordersTracker.filterCancelled, counts.cancelled],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter === key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      {!user ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-5">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.ordersTracker.signInPromptTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {t.ordersTracker.signInPromptDesc}
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleGoogleSignIn()}
              className="mt-3.5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <span>{t.login.continueGoogleBtn}</span>
            </button>
          </div>

          {guestOrders.length > 0 && (
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.ordersTracker.guestOrdersTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  {t.ordersTracker.guestOrdersDesc}
                </p>
              </div>
              <div className="divide-y divide-stone-200 rounded-xl border border-stone-200">
                {guestOrders.map((g) => (
                  <div
                    key={g.orderId}
                    className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {g.cakeSummary}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-slate-500">
                        {g.orderId} · {g.pickupDate} {g.pickupTime}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {formatUzs(g.totalUzs, lang)}
                      </span>
                      {g.delivered ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{t.admin.statuses.delivered}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{t.admin.statuses.new}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : filteredOrders.length === 0 ? (
        <p className="mt-6 rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-8 text-center text-sm text-slate-500">
          {t.login.noMyOrders}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredOrders.map((ord) => {
            const stepIdx = getStepIndex(ord.status);
            const isCancellable =
              ord.status === 'new' ||
              ord.status === 'preparing' ||
              ord.status === 'out_for_delivery' ||
              ord.status === 'ready';
            const isCancellingThis = cancellingOrderId === ord.id;

            const steps = [
              t.ordersTracker.progressReceived,
              t.ordersTracker.progressPreparing,
              ord.fulfillmentType === 'pickup'
                ? t.ordersTracker.progressReady
                : t.ordersTracker.progressOnWay,
              t.ordersTracker.progressDelivered,
            ];

            return (
              <article
                key={ord.id}
                className="rounded-xl border border-stone-200 bg-stone-50/40 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-slate-500">
                      {ord.id} · {ord.pickupDate} {ord.pickupTime}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      {t.cart.fulfillmentShort[ord.fulfillmentType]} ·{' '}
                      {t.cart.paymentShort[ord.paymentMethod]} · {ord.district},{' '}
                      {ord.address}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                      {formatUzs(ord.totalUzs, lang)}
                    </span>
                    <span
                      className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                        ORDER_STATUS_STYLE[ord.status]
                      }`}
                    >
                      {t.admin.statuses[ord.status]}
                    </span>
                  </div>
                </div>

                {/* Delivery Progress Bar */}
                {ord.status !== 'cancelled' ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {steps.map((stepLabel, idx) => {
                      const reached = stepIdx >= idx;
                      const current = stepIdx === idx;
                      return (
                        <div
                          key={stepLabel}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            reached
                              ? current && ord.status === 'delivered'
                                ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                                : reached
                                ? 'border-blue-200 bg-blue-50/70 font-semibold text-blue-950'
                                : 'border-stone-200 bg-white text-slate-400'
                              : 'border-stone-200 bg-white text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            {idx === 3 ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            ) : idx === 2 ? (
                              <Truck className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span className="truncate">{stepLabel}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <XCircle className="h-4 w-4 shrink-0 text-rose-700" />
                      <span>
                        {ord.cancelledBy === 'admin'
                          ? t.ordersTracker.cancelledByStore
                          : t.ordersTracker.cancelledByYou}
                      </span>
                    </div>
                    {ord.cancelReason && (
                      <p className="mt-1 text-rose-800">
                        {t.ordersTracker.cancelReasonLabel}: {ord.cancelReason}
                      </p>
                    )}
                  </div>
                )}

                {/* Per-Item Delivery Status */}
                <div className="rounded-lg border border-stone-200 bg-white overflow-hidden">
                  <div className="border-b border-stone-100 bg-stone-50/70 px-3.5 py-2 text-xs font-semibold text-slate-600">
                    {t.ordersTracker.deliveredItemsHeading}
                  </div>
                  <ul className="divide-y divide-stone-100">
                    {ord.items.map((item, idx) => (
                      <li
                        key={`${ord.id}-${item.cakeId}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2 font-medium text-slate-900">
                          <span>
                            {item.name} ×{' '}
                            <span className="font-mono">{item.quantity}</span>
                          </span>
                          <span className="font-mono text-slate-500">
                            ({formatUzs(item.priceUzs * item.quantity, lang)})
                          </span>
                        </div>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            ORDER_STATUS_STYLE[ord.status]
                          }`}
                        >
                          {t.admin.statuses[ord.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Cancel Order & Reason Prompt */}
                {isCancellable && !isCancellingThis && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleOpenCancel(ord.id)}
                      className="rounded-lg border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      {t.ordersTracker.cancelOrderBtn}
                    </button>
                  </div>
                )}

                {isCancellable && isCancellingThis && (
                  <form
                    onSubmit={(e) => void handleConfirmCancel(e, ord)}
                    className="rounded-xl border border-rose-200 bg-white p-4 space-y-3"
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {t.ordersTracker.cancelReasonTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {t.ordersTracker.cancelReasonSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {t.ordersTracker.quickCancelReasons.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setCancelReason(preset);
                            setCancelError('');
                          }}
                          className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                            cancelReason === preset
                              ? 'border-rose-700 bg-rose-50 font-semibold text-rose-900'
                              : 'border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      required
                      maxLength={300}
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder={t.ordersTracker.cancelReasonPlaceholder}
                      className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                    />

                    {cancelError && (
                      <p className="text-xs font-medium text-rose-700">
                        {cancelError}
                      </p>
                    )}

                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCancellingOrderId(null);
                          setCancelError('');
                        }}
                        className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-stone-100"
                      >
                        {t.ordersTracker.keepOrderBtn}
                      </button>
                      <button
                        type="submit"
                        disabled={submittingCancel}
                        className="rounded-lg bg-rose-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
                      >
                        {submittingCancel
                          ? t.ordersTracker.cancellingBtn
                          : t.ordersTracker.confirmCancelBtn}
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  if (embedded) {
    return content;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      {onBackToStore && (
        <button
          type="button"
          onClick={onBackToStore}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.login.backToStore}</span>
        </button>
      )}
      {content}
    </main>
  );
}
