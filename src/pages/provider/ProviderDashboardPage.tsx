import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatCard,
  StatusBadge,
  VerificationBadge,
} from '../../components/ui';
import { IconActivity, IconCpu, IconJobs, IconNode, IconPlus, IconWallet } from '../../components/Icons';
import { apiRequest } from '../../lib/api';
import type { ComputeJob, ProviderDevice } from '../../types';

export function ProviderDashboardPage() {
  const [devices, setDevices] = useState<ProviderDevice[]>([]);
  const [history, setHistory] = useState<ComputeJob[]>([]);
  const [availableCount, setAvailableCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [devData, jobData] = await Promise.all([
        apiRequest<{ devices: ProviderDevice[] }>('/api/provider/devices'),
        apiRequest<{ availableJobs: ComputeJob[]; executionHistory: ComputeJob[] }>('/api/provider/jobs'),
      ]);
      setDevices(devData.devices);
      setAvailableCount(jobData.availableJobs.length);
      setHistory(jobData.executionHistory);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load provider overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const onlineDevices = devices.filter((d) => d.online);
  const telemetrySamples = devices.flatMap((d) => d.telemetry || []);
  const latestSample = telemetrySamples[telemetrySamples.length - 1];
  const completedCount = history.filter((j) => j.status === 'completed').length;
  const estimatedCredits = history
    .filter((j) => j.status === 'completed')
    .reduce((sum, j) => sum + j.creditLimit, 0);

  return (
    <DashboardLayout
      role="provider"
      title="Provider Overview"
      subtitle="Monitor registered hardware, verification status, and compatible incoming workloads."
      actions={
        <Link to="/provider/onboarding" className="ic-btn-primary">
          <IconPlus size={16} />
          Add Compute Device
        </Link>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={4} label="Loading provider devices and execution state..." />
      ) : error ? (
        <ErrorState title="Could not load provider overview" message={error} onRetry={loadOverview} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard label="Registered Devices" value={devices.length} icon={<IconNode size={18} />} />
            <StatCard label="Online Devices" value={onlineDevices.length} hint="Active heartbeat" icon={<IconActivity size={18} />} />
            <StatCard
              label="CPU Utilization"
              value={latestSample ? `${latestSample.cpuPercent}%` : 'No stream'}
              hint={latestSample ? 'Latest agent heartbeat' : 'Run Worker Agent'}
              icon={<IconCpu size={18} />}
            />
            <StatCard
              label="RAM Utilization"
              value={latestSample ? `${latestSample.ramPercent}%` : 'No stream'}
              hint={latestSample ? 'Latest agent heartbeat' : 'Run Worker Agent'}
            />
            <StatCard label="Jobs Executed" value={completedCount} hint={`${availableCount} queued in market`} icon={<IconJobs size={18} />} />
            <StatCard
              label="Prototype Rewards"
              value={`${estimatedCredits} cr`}
              hint="Not live payout currency"
              icon={<IconWallet size={18} />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 ic-surface p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Registered Devices</h2>
                <Link to="/provider/devices" className="text-sm font-semibold hover:underline" style={{ color: 'var(--brand-link)' }}>
                  Manage all
                </Link>
              </div>

              {devices.length === 0 ? (
                <EmptyState
                  title="No devices registered yet"
                  description="Complete device onboarding and connect the Worker Agent to make capacity available."
                  action={
                    <Link to="/provider/onboarding" className="ic-btn-primary">
                      Register Your First Device
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {devices.map((dev) => {
                    const specs = dev.detected || dev.declared;
                    return (
                      <div key={dev.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link to={`/provider/devices/${dev.id}`} className="font-semibold text-sm hover:underline">
                              {dev.deviceName}
                            </Link>
                            <StatusBadge status={dev.online ? 'online' : dev.availabilityStatus} />
                            <VerificationBadge status={dev.verificationStatus} />
                          </div>
                          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {specs.os} · {specs.cpuCores} cores · {specs.ramAvailableGb}/{specs.ramTotalGb} GB RAM
                          </p>
                        </div>
                        <Link to={`/provider/devices/${dev.id}`} className="ic-btn-secondary text-xs shrink-0">
                          Inspect
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="lg:col-span-5 ic-surface p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Recent Execution History</h2>
                <Link to="/provider/jobs" className="text-sm font-semibold hover:underline" style={{ color: 'var(--brand-link)' }}>
                  Available jobs ({availableCount})
                </Link>
              </div>

              {history.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  No workloads accepted on your devices yet. Check Available Jobs once your device is active.
                </p>
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {history.slice(0, 4).map((job) => (
                    <div key={job.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{job.name}</div>
                        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {job.assignedDeviceName} · {job.creditLimit} cr
                        </div>
                      </div>
                      <StatusBadge status={job.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
