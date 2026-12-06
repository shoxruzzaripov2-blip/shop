import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Store,
  Trash2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  DELIVERY_FEES_UZS,
  DISTRICT_OPTIONS,
  PASTDARGOM_VALUE,
  PICKUP_TIME_SLOTS,
  formatUzs,
  getCakeTitle,
} from '../data/starterCakes';
import { Translations } from '../i18n/translations';
import { OperationType, auth, db, handleFirestoreError } from '../lib/firebase';
import {
  CartItem,
  FulfillmentType,
  Language,
  OrderConfirmation,
  PaymentMethod,
  UserProfile,
} from '../types/store';
import { saveGuestOrderLocally } from './CustomerOrdersPanel';

interface CartCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  lang: Language;
  t: Translations;
  userProfile: UserProfile | null;
  clientIp: string;
  clientIpKey: string;
  deliveryEnabled: boolean;
  onBehaviorWarning: (reason: string) => void;
  onBannedDetected: (reason: string) => void;
  onOpenMyOrders?: () => void;
  onClose: () => void;
  onUpdateQty: (cakeId: string, delta: number) => void;
  onRemoveItem: (cakeId: string) => void;
  onClearCart: () => void;
}

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function CartCheckoutDrawer({
  open,
  items,
  lang,
  t,
  userProfile,
  clientIp,
  clientIpKey,
  deliveryEnabled,
  onBehaviorWarning,
  onBannedDetected,
  onOpenMyOrders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartCheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [district, setDistrict] = useState(PASTDARGOM_VALUE);
  const [farChoice, setFarChoice] = useState<'yes' | 'no' | null>(null);
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('pickup');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [address, setAddress] = useState('');
  const [pickupDate, setPickupDate] = useState(getTodayIso());
  const [pickupTime, setPickupTime] = useState('14:00');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.name);
      setPhone((prev) =>
        prev === '+998 ' && userProfile.phone ? userProfile.phone : prev
      );
      if (userProfile.district) {
        setDistrict(userProfile.district);
      }
      setAddress((prev) => prev || userProfile.address);
    }
  }, [userProfile]);

  useEffect(() => {
    if (!deliveryEnabled && fulfillmentType !== 'pickup') {
      setFulfillmentType('pickup');
    }
  }, [deliveryEnabled, fulfillmentType]);

  useEffect(() => {
    if (!open) return;
    setError('');
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const isInPastdargom = district === PASTDARGOM_VALUE;
  const needsStorePickupGate = !isInPastdargom && fulfillmentType !== 'uzum_tezkor';
  const canProceedOrder =
    isInPastdargom || fulfillmentType === 'uzum_tezkor' || farChoice === 'yes';

  const cakesSubtotalUzs = items.reduce(
    (sum, item) => sum + item.cake.priceUzs * item.quantity,
    0
  );
  const deliveryFeeUzs = DELIVERY_FEES_UZS[fulfillmentType];
  const totalUzs = cakesSubtotalUzs + deliveryFeeUzs;

  const getDistrictLabel = (d: (typeof DISTRICT_OPTIONS)[number]) => {
    if (lang === 'ru') return d.ru;
    if (lang === 'uz') return d.uz;
    return d.en;
  };

  const handleDistrictChange = (val: string) => {
    setDistrict(val);
    setError('');
    setFarChoice(null);
  };

  const handleFulfillmentSelect = (next: FulfillmentType) => {
    if (!deliveryEnabled && next !== 'pickup') {
      return;
    }
    setFulfillmentType(next);
    setError('');
    if (next === 'uzum_tezkor') {
      setFarChoice(null);
    }
  };

  const handleFarChoice = (choice: 'yes' | 'no') => {
    setFarChoice(choice);
    setError('');
    if (choice === 'yes') {
      setFulfillmentType('pickup');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!deliveryEnabled && fulfillmentType !== 'pickup') {
      setError(t.cart.errDeliveryOff);
      return;
    }
    if (!canProceedOrder) {
      setError(t.cart.errLocation);
      return;
    }
    if (!paymentMethod) {
      setError(t.cart.errPayment);
      return;
    }
    if (customerName.trim().length < 2) {
      setError(t.cart.errName);
      return;
    }

    const normalizedPhone = phone.trim();
    if (!/^\+998[0-9\s\-()]{7,18}$/.test(normalizedPhone)) {
      setError(t.cart.errPhone);
      return;
    }

    if (address.trim().length < 4) {
      setError(t.cart.errAddress);
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)) {
      setError(t.cart.errDate);
      return;
    }

    setSubmitting(true);
    let resolvedIp = clientIp;
    let resolvedIpKey = clientIpKey;
    const totalQty = items.reduce((s, i) => s + i.quantity, 0);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      try {
        const checkRes = await fetch('/api/activity/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            action: 'checkout',
            uid: auth.currentUser?.uid ?? '',
            email: auth.currentUser?.email ?? '',
            name: customerName.trim(),
            phone: normalizedPhone,
            district,
            quantity: totalQty,
          }),
        });
        const checkData = (await checkRes.json()) as {
          allowed?: boolean;
          banned?: boolean;
          reason?: string;
          ip?: string;
          ipKey?: string;
          warning?: { reason: string } | null;
        };

        if (checkData.ip) resolvedIp = checkData.ip;
        if (checkData.ipKey) resolvedIpKey = checkData.ipKey;

        if (checkRes.status === 403 || checkData.banned) {
          const banReason = checkData.reason || t.security.bannedScreenSubtitle;
          setError(banReason);
          onBannedDetected(banReason);
          setSubmitting(false);
          return;
        }

        if (checkData.warning?.reason) {
          onBehaviorWarning(checkData.warning.reason);
        }
      } finally {
        clearTimeout(timeout);
      }
    } catch {
      // Continue safely if network check fails or times out
    }

    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const lineItems = items.slice(0, 20).map((item) => ({
      cakeId: item.cake.id,
      name: getCakeTitle(item.cake, lang).slice(0, 100),
      priceUzs: Math.round(item.cake.priceUzs),
      quantity: Math.max(1, Math.floor(item.quantity)),
    }));

    const payload = {
      customerName: customerName.trim().slice(0, 80),
      phone: normalizedPhone.slice(0, 24),
      country: 'Uzbekistan' as const,
      city: 'Samarkand' as const,
      district: district.slice(0, 60),
      address: address.trim().slice(0, 200),
      canPickupFromStore:
        fulfillmentType === 'pickup' || farChoice === 'yes',
      pickupDate,
      pickupTime,
      fulfillmentType,
      paymentMethod,
      deliveryFeeUzs,
      notes: notes.trim().slice(0, 300),
      items: lineItems,
      totalUzs: Math.round(totalUzs),
      language: lang,
      status: 'new' as const,
      customerUid: auth.currentUser?.uid ?? '',
      customerEmail: (auth.currentUser?.email ?? '').toLowerCase().slice(0, 120),
      clientIp: resolvedIp.slice(0, 64),
      clientIpKey: resolvedIpKey.slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), payload);
      if (!auth.currentUser) {
        saveGuestOrderLocally({
          orderId,
          cakeSummary: lineItems
            .map((i) => `${i.name} ×${i.quantity}`)
            .join(', ')
            .slice(0, 140),
          totalUzs: payload.totalUzs,
          fulfillmentType: payload.fulfillmentType,
          paymentMethod: payload.paymentMethod,
          pickupDate: payload.pickupDate,
          pickupTime: payload.pickupTime,
          createdAtMs: Date.now(),
        });
      }
      setConfirmation({
        orderId,
        customerName: payload.customerName,
        phone: payload.phone,
        district: payload.district,
        address: payload.address,
        pickupDate: payload.pickupDate,
        pickupTime: payload.pickupTime,
        fulfillmentType: payload.fulfillmentType,
        paymentMethod: payload.paymentMethod,
        deliveryFeeUzs: payload.deliveryFeeUzs,
        totalUzs: payload.totalUzs,
        items: lineItems,
      });
      onClearCart();
      setNotes('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
      } catch {
        setError(t.cart.errSubmit);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseAfterConfirm = () => {
    setConfirmation(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      onClick={confirmation ? handleCloseAfterConfirm : onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {confirmation ? t.cart.confirmedTitle : t.cart.title}
          </h2>
          <button
            type="button"
            onClick={confirmation ? handleCloseAfterConfirm : onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-stone-100 hover:text-slate-700"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmation ? (
            <div className="space-y-6 py-4">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h3 className="text-sm font-semibold text-emerald-950">
                    {t.cart.confirmedTitle}
                  </h3>
                  <p className="mt-1 text-sm text-emerald-900/85">
                    {t.cart.confirmedDesc}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-stone-200 rounded-xl border border-stone-200 text-sm">
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-slate-500">{t.cart.orderNumber}</span>
                  <span className="font-mono text-xs font-medium text-slate-900">
                    {confirmation.orderId}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-slate-500">
                    {t.cart.fulfillmentSummaryLabel}
                  </span>
                  <span className="font-medium text-slate-900">
                    {t.cart.fulfillmentShort[confirmation.fulfillmentType]}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-slate-500">
                    {t.cart.paymentSummaryLabel}
                  </span>
                  <span className="font-medium text-slate-900">
                    {t.cart.paymentShort[confirmation.paymentMethod]}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-slate-500">{t.cart.scheduledTime}</span>
                  <span className="font-mono font-medium tabular-nums text-slate-900">
                    {confirmation.pickupDate} · {confirmation.pickupTime}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-slate-500">{t.cart.customerPhone}</span>
                  <span className="font-mono font-medium tabular-nums text-slate-900">
                    {confirmation.phone}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <span className="shrink-0 text-slate-500">
                    {t.cart.customerAddress}
                  </span>
                  <span className="text-right text-slate-900">
                    {confirmation.district}, {confirmation.address}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-slate-500">
                    {t.cart.deliveryFeeSummaryLabel}
                  </span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {confirmation.deliveryFeeUzs === 0
                      ? t.cart.freeLabel
                      : formatUzs(confirmation.deliveryFeeUzs, lang)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 font-semibold">
                  <span className="text-slate-700">{t.cart.subtotal}</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {formatUzs(confirmation.totalUzs, lang)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {onOpenMyOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      onClose();
                      onOpenMyOrders();
                    }}
                    className="w-full rounded-lg border border-blue-700 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-900 hover:bg-blue-100"
                  >
                    {t.cart.trackOrdersBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCloseAfterConfirm}
                  className="w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  {t.cart.doneBtn}
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <p className="font-display text-2xl font-medium text-slate-900">
                {t.cart.emptyTitle}
              </p>
              <p className="mt-2 max-w-xs text-sm text-slate-500">
                {t.cart.emptyDesc}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {t.cart.browseBtn}
              </button>
            </div>
          ) : (
            <form
              id="samarkand-order-form"
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* Itemized list */}
              <ul className="divide-y divide-stone-200 border-b border-stone-200">
                {items.map((item) => {
                  const title = getCakeTitle(item.cake, lang);
                  return (
                    <li
                      key={item.cake.id}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={item.cake.imageUrl}
                          alt={title}
                          referrerPolicy="no-referrer"
                          className="h-14 w-16 shrink-0 rounded-lg bg-stone-100 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-900">
                            {title}
                          </div>
                          <div className="mt-0.5 font-mono text-xs tabular-nums text-slate-500">
                            {formatUzs(item.cake.priceUzs, lang)}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="inline-flex h-8 items-center rounded-md border border-stone-200">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cake.id, -1)}
                            className="inline-flex h-full w-7 items-center justify-center text-slate-600 hover:bg-stone-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cake.id, 1)}
                            className="inline-flex h-full w-7 items-center justify-center text-slate-600 hover:bg-stone-50"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cake.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Fulfillment Selector: Pickup, Pastdargom Local Delivery, Uzum Tezkor */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  {t.cart.fulfillmentLabel}
                </span>

                {!deliveryEnabled && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
                    <div className="font-semibold">
                      {t.cart.deliveryPausedBannerTitle}
                    </div>
                    <p className="mt-0.5 text-amber-900">
                      {t.cart.deliveryPausedBannerDesc}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => handleFulfillmentSelect('pickup')}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      fulfillmentType === 'pickup'
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-stone-200 bg-white text-slate-900 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <Store className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.cart.pickupOption}</span>
                    </div>
                    <div
                      className={`mt-1 text-[11px] ${
                        fulfillmentType === 'pickup'
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {t.cart.pickupOptionSub}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={!deliveryEnabled}
                    onClick={() => handleFulfillmentSelect('local_delivery')}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      !deliveryEnabled
                        ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-slate-400 opacity-75'
                        : fulfillmentType === 'local_delivery'
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-stone-200 bg-white text-slate-900 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.cart.localDeliveryOption}</span>
                      </span>
                      {!deliveryEnabled && (
                        <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {t.cart.deliveryDisabledTag}
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1 text-[11px] ${
                        !deliveryEnabled
                          ? 'text-slate-400'
                          : fulfillmentType === 'local_delivery'
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {t.cart.localDeliveryOptionSub}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={!deliveryEnabled}
                    onClick={() => handleFulfillmentSelect('uzum_tezkor')}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      !deliveryEnabled
                        ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-slate-400 opacity-75'
                        : fulfillmentType === 'uzum_tezkor'
                        ? 'border-violet-700 bg-violet-700 text-white'
                        : 'border-stone-200 bg-white text-slate-900 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.cart.uzumTezkorOption}</span>
                      </span>
                      {!deliveryEnabled && (
                        <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {t.cart.deliveryDisabledTag}
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1 text-[11px] ${
                        !deliveryEnabled
                          ? 'text-slate-400'
                          : fulfillmentType === 'uzum_tezkor'
                          ? 'text-violet-100'
                          : 'text-violet-700 font-medium'
                      }`}
                    >
                      {t.cart.uzumTezkorOptionSub}
                    </div>
                  </button>
                </div>
              </div>

              {/* Pastdargom District Gate */}
              <div className="space-y-2.5">
                <label
                  htmlFor="order-district"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                >
                  <MapPin className="h-3.5 w-3.5 text-blue-700" />
                  <span>{t.cart.districtCheckLabel}</span>
                </label>

                <select
                  id="order-district"
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                >
                  {DISTRICT_OPTIONS.map((d) => (
                    <option key={d.id} value={d.value}>
                      {getDistrictLabel(d)}
                    </option>
                  ))}
                </select>

                {/* Out of Reach Prompt with Yes & No buttons at bottom */}
                {needsStorePickupGate && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                    <div className="text-sm font-semibold text-amber-950">
                      {t.cart.farPromptTitle}
                    </div>
                    <p className="mt-1 leading-relaxed text-amber-900">
                      {deliveryEnabled
                        ? t.cart.farPromptDesc
                        : t.cart.farPromptDescPickupOnly}
                    </p>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleFarChoice('yes')}
                        className={`flex-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                          farChoice === 'yes'
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-amber-300 bg-white text-slate-900 hover:bg-stone-50'
                        }`}
                      >
                        {t.cart.yesCanPickup}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFarChoice('no')}
                        className={`flex-1 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                          farChoice === 'no'
                            ? 'border-rose-700 bg-rose-700 text-white'
                            : 'border-amber-300 bg-white text-slate-900 hover:bg-stone-50'
                        }`}
                      >
                        {t.cart.noTooFar}
                      </button>
                    </div>

                    {farChoice === 'yes' && (
                      <p className="mt-2.5 font-medium text-emerald-900">
                        {t.cart.farConfirmedNote}
                      </p>
                    )}
                    {farChoice === 'no' && (
                      <p className="mt-2.5 font-medium text-rose-800">
                        {deliveryEnabled
                          ? t.cart.farBlockedNote
                          : t.cart.farBlockedNotePickupOnly}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Cash or Card Payment Question */}
              {canProceedOrder && (
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-slate-700">
                    {t.cart.paymentLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('cash');
                        setError('');
                      }}
                      aria-pressed={paymentMethod === 'cash'}
                      className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        paymentMethod === 'cash'
                          ? 'border-blue-700 bg-blue-50 text-blue-950'
                          : 'border-stone-200 bg-white text-slate-900 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <Banknote className="h-4 w-4 text-emerald-700" />
                        <span>{t.cart.cashOption}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {t.cart.cashOptionSub}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('card');
                        setError('');
                      }}
                      aria-pressed={paymentMethod === 'card'}
                      className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        paymentMethod === 'card'
                          ? 'border-blue-700 bg-blue-50 text-blue-950'
                          : 'border-stone-200 bg-white text-slate-900 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <CreditCard className="h-4 w-4 text-blue-700" />
                        <span>{t.cart.cardOption}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {t.cart.cardOptionSub}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Customer Contact, Address, Date & Time */}
              {canProceedOrder && (
                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="order-name"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      {t.cart.nameLabel}
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.cart.namePlaceholder}
                      className="h-10 w-full rounded-lg border border-stone-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-phone"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      {t.cart.phoneLabel}
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.cart.phonePlaceholder}
                      className="h-10 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-address"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      {t.cart.addressLabel}
                    </label>
                    <input
                      id="order-address"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.cart.addressPlaceholder}
                      className="h-10 w-full rounded-lg border border-stone-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="order-date"
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        {t.cart.dateLabel}
                      </label>
                      <input
                        id="order-date"
                        type="date"
                        required
                        min={getTodayIso()}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="h-10 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="order-time"
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        {t.cart.timeLabel}
                      </label>
                      <select
                        id="order-time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="h-10 w-full rounded-lg border border-stone-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                      >
                        {PICKUP_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-notes"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      {t.cart.notesLabel}
                    </label>
                    <input
                      id="order-notes"
                      type="text"
                      maxLength={300}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.cart.notesPlaceholder}
                      className="h-10 w-full rounded-lg border border-stone-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  {error}
                </div>
              )}
            </form>
          )}
        </div>

        {!confirmation && items.length > 0 && (
          <div className="border-t border-stone-200 bg-stone-50 px-6 py-4">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span>{t.cart.cakesSubtotal}</span>
                <span className="font-mono tabular-nums text-slate-800">
                  {formatUzs(cakesSubtotalUzs, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>
                  {t.cart.deliveryFeeLabel} (
                  {t.cart.fulfillmentShort[fulfillmentType]})
                </span>
                <span className="font-mono tabular-nums text-slate-800">
                  {deliveryFeeUzs === 0
                    ? t.cart.freeLabel
                    : formatUzs(deliveryFeeUzs, lang)}
                </span>
              </div>
            </div>
            <div className="my-3 flex items-center justify-between border-t border-stone-200 pt-2.5 text-sm">
              <span className="font-medium text-slate-700">{t.cart.subtotal}</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-slate-900">
                {formatUzs(totalUzs, lang)}
              </span>
            </div>
            <button
              type="submit"
              form="samarkand-order-form"
              disabled={!canProceedOrder || submitting}
              className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-slate-500"
            >
              {submitting ? t.cart.submitting : t.cart.submitOrder}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
