import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { PublicNodeCard } from '../../components/DeviceCard';
import {
  EmptyState,
  ErrorState,
  FormField,
  HonestyNoticeBanner,
  LoadingSkeleton,
  StatusBadge,
} from '../../components/ui';
import { ThemeToggle } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ComputeJob, PublicNetworkNode, User } from '../../types';

export function CustomerResourcesPage() {
  const [nodes, setNodes] = useState<PublicNetworkNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNodes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ nodes: PublicNetworkNode[] }>('/api/network/nodes');
      setNodes(data.nodes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch available resources.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNodes();
  }, [loadNodes]);

  return (
    <DashboardLayout
      role="customer"
      title="Available Resources"
      subtitle="Browse consented provider nodes currently registered in the InterCompute network."
    >
      {loading ? (
        <LoadingSkeleton rows={4} label="Fetching available network nodes..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadNodes} />
      ) : nodes.length === 0 ? (
        <EmptyState
          title="No provider devices available right now"
          description="Once providers register and consent to share capacity, their verified specifications appear here."
          action={
            <Link to="/network" className="ic-btn-secondary">
              Open Public Network Explorer
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {nodes.map((node) => (
            <PublicNodeCard
              key={node.id}
              node={node}
              action={
                <Link
                  to={`/customer/jobs/new?cores=${Math.max(1, Math.min(node.cpuCores, 4))}&ram=${Math.max(1, Math.floor(node.ramAvailableGb / 2))}`}
                  className="ic-btn-primary text-xs min-h-[36px] py-1.5 px-3"
                >
                  Target Specs
                </Link>
              }
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export function CustomerUsagePage() {
  const [jobs, setJobs] = useState<ComputeJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ jobs: ComputeJob[] }>('/api/customer/jobs');
      setJobs(data.jobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load usage data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const completed = jobs.filter((j) => j.status === 'completed');
  const estimatedMinutes = completed.reduce((sum, j) => sum + j.estimatedMinutes, 0);
  const totalCreditsCommitted = jobs
    .filter((j) => j.status !== 'cancelled')
    .reduce((sum, j) => sum + j.creditLimit, 0);

  return (
    <DashboardLayout
      role="customer"
      title="Usage & Billing"
      subtitle="Inspect requested compute volume and prototype credit allocations."
    >
      <HonestyNoticeBanner
        badge="Billing Not Integrated"
        tone="warning"
        title="Prototype ledger notice"
        message="Live payment processing, invoicing, and credit settlement are not connected yet. Figures below reflect locally recorded job estimates only."
      />

      {loading ? (
        <LoadingSkeleton rows={3} label="Loading usage summary..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadJobs} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="ic-surface p-5">
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Submitted Workloads
            </div>
            <div className="text-2xl font-bold mt-2">{jobs.length}</div>
          </div>
          <div className="ic-surface p-5">
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Completed Job Est. Runtime
            </div>
            <div className="text-2xl font-bold mt-2">{estimatedMinutes} min</div>
          </div>
          <div className="ic-surface p-5">
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Prototype Credit Ceilings
            </div>
            <div className="text-2xl font-bold mt-2">{totalCreditsCommitted} cr</div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export function CustomerResultsPage() {
  const [jobs, setJobs] = useState<ComputeJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ jobs: ComputeJob[] }>('/api/customer/jobs');
      setJobs(data.jobs.filter((j) => j.status === 'completed'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load results.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const downloadSummary = (job: ComputeJob) => {
    const payload = JSON.stringify(
      {
        jobId: job.id,
        name: job.name,
        status: job.status,
        assignedDeviceName: job.assignedDeviceName,
        executionMode: job.executionMode,
        timeline: job.timeline,
        note: 'Generated from InterCompute tracked lifecycle metadata (no arbitrary binary executed).',
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${job.id}-summary.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout
      role="customer"
      title="Results"
      subtitle="Inspect completed workload records and export execution metadata."
    >
      {loading ? (
        <LoadingSkeleton rows={3} label="Loading completed results..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadJobs} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No completed results yet"
          description="Submit a workload and wait for a provider node to accept and complete it."
          action={
            <Link to="/customer/jobs/new" className="ic-btn-primary">
              Submit Workload
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="ic-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold">{job.name}</h3>
                  <StatusBadge status={job.status} />
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span className="font-mono">{job.id}</span> · Node: {job.assignedDeviceName || 'N/A'} · Completed:{' '}
                  {job.completedAt ? new Date(job.completedAt).toLocaleString() : 'N/A'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/customer/jobs/${job.id}`} className="ic-btn-secondary text-xs">
                  View Timeline
                </Link>
                <button type="button" onClick={() => downloadSummary(job)} className="ic-btn-primary text-xs">
                  Download Summary JSON
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export function CustomerProfilePage() {
  const { user, setUser } = useAuth();
  const { pushToast } = useToast();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await apiRequest<{ user: User }>('/api/account/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, organization }),
      });
      setUser(data.user);
      pushToast({ title: 'Profile updated', tone: 'success' });
    } catch (err) {
      pushToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Unable to save profile.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout role="customer" title="Profile" subtitle="Manage your customer account details.">
      <form onSubmit={handleSave} className="ic-surface p-6 max-w-xl space-y-4">
        <FormField id="cp-name" label="Full name" required>
          <input
            id="cp-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="ic-input"
            required
          />
        </FormField>
        <FormField id="cp-email" label="Email address" hint="Email changes are disabled in this prototype.">
          <input id="cp-email" type="email" value={user?.email || ''} disabled className="ic-input" />
        </FormField>
        <FormField id="cp-org" label="Organization or Project">
          <input
            id="cp-org"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="ic-input"
          />
        </FormField>
        <button type="submit" disabled={saving} className="ic-btn-primary">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </DashboardLayout>
  );
}

export function CustomerSettingsPage() {
  return (
    <DashboardLayout role="customer" title="Settings" subtitle="Configure workspace appearance and session preferences.">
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
          Authentication sessions use HttpOnly signed cookies with SameSite=Lax protection.
        </div>
      </div>
    </DashboardLayout>
  );
}
