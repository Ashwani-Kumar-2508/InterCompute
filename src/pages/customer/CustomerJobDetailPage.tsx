import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { JobTimeline } from '../../components/JobTimeline';
import {
  ConfirmDialog,
  ErrorState,
  HonestyNoticeBanner,
  LoadingSkeleton,
  StatusBadge,
} from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ComputeJob } from '../../types';

export function CustomerJobDetailPage() {
  const { id } = useParams();
  const { pushToast } = useToast();
  const [job, setJob] = useState<ComputeJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadJob = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ job: ComputeJob }>(`/api/customer/jobs/${id}`);
      setJob(data.job);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load job details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadJob();
  }, [loadJob]);

  const handleCancel = async () => {
    if (!job) return;
    setCancelling(true);
    try {
      const data = await apiRequest<{ job: ComputeJob }>(`/api/customer/jobs/${job.id}/cancel`, {
        method: 'POST',
      });
      setJob(data.job);
      setCancelOpen(false);
      pushToast({ title: 'Job cancelled', tone: 'info' });
    } catch (err) {
      pushToast({
        title: 'Unable to cancel job',
        description: err instanceof Error ? err.message : 'Failed.',
        tone: 'error',
      });
    } finally {
      setCancelling(false);
    }
  };

  const canCancel = job && ['submitted', 'queued', 'scheduled', 'running'].includes(job.status);

  return (
    <DashboardLayout
      role="customer"
      title={job ? job.name : 'Job Details'}
      subtitle={job ? `Job ID: ${job.id}` : 'Inspect workload specifications and lifecycle stages'}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/customer/jobs" className="ic-btn-secondary text-sm">
            Back to My Jobs
          </Link>
          {canCancel && (
            <button type="button" onClick={() => setCancelOpen(true)} className="ic-btn-danger text-sm">
              Cancel Job
            </button>
          )}
        </div>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={5} label="Loading workload timeline..." />
      ) : error ? (
        <ErrorState title="Could not load job" message={error} onRetry={loadJob} />
      ) : job ? (
        <div className="space-y-6">
          <HonestyNoticeBanner
            badge="Lifecycle Mode"
            title="Execution status note"
            message="This workload tracks real queue, provider acceptance, and timeline events. Sandboxed container execution is not attached to this preview."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-6">
              <div className="ic-surface p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold">Specifications</h2>
                  <StatusBadge status={job.status} />
                </div>

                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {job.description}
                </p>

                <dl className="grid grid-cols-2 gap-3 pt-3 border-t text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Workload Type</dt>
                    <dd className="font-medium mt-0.5">{job.workloadType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Runtime Format</dt>
                    <dd className="font-medium mt-0.5">{job.runtime}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Package / Source</dt>
                    <dd className="font-mono text-xs mt-0.5 break-all">{job.sourceRef}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Assigned Provider</dt>
                    <dd className="font-medium mt-0.5">{job.assignedDeviceName || 'Waiting for match'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Resources</dt>
                    <dd className="font-medium mt-0.5">
                      {job.requirements.cpuCores} vCPU · {job.requirements.ramGb} GB RAM · {job.requirements.storageGb} GB disk
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>GPU Requirement</dt>
                    <dd className="font-medium mt-0.5">{job.requirements.gpuRequired ? 'Required' : 'Not required'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Credit Ceiling</dt>
                    <dd className="font-medium mt-0.5">{job.creditLimit} cr (prototype)</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--text-secondary)' }}>Deadline</dt>
                    <dd className="font-medium mt-0.5">{new Date(job.deadline).toLocaleString()}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="lg:col-span-7">
              <JobTimeline status={job.status} entries={job.timeline} />
            </div>
          </div>

          <ConfirmDialog
            open={cancelOpen}
            onClose={() => setCancelOpen(false)}
            onConfirm={handleCancel}
            title="Cancel this workload?"
            message={`Cancelling "${job.name}" removes it from the active scheduling queue.`}
            confirmLabel="Confirm Cancel"
            destructive
            loading={cancelling}
          />
        </div>
      ) : null}
    </DashboardLayout>
  );
}
