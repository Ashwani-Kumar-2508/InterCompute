import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { ThemeToggle } from '../../components/Navbar';
import {
  EmptyState,
  ErrorState,
  FormField,
  HonestyNoticeBanner,
  LoadingSkeleton,
  StatusBadge,
  VerificationBadge,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ComputeJob, ProviderDevice, User } from '../../types';

export function ProviderHistoryPage() {
  const [history, setHistory] = useState<ComputeJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ executionHistory: ComputeJob[] }>('/api/provider/jobs');
      setHistory(data.executionHistory);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load execution history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  return (
    <DashboardLayout
      role="provider"
      title="Execution History"
      subtitle="Review workloads accepted and processed by your registered devices."
    >
      {loading ? (
        <LoadingSkeleton rows={3} label="Loading execution records..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadHistory} />
      ) : history.length === 0 ? (
        <EmptyState
          title="No execution history yet"
          description="Accept an available workload from the job queue to populate your execution records."
          action={
            <Link to="/provider/jobs" className="ic-btn-primary">
              Browse Available Jobs
            </Link>
          }
        />
      ) : (
        <div className="ic-surface overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <th className="py-3.5 px-4 font-semibold">Job ID</th>
                <th className="py-3.5 px-4 font-semibold">Workload</th>
                <th className="py-3.5 px-4 font-semibold">Device</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Resources</th>
                <th className="py-3.5 px-4 font-semibold">Completed</th>
                <th className="py-3.5 px-4 font-semibold">Prototype Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {history.map((job) => (
                <tr key={job.id}>
                  <td className="py-3.5 px-4 font-mono text-xs">{job.id}</td>
                  <td className="py-3.5 px-4 font-medium">{job.name}</td>
                  <td className="py-3.5 px-4">{job.assignedDeviceName || 'N/A'}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={job.status} /></td>
                  <td className="py-3.5 px-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {job.requirements.cpuCores}c / {job.requirements.ramGb} GB
                  </td>
                  <td className="py-3.5 px-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {job.completedAt ? new Date(job.completedAt).toLocaleString() : 'In progress'}
                  </td>
                  <td className="py-3.5 px-4 font-medium">{job.creditLimit} cr</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}

export function ProviderEarningsPage() {
  const [history, setHistory] = useState<ComputeJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ executionHistory: ComputeJob[] }>('/api/provider/jobs');
      setHistory(data.executionHistory);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load earnings summary.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const completed = history.filter((j) => j.status === 'completed');
  const totalCredits = completed.reduce((sum, j) => sum + j.creditLimit, 0);

  return (
    <DashboardLayout
      role="provider"
      title="Earnings & Rewards"
      subtitle="Track estimated prototype credits recorded from completed workloads."
    >
      <HonestyNoticeBanner
        badge="Prototype Ledger"
        tone="warning"
        title="Payout rails not connected"
        message="Credits below reflect local prototype tracking only. Real financial payouts or token settlement require payment processor integration."
      />

      {loading ? (
        <LoadingSkeleton rows={2} label="Loading reward ledger..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="ic-surface p-6">
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Total Estimated Credits
            </div>
            <div className="text-3xl font-bold mt-2">{totalCredits} cr</div>
          </div>
          <div className="ic-surface p-6">
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Completed Job Credits
            </div>
            <div className="text-3xl font-bold mt-2">{completed.length} jobs</div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export function ProviderVerificationPage() {
  const { pushToast } = useToast();
  const [devices, setDevices] = useState<ProviderDevice[]>([]);
  const [commands, setCommands] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDevices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ devices: ProviderDevice[] }>('/api/provider/devices');
      setDevices(data.devices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load verification status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDevices();
  }, [loadDevices]);

  const issueToken = async (deviceId: string) => {
    try {
      const data = await apiRequest<{ command: string }>(`/api/provider/devices/${deviceId}/agent-token`, {
        method: 'POST',
      });
      setCommands((prev) => ({ ...prev, [deviceId]: data.command }));
      pushToast({ title: 'Enrollment command generated', tone: 'info' });
    } catch (err) {
      pushToast({
        title: 'Token error',
        description: err instanceof Error ? err.message : 'Failed.',
        tone: 'error',
      });
    }
  };

  return (
    <DashboardLayout
      role="provider"
      title="Hardware Verification"
      subtitle="Understand verification tiers and enroll your devices using the Worker Agent."
    >
      <div className="ic-surface p-6 space-y-4">
        <h2 className="text-base font-semibold">Four-Tier Trust Model</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-lg border space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <VerificationBadge status="user_declared" />
            <p style={{ color: 'var(--text-secondary)' }}>Submitted via browser form. Never trusted as proof of capability.</p>
          </div>
          <div className="p-3.5 rounded-lg border space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <VerificationBadge status="agent_detected" />
            <p style={{ color: 'var(--text-secondary)' }}>Collected directly from host OS runtime by the Worker Agent.</p>
          </div>
          <div className="p-3.5 rounded-lg border space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <VerificationBadge status="server_validated" />
            <p style={{ color: 'var(--text-secondary)' }}>Authenticated via enrollment token and schema-validated by the backend.</p>
          </div>
          <div className="p-3.5 rounded-lg border space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <VerificationBadge status="unavailable" />
            <p style={{ color: 'var(--text-secondary)' }}>Hardware TPM / RATS remote attestation and thermal sensors (planned).</p>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} label="Loading device verification states..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDevices} />
      ) : devices.length === 0 ? (
        <EmptyState
          title="No devices registered"
          description="Add a device first to generate a Worker Agent enrollment command."
          action={
            <Link to="/provider/onboarding" className="ic-btn-primary">
              Register Device
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {devices.map((dev) => (
            <div key={dev.id} className="ic-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">{dev.deviceName}</h3>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {dev.declared.os} · {dev.declared.cpuModel}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <VerificationBadge status={dev.verificationStatus} />
                  <button type="button" onClick={() => issueToken(dev.id)} className="ic-btn-primary text-xs">
                    Generate Agent Command
                  </button>
                  <button type="button" onClick={loadDevices} className="ic-btn-secondary text-xs">
                    Refresh
                  </button>
                </div>
              </div>
              {commands[dev.id] && (
                <pre className="p-3 rounded-md text-xs font-mono overflow-x-auto" style={{ backgroundColor: 'var(--bg-muted)' }}>
                  {commands[dev.id]}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export function ProviderProfilePage() {
  const { user, setUser } = useAuth();
  const { pushToast } = useToast();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [country, setCountry] = useState(user?.country || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await apiRequest<{ user: User }>('/api/account/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, country }),
      });
      setUser(data.user);
      pushToast({ title: 'Profile updated', tone: 'success' });
    } catch (err) {
      pushToast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Request failed.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout role="provider" title="Provider Profile" subtitle="Manage your contributor identity and region metadata.">
      <form onSubmit={handleSave} className="ic-surface p-6 max-w-xl space-y-4">
        <FormField id="pp-name" label="Full name" required>
          <input id="pp-name" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="ic-input" required />
        </FormField>
        <FormField id="pp-email" label="Email address">
          <input id="pp-email" type="email" value={user?.email || ''} disabled className="ic-input" />
        </FormField>
        <FormField id="pp-country" label="Country / Region">
          <input id="pp-country" type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="ic-input" />
        </FormField>
        <button type="submit" disabled={saving} className="ic-btn-primary">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </DashboardLayout>
  );
}

export function ProviderSettingsPage() {
  return (
    <DashboardLayout role="provider" title="Provider Settings" subtitle="Appearance and session security preferences.">
      <div className="ic-surface p-6 max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Color Theme</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Switch between light neutral and low-glare dark navy surfaces.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <div className="pt-4 border-t text-sm" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
          Device-level public listing and region sharing consent can be updated per device inside My Devices.
        </div>
      </div>
    </DashboardLayout>
  );
}
