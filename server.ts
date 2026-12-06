import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const OWNER_EMAIL = 'shoxruzzaripov2@gmail.com';

const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(
  fs.readFileSync(firebaseConfigPath, 'utf8')
) as { projectId: string };
const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

interface CachedCerts {
  certs: Record<string, string>;
  expiresAt: number;
}

let cachedCerts: CachedCerts | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && now < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }

  const res = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!res.ok) {
    throw new Error('Failed to fetch auth verification certificates');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const certs = (await res.json()) as Record<string, string>;

  cachedCerts = {
    certs,
    expiresAt: now + Math.max(60, maxAgeSec) * 1000,
  };
  return certs;
}

function base64UrlToBuffer(str: string): Buffer {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

async function verifyOwnerToken(req: Request): Promise<{ email: string; uid: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(base64UrlToBuffer(parts[0]).toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(base64UrlToBuffer(parts[1]).toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      email?: string;
      email_verified?: boolean;
      exp?: number;
      iat?: number;
    };

    if (header.alg !== 'RS256' || !header.kid) return null;
    const certs = await getFirebasePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    const signatureValid = verifier.verify(cert, base64UrlToBuffer(parts[2]));
    if (!signatureValid) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== FIREBASE_PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
      return null;
    }
    if (!payload.sub || typeof payload.sub !== 'string') return null;
    if (!payload.exp || payload.exp <= nowSec) return null;
    if (!payload.iat || payload.iat > nowSec + 300) return null;
    if (payload.email_verified !== true) return null;
    if (!payload.email || payload.email.toLowerCase() !== OWNER_EMAIL) {
      return null;
    }

    return { email: payload.email.toLowerCase(), uid: payload.sub };
  } catch {
    return null;
  }
}

function normalizeIpCandidate(raw: string): string {
  let ip = raw.trim().replace(/^["[]+|["\]]+$/g, '');
  if (!ip) return '';
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  if (ip === '::1') {
    return '127.0.0.1';
  }
  // Strip IPv4 :port if proxy attached port
  const ipv4PortMatch = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(ip);
  if (ipv4PortMatch) {
    ip = ipv4PortMatch[1];
  }
  return ip.slice(0, 64);
}

function isPrivateOrLoopbackIp(ip: string): boolean {
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip) ||
    ip.startsWith('fc') ||
    ip.startsWith('fd')
  );
}

function getClientIp(req: Request): string {
  const candidates: string[] = [];

  const singleHeaders = [
    'cf-connecting-ip',
    'true-client-ip',
    'x-real-ip',
    'x-client-ip',
  ];
  for (const h of singleHeaders) {
    const val = req.headers[h];
    if (typeof val === 'string' && val.trim()) {
      const normalized = normalizeIpCandidate(val.split(',')[0]);
      if (normalized) candidates.push(normalized);
    }
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    for (const part of forwardedFor.split(',')) {
      const normalized = normalizeIpCandidate(part);
      if (normalized) candidates.push(normalized);
    }
  } else if (Array.isArray(forwardedFor)) {
    for (const entry of forwardedFor) {
      for (const part of String(entry).split(',')) {
        const normalized = normalizeIpCandidate(part);
        if (normalized) candidates.push(normalized);
      }
    }
  }

  const rfcForwarded = req.headers['forwarded'];
  if (typeof rfcForwarded === 'string' && rfcForwarded.trim()) {
    const matches = rfcForwarded.matchAll(/for=([^;,\s]+)/gi);
    for (const m of matches) {
      const normalized = normalizeIpCandidate(m[1]);
      if (normalized) candidates.push(normalized);
    }
  }

  const socketIp = normalizeIpCandidate(req.ip || req.socket.remoteAddress || '');
  if (socketIp) candidates.push(socketIp);

  const publicIp = candidates.find((c) => !isPrivateOrLoopbackIp(c));
  return publicIp || candidates[0] || '127.0.0.1';
}

function toIpKey(ip: string): string {
  const cleaned = ip.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_');
  return `ip_${cleaned}`.slice(0, 80);
}

interface IpActivityWindow {
  windowStart: number;
  timestamps: number[];
  phones: Set<string>;
  names: Set<string>;
  districts: Set<string>;
  emails: Set<string>;
}

interface ServerWarningItem {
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

interface ServerIpBanItem {
  ipKey: string;
  ipAddress: string;
  reason: string;
  createdAtMs: number;
}

interface DetectedSessionEntry {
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

const ipActivityMap = new Map<string, IpActivityWindow>();
const activeIpWarnings = new Map<string, ServerWarningItem>();
const activeUidWarnings = new Map<string, ServerWarningItem>();
const activeEmailWarnings = new Map<string, ServerWarningItem>();
const behaviorAlerts: ServerWarningItem[] = [];
const detectedSessions = new Map<string, DetectedSessionEntry>();

const bannedIps = new Map<string, ServerIpBanItem>();
const bannedUids = new Set<string>();
const bannedEmails = new Set<string>();

function upsertDetectedSession(params: {
  ipAddress: string;
  ipKey: string;
  customerUid?: string;
  customerEmail?: string;
  customerName?: string;
  phone?: string;
  district?: string;
  lastAction: string;
}) {
  if (params.customerEmail?.toLowerCase() === OWNER_EMAIL) return;
  const existing = detectedSessions.get(params.ipKey);
  const now = Date.now();
  const next: DetectedSessionEntry = {
    ipAddress: params.ipAddress,
    ipKey: params.ipKey,
    customerUid: params.customerUid || existing?.customerUid || '',
    customerEmail: params.customerEmail || existing?.customerEmail || '',
    customerName: params.customerName || existing?.customerName || '',
    phone: params.phone || existing?.phone || '',
    district: params.district || existing?.district || '',
    lastAction: params.lastAction,
    requestCount: (existing?.requestCount ?? 0) + 1,
    lastSeenMs: now,
  };
  detectedSessions.set(params.ipKey, next);
  if (detectedSessions.size > 150) {
    const oldest = Array.from(detectedSessions.entries()).sort(
      (a, b) => a[1].lastSeenMs - b[1].lastSeenMs
    )[0];
    if (oldest) detectedSessions.delete(oldest[0]);
  }
}

function setActiveWarningTargets(warning: ServerWarningItem) {
  if (warning.ipKey) {
    activeIpWarnings.set(warning.ipKey, warning);
  }
  if (warning.customerUid) {
    activeUidWarnings.set(warning.customerUid, warning);
  }
  if (warning.customerEmail && warning.customerEmail !== OWNER_EMAIL) {
    activeEmailWarnings.set(warning.customerEmail.toLowerCase(), warning);
  }
}

function recordBehaviorAlert(alert: ServerWarningItem) {
  setActiveWarningTargets(alert);
  behaviorAlerts.unshift(alert);
  if (behaviorAlerts.length > 200) {
    behaviorAlerts.length = 200;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/session/status', (req, res) => {
    const ip = getClientIp(req);
    const ipKey = toIpKey(ip);
    const uid = typeof req.query.uid === 'string' ? req.query.uid.trim().slice(0, 128) : '';
    const email =
      typeof req.query.email === 'string'
        ? req.query.email.trim().toLowerCase().slice(0, 120)
        : '';

    upsertDetectedSession({
      ipAddress: ip,
      ipKey,
      customerUid: uid,
      customerEmail: email,
      lastAction: 'visit',
    });

    const ipBan = bannedIps.get(ipKey);
    const accountBanned =
      (email !== OWNER_EMAIL && Boolean(uid) && bannedUids.has(uid)) ||
      (email !== OWNER_EMAIL && Boolean(email) && bannedEmails.has(email));

    const warning =
      email === OWNER_EMAIL
        ? null
        : activeIpWarnings.get(ipKey) ||
          (uid ? activeUidWarnings.get(uid) : undefined) ||
          (email ? activeEmailWarnings.get(email) : undefined) ||
          null;

    res.json({
      ip,
      ipKey,
      banned: Boolean(ipBan || accountBanned),
      banReason: ipBan?.reason || (accountBanned ? 'Account suspended by store owner.' : ''),
      activeWarning: warning,
    });
  });

  app.post('/api/activity/ack-warning', (req, res) => {
    const ip = getClientIp(req);
    const ipKey = toIpKey(ip);
    const body = (req.body || {}) as {
      uid?: unknown;
      email?: unknown;
    };
    const uid = typeof body.uid === 'string' ? body.uid.trim().slice(0, 128) : '';
    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase().slice(0, 120)
        : '';

    activeIpWarnings.delete(ipKey);
    if (uid) activeUidWarnings.delete(uid);
    if (email) activeEmailWarnings.delete(email);
    res.json({ ok: true });
  });

  app.post('/api/activity/check', (req, res) => {
    const ip = getClientIp(req);
    const ipKey = toIpKey(ip);
    const body = req.body as {
      action?: unknown;
      uid?: unknown;
      email?: unknown;
      name?: unknown;
      phone?: unknown;
      district?: unknown;
      quantity?: unknown;
    };

    const action =
      typeof body.action === 'string' ? body.action.trim().slice(0, 30) : 'activity';
    const uid = typeof body.uid === 'string' ? body.uid.trim().slice(0, 128) : '';
    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase().slice(0, 120)
        : '';
    const name =
      typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const phone =
      typeof body.phone === 'string'
        ? body.phone.replace(/[\s\-()]/g, '').slice(0, 24)
        : '';
    const district =
      typeof body.district === 'string' ? body.district.trim().slice(0, 60) : '';
    const quantity =
      typeof body.quantity === 'number' && Number.isFinite(body.quantity)
        ? body.quantity
        : 0;

    if (email === OWNER_EMAIL) {
      return res.json({ allowed: true, ip, ipKey, warning: null });
    }

    upsertDetectedSession({
      ipAddress: ip,
      ipKey,
      customerUid: uid,
      customerEmail: email,
      customerName: name,
      phone,
      district,
      lastAction: action,
    });

    const ipBan = bannedIps.get(ipKey);
    const accountBanned =
      (Boolean(uid) && bannedUids.has(uid)) ||
      (Boolean(email) && bannedEmails.has(email));

    if (ipBan || accountBanned) {
      return res.status(403).json({
        allowed: false,
        banned: true,
        ip,
        ipKey,
        reason:
          ipBan?.reason ||
          'Your account or IP has been banned by the store owner.',
      });
    }

    const now = Date.now();
    let win = ipActivityMap.get(ipKey);
    if (!win || now - win.windowStart > 10 * 60_000) {
      win = {
        windowStart: now,
        timestamps: [],
        phones: new Set(),
        names: new Set(),
        districts: new Set(),
        emails: new Set(),
      };
      ipActivityMap.set(ipKey, win);
    }

    win.timestamps = win.timestamps.filter((ts) => now - ts <= 90_000);
    win.timestamps.push(now);
    if (phone.length >= 9) win.phones.add(phone);
    if (name.length >= 2) win.names.add(name.toLowerCase());
    if (district.length >= 2) win.districts.add(district);
    if (email.length >= 5) win.emails.add(email);

    let reasonCode = '';
    let reason = '';

    if (quantity >= 12) {
      reasonCode = 'unusual_quantity';
      reason = 'Unusually large cake quantity submitted suddenly.';
    } else if (win.timestamps.length >= 3) {
      reasonCode = 'rapid_burst';
      reason = 'Rapid repeated requests detected within a short time.';
    } else if (win.phones.size >= 2 || win.names.size >= 3) {
      reasonCode = 'identity_switch';
      reason =
        'Sudden change in customer phone number or name from the same IP address.';
    } else if (win.districts.size >= 3) {
      reasonCode = 'district_hopping';
      reason = 'Rapidly changing delivery districts from the same connection.';
    }

    if (reasonCode) {
      const warning: ServerWarningItem = {
        id: `warn-${now}-${Math.random().toString(36).slice(2, 6)}`,
        ipAddress: ip,
        ipKey,
        customerUid: uid,
        customerEmail: email,
        customerName: name,
        phone,
        reasonCode,
        reason,
        createdAtMs: now,
      };
      recordBehaviorAlert(warning);
      return res.json({ allowed: true, ip, ipKey, warning });
    }

    return res.json({ allowed: true, ip, ipKey, warning: null });
  });

  app.get('/api/owner/security', async (req, res) => {
    const owner = await verifyOwnerToken(req);
    if (!owner) {
      return res.status(403).json({ ok: false, error: 'Owner authorization required.' });
    }
    const sessions = Array.from(detectedSessions.values())
      .sort((a, b) => b.lastSeenMs - a.lastSeenMs)
      .slice(0, 100);
    res.json({
      ok: true,
      alerts: behaviorAlerts.slice(0, 100),
      bannedIps: Array.from(bannedIps.values()),
      sessions,
    });
  });

  app.post('/api/owner/warn', async (req, res) => {
    const owner = await verifyOwnerToken(req);
    if (!owner) {
      return res.status(403).json({ ok: false, error: 'Owner authorization required.' });
    }

    const body = (req.body || {}) as {
      id?: unknown;
      uid?: unknown;
      email?: unknown;
      ipAddress?: unknown;
      ipKey?: unknown;
      customerName?: unknown;
      reason?: unknown;
    };

    const uid = typeof body.uid === 'string' ? body.uid.trim().slice(0, 128) : '';
    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase().slice(0, 120)
        : '';
    const ipAddress =
      typeof body.ipAddress === 'string' ? body.ipAddress.trim().slice(0, 64) : '';
    const ipKeyRaw =
      typeof body.ipKey === 'string' ? body.ipKey.trim().slice(0, 80) : '';
    const resolvedIpKey = ipKeyRaw || (ipAddress ? toIpKey(ipAddress) : '');
    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 80) : '';
    const reason =
      typeof body.reason === 'string' && body.reason.trim().length >= 3
        ? body.reason.trim().slice(0, 300)
        : 'Warning from store owner: unusual activity detected.';

    if (email === OWNER_EMAIL) {
      return res.status(400).json({ ok: false, error: 'Cannot warn the store owner.' });
    }
    if (!uid && !email && !resolvedIpKey) {
      return res.status(400).json({ ok: false, error: 'Provide UID, email, or IP address.' });
    }

    const warnId =
      typeof body.id === 'string' && body.id.trim().length >= 2
        ? body.id.trim().slice(0, 80)
        : `owner-warn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const warning: ServerWarningItem = {
      id: warnId,
      ipAddress,
      ipKey: resolvedIpKey,
      customerUid: uid,
      customerEmail: email,
      customerName,
      phone: '',
      reasonCode: 'owner_warning',
      reason,
      createdAtMs: Date.now(),
    };

    setActiveWarningTargets(warning);
    return res.json({ ok: true, warning });
  });

  app.post('/api/owner/ban', async (req, res) => {
    const owner = await verifyOwnerToken(req);
    if (!owner) {
      return res.status(403).json({ ok: false, error: 'Owner authorization required.' });
    }

    const body = req.body as {
      uid?: unknown;
      email?: unknown;
      ipAddress?: unknown;
      ipKey?: unknown;
      reason?: unknown;
    };

    const uid = typeof body.uid === 'string' ? body.uid.trim().slice(0, 128) : '';
    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase().slice(0, 120)
        : '';
    const ipAddress =
      typeof body.ipAddress === 'string' ? body.ipAddress.trim().slice(0, 64) : '';
    const ipKeyRaw =
      typeof body.ipKey === 'string' ? body.ipKey.trim().slice(0, 80) : '';
    const reason =
      typeof body.reason === 'string' && body.reason.trim().length >= 2
        ? body.reason.trim().slice(0, 300)
        : 'Banned by store owner due to suspicious activity.';

    if (email === OWNER_EMAIL) {
      return res.status(400).json({ ok: false, error: 'Cannot ban the store owner.' });
    }

    if (uid) bannedUids.add(uid);
    if (email) bannedEmails.add(email);

    const resolvedIpKey = ipKeyRaw || (ipAddress ? toIpKey(ipAddress) : '');
    if (resolvedIpKey && ipAddress) {
      bannedIps.set(resolvedIpKey, {
        ipKey: resolvedIpKey,
        ipAddress,
        reason,
        createdAtMs: Date.now(),
      });
    }

    return res.json({ ok: true });
  });

  app.post('/api/owner/unban', async (req, res) => {
    const owner = await verifyOwnerToken(req);
    if (!owner) {
      return res.status(403).json({ ok: false, error: 'Owner authorization required.' });
    }

    const body = req.body as {
      uid?: unknown;
      email?: unknown;
      ipKey?: unknown;
    };

    const uid = typeof body.uid === 'string' ? body.uid.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const ipKey = typeof body.ipKey === 'string' ? body.ipKey.trim() : '';

    if (uid) bannedUids.delete(uid);
    if (email) bannedEmails.delete(email);
    if (ipKey) bannedIps.delete(ipKey);

    return res.json({ ok: true });
  });

  app.post('/api/owner/sync-bans', async (req, res) => {
    const owner = await verifyOwnerToken(req);
    if (!owner) {
      return res.status(403).json({ ok: false, error: 'Owner authorization required.' });
    }

    const body = req.body as {
      ips?: Array<{ ipKey?: string; ipAddress?: string; reason?: string }>;
      accounts?: Array<{ uid?: string; email?: string }>;
    };

    if (Array.isArray(body.ips)) {
      for (const entry of body.ips) {
        if (entry.ipKey && entry.ipAddress) {
          bannedIps.set(String(entry.ipKey).slice(0, 80), {
            ipKey: String(entry.ipKey).slice(0, 80),
            ipAddress: String(entry.ipAddress).slice(0, 64),
            reason: String(entry.reason || 'Banned by store owner.').slice(0, 300),
            createdAtMs: Date.now(),
          });
        }
      }
    }

    if (Array.isArray(body.accounts)) {
      for (const acc of body.accounts) {
        const cleanEmail = acc.email ? String(acc.email).trim().toLowerCase() : '';
        if (cleanEmail === OWNER_EMAIL) continue;
        if (acc.uid) bannedUids.add(String(acc.uid).slice(0, 128));
        if (cleanEmail) bannedEmails.add(cleanEmail.slice(0, 120));
      }
    }

    return res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
