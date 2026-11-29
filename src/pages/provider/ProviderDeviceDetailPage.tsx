import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import {
  ConfirmDialog,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
  VerificationBadge,
} from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import type { ProviderDevice } from '../../types';

export function ProviderDeviceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const [device, setDevice] = useState<ProviderDevice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [command, setCommand] = useState<string | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);

  const loadDevice = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ device: ProviderDevice }>(`/api/provider/devices/${id}`);
      setDevice(data.device);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load device.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDevice();
  }, [loadDevice]);

  const handleGenerateToken = async () => {
    if (!device) return;
    try {
      const data = await apiRequest<{ command: string }>(`/api/provider/devices/${device.id}/agent-token`, {
        method: 'POST',
      });
      setCommand(data.command);
      pushToast({ title: 'Agent enrollment command ready', tone: 'info' });
    } catch (err) {
      pushToast({
        title: 'Token error',
        description: err instanceof Error ? err.message : 'Failed.',
        tone: 'error',
      });
    }
  };

  const handleDelete = async () => {
    if (!device) return;
    await apiRequest(`/api/provider/devices/${device.id}`, { method: 'DELETE' });
    pushToast({ title: 'Device deleted', tone: 'info' });
    navigate('/provider/devices', { replace: true });
  };

  return (
    <DashboardLayout
      role="provider"
      title={device ? device.deviceName : 'Device Details'}
      subtitle={device ? `Device ID: ${device.id}` : 'Compare declared vs agent-detected hardware'}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/provider/devices" className="ic-btn-secondary text-sm">
            Back to My Devices
          </Link>
          {device && (
            <button type="button" onClick={() => setRemoveOpen(true)} className="ic-btn-danger text-sm">
              Remove Device
            </button>
          )}
        </div>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={4} label="Loading device specifications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDevice} />
      ) : device ? (
        <div className="space-y-6">
          <div className="ic-surface p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={device.online ? 'online' : 'offline'} />
              <StatusBadge status={device.availabilityStatus} />
              <VerificationBadge status={device.verificationStatus} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleGenerateToken} className="ic-btn-primary text-xs">
                Generate Worker Agent Token
              </button>
              <button type="button" onClick={loadDevice} className="ic-btn-secondary text-xs">
                Refresh Status
              </button>
            </div>
          </div>

          {command && (
            <div className="ic-surface p-5 space-y-2">
              <div className="text-sm font-semibold">Run on host machine to verify hardware:</div>
              <pre className="p-3 rounded-md text-xs font-mono overflow-x-auto" style={{ backgroundColor: 'var(--bg-muted)' }}>
                {command}
              </pre>
            </div>
          )}

          <div className="ic-surface p-6 overflow-x-auto">
            <h2 className="text-base font-semibold mb-4">Hardware Provenance Comparison</h2>
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  <th className="py-2.5 pr-4 font-semibold">Field</th>
                  <th className="py-2.5 px-4 font-semibold">User Declared</th>
                  <th className="py-2.5 px-4 font-semibold">Detected by Worker Agent</th>
                  <th className="py-2.5 pl-4 font-semibold">Provenance</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {[
                  {
                    field: 'OS & Architecture',
                    dec: `${device.declared.os} (${device.declared.architecture})`,
                    det: device.detected ? `${device.detected.os} (${device.detected.architecture})` : 'Pending agent',
                    prov: device.fieldVerification.os,
                  },
                  {
                    field: 'CPU Model',
                    dec: device.declared.cpuModel,
                    det: device.detected?.cpuModel || 'Pending agent',
                    prov: device.fieldVerification.cpuModel,
                  },
                  {
                    field: 'Cores / Threads',
                    dec: `${device.declared.cpuCores}c / ${device.declared.cpuThreads}t`,
                    det: device.detected ? `${device.detected.cpuCores}c / ${device.detected.cpuThreads}t` : 'Pending agent',
                    prov: device.fieldVerification.cpuCores,
                  },
                  {
                    field: 'RAM (Avail / Total)',
                    dec: `${device.declared.ramAvailableGb} / ${device.declared.ramTotalGb} GB`,
                    det: device.detected ? `${device.detected.ramAvailableGb} / ${device.detected.ramTotalGb} GB` : 'Pending agent',
                    prov: device.fieldVerification.ramTotalGb,
                  },
                ].map((r) => (
                  <tr key={r.field}>
                    <td className="py-3 pr-4 font-medium">{r.field}</td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>{r.dec}</td>
                    <td className="py-3 px-4 font-mono text-xs">{r.det}</td>
                    <td className="py-3 pl-4"><VerificationBadge status={r.prov} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ConfirmDialog
            open={removeOpen}
            onClose={() => setRemoveOpen(false)}
            onConfirm={handleDelete}
            title="Remove device?"
            message={`Delete "${device.deviceName}" and revoke its agent credentials?`}
            confirmLabel="Remove Device"
            destructive
          />
        </div>
      ) : null}
    </DashboardLayout>
  );
}
