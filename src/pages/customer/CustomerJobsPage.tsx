import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '../../components/ui';
import { IconPlus } from '../../components/Icons';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ComputeJob } from '../../types';

export function CustomerJobsPage() {
  const { pushToast } = useToast();
  const [jobs, setJobs] = useState<ComputeJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelTarget, setCancelTarget] = useState<ComputeJob | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ jobs: ComputeJob[] }>('/api/customer/jobs');
      setJobs(data.jobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/customer/jobs/${cancelTarget.id}/cancel`, { method: 'POST' });
      pushToast({ title: 'Job cancelled', description: `${cancelTarget.name} was cancelled.`, tone: 'info' });
      setCancelTarget(null);
      await loadJobs();
    } catch (err) {
      pushToast({
        title: 'Unable to cancel job',
        description: err instanceof Error ? err.message : 'Request failed.',
        tone: 'error',
      });
    } finally {
      setCancelling(false);
    }
  };

  const filtered = statusFilter === 'all' ? jobs : jobs.filter((j) => j.status === statusFilter);

  return (
    <DashboardLayout
      role="customer"
      title="My Jobs"
      subtitle="Track every submitted workload, assigned node, execution duration, and cancellation status."
      actions={
        <Link to="/customer/jobs/new" className="ic-btn-primary">
          <IconPlus size={16} />
          Submit Workload
        </Link>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="jobs-status-filter" className="text-sm font-medium">
            Status:
          </label>
          <select
            id="jobs-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ic-input w-44"
          >
            <option value="all">All statuses</option>
            <option value="queued">Queued</option>
            <option value="scheduled">Scheduled</option>
            <option value="running">Running</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <button type="button" onClick={loadJobs} className="ic-btn-secondary text-xs">
          Refresh List
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} label="Loading submitted workloads..." />
      ) : error ? (
        <ErrorState title="Could not load jobs" message={error} onRetry={loadJobs} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={jobs.length === 0 ? 'No jobs found' : 'No jobs match this filter'}
          description={
            jobs.length === 0
              ? 'Submit a workload specification to start tracking scheduling and execution.'
              : 'Select another status filter to view your other workloads.'
          }
          action={
            jobs.length === 0 ? (
              <Link to="/customer/jobs/new" className="ic-btn-primary">
                Submit Workload
              </Link>
            ) : (
              <button type="button" onClick={() => setStatusFilter('all')} className="ic-btn-secondary">
                Show All Jobs
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block ic-surface overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  <th className="py-3.5 px-4 font-semibold">Job ID</th>
                  <th className="py-3.5 px-4 font-semibold">Job Name</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Assigned Node</th>
                  <th className="py-3.5 px-4 font-semibold">Start Time</th>
                  <th className="py-3.5 px-4 font-semibold">Est. Time</th>
                  <th className="py-3.5 px-4 font-semibold">Progress</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {filtered.map((job) => {
                  const canCancel = ['submitted', 'queued', 'scheduled', 'running'].includes(job.status);
                  return (
                    <tr key={job.id}>
                      <td className="py-3.5 px-4 font-mono text-xs">{job.id}</td>
                      <td className="py-3.5 px-4 font-medium">
                        <Link to={`/customer/jobs/${job.id}`} className="hover:underline" style={{ color: 'var(--brand-link)' }}>
                          {job.name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="py-3.5 px-4" style={{ color: 'var(--text-secondary)' }}>
                        {job.assignedDeviceName || 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {job.startedAt ? new Date(job.startedAt).toLocaleString() : 'Not started'}
                      </td>
                      <td className="py-3.5 px-4 text-xs">{job.estimatedMinutes} min</td>
                      <td className="py-3.5 px-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {job.progressPercent !== null ? `${job.progressPercent}%` : 'Not reported'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link to={`/customer/jobs/${job.id}`} className="ic-btn-secondary text-xs min-h-[36px] py-1.5 px-3">
                            View
                          </Link>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(job)}
                              className="ic-btn-danger text-xs min-h-[36px] py-1.5 px-3"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Reflow */}
          <div className="md:hidden space-y-3">
            {filtered.map((job) => {
              const canCancel = ['submitted', 'queued', 'scheduled', 'running'].includes(job.status);
              return (
                <article key={job.id} className="ic-surface p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">{job.name}</h3>
                      <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {job.id}
                      </p>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt style={{ color: 'var(--text-secondary)' }}>Node</dt>
                      <dd className="font-medium">{job.assignedDeviceName || 'Unassigned'}</dd>
                    </div>
                    <div>
                      <dt style={{ color: 'var(--text-secondary)' }}>Est. Duration</dt>
                      <dd className="font-medium">{job.estimatedMinutes} min</dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <Link to={`/customer/jobs/${job.id}`} className="ic-btn-secondary text-xs flex-1">
                      View Details
                    </Link>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(job)}
                        className="ic-btn-danger text-xs flex-1"
                      >
                        Cancel Job
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel workload?"
        message={`Are you sure you want to cancel "${cancelTarget?.name}"? Cancelled jobs stop waiting in the scheduling queue.`}
        confirmLabel="Cancel Job"
        destructive
        loading={cancelling}
      />
    </DashboardLayout>
  );
}
