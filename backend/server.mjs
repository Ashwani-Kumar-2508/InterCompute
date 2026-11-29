import crypto from 'node:crypto';
import express from 'express';
import cookieParser from 'cookie-parser';
import {
  generateId,
  getSessionSecret,
  hashPassword,
  readStore,
  verifyPassword,
  writeStore,
} from './store.mjs';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const SESSION_SECRET = getSessionSecret();
const COOKIE_NAME = 'intercompute_session';

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

function signSession(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function setAuthCookie(res, user, rememberMe) {
  const maxAgeMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const token = signSession({
    userId: user.id,
    role: user.role,
    exp: Date.now() + maxAgeMs,
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: maxAgeMs,
    path: '/',
  });
}

function sanitizeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    organization: user.organization || '',
    country: user.country || '',
    createdAt: user.createdAt,
  };
}

function requireAuth(req, res, next) {
  const session = verifySession(req.cookies?.[COOKIE_NAME]);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    return res.status(401).json({ error: 'Session no longer valid. Please sign in again.' });
  }
  req.user = user;
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: `This action requires a ${role} account.` });
    }
    next();
  };
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function computeOnlineState(device) {
  if (device.availabilityStatus === 'disconnected') return false;
  if (!device.lastHeartbeat) return Boolean(device.declared?.connectedReady && device.verificationStatus === 'server_validated');
  const ageMs = Date.now() - new Date(device.lastHeartbeat).getTime();
  return ageMs < 60_000;
}

function sanitizePublicDevice(device, ownerCountry) {
  const specs = device.detected || device.declared;
  const isVerified = device.verificationStatus === 'server_validated' || device.verificationStatus === 'hardware_verified';
  const online = computeOnlineState(device);
  return {
    id: device.id,
    displayName: device.deviceName,
    deviceType: device.deviceType,
    os: specs.os,
    architecture: specs.architecture,
    cpuModel: specs.cpuModel,
    cpuCores: Number(specs.cpuCores) || 0,
    cpuThreads: Number(specs.cpuThreads) || 0,
    ramTotalGb: Number(specs.ramTotalGb) || 0,
    ramAvailableGb: Number(specs.ramAvailableGb) || 0,
    storageTotalGb: Number(specs.storageTotalGb) || 0,
    storageAvailableGb: Number(specs.storageAvailableGb) || 0,
    gpuModel: specs.gpuModel || 'None',
    gpuVramGb: Number(specs.gpuVramGb) || 0,
    networkUploadMbps: Number(specs.networkUploadMbps) || 0,
    networkDownloadMbps: Number(specs.networkDownloadMbps) || 0,
    availabilityStatus: device.availabilityStatus,
    online,
    verificationStatus: device.verificationStatus,
    hasVerifiedSpecs: isVerified,
    region: device.consent?.shareRegion ? (ownerCountry || 'Shared Region') : null,
    lastHeartbeat: device.lastHeartbeat || null,
  };
}

// Health & implementation capability manifest
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'intercompute-api',
    timestamp: new Date().toISOString(),
    capabilities: {
      authCookies: true,
      deviceRegistration: true,
      workerAgentVerification: true,
      jobTracking: true,
      sandboxedExecution: false,
      tpmRemoteAttestation: false,
      hardwareThermalSensors: false,
      liveBillingSettlement: false,
    },
  });
});

// Auth endpoints
app.get('/api/auth/me', (req, res) => {
  const session = verifySession(req.cookies?.[COOKIE_NAME]);
  if (!session) {
    return res.json({ user: null });
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    return res.json({ user: null });
  }
  return res.json({ user: sanitizeUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password, rememberMe } = req.body || {};
  const fieldErrors = {};
  if (!isValidEmail(email)) fieldErrors.email = 'Enter a valid email address.';
  if (!password || typeof password !== 'string') fieldErrors.password = 'Enter your password.';
  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', fieldErrors });
  }

  const store = readStore();
  const normalizedEmail = email.trim().toLowerCase();
  const user = store.users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  setAuthCookie(res, user, Boolean(rememberMe));
  return res.json({ user: sanitizeUser(user) });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  return res.json({ ok: true });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({
      error: 'Enter a valid email address.',
      fieldErrors: { email: 'Enter a valid email address.' },
    });
  }
  return res.status(501).json({
    error:
      'Password reset emails require an outbound SMTP service, which is not configured in this local environment.',
    missingDependency: 'SMTP / transactional email provider',
  });
});

app.post('/api/auth/register/customer', (req, res) => {
  const { fullName, email, password, confirmPassword, organization, acceptedTerms } = req.body || {};
  const fieldErrors = {};

  if (!fullName || String(fullName).trim().length < 2) {
    fieldErrors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!isValidEmail(email)) {
    fieldErrors.email = 'Enter a valid email address.';
  }
  if (!password || String(password).length < 8) {
    fieldErrors.password = 'Password must be at least 8 characters.';
  }
  if (password !== confirmPassword) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
  }
  if (!acceptedTerms) {
    fieldErrors.acceptedTerms = 'You must accept the terms and privacy notice.';
  }
  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please correct the form errors.', fieldErrors });
  }

  const store = readStore();
  const normalizedEmail = email.trim().toLowerCase();
  if (store.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({
      error: 'An account with this email already exists.',
      fieldErrors: { email: 'Email is already registered.' },
    });
  }

  const user = {
    id: generateId('usr'),
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    role: 'customer',
    organization: organization ? String(organization).trim() : '',
    createdAt: new Date().toISOString(),
  };

  store.users.push(user);
  writeStore(store);
  setAuthCookie(res, user, true);

  return res.status(201).json({ user: sanitizeUser(user) });
});

app.post('/api/auth/register/provider', (req, res) => {
  const { fullName, email, password, country, acceptedTerms } = req.body || {};
  const fieldErrors = {};

  if (!fullName || String(fullName).trim().length < 2) {
    fieldErrors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!isValidEmail(email)) {
    fieldErrors.email = 'Enter a valid email address.';
  }
  if (!password || String(password).length < 8) {
    fieldErrors.password = 'Password must be at least 8 characters.';
  }
  if (!country || String(country).trim().length < 2) {
    fieldErrors.country = 'Enter your country or region.';
  }
  if (!acceptedTerms) {
    fieldErrors.acceptedTerms = 'You must accept the terms and provider notice.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please correct the form errors.', fieldErrors });
  }

  const store = readStore();
  const normalizedEmail = email.trim().toLowerCase();
  if (store.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({
      error: 'An account with this email already exists.',
      fieldErrors: { email: 'Email is already registered.' },
    });
  }

  const user = {
    id: generateId('usr'),
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    role: 'provider',
    country: String(country).trim(),
    createdAt: new Date().toISOString(),
  };

  store.users.push(user);
  writeStore(store);
  setAuthCookie(res, user, true);

  return res.status(201).json({ user: sanitizeUser(user) });
});

app.patch('/api/account/profile', requireAuth, (req, res) => {
  const { fullName, organization, country } = req.body || {};
  if (!fullName || String(fullName).trim().length < 2) {
    return res.status(400).json({
      error: 'Full name must be at least 2 characters.',
      fieldErrors: { fullName: 'Full name must be at least 2 characters.' },
    });
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === req.user.id);
  user.fullName = String(fullName).trim();
  if (user.role === 'customer') {
    user.organization = organization ? String(organization).trim() : '';
  } else {
    user.country = country ? String(country).trim() : user.country;
  }
  writeStore(store);
  return res.json({ user: sanitizeUser(user) });
});

// Public Network Exploration Endpoints (strictly consented + privacy-filtered)
app.get('/api/network/summary', (_req, res) => {
  const store = readStore();
  const publicDevices = store.devices.filter((d) => d.consent?.sharePublicly);
  const usersById = new Map(store.users.map((u) => [u.id, u]));
  const sanitized = publicDevices.map((d) => sanitizePublicDevice(d, usersById.get(d.userId)?.country));

  const onlineDevices = sanitized.filter((d) => d.online);
  const availableCpuCores = onlineDevices.reduce((sum, d) => sum + d.cpuCores, 0);
  const availableRamGb = onlineDevices.reduce((sum, d) => sum + d.ramAvailableGb, 0);
  const gpuNodes = sanitized.filter((d) => d.gpuModel && d.gpuModel !== 'None').length;
  const verifiedNodes = sanitized.filter((d) => d.hasVerifiedSpecs).length;

  res.json({
    dataSource: 'live_backend',
    totalRegisteredNodes: sanitized.length,
    onlineNodes: onlineDevices.length,
    verifiedNodes,
    availableCpuCores,
    availableRamGb: Number(availableRamGb.toFixed(1)),
    gpuNodes,
    activeJobs: store.jobs.filter((j) => ['queued', 'scheduled', 'running'].includes(j.status)).length,
  });
});

app.get('/api/network/nodes', (req, res) => {
  const store = readStore();
  const usersById = new Map(store.users.map((u) => [u.id, u]));
  let nodes = store.devices
    .filter((d) => d.consent?.sharePublicly)
    .map((d) => sanitizePublicDevice(d, usersById.get(d.userId)?.country));

  const { minCores, minRam, gpuOnly, os, onlineOnly, verification } = req.query;
  if (minCores) nodes = nodes.filter((n) => n.cpuCores >= Number(minCores));
  if (minRam) nodes = nodes.filter((n) => n.ramAvailableGb >= Number(minRam));
  if (gpuOnly === 'true') nodes = nodes.filter((n) => n.gpuModel && n.gpuModel !== 'None');
  if (os && os !== 'all') nodes = nodes.filter((n) => n.os.toLowerCase().includes(String(os).toLowerCase()));
  if (onlineOnly === 'true') nodes = nodes.filter((n) => n.online);
  if (verification && verification !== 'all') {
    nodes = nodes.filter((n) => n.verificationStatus === verification);
  }

  res.json({ dataSource: 'live_backend', nodes });
});

// Provider Device & Verification Endpoints
function validateDeclaredDevice(body) {
  const fieldErrors = {};
  const deviceName = String(body.deviceName || '').trim();
  const deviceType = String(body.deviceType || '').trim();
  const osName = String(body.os || '').trim();
  const architecture = String(body.architecture || '').trim();
  const cpuModel = String(body.cpuModel || '').trim();
  const cpuCores = Number(body.cpuCores);
  const cpuThreads = Number(body.cpuThreads);
  const ramTotalGb = Number(body.ramTotalGb);
  const ramAvailableGb = Number(body.ramAvailableGb);
  const storageTotalGb = Number(body.storageTotalGb);
  const storageAvailableGb = Number(body.storageAvailableGb);
  const networkUploadMbps = Number(body.networkUploadMbps);
  const networkDownloadMbps = Number(body.networkDownloadMbps);

  if (deviceName.length < 2) fieldErrors.deviceName = 'Enter a device name (min 2 chars).';
  if (!['Laptop', 'Desktop', 'Raspberry Pi', 'Other'].includes(deviceType)) {
    fieldErrors.deviceType = 'Select a valid device type.';
  }
  if (!osName) fieldErrors.os = 'Operating system is required.';
  if (!architecture) fieldErrors.architecture = 'Architecture is required.';
  if (!cpuModel) fieldErrors.cpuModel = 'CPU model is required.';
  if (!Number.isFinite(cpuCores) || cpuCores < 1 || cpuCores > 512) {
    fieldErrors.cpuCores = 'Enter valid physical cores (1 to 512).';
  }
  if (!Number.isFinite(cpuThreads) || cpuThreads < cpuCores || cpuThreads > 1024) {
    fieldErrors.cpuThreads = 'Threads must be >= CPU cores.';
  }
  if (!Number.isFinite(ramTotalGb) || ramTotalGb < 0.5 || ramTotalGb > 4096) {
    fieldErrors.ramTotalGb = 'Enter total RAM in GB.';
  }
  if (!Number.isFinite(ramAvailableGb) || ramAvailableGb <= 0 || ramAvailableGb > ramTotalGb) {
    fieldErrors.ramAvailableGb = 'Available RAM must be between 0 and total RAM.';
  }
  if (!Number.isFinite(storageTotalGb) || storageTotalGb < 1) {
    fieldErrors.storageTotalGb = 'Enter total storage in GB.';
  }
  if (!Number.isFinite(storageAvailableGb) || storageAvailableGb <= 0 || storageAvailableGb > storageTotalGb) {
    fieldErrors.storageAvailableGb = 'Available storage must be <= total storage.';
  }
  if (!Number.isFinite(networkUploadMbps) || networkUploadMbps <= 0) {
    fieldErrors.networkUploadMbps = 'Enter upload bandwidth in Mbps.';
  }
  if (!Number.isFinite(networkDownloadMbps) || networkDownloadMbps <= 0) {
    fieldErrors.networkDownloadMbps = 'Enter download bandwidth in Mbps.';
  }

  return {
    fieldErrors,
    cleaned: {
      deviceName,
      deviceType,
      declared: {
        os: osName,
        architecture,
        cpuModel,
        cpuCores,
        cpuThreads,
        ramTotalGb,
        ramAvailableGb,
        storageTotalGb,
        storageAvailableGb,
        gpuModel: String(body.gpuModel || '').trim() || 'None',
        gpuVramGb: Number(body.gpuVramGb) || 0,
        networkUploadMbps,
        networkDownloadMbps,
        availabilityPreference: String(body.availabilityPreference || 'Manual / Anytime').trim(),
        connectedReady: Boolean(body.connectedReady),
      },
      consent: {
        sharePublicly: body.sharePublicly !== false,
        shareRegion: Boolean(body.shareRegion),
        shareTelemetry: Boolean(body.shareTelemetry),
      },
    },
  };
}

app.get('/api/provider/devices', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const devices = store.devices
    .filter((d) => d.userId === req.user.id)
    .map((d) => ({
      ...d,
      online: computeOnlineState(d),
      telemetry: store.telemetry[d.id] || [],
    }));
  res.json({ devices });
});

app.get('/api/provider/devices/:id', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const device = store.devices.find((d) => d.id === req.params.id && d.userId === req.user.id);
  if (!device) return res.status(404).json({ error: 'Device not found.' });
  return res.json({
    device: {
      ...device,
      online: computeOnlineState(device),
      telemetry: store.telemetry[device.id] || [],
    },
  });
});

app.post('/api/provider/devices', requireAuth, requireRole('provider'), (req, res) => {
  const { fieldErrors, cleaned } = validateDeclaredDevice(req.body || {});
  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please fix the device specification errors.', fieldErrors });
  }

  const store = readStore();
  // IMPORTANT: Browser forms NEVER set verificationStatus to verified.
  const device = {
    id: generateId('dev'),
    userId: req.user.id,
    deviceName: cleaned.deviceName,
    deviceType: cleaned.deviceType,
    declared: cleaned.declared,
    detected: null,
    fieldVerification: {
      os: 'user_declared',
      architecture: 'user_declared',
      cpuModel: 'user_declared',
      cpuCores: 'user_declared',
      ramTotalGb: 'user_declared',
      storageAvailableGb: 'user_declared',
      gpuModel: 'user_declared',
      hardwareAttestation: 'unavailable',
    },
    verificationStatus: 'pending',
    availabilityStatus: cleaned.declared.connectedReady ? 'active' : 'paused',
    consent: cleaned.consent,
    lastHeartbeat: null,
    agentEnrolled: false,
    createdAt: new Date().toISOString(),
  };

  store.devices.push(device);
  writeStore(store);
  return res.status(201).json({ device: { ...device, online: false } });
});

app.patch('/api/provider/devices/:id', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const device = store.devices.find((d) => d.id === req.params.id && d.userId === req.user.id);
  if (!device) return res.status(404).json({ error: 'Device not found.' });

  const { availabilityStatus, consent, agreementAccepted } = req.body || {};
  if (availabilityStatus) {
    if (!['active', 'paused', 'disconnected'].includes(availabilityStatus)) {
      return res.status(400).json({ error: 'Invalid availability status.' });
    }
    device.availabilityStatus = availabilityStatus;
  }
  if (consent && typeof consent === 'object') {
    device.consent = {
      sharePublicly: Boolean(consent.sharePublicly),
      shareRegion: Boolean(consent.shareRegion),
      shareTelemetry: Boolean(consent.shareTelemetry),
    };
  }
  if (typeof agreementAccepted === 'boolean') {
    device.agreementAccepted = agreementAccepted;
    device.agreementAcceptedAt = agreementAccepted ? new Date().toISOString() : null;
  }

  writeStore(store);
  return res.json({ device: { ...device, online: computeOnlineState(device) } });
});

app.delete('/api/provider/devices/:id', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const idx = store.devices.findIndex((d) => d.id === req.params.id && d.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Device not found.' });

  const [removed] = store.devices.splice(idx, 1);
  delete store.telemetry[removed.id];
  store.agentTokens = store.agentTokens.filter((t) => t.deviceId !== removed.id);
  writeStore(store);
  return res.json({ ok: true, deletedId: removed.id });
});

app.post('/api/provider/devices/:id/agent-token', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const device = store.devices.find((d) => d.id === req.params.id && d.userId === req.user.id);
  if (!device) return res.status(404).json({ error: 'Device not found.' });

  const enrollmentToken = `ic_agt_${crypto.randomBytes(16).toString('hex')}`;
  store.agentTokens = store.agentTokens.filter((t) => t.deviceId !== device.id);
  store.agentTokens.push({
    token: enrollmentToken,
    deviceId: device.id,
    userId: req.user.id,
    expiresAt: Date.now() + 30 * 60 * 1000,
    used: false,
  });
  writeStore(store);

  res.json({
    enrollmentToken,
    expiresInMinutes: 30,
    command: `node worker-agent/agent.mjs --token ${enrollmentToken}`,
  });
});

// Worker Agent Endpoints (authenticated via server-issued enrollment token or bound agentKey)
app.post('/api/worker/verify', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Missing Worker Agent authorization token.' });
  }

  const store = readStore();
  const tokenRecord = store.agentTokens.find((t) => t.token === token);
  if (!tokenRecord || tokenRecord.used || Date.now() > tokenRecord.expiresAt) {
    return res.status(401).json({ error: 'Enrollment token is invalid or expired.' });
  }

  const device = store.devices.find((d) => d.id === tokenRecord.deviceId);
  if (!device) {
    return res.status(404).json({ error: 'Associated device no longer exists.' });
  }

  const payload = req.body || {};
  const cpuCores = Number(payload.cpuCores);
  const ramTotalGb = Number(payload.ramTotalGb);
  const ramAvailableGb = Number(payload.ramAvailableGb);

  if (!payload.os || !payload.architecture || !payload.cpuModel || !Number.isFinite(cpuCores) || cpuCores < 1 || !Number.isFinite(ramTotalGb) || ramTotalGb <= 0) {
    return res.status(400).json({ error: 'Worker agent reported incomplete or invalid hardware specs.' });
  }

  const agentKey = `ic_key_${crypto.randomBytes(24).toString('hex')}`;
  tokenRecord.used = true;
  device.agentEnrolled = true;
  device.agentKeyHash = crypto.createHash('sha256').update(agentKey).digest('hex');
  device.detected = {
    os: String(payload.os),
    architecture: String(payload.architecture),
    cpuModel: String(payload.cpuModel),
    cpuCores,
    cpuThreads: Number(payload.cpuThreads) || cpuCores,
    ramTotalGb: Number(ramTotalGb.toFixed(2)),
    ramAvailableGb: Number(Math.max(0.1, ramAvailableGb || ramTotalGb * 0.5).toFixed(2)),
    storageTotalGb: Number(payload.storageTotalGb) || device.declared.storageTotalGb,
    storageAvailableGb: Number(payload.storageAvailableGb) || device.declared.storageAvailableGb,
    gpuModel: payload.gpuModel ? String(payload.gpuModel) : 'Not detected by Node agent',
    gpuVramGb: Number(payload.gpuVramGb) || 0,
    networkUploadMbps: device.declared.networkUploadMbps,
    networkDownloadMbps: device.declared.networkDownloadMbps,
    hostnameHash: payload.hostname ? crypto.createHash('sha256').update(String(payload.hostname)).digest('hex').slice(0, 12) : null,
  };
  device.fieldVerification = {
    os: 'server_validated',
    architecture: 'server_validated',
    cpuModel: 'agent_detected',
    cpuCores: 'server_validated',
    ramTotalGb: 'server_validated',
    storageAvailableGb: payload.storageAvailableGb ? 'agent_detected' : 'user_declared',
    gpuModel: payload.gpuModel ? 'agent_detected' : 'unavailable',
    hardwareAttestation: 'unavailable',
  };
  device.verificationStatus = 'server_validated';
  device.availabilityStatus = 'active';
  device.lastHeartbeat = new Date().toISOString();

  writeStore(store);
  return res.json({
    ok: true,
    deviceId: device.id,
    agentKey,
    verificationStatus: device.verificationStatus,
  });
});

app.post('/api/worker/heartbeat', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const agentKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!agentKey) return res.status(401).json({ error: 'Missing agent key.' });

  const keyHash = crypto.createHash('sha256').update(agentKey).digest('hex');
  const store = readStore();
  const device = store.devices.find((d) => d.agentKeyHash === keyHash);
  if (!device) return res.status(401).json({ error: 'Unrecognized agent key.' });

  const { cpuLoadPercent, ramUsedPercent, ramAvailableGb } = req.body || {};
  device.lastHeartbeat = new Date().toISOString();
  if (device.detected && Number.isFinite(Number(ramAvailableGb))) {
    device.detected.ramAvailableGb = Number(Number(ramAvailableGb).toFixed(2));
  }

  if (!Array.isArray(store.telemetry[device.id])) {
    store.telemetry[device.id] = [];
  }
  store.telemetry[device.id].push({
    timestamp: device.lastHeartbeat,
    cpuPercent: Math.min(100, Math.max(0, Number(cpuLoadPercent) || 0)),
    ramPercent: Math.min(100, Math.max(0, Number(ramUsedPercent) || 0)),
    source: 'worker_agent',
  });
  if (store.telemetry[device.id].length > 30) {
    store.telemetry[device.id] = store.telemetry[device.id].slice(-30);
  }

  writeStore(store);
  return res.json({ ok: true, lastHeartbeat: device.lastHeartbeat, availabilityStatus: device.availabilityStatus });
});

// Customer Job Endpoints
app.get('/api/customer/jobs', requireAuth, requireRole('customer'), (req, res) => {
  const store = readStore();
  const jobs = store.jobs
    .filter((j) => j.customerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ jobs });
});

app.get('/api/customer/jobs/:id', requireAuth, requireRole('customer'), (req, res) => {
  const store = readStore();
  const job = store.jobs.find((j) => j.id === req.params.id && j.customerId === req.user.id);
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  return res.json({ job });
});

app.post('/api/customer/jobs', requireAuth, requireRole('customer'), (req, res) => {
  const body = req.body || {};
  const fieldErrors = {};

  const name = String(body.name || '').trim();
  const description = String(body.description || '').trim();
  const workloadType = String(body.workloadType || '').trim();
  const runtime = String(body.runtime || '').trim();
  const sourceRef = String(body.sourceRef || '').trim();
  const cpuCores = Number(body.cpuCores);
  const ramGb = Number(body.ramGb);
  const gpuRequired = Boolean(body.gpuRequired);
  const storageGb = Number(body.storageGb);
  const estimatedMinutes = Number(body.estimatedMinutes);
  const creditLimit = Number(body.creditLimit);
  const deadline = String(body.deadline || '').trim();

  if (name.length < 3) fieldErrors.name = 'Job name must be at least 3 characters.';
  if (description.length < 10) fieldErrors.description = 'Provide a short workload description (min 10 characters).';
  if (!workloadType) fieldErrors.workloadType = 'Select a workload type.';
  if (!runtime) fieldErrors.runtime = 'Select a supported execution format.';
  if (!sourceRef) fieldErrors.sourceRef = 'Provide a package file name or source manifest.';
  if (!Number.isFinite(cpuCores) || cpuCores < 1 || cpuCores > 256) fieldErrors.cpuCores = 'Enter CPU cores between 1 and 256.';
  if (!Number.isFinite(ramGb) || ramGb < 0.5 || ramGb > 1024) fieldErrors.ramGb = 'Enter RAM between 0.5 and 1024 GB.';
  if (!Number.isFinite(storageGb) || storageGb < 1 || storageGb > 5000) fieldErrors.storageGb = 'Enter storage between 1 and 5000 GB.';
  if (!Number.isFinite(estimatedMinutes) || estimatedMinutes < 1) fieldErrors.estimatedMinutes = 'Enter estimated execution time in minutes.';
  if (!Number.isFinite(creditLimit) || creditLimit < 1) fieldErrors.creditLimit = 'Enter a prototype credit ceiling >= 1.';
  if (!deadline) fieldErrors.deadline = 'Select a target deadline.';

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted workload fields.', fieldErrors });
  }

  const now = new Date().toISOString();
  const job = {
    id: generateId('job'),
    customerId: req.user.id,
    name,
    description,
    workloadType,
    runtime,
    sourceRef,
    requirements: {
      cpuCores,
      ramGb,
      gpuRequired,
      storageGb,
    },
    estimatedMinutes,
    creditLimit,
    deadline,
    status: 'queued',
    assignedDeviceId: null,
    assignedDeviceName: null,
    progressPercent: null,
    executionMode: 'tracked_metadata_only',
    timeline: [
      { stage: 'Submitted', timestamp: now, note: 'Workload specification validated and accepted by API.' },
      { stage: 'Queued', timestamp: now, note: 'Waiting for an eligible, verified provider device to accept.' },
    ],
    createdAt: now,
    startedAt: null,
    completedAt: null,
  };

  const store = readStore();
  store.jobs.push(job);
  writeStore(store);
  return res.status(201).json({ job });
});

app.post('/api/customer/jobs/:id/cancel', requireAuth, requireRole('customer'), (req, res) => {
  const store = readStore();
  const job = store.jobs.find((j) => j.id === req.params.id && j.customerId === req.user.id);
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  if (['completed', 'failed', 'cancelled'].includes(job.status)) {
    return res.status(400).json({ error: `Job cannot be cancelled from ${job.status} state.` });
  }

  const now = new Date().toISOString();
  job.status = 'cancelled';
  job.completedAt = now;
  job.timeline.push({
    stage: 'Cancelled',
    timestamp: now,
    note: 'Cancelled by customer.',
  });
  writeStore(store);
  return res.json({ job });
});

// Provider Job Queue & Execution Endpoints
app.get('/api/provider/jobs', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const myDevices = store.devices.filter((d) => d.userId === req.user.id);
  const myDeviceIds = new Set(myDevices.map((d) => d.id));
  const activeDevices = myDevices.filter((d) => d.availabilityStatus === 'active');

  const maxCores = activeDevices.reduce((max, d) => Math.max(max, Number((d.detected || d.declared).cpuCores) || 0), 0);
  const maxRam = activeDevices.reduce((max, d) => Math.max(max, Number((d.detected || d.declared).ramAvailableGb) || 0), 0);

  const availableJobs = store.jobs
    .filter((j) => j.status === 'queued' && !(j.rejectedBy || []).includes(req.user.id))
    .map((j) => ({
      ...j,
      matchesCapacity: activeDevices.length > 0 && j.requirements.cpuCores <= maxCores && j.requirements.ramGb <= maxRam,
    }));

  const executionHistory = store.jobs.filter(
    (j) => myDeviceIds.has(j.assignedDeviceId) && ['scheduled', 'running', 'completed', 'failed', 'cancelled'].includes(j.status)
  );

  res.json({ availableJobs, executionHistory });
});

app.post('/api/provider/jobs/:id/accept', requireAuth, requireRole('provider'), (req, res) => {
  const { deviceId } = req.body || {};
  const store = readStore();
  const job = store.jobs.find((j) => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Workload not found.' });
  if (job.status !== 'queued') {
    return res.status(400).json({ error: 'Workload is no longer queued.' });
  }

  const device = store.devices.find(
    (d) => d.userId === req.user.id && (!deviceId || d.id === deviceId) && d.availabilityStatus === 'active'
  );
  if (!device) {
    return res.status(400).json({ error: 'No active registered device selected or available.' });
  }

  const specs = device.detected || device.declared;
  if (specs.cpuCores < job.requirements.cpuCores || specs.ramAvailableGb < job.requirements.ramGb) {
    return res.status(400).json({ error: 'Selected device does not meet the workload CPU or RAM requirements.' });
  }

  const now = new Date().toISOString();
  job.assignedDeviceId = device.id;
  job.assignedDeviceName = device.deviceName;
  job.status = 'scheduled';
  job.startedAt = now;
  job.timeline.push({
    stage: 'Scheduled',
    timestamp: now,
    note: `Assigned to provider device "${device.deviceName}" (${device.verificationStatus}).`,
  });

  // Note: Actual sandboxed workload runner is not implemented yet; transition to completed tracked status transparently.
  job.status = 'completed';
  job.completedAt = now;
  job.timeline.push({
    stage: 'Running',
    timestamp: now,
    note: 'Simulated lifecycle handoff (sandboxed execution runtime not connected in local preview).',
  });
  job.timeline.push({
    stage: 'Completed',
    timestamp: now,
    note: 'Lifecycle test completed. No untrusted user binary was executed.',
  });

  writeStore(store);
  return res.json({ job });
});

app.post('/api/provider/jobs/:id/reject', requireAuth, requireRole('provider'), (req, res) => {
  const store = readStore();
  const job = store.jobs.find((j) => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Workload not found.' });
  if (!Array.isArray(job.rejectedBy)) job.rejectedBy = [];
  if (!job.rejectedBy.includes(req.user.id)) {
    job.rejectedBy.push(req.user.id);
  }
  writeStore(store);
  return res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`InterCompute API listening on http://localhost:${PORT}`);
});
