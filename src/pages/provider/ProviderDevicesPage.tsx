import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
  VerificationBadge,
} from '../../components/ui';
import { IconPlus } from '../../components/Icons';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ProviderDevice } from '../../types';

export function ProviderDevicesPage() {
  const { pushToast } = useToast();
  const [devices, setDevices] = useState<ProviderDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ProviderDevice | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadDevices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ devices: ProviderDevice[] }>('/api/provider/devices');
      setDevices(data.devices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your devices.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDevices();
  }, [loadDevices]);

  const updateAvailability = async (device: ProviderDevice, nextStatus: 'active' | 'paused' | 'disconnected') => {
    setBusyId(device.id);
    try {
      await apiRequest(`/api/provider/devices/${device.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ availabilityStatus: nextStatus }),
      });
      pushToast({
        title: `Device ${nextStatus === 'active' ? 'resumed' : nextStatus}`,
        description: `${device.deviceName} updated.`,
        tone: 'info',
      });
      await loadDevices();
    } catch (err) {
      pushToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Could not update device.',
        tone: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    setBusyId(removeTarget.id);
    try {
      await apiRequest(`/api/provider/devices/${removeTarget.id}`, { method: 'DELETE' });
      pushToast({ title: 'Device removed', description: `${removeTarget.deviceName} was deleted.`, tone: 'info' });
      setRemoveTarget(null);
      await loadDevices();
    } catch (err) {
      pushToast({
        title: 'Removal failed',
        description: err instanceof Error ? err.message : 'Could not remove device.',
        tone: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      role="provider"
      title="My Devices"
      subtitle="Manage hardware availability, inspect heartbeats, and verify specifications."
      actions={
        <Link to="/provider/onboarding" className="ic-btn-primary">
          <IconPlus size={16} />
          Register Device
        </Link>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={4} label="Loading registered devices..." />
      ) : error ? (
        <ErrorState title="Could not load devices" message={error} onRetry={loadDevices} />
      ) : devices.length === 0 ? (
        <EmptyState
          title="No compute devices registered"
          description="Onboard a laptop, desktop, or Raspberry Pi to verify hardware and participate in the network."
          action={
            <Link to="/provider/onboarding" className="ic-btn-primary">
              Start Device Onboarding
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {devices.map((dev) => {
            const specs = dev.detected || dev.declared;
            const isPaused = dev.availabilityStatus === 'paused';
            return (
              <article key={dev.id} className="ic-surface p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{dev.deviceName}</h2>
                      <StatusBadge status={dev.online ? 'online' : 'offline'} />
                      <StatusBadge status={dev.availabilityStatus} />
                      <VerificationBadge status={dev.verificationStatus} />
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {dev.deviceType} · {specs.os} ({specs.architecture}) · Last heartbeat:{' '}
                      {dev.lastHeartbeat ? new Date(dev.lastHeartbeat).toLocaleString() : 'Never connected'}
                    </p>
                  </div>
                  <Link to={`/provider/devices/${dev.id}`} className="ic-btn-secondary text-xs shrink-0">
                    View Specs &amp; Agent
                  </Link>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <dt style={{ color: 'var(--text-secondary)' }}>CPU</dt>
                    <dd className="font-medium mt-0.5">
                      {specs.cpuModel} ({specs.cpuCores}c / {specs.cpuThreads}t)
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: 'var(--text-secondary)' }}>RAM (Avail / Total)</dt>
                    <dd className="font-medium mt-0.5">
                      {specs.ramAvailableGb} / {specs.ramTotalGb} GB
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: 'var(--text-secondary)' }}>Storage (Avail / Total)</dt>
                    <dd className="font-medium mt-0.5">
                      {specs.storageAvailableGb} / {specs.storageTotalGb} GB
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: 'var(--text-secondary)' }}>GPU &amp; Network</dt>
                    <dd className="font-medium mt-0.5">
                      {specs.gpuModel && specs.gpuModel !== 'None' ? specs.gpuModel : 'No GPU'} ·{' '}
                      {specs.networkUploadMbps}/{specs.networkDownloadMbps} Mbps
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <button
                    type="button"
                    disabled={busyId === dev.id}
                    onClick={() => updateAvailability(dev, isPaused ? 'active' : 'paused')}
                    className="ic-btn-secondary text-xs min-h-[38px]"
                  >
                    {isPaused ? 'Resume Availability' : 'Pause Availability'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === dev.id || dev.availabilityStatus === 'disconnected'}
                    onClick={() => updateAvailability(dev, 'disconnected')}
                    className="ic-btn-secondary text-xs min-h-[38px]"
                  >
                    Disconnect Device
                  </button>
                  <button
                    type="button"
                    disabled={busyId === dev.id}
                    onClick={() => setRemoveTarget(dev)}
                    className="ic-btn-danger text-xs min-h-[38px]"
                  >
                    Remove Device
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={confirmRemove}
        title="Remove device permanently?"
        message={`Removing "${removeTarget?.deviceName}" deletes its telemetry history and revokes its Worker Agent credentials.`}
        confirmLabel="Remove Device"
        destructive
        loading={Boolean(busyId)}
      />
    </DashboardLayout>
  );
}
