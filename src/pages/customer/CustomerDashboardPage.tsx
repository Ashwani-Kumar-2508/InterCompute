import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import {
  EmptyState,
  ErrorState,
  HonestyNoticeBanner,
  LoadingSkeleton,
  StatCard,
  StatusBadge,
} from '../../components/ui';
import { IconActivity, IconCpu, IconJobs, IconPlus, IconWallet } from '../../components/Icons';
import { apiRequest } from '../../lib/api';
import type { ComputeJob } from '../../types';

export function CustomerDashboardPage() {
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
      setError(err instanceof Error ? err.message : 'Unable to load customer workloads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const totalJobs = jobs.length;
  const runningJobs = jobs.filter((j) => j.status === 'running' || j.status === 'scheduled').length;
  const completedJobs = jobs.filter((j) => j.status === 'completed').length;
  const queuedJobs = jobs.filter((j) => j.status === 'queued' || j.status === 'submitted').length;
  const allocatedBudget = jobs
    .filter((j) => j.status !== 'cancelled' && j.status !== 'failed')
    .reduce((sum, j) => sum + j.creditLimit, 0);

  return (
    <DashboardLayout
      role="customer"
      title="Customer Overview"
      subtitle="Monitor workload status, check available capacity, and launch new compute jobs."
      actions={
        <Link to="/customer/jobs/new" className="ic-btn-primary">
          <IconPlus size={16} />
          Submit Workload
        </Link>
      }
    >
      <HonestyNoticeBanner
        badge="Prototype Console"
        title="Tracked workload lifecycle"
        message="Job submissions, queue handoffs, and resource matching run against the live API. Actual isolated container execution and billing settlement are not enabled in this build."
      />

      {loading ? (
        <LoadingSkeleton rows={4} label="Loading your workloads..." />
      ) : error ? (
        <ErrorState title="Could not load dashboard" message={error} onRetry={loadJobs} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Jobs" value={totalJobs} hint={`${queuedJobs} queued`} icon={<IconJobs size={18} />} />
            <StatCard label="Running Jobs" value={runningJobs} hint="Currently assigned to nodes" icon={<IconActivity size={18} />} />
            <StatCard label="Completed Jobs" value={completedJobs} hint="Finished lifecycle" icon={<IconCpu size={18} />} />
            <StatCard
              label="Allocated Credit Cap"
              value={`${allocatedBudget} cr`}
              hint="Prototype ledger only (not billed)"
              icon={<IconWallet size={18} />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent Workloads */}
            <section className="lg:col-span-8 ic-surface p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Recent Workloads</h2>
                <Link to="/customer/jobs" className="text-sm font-semibold hover:underline" style={{ color: 'var(--brand-link)' }}>
                  View all jobs
                </Link>
              </div>

              {jobs.length === 0 ? (
                <EmptyState
                  title="No workloads submitted yet"
                  description="Submit your first workload specification to match against registered compute nodes and track its scheduling lifecycle."
                  action={
                    <Link to="/customer/jobs/new" className="ic-btn-primary">
                      Submit Workload
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {jobs.slice(0, 5).map((job) => (
                    <div
                      key={job.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/customer/jobs/${job.id}`}
                            className="font-semibold text-sm hover:underline truncate"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {job.name}
                          </Link>
                          <StatusBadge status={job.status} />
                        </div>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <span className="font-mono">{job.id}</span> · {job.requirements.cpuCores} cores · {job.requirements.ramGb} GB RAM ·{' '}
                          {job.assignedDeviceName ? `Node: ${job.assignedDeviceName}` : 'Unassigned'}
                        </p>
                      </div>
                      <Link to={`/customer/jobs/${job.id}`} className="ic-btn-secondary text-xs shrink-0">
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Right panel: status summary & shortcuts */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="ic-surface p-6 space-y-4">
                <h2 className="text-lg font-semibold">Execution Status Breakdown</h2>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Queued / Submitted</dt>
                    <dd className="font-semibold">{queuedJobs}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Scheduled / Running</dt>
                    <dd className="font-semibold">{runningJobs}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Completed</dt>
                    <dd className="font-semibold">{completedJobs}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt style={{ color: 'var(--text-secondary)' }}>Cancelled / Failed</dt>
                    <dd className="font-semibold">
                      {jobs.filter((j) => j.status === 'cancelled' || j.status === 'failed').length}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="ic-surface p-6 space-y-3">
                <h2 className="text-lg font-semibold">Recent Results</h2>
                {completedJobs === 0 ? (
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    No completed job outputs yet. Results appear once a provider accepts and finishes a queued job.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {jobs
                      .filter((j) => j.status === 'completed')
                      .slice(0, 3)
                      .map((j) => (
                        <li key={j.id} className="text-sm flex items-center justify-between gap-2">
                          <span className="truncate font-medium">{j.name}</span>
                          <Link to="/customer/results" className="text-xs font-semibold hover:underline shrink-0" style={{ color: 'var(--brand-link)' }}>
                            Inspect
                          </Link>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
