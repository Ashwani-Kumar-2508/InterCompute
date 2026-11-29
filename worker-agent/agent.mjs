import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CRED_PATH = path.join(__dirname, '.agent-credentials.json');
const API_BASE = process.env.INTERCOMPUTE_API_URL || 'http://localhost:4000';

function parseArgs() {
  const args = process.argv.slice(2);
  const parsed = {};
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--token' && args[i + 1]) {
      parsed.token = args[i + 1];
      i += 1;
    }
  }
  return parsed;
}

function collectSystemSpecs() {
  const cpus = os.cpus();
  const totalMemGb = os.totalmem() / (1024 ** 3);
  const freeMemGb = os.freemem() / (1024 ** 3);
  const load1m = os.loadavg()[0] || 0;
  const cpuLoadPercent = cpus.length > 0 ? Math.min(100, Math.round((load1m / cpus.length) * 100)) : 0;
  const ramUsedPercent = Math.min(100, Math.round(((totalMemGb - freeMemGb) / totalMemGb) * 100));

  return {
    os: `${os.type()} ${os.release()}`,
    architecture: os.arch(),
    cpuModel: cpus[0]?.model?.trim() || 'Unknown CPU',
    cpuCores: Math.max(1, Math.floor(cpus.length / 2) || cpus.length),
    cpuThreads: cpus.length,
    ramTotalGb: Number(totalMemGb.toFixed(2)),
    ramAvailableGb: Number(freeMemGb.toFixed(2)),
    cpuLoadPercent,
    ramUsedPercent,
    hostname: os.hostname(),
  };
}

async function enroll(token) {
  const specs = collectSystemSpecs();
  const res = await fetch(`${API_BASE}/api/worker/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(specs),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Verification failed');
  }
  fs.writeFileSync(CRED_PATH, JSON.stringify({ deviceId: data.deviceId, agentKey: data.agentKey }, null, 2));
  console.log(`Device ${data.deviceId} verified (${data.verificationStatus}).`);
  return { deviceId: data.deviceId, agentKey: data.agentKey };
}

async function sendHeartbeat(agentKey) {
  const specs = collectSystemSpecs();
  const res = await fetch(`${API_BASE}/api/worker/heartbeat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${agentKey}`,
    },
    body: JSON.stringify({
      cpuLoadPercent: specs.cpuLoadPercent,
      ramUsedPercent: specs.ramUsedPercent,
      ramAvailableGb: specs.ramAvailableGb,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error(`Heartbeat rejected: ${data.error}`);
    return;
  }
  console.log(`[${data.lastHeartbeat}] Heartbeat OK | CPU load: ${specs.cpuLoadPercent}% | RAM used: ${specs.ramUsedPercent}%`);
}

async function main() {
  const { token } = parseArgs();
  let creds = null;

  if (token) {
    creds = await enroll(token);
  } else if (fs.existsSync(CRED_PATH)) {
    creds = JSON.parse(fs.readFileSync(CRED_PATH, 'utf8'));
  } else {
    console.error('Usage: node worker-agent/agent.mjs --token <enrollment_token>');
    process.exit(1);
  }

  await sendHeartbeat(creds.agentKey);
  setInterval(() => {
    sendHeartbeat(creds.agentKey).catch((err) => console.error('Heartbeat error:', err.message));
  }, 5000);
}

main().catch((err) => {
  console.error('Worker Agent error:', err.message);
  process.exit(1);
});
