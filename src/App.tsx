import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Plus,
  ShieldBan,
  Truck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CakeDetailModal } from './components/CakeDetailModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CustomerOrdersPanel } from './components/CustomerOrdersPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { StoreHeader } from './components/StoreHeader';
import {
  HERO_BAKERY_IMAGE,
  PASTDARGOM_VALUE,
  STARTER_CAKES,
  formatUzs,
  formatWeight,
  getCakeDesc,
  getCakeTitle,
} from './data/starterCakes';
import { TRANSLATIONS } from './i18n/translations';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './lib/firebase';
import {
  Cake,
  CakeCategory,
  CartItem,
  FulfillmentType,
  Language,
  PaymentMethod,
  RecentDelivery,
  UserProfile,
} from './types/store';

const LANG_STORAGE_KEY = 'xolidova.lang.v1';

function getInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [activePage, setActivePage] = useState<'store' | 'login' | 'admin' | 'orders'>('store');

  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [firestoreCakes, setFirestoreCakes] = useState<Cake[]>([]);
  const [recentDeliveries, setRecentDeliveries] = useState<RecentDelivery[]>([]);
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CakeCategory>('all');
  const [selectedCake, setSelectedCake] = useState<Cake | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [addedCakeId, setAddedCakeId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [clientIp, setClientIp] = useState('');
  const [clientIpKey, setClientIpKey] = useState('');
  const [banInfo, setBanInfo] = useState<{
    banned: boolean;
    reason: string;
    ip: string;
  } | null>(null);
  const [activeWarning, setActiveWarning] = useState<{
    id: string;
    reason: string;
    source?: 'owner' | 'auto';
    firestoreId?: string;
  } | null>(null);
  const dismissedWarningIdsRef = useRef<Set<string>>(new Set());

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsOwner(false);
        setIsAdmin(false);
        setUserProfile(null);
        return;
      }

      const lowerEmail = currentUser.email?.toLowerCase() ?? '';
      const ownerMatch =
        currentUser.emailVerified && lowerEmail === ADMIN_BOOTSTRAP_EMAIL;
      setIsOwner(ownerMatch);

      if (ownerMatch) {
        setIsAdmin(true);
      } else if (currentUser.emailVerified && lowerEmail) {
        try {
          const adminSnap = await getDoc(doc(db, 'adminsByEmail', lowerEmail));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }

      try {
        const profileSnap = await getDoc(doc(db, 'userProfiles', currentUser.uid));
        if (profileSnap.exists()) {
          const p = profileSnap.data();
          setUserProfile({
            uid: currentUser.uid,
            name: String(p.name ?? ''),
            phone: String(p.phone ?? ''),
            email: String(p.email ?? ''),
            district: String(p.district ?? PASTDARGOM_VALUE),
            address: String(p.address ?? ''),
            phoneVerified: Boolean(p.phoneVerified ?? false),
            emailVerified: Boolean(
              p.emailVerified ?? currentUser.emailVerified ?? false
            ),
          });
        } else {
          setUserProfile(null);
        }
      } catch {
        setUserProfile(null);
      }
    });

    return () => unsub();
  }, []);

  // Check session IP, server/Firestore bans, and active IP warning
  useEffect(() => {
    let cancelled = false;

    const checkSessionAndBans = async () => {
      const uid = user?.uid ?? '';
      const email = user?.email?.toLowerCase() ?? '';
      const ownerMatch = Boolean(user?.emailVerified && email === ADMIN_BOOTSTRAP_EMAIL);

      let resolvedIp = '';
      let resolvedIpKey = '';
      let serverBanned = false;
      let serverBanReason = '';

      try {
        const params = new URLSearchParams();
        if (uid) params.set('uid', uid);
        if (email) params.set('email', email);
        const res = await fetch(`/api/session/status?${params.toString()}`);
        if (res.ok && !cancelled) {
          const data = (await res.json()) as {
            ip?: string;
            ipKey?: string;
            banned?: boolean;
            banReason?: string;
            activeWarning?: { id: string; reason: string; reasonCode?: string } | null;
          };
          resolvedIp = data.ip || '';
          resolvedIpKey = data.ipKey || '';
          serverBanned = Boolean(data.banned);
          serverBanReason = data.banReason || '';
          setClientIp(resolvedIp);
          setClientIpKey(resolvedIpKey);

          if (
            data.activeWarning &&
            !ownerMatch &&
            !dismissedWarningIdsRef.current.has(data.activeWarning.id)
          ) {
            setActiveWarning((prev) =>
              prev?.firestoreId
                ? prev
                : {
                    id: data.activeWarning!.id,
                    reason: data.activeWarning!.reason,
                    source:
                      data.activeWarning!.reasonCode === 'owner_warning'
                        ? 'owner'
                        : 'auto',
                  }
            );
          }
        }
      } catch {
        // Ignore transient network errors
      }

      if (cancelled) return;
      if (ownerMatch) {
        setBanInfo(null);
        setActiveWarning(null);
        return;
      }

      if (serverBanned) {
        setBanInfo({
          banned: true,
          reason: serverBanReason || t.security.defaultBanReason,
          ip: resolvedIp,
        });
        return;
      }

      if (resolvedIpKey) {
        try {
          const ipSnap = await getDoc(doc(db, 'bannedIps', resolvedIpKey));
          if (!cancelled && ipSnap.exists()) {
            const d = ipSnap.data();
            setBanInfo({
              banned: true,
              reason: String(d.reason || t.security.defaultBanReason),
              ip: String(d.ipAddress || resolvedIp),
            });
            return;
          }
        } catch {
          // Ignore single-doc read failure
        }
      }

      if (uid) {
        try {
          const uidSnap = await getDoc(doc(db, 'bannedAccounts', uid));
          if (!cancelled && uidSnap.exists()) {
            const d = uidSnap.data();
            setBanInfo({
              banned: true,
              reason: String(d.reason || t.security.defaultBanReason),
              ip: String(d.ipAddress || resolvedIp),
            });
            return;
          }
        } catch {
          // Ignore
        }
      }

      if (user?.emailVerified && email) {
        try {
          const emailSnap = await getDoc(doc(db, 'bannedAccountsByEmail', email));
          if (!cancelled && emailSnap.exists()) {
            const d = emailSnap.data();
            setBanInfo({
              banned: true,
              reason: String(d.reason || t.security.defaultBanReason),
              ip: String(d.ipAddress || resolvedIp),
            });
            return;
          }
        } catch {
          // Ignore
        }
      }

      if (!cancelled) {
        setBanInfo(null);
      }
    };

    void checkSessionAndBans();

    const ownerMatch = Boolean(
      user?.emailVerified &&
        (user?.email?.toLowerCase() ?? '') === ADMIN_BOOTSTRAP_EMAIL
    );
    const intervalId = ownerMatch
      ? null
      : window.setInterval(() => {
          void checkSessionAndBans();
        }, 8000);
    const handleFocus = () => {
      if (!ownerMatch) {
        void checkSessionAndBans();
      }
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      cancelled = true;
      if (intervalId !== null) window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, t.security.defaultBanReason]);

  // Listen for live owner-issued warnings for signed-in customer (UID & verified email)
  useEffect(() => {
    if (!user || isOwner) {
      return;
    }

    const uidMap = new Map<
      string,
      { id: string; reason: string; source: 'owner' | 'auto'; acknowledged: boolean; createdAtMs: number }
    >();
    const emailMap = new Map<
      string,
      { id: string; reason: string; source: 'owner' | 'auto'; acknowledged: boolean; createdAtMs: number }
    >();

    const syncMerged = () => {
      const merged = new Map([...uidMap, ...emailMap]);
      const unacked = Array.from(merged.values())
        .filter((w) => !w.acknowledged && !dismissedWarningIdsRef.current.has(w.id))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);

      if (unacked.length > 0) {
        setActiveWarning({
          id: unacked[0].id,
          reason: unacked[0].reason,
          source: unacked[0].source,
          firestoreId: unacked[0].id,
        });
      }
    };

    const unsubUid = onSnapshot(
      query(
        collection(db, 'customerWarnings'),
        where('customerUid', '==', user.uid),
        limit(20)
      ),
      (snap) => {
        uidMap.clear();
        for (const dSnap of snap.docs) {
          const d = dSnap.data();
          uidMap.set(dSnap.id, {
            id: dSnap.id,
            reason: String(d.reason ?? ''),
            source: d.source === 'auto' ? 'auto' : 'owner',
            acknowledged: Boolean(d.acknowledged ?? false),
            createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : 0,
          });
        }
        syncMerged();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customerWarnings');
      }
    );

    const lowerEmail = user.emailVerified && user.email ? user.email.toLowerCase() : '';
    const unsubEmail = lowerEmail
      ? onSnapshot(
          query(
            collection(db, 'customerWarnings'),
            where('customerEmail', '==', lowerEmail),
            limit(20)
          ),
          (snap) => {
            emailMap.clear();
            for (const dSnap of snap.docs) {
              const d = dSnap.data();
              emailMap.set(dSnap.id, {
                id: dSnap.id,
                reason: String(d.reason ?? ''),
                source: d.source === 'auto' ? 'auto' : 'owner',
                acknowledged: Boolean(d.acknowledged ?? false),
                createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : 0,
              });
            }
            syncMerged();
          },
          () => {
            // Ignore secondary email listener failure
          }
        )
      : undefined;

    return () => {
      unsubUid();
      if (unsubEmail) unsubEmail();
    };
  }, [user, isOwner]);

  useEffect(() => {
    const q = query(
      collection(db, 'cakes'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Cake[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            slug: String(d.slug ?? docSnap.id),
            category: (d.category as CakeCategory) || 'signature',
            priceUzs: Number(d.priceUzs ?? 250000),
            weightGrams: Number(d.weightGrams ?? 1500),
            imageUrl: String(d.imageUrl ?? STARTER_CAKES[0].imageUrl),
            available: Boolean(d.available ?? true),
            titleEn: String(d.titleEn ?? ''),
            titleRu: String(d.titleRu ?? ''),
            titleUz: String(d.titleUz ?? ''),
            descEn: String(d.descEn ?? ''),
            descRu: String(d.descRu ?? ''),
            descUz: String(d.descUz ?? ''),
            isLocalStarter: false,
          };
        });
        setFirestoreCakes(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'cakes');
      }
    );

    return () => unsub();
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, 'recentDeliveries'),
      orderBy('createdAt', 'desc'),
      limit(12)
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: RecentDelivery[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            customerInitial: String(d.customerInitial ?? ''),
            cakeSummary: String(d.cakeSummary ?? ''),
            district: String(d.district ?? ''),
            fulfillmentType:
              (d.fulfillmentType as FulfillmentType) || 'uzum_tezkor',
            paymentMethod: (d.paymentMethod as PaymentMethod) || 'cash',
            deliveredDate: String(d.deliveredDate ?? ''),
          };
        });
        setRecentDeliveries(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'recentDeliveries');
      }
    );

    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'storeSettings', 'general'),
      (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          setDeliveryEnabled(Boolean(d.deliveryEnabled ?? true));
        } else {
          setDeliveryEnabled(true);
        }
      },
      () => {
        // Default to active delivery if settings cannot be read
      }
    );

    return () => unsub();
  }, []);

  const displayedCakes = firestoreCakes.length > 0 ? firestoreCakes : STARTER_CAKES;

  const filteredCakes = useMemo(() => {
    if (categoryFilter === 'all') return displayedCakes;
    return displayedCakes.filter((c) => c.category === categoryFilter);
  }, [displayedCakes, categoryFilter]);

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (cake: Cake, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.cake.id === cake.id);
      if (existing) {
        return prev.map((i) =>
          i.cake.id === cake.id
            ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { cake, quantity }];
    });
    setAddedCakeId(cake.id);
    setTimeout(() => {
      setAddedCakeId((curr) => (curr === cake.id ? null : curr));
    }, 1200);
  };

  const handleUpdateQty = (cakeId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.cake.id === cakeId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (cakeId: string) => {
    setCart((prev) => prev.filter((i) => i.cake.id !== cakeId));
  };

  const handleNavigate = (
    page: 'store' | 'login' | 'admin' | 'orders',
    sectionId?: string
  ) => {
    setActivePage(page);
    if (page === 'store' && sectionId) {
      setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 30);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAcknowledgeWarning = async () => {
    const current = activeWarning;
    if (current?.id) {
      dismissedWarningIdsRef.current.add(current.id);
    }
    setActiveWarning(null);
    try {
      await fetch('/api/activity/ack-warning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user?.uid ?? '',
          email: user?.email?.toLowerCase() ?? '',
        }),
      });
    } catch {
      // Ignore
    }
    if (current?.firestoreId && user) {
      try {
        await updateDoc(doc(db, 'customerWarnings', current.firestoreId), {
          acknowledged: true,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `customerWarnings/${current.firestoreId}`
        );
      }
    }
  };

  const handleBehaviorWarning = (reason: string) => {
    setActiveWarning({
      id: `live-${Date.now()}`,
      reason,
      source: 'auto',
    });
  };

  const handleBannedDetected = (reason: string) => {
    setBanInfo({
      banned: true,
      reason: reason || t.security.defaultBanReason,
      ip: clientIp,
    });
    setBagOpen(false);
  };

  if (banInfo?.banned && !isOwner) {
    return (
      <ErrorBoundary>
        <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 py-12 text-slate-900">
          <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-700">
              <ShieldBan className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold text-slate-900">
              {t.security.bannedScreenTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t.security.bannedScreenSubtitle}
            </p>

            <div className="mt-5 space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-4 text-left text-xs">
              <div>
                <span className="font-semibold text-slate-700">
                  {t.security.bannedReasonLabel}:{' '}
                </span>
                <span className="text-slate-600">{banInfo.reason}</span>
              </div>
              {banInfo.ip && (
                <div>
                  <span className="font-semibold text-slate-700">
                    {t.security.bannedIpLabel}:{' '}
                  </span>
                  <span className="font-mono text-slate-700">{banInfo.ip}</span>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {(['uz', 'ru', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase ${
                    lang === code
                      ? 'bg-slate-900 text-white'
                      : 'border border-stone-200 text-slate-600 hover:bg-stone-50'
                  }`}
                >
                  {code}
                </button>
              ))}
              {user && (
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t.login.signOutBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div id="top" className="min-h-screen bg-stone-50 text-slate-900">
        <StoreHeader
          lang={lang}
          onChangeLang={setLang}
          t={t}
          bagCount={bagCount}
          onOpenBag={() => setBagOpen(true)}
          activePage={activePage}
          isAdmin={isAdmin}
          onNavigate={handleNavigate}
        />

        {activeWarning && (
          <>
            <div
              role="alert"
              className="border-b border-amber-300 bg-amber-50 px-4 py-3 sm:px-8"
            >
              <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5 text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div className="text-xs sm:text-sm">
                    <span className="font-semibold">
                      {t.security.warningBannerTitle}:{' '}
                    </span>
                    <span>{activeWarning.reason}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleAcknowledgeWarning()}
                  className="shrink-0 rounded-lg border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                >
                  {t.security.warningAcknowledgeBtn}
                </button>
              </div>
            </div>

            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="customer-warning-title"
              className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
            >
              <div className="w-full max-w-md rounded-2xl border-2 border-amber-400 bg-white p-6 shadow-2xl">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                      {activeWarning.source === 'owner'
                        ? t.security.warningSourceOwner
                        : t.security.warningSourceAuto}
                    </div>
                    <h2
                      id="customer-warning-title"
                      className="mt-0.5 font-display text-2xl font-semibold text-slate-900"
                    >
                      {t.security.warningBannerTitle}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {t.security.warningModalSubtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium leading-relaxed text-amber-950">
                  {activeWarning.reason}
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => void handleAcknowledgeWarning()}
                    className="w-full rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-800 sm:w-auto"
                  >
                    {t.security.warningAcknowledgeBtn}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {activePage === 'login' && (
          <LoginScreen
            lang={lang}
            t={t}
            user={user}
            isAdmin={isAdmin}
            isOwner={isOwner}
            userProfile={userProfile}
            clientIp={clientIp}
            clientIpKey={clientIpKey}
            onProfileSaved={(p) => setUserProfile(p)}
            onBehaviorWarning={handleBehaviorWarning}
            onBannedDetected={handleBannedDetected}
            onBackToStore={() => handleNavigate('store', 'top')}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {activePage === 'orders' && (
          <CustomerOrdersPanel
            lang={lang}
            t={t}
            user={user}
            clientIp={clientIp}
            onBehaviorWarning={handleBehaviorWarning}
            onBannedDetected={handleBannedDetected}
            onBackToStore={() => handleNavigate('store', 'top')}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboard
            lang={lang}
            t={t}
            user={user}
            isAdmin={isAdmin}
            isOwner={isOwner}
            cakes={displayedCakes}
            hasFirestoreCakes={firestoreCakes.length > 0}
            deliveryEnabled={deliveryEnabled}
            onBackToStore={() => handleNavigate('store', 'top')}
            onGoToLogin={() => handleNavigate('login')}
          />
        )}

        {activePage === 'store' && (
          <main>
            {/* Section 1: Editorial Storefront Hero + 3-column Store Info Strip */}
            <section className="border-b border-stone-200 bg-white px-4 py-10 sm:px-8 sm:py-14">
              <div className="mx-auto max-w-[1200px]">
                <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
                  <div className="flex flex-col justify-between lg:col-span-5">
                    <div>
                      <p className="font-mono text-xs font-medium text-blue-700">
                        {t.hero.locationLine}
                      </p>
                      <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 text-balance sm:text-5xl">
                        {t.hero.title}
                      </h1>
                      <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
                        {t.hero.subtitle}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <a
                        href="#catalog"
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate('store', 'catalog');
                        }}
                        className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                      >
                        {t.hero.browseCta}
                      </a>
                      <a
                        href="#pickup"
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate('store', 'pickup');
                        }}
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-stone-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-stone-50 whitespace-nowrap"
                      >
                        {t.hero.pickupCta}
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 lg:h-full">
                      {!heroImgFailed ? (
                        <img
                          src={HERO_BAKERY_IMAGE}
                          alt={t.hero.title}
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-8 text-center">
                          <span className="font-display text-3xl text-slate-700">
                            {t.brandName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Full-width 3-column operational strip below hero */}
                <div className="mt-10 grid grid-cols-1 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-stone-50/70 md:grid-cols-3 md:divide-x md:divide-y-0">
                  <div className="flex items-start gap-3 px-5 py-4">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <div className="text-xs text-slate-500">
                        {t.hero.pickupLabel}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-slate-900">
                        {t.hero.pickupValue}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 px-5 py-4">
                    <Truck
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        deliveryEnabled ? 'text-violet-700' : 'text-amber-700'
                      }`}
                    />
                    <div>
                      <div className="text-xs text-slate-500">
                        {t.hero.deliveryLabel}
                      </div>
                      <div
                        className={`mt-0.5 text-sm font-semibold ${
                          deliveryEnabled ? 'text-violet-800' : 'text-amber-800'
                        }`}
                      >
                        {deliveryEnabled
                          ? t.hero.deliveryValue
                          : t.hero.deliveryPausedValue}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 px-5 py-4">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <div className="text-xs text-slate-500">
                        {t.hero.hoursLabel}
                      </div>
                      <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
                        {t.hero.hoursValue}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Featured Cake Collection */}
            <section id="catalog" className="px-4 py-14 sm:px-8 sm:py-16">
              <div className="mx-auto max-w-[1200px]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                      {t.catalog.heading}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {t.catalog.subheading}
                    </p>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-1 rounded-lg border border-stone-200 bg-white p-1"
                    role="group"
                    aria-label="Cake categories"
                  >
                    {(
                      ['all', 'classic', 'signature', 'chocolate', 'fruit'] as const
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          categoryFilter === cat
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cat === 'all'
                          ? t.catalog.all
                          : t.catalog.categories[cat]}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredCakes.length === 0 ? (
                  <div className="mt-8 rounded-xl border border-stone-200 bg-white py-14 text-center text-sm text-slate-500">
                    {t.catalog.noCakes}
                  </div>
                ) : (
                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCakes.map((cake) => {
                      const title = getCakeTitle(cake, lang);
                      const desc = getCakeDesc(cake, lang);
                      const isAdded = addedCakeId === cake.id;

                      return (
                        <article
                          key={cake.id}
                          className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200 bg-white transition-transform duration-150 hover:-translate-y-0.5"
                        >
                          <div>
                            <button
                              type="button"
                              onClick={() => setSelectedCake(cake)}
                              className="block w-full overflow-hidden bg-stone-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                            >
                              <div className="aspect-[4/3] w-full overflow-hidden">
                                <img
                                  src={cake.imageUrl}
                                  alt={title}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                />
                              </div>
                            </button>

                            <div className="p-5">
                              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                                <span>
                                  {t.catalog.categories[cake.category]} ·{' '}
                                  <span className="tabular-nums">
                                    {formatWeight(cake.weightGrams, lang)}
                                  </span>
                                </span>
                                {!cake.available && (
                                  <span className="font-medium text-rose-600">
                                    {t.catalog.soldOut}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCake(cake)}
                                  className="text-left hover:text-blue-700"
                                >
                                  {title}
                                </button>
                              </h3>

                              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                                {desc}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 border-t border-stone-100 px-5 py-4">
                            <span className="font-mono text-[15px] font-semibold tabular-nums text-slate-900">
                              {formatUzs(cake.priceUzs, lang)}
                            </span>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedCake(cake)}
                                className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-stone-100 hover:text-slate-900 whitespace-nowrap"
                              >
                                {t.catalog.viewDetails}
                              </button>

                              <button
                                type="button"
                                disabled={!cake.available}
                                onClick={() => handleAddToBag(cake, 1)}
                                className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                                  isAdded
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-slate-900 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-slate-500'
                                }`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>
                                  {!cake.available
                                    ? t.catalog.soldOut
                                    : isAdded
                                    ? t.catalog.addedToBag
                                    : t.catalog.addToBag}
                                </span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Section 3: Delivery, Uzum Tezkor & Store Pickup */}
            <section
              id="pickup"
              className="border-t border-stone-200 bg-white px-4 py-14 sm:px-8 sm:py-16"
            >
              <div className="mx-auto max-w-[1200px]">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                    {t.pickupSection.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t.pickupSection.subtitle}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-6">
                    <h3 className="text-base font-semibold text-slate-900">
                      {t.pickupSection.step1Title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {t.pickupSection.step1Desc}
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-6">
                    <h3 className="text-base font-semibold text-slate-900">
                      {t.pickupSection.step2Title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {t.pickupSection.step2Desc}
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-6">
                    <h3 className="text-base font-semibold text-slate-900">
                      {t.pickupSection.step3Title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {t.pickupSection.step3Desc}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-stone-200 p-5">
                    <div className="text-xs font-medium text-slate-500">
                      {t.pickupSection.addressLabel}
                    </div>
                    <div className="mt-1 text-base font-semibold text-slate-900">
                      {t.pickupSection.addressValue}
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border p-5 ${
                      deliveryEnabled
                        ? 'border-violet-200 bg-violet-50/50'
                        : 'border-amber-200 bg-amber-50/60'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        deliveryEnabled ? 'text-violet-800' : 'text-amber-900'
                      }`}
                    >
                      {deliveryEnabled
                        ? t.pickupSection.deliveryNoticeTitle
                        : t.pickupSection.deliveryPausedTitle}
                    </div>
                    <p
                      className={`mt-1 text-sm ${
                        deliveryEnabled
                          ? 'text-violet-950/85'
                          : 'text-amber-950/85'
                      }`}
                    >
                      {deliveryEnabled
                        ? t.pickupSection.deliveryNoticeDesc
                        : t.pickupSection.deliveryPausedDesc}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: Public Recently Delivered Orders Feed (Zero-PII) */}
            <section
              id="deliveries"
              className="border-t border-stone-200 px-4 py-14 sm:px-8 sm:py-16"
            >
              <div className="mx-auto max-w-[1200px]">
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                    {t.deliveriesSection.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t.deliveriesSection.subtitle}
                  </p>
                </div>

                {recentDeliveries.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-stone-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
                    {t.deliveriesSection.emptyNote}
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {recentDeliveries.map((item) => (
                      <article
                        key={item.id}
                        className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{t.admin.statuses.delivered}</span>
                            </span>
                            <span className="font-mono tabular-nums">
                              {item.deliveredDate}
                            </span>
                          </div>
                          <h3 className="mt-2 text-sm font-semibold text-slate-900">
                            {item.cakeSummary}
                          </h3>
                        </div>

                        <div className="mt-4 border-t border-stone-100 pt-3 text-xs text-slate-600">
                          <div className="font-medium text-slate-800">
                            {item.customerInitial} · {item.district}
                          </div>
                          <div className="mt-1 text-slate-500">
                            {t.cart.fulfillmentShort[item.fulfillmentType]} ·{' '}
                            {t.deliveriesSection.paidWith}{' '}
                            {t.cart.paymentShort[item.paymentMethod]}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Section 5: Craftsmanship / Atelier Story */}
            <section
              id="atelier"
              className="border-t border-stone-200 bg-white px-4 py-14 sm:px-8 sm:py-16"
            >
              <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 text-balance sm:text-4xl">
                    {t.atelier.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {t.atelier.body1}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {t.atelier.body2}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-stone-50/50">
                    <div className="flex items-center justify-between px-5 py-4">
                      <span className="text-xs text-slate-500">
                        {t.atelier.stat1Label}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {t.atelier.stat1Value}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-5 py-4">
                      <span className="text-xs text-slate-500">
                        {t.atelier.stat2Label}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {t.atelier.stat2Value}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-5 py-4">
                      <span className="text-xs text-slate-500">
                        {t.atelier.stat3Label}
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-900">
                        {t.atelier.stat3Value}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </main>
        )}

        <footer className="border-t border-stone-200 bg-white px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-2 text-xs text-slate-500 sm:flex-row sm:items-center">
            <span className="font-medium text-slate-700">{t.footer.rights}</span>
            <span>{t.footer.city}</span>
          </div>
        </footer>

        <CakeDetailModal
          cake={selectedCake}
          lang={lang}
          t={t}
          onClose={() => setSelectedCake(null)}
          onAddToBag={handleAddToBag}
        />

        <CartCheckoutDrawer
          open={bagOpen}
          items={cart}
          lang={lang}
          t={t}
          userProfile={userProfile}
          clientIp={clientIp}
          clientIpKey={clientIpKey}
          deliveryEnabled={deliveryEnabled}
          onBehaviorWarning={handleBehaviorWarning}
          onBannedDetected={handleBannedDetected}
          onClose={() => setBagOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCart([])}
          onOpenMyOrders={() => {
            setBagOpen(false);
            handleNavigate('orders');
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
