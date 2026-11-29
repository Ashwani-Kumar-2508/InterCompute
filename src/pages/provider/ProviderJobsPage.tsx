import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { EmptyState, ErrorState, HonestyNoticeBanner, LoadingSkeleton, StatusBadge } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ComputeJob, ProviderDevice } from '../../types';

export function ProviderJobsPage() {
  const { pushToast } = useToast();
  const [jobs, setJobs] = useState<ComputeJob[]>([]);
  const [devices, setDevices] = useState<ProviderDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyJobId, setBusyJobId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobData, devData] = await Promise.all([
        apiRequest<{ availableJobs: ComputeJob[] }>('/api/provider/jobs'),
        apiRequest<{ devices: ProviderDevice[] }>('/api/provider/devices'),
      ]);
      setJobs(jobData.availableJobs);
      const activeDevs = devData.devices.filter((d) => d.availabilityStatus === 'active');
      setDevices(activeDevs);
      if (activeDevs.length > 0) {
        setSelectedDeviceId((prev) => prev || activeDevs[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load available jobs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAccept = async (job: ComputeJob) => {
    setBusyJobId(job.id);
    try {
      await apiRequest(`/api/provider/jobs/${job.id}/accept`, {
        method: 'POST',
        body: JSON.stringify({ deviceId: selectedDeviceId }),
      });
      pushToast({
        title: 'Workload accepted',
        description: `${job.name} transitioned through tracked lifecycle completion.`,
        tone: 'success',
      });
      await loadData();
    } catch (err) {
      pushToast({
        title: 'Cannot accept workload',
        description: err instanceof Error ? err.message : 'Request failed.',
        tone: 'error',
      });
    } finally {
      setBusyJobId(null);
    }
  };

  const handleDecline = async (job: ComputeJob) => {
    setBusyJobId(job.id);
    try {
      await apiRequest(`/api/provider/jobs/${job.id}/reject`, { method: 'POST' });
      pushToast({ title: 'Workload declined', tone: 'info' });
      await loadData();
    } catch (err) {
      pushToast({
        title: 'Action failed',
        description: err instanceof Error ? err.message : 'Request failed.',
        tone: 'error',
      });
    } finally {
      setBusyJobId(null);
    }
  };

  return (
    <DashboardLayout
      role="provider"
      title="Available Jobs"
      subtitle="Review queued customer workloads compatible with your active devices."
    >
      <HonestyNoticeBanner
        badge="Queue Handoff"
        title="Simulated sandbox execution"
        message="Accepting a job records scheduling assignment and completion metadata against your selected device without running untrusted user binaries."
      />

      {devices.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="accept-device" className="text-sm font-medium">
            Target Device for Acceptance:
          </label>
          <select
            id="accept-device"
            value={selectedDeviceId}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            className="ic-input max-w-xs"
          >
            {devices.map((d) => {
              const s = d.detected || d.declared;
              return (
                <option key={d.id} value={d.id}>
                  {d.deviceName} ({s.cpuCores}c / {s.ramAvailableGb} GB)
                </option>
              );
            })}
          </select>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={3} label="Checking queued customer workloads..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No queued workloads available"
          description="When customers submit new workloads matching the marketplace queue, they appear here for review."
          action={
            <button type="button" onClick={loadData} className="ic-btn-secondary">
              Refresh Queue
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <article key={job.id} className="ic-surface p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold">{job.name}</h2>
                  <StatusBadge status={job.status} />
                  <span
                    className="text-xs font-medium px-2 py-0.5"
                    style={{
                      backgroundColor: job.matchesCapacity ? 'var(--status-success-bg)' : 'var(--status-warning-bg)',
                      color: job.matchesCapacity ? 'var(--status-success-text)' : 'var(--status-warning-text)',
                      border: `1px solid ${job.matchesCapacity ? 'var(--status-success-border)' : 'var(--status-warning-border)'}`,
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {job.matchesCapacity ? 'Compatible with your capacity' : 'Exceeds active device capacity'}
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {job.description}
                </p>
                <div className="text-xs flex flex-wrap gap-x-4 gap-y-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>CPU: {job.requirements.cpuCores} cores</span>
                  <span>RAM: {job.requirements.ramGb} GB</span>
                  <span>GPU: {job.requirements.gpuRequired ? 'Required' : 'None'}</span>
                  <span>Est. duration: {job.estimatedMinutes} min</span>
                  <span>Prototype reward: {job.creditLimit} cr</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyJobId === job.id || !job.matchesCapacity || devices.length === 0}
                  onClick={() => handleAccept(job)}
                  className="ic-btn-primary text-xs"
                >
                  Accept Job
                </button>
                <button
                  type="button"
                  disabled={busyJobId === job.id}
                  onClick={() => handleDecline(job)}
                  className="ic-btn-secondary text-xs"
                >
                  Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {devices.length === 0 && !loading && (
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Need an active device to accept jobs?{' '}
          <Link to="/provider/onboarding" className="font-semibold underline" style={{ color: 'var(--brand-link)' }}>
            Register or resume a device
          </Link>
          .
        </div>
      )}
    </DashboardLayout>
  );
}
