import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  DISTRICT_OPTIONS,
  PASTDARGOM_VALUE,
} from '../data/starterCakes';
import { Translations } from '../i18n/translations';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  Language,
  UserProfile,
} from '../types/store';
import { CustomerOrdersPanel } from './CustomerOrdersPanel';

interface LoginScreenProps {
  lang: Language;
  t: Translations;
  user: User | null;
  isAdmin: boolean;
  isOwner: boolean;
  userProfile: UserProfile | null;
  clientIp: string;
  clientIpKey: string;
  onProfileSaved: (profile: UserProfile) => void;
  onBehaviorWarning: (reason: string) => void;
  onBannedDetected: (reason: string) => void;
  onBackToStore: () => void;
  onOpenAdmin: () => void;
}

export function LoginScreen({
  lang,
  t,
  user,
  isAdmin,
  isOwner,
  userProfile,
  clientIp,
  clientIpKey,
  onProfileSaved,
  onBehaviorWarning,
  onBannedDetected,
  onBackToStore,
  onOpenAdmin,
}: LoginScreenProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState(PASTDARGOM_VALUE);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name || user?.displayName || '');
      setPhone(userProfile.phone || '+998 ');
      setEmail(userProfile.email || user?.email || '');
      setDistrict(userProfile.district || PASTDARGOM_VALUE);
      setAddress(userProfile.address || '');
    } else if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, userProfile]);

  const getDistrictLabel = (d: (typeof DISTRICT_OPTIONS)[number]) => {
    if (lang === 'ru') return d.ru;
    if (lang === 'uz') return d.uz;
    return d.en;
  };

  const saveProfileToFirestore = async (
    uid: string,
    profileData: Omit<UserProfile, 'uid'>
  ) => {
    const existingSnap = await getDoc(doc(db, 'userProfiles', uid));
    const existingCreatedAt = existingSnap.exists()
      ? existingSnap.data().createdAt
      : null;

    await setDoc(doc(db, 'userProfiles', uid), {
      uid,
      name: profileData.name.slice(0, 80),
      phone: profileData.phone.slice(0, 24),
      email: profileData.email.slice(0, 120),
      district: profileData.district.slice(0, 60),
      address: profileData.address.slice(0, 200),
      phoneVerified: profileData.phoneVerified,
      emailVerified: profileData.emailVerified,
      lastIp: (profileData.lastIp ?? clientIp).slice(0, 64),
      lastIpKey: (profileData.lastIpKey ?? clientIpKey).slice(0, 80),
      createdAt: existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    onProfileSaved({
      uid,
      ...profileData,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice(false);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedEmail.length < 5) {
      setError(t.login.errFillInfo);
      return;
    }

    if (!/^\+998[0-9\s\-()]{7,18}$/.test(trimmedPhone)) {
      setError(t.login.errPhone);
      return;
    }

    setLoading(true);
    try {
      let currentUid = user?.uid;
      let verifiedEmail = user?.email ?? trimmedEmail;
      let nextEmailVerified = Boolean(user?.emailVerified);

      if (!user) {
        const result = await signInWithPopup(auth, googleProvider);
        currentUid = result.user.uid;
        verifiedEmail = result.user.email ?? trimmedEmail;
        setEmail(verifiedEmail);
        nextEmailVerified = Boolean(result.user.emailVerified);
      }

      if (currentUid) {
        let detectedIp = clientIp;
        let detectedIpKey = clientIpKey;
        try {
          const checkRes = await fetch('/api/activity/check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'login',
              uid: currentUid,
              email: verifiedEmail,
              name: trimmedName,
              phone: trimmedPhone,
              district,
            }),
          });
          const checkData = (await checkRes.json()) as {
            banned?: boolean;
            reason?: string;
            ip?: string;
            ipKey?: string;
            warning?: { reason: string } | null;
          };
          if (checkData.ip) detectedIp = checkData.ip;
          if (checkData.ipKey) detectedIpKey = checkData.ipKey;
          if (checkRes.status === 403 || checkData.banned) {
            const banReason = checkData.reason || t.security.bannedScreenSubtitle;
            setError(banReason);
            onBannedDetected(banReason);
            setLoading(false);
            return;
          }
          if (checkData.warning?.reason) {
            onBehaviorWarning(checkData.warning.reason);
          }
        } catch {
          // Ignore network error during non-blocking check
        }

        await saveProfileToFirestore(currentUid, {
          name: trimmedName,
          phone: trimmedPhone,
          email: verifiedEmail,
          district,
          address: address.trim(),
          phoneVerified: false,
          emailVerified: nextEmailVerified,
          lastIp: detectedIp,
          lastIpKey: detectedIpKey,
        });
        setSavedNotice(true);
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'userProfiles');
      } catch {
        setError(
          err instanceof Error ? err.message : 'Could not complete login.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSavedNotice(false);
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
      <button
        type="button"
        onClick={onBackToStore}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t.login.backToStore}</span>
      </button>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-900">
              <UserCheck className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold text-slate-900">
              {t.login.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t.login.subtitle}
            </p>
          </div>
        </div>

        {user && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs">
            <div>
              <div className="text-slate-500">{t.login.signedInAccount}</div>
              <div className="mt-0.5 font-mono font-semibold text-slate-900">
                {user.email}
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-stone-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.login.signOutBtn}</span>
            </button>
          </div>
        )}

        {user && isAdmin && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
              <div>
                <div className="text-sm font-semibold text-blue-950">
                  {t.login.adminMatchedNotice}
                </div>
                <div className="text-xs text-blue-800">
                  {isOwner ? t.admin.ownerBadge : t.admin.adminRoleBadge}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
            >
              {t.login.openAdminPanelBtn}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          {savedNotice && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{t.login.profileSaved}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="login-name"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.login.nameLabel}
              </label>
              <input
                id="login-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.login.namePlaceholder}
                className="h-10 w-full rounded-lg border border-stone-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-phone"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.login.phoneLabel}
              </label>
              <input
                id="login-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.login.phonePlaceholder}
                className="h-10 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              {t.login.emailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.login.emailPlaceholder}
              className="h-10 w-full rounded-lg border border-stone-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="login-district"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.login.districtLabel}
              </label>
              <select
                id="login-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                {DISTRICT_OPTIONS.map((d) => (
                  <option key={d.id} value={d.value}>
                    {getDistrictLabel(d)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="login-address"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.login.addressLabel}
              </label>
              <input
                id="login-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t.login.addressPlaceholder}
                className="h-10 w-full rounded-lg border border-stone-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {loading
              ? t.login.savingProfile
              : user
              ? t.login.saveProfileBtn
              : t.login.continueGoogleBtn}
          </button>
        </form>
      </div>

      {/* Signed-in user's live delivery status & cancellation tracker */}
      {user && (
        <CustomerOrdersPanel
          lang={lang}
          t={t}
          user={user}
          clientIp={clientIp}
          embedded
          onBehaviorWarning={onBehaviorWarning}
          onBannedDetected={onBannedDetected}
        />
      )}
    </main>
  );
}
