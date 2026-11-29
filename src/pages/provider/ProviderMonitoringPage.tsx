import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SvgAreaChart } from '../../components/SvgChart';
import { EmptyState, ErrorState, HonestyNoticeBanner, LoadingSkeleton } from '../../components/ui';
import { SIMULATED_TELEMETRY_SERIES } from '../../data/illustrativeBenchmark';
import { apiRequest } from '../../lib/api';
import type { ProviderDevice } from '../../types';

export function ProviderMonitoringPage() {
  const [devices, setDevices] = useState<ProviderDevice[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [simulatePreview, setSimulatePreview] = useState(false);

  const loadDevices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ devices: ProviderDevice[] }>('/api/provider/devices');
      setDevices(data.devices);
      if (data.devices.length > 0) {
        setSelectedId((prev) => prev || data.devices[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load device monitoring.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDevices();
  }, [loadDevices]);

  const activeDevice = devices.find((d) => d.id === selectedId) || devices[0];
  const liveSamples = activeDevice?.telemetry || [];
  const hasLiveSamples = liveSamples.length > 0 && !simulatePreview;

  const cpuPoints = hasLiveSamples
    ? liveSamples.map((s) => ({
        label: new Date(s.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
        value: s.cpuPercent,
      }))
    : simulatePreview
    ? SIMULATED_TELEMETRY_SERIES.map((p) => ({ label: p.label, value: p.cpu }))
    : [];

  const ramPoints = hasLiveSamples
    ? liveSamples.map((s) => ({
        label: new Date(s.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
        value: s.ramPercent,
      }))
    : simulatePreview
    ? SIMULATED_TELEMETRY_SERIES.map((p) => ({ label: p.label, value: p.ram }))
    : [];

  return (
    <DashboardLayout
      role="provider"
      title="Resource Monitoring"
      subtitle="Inspect CPU/RAM streams from connected Worker Agents and sensor availability."
      actions={
        <button
          type="button"
          onClick={() => setSimulatePreview((v) => !v)}
          aria-pressed={simulatePreview}
          className="ic-btn-secondary text-xs"
        >
          {simulatePreview ? 'Use Live Agent Stream' : 'Preview Simulated Telemetry'}
        </button>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={4} label="Loading telemetry streams..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDevices} />
      ) : devices.length === 0 ? (
        <EmptyState
          title="No devices to monitor"
          description="Register a device and run the Worker Agent to stream live CPU and RAM telemetry."
          action={
            <Link to="/provider/onboarding" className="ic-btn-primary">
              Register Device
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {devices.length > 1 && (
            <div className="flex items-center gap-3">
              <label htmlFor="mon-device-select" className="text-sm font-medium">
                Select Device:
              </label>
              <select
                id="mon-device-select"
                value={activeDevice?.id || ''}
                onChange={(e) => setSelectedId(e.target.value)}
                className="ic-input max-w-xs"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.deviceName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {simulatePreview ? (
            <HonestyNoticeBanner
              badge="Simulated Data"
              tone="warning"
              title="Simulated telemetry preview active"
              message="Charts below show sample utilization data for UI preview. Toggle back to inspect live Worker Agent heartbeats."
            />
          ) : !hasLiveSamples ? (
            <HonestyNoticeBanner
              badge="Waiting for Agent"
              title="No live telemetry samples recorded yet"
              message="Run the Worker Agent command from Verification or Device Details to stream real CPU and RAM utilization every 5 seconds."
            />
          ) : null}

          {cpuPoints.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SvgAreaChart
                questionTitle="What is CPU utilization over recent heartbeats?"
                unit="%"
                points={cpuPoints}
                isSimulated={!hasLiveSamples}
                strokeColor="var(--brand-primary)"
              />
              <SvgAreaChart
                questionTitle="What is RAM utilization over recent heartbeats?"
                unit="%"
                points={ramPoints}
                isSimulated={!hasLiveSamples}
                strokeColor="var(--brand-secondary)"
              />
            </div>
          )}

          {/* Sensor & Network Capability Cards */}
          {activeDevice && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="ic-surface p-5 space-y-1">
                <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Network Link (Declared)
                </div>
                <div className="text-lg font-bold">
                  {activeDevice.declared.networkUploadMbps} / {activeDevice.declared.networkDownloadMbps} Mbps
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Upload / Download envelope
                </div>
              </div>

              <div className="ic-surface p-5 space-y-1">
                <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  GPU Utilization
                </div>
                <div className="text-lg font-bold">Unavailable</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Requires native NVIDIA/ROCm telemetry driver
                </div>
              </div>

              <div className="ic-surface p-5 space-y-1">
                <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Temperature Sensor
                </div>
                <div className="text-lg font-bold">Unavailable</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  No supported thermal sensor connected
                </div>
              </div>

              <div className="ic-surface p-5 space-y-1">
                <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Power Draw
                </div>
                <div className="text-lg font-bold">Unavailable</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Requires hardware power meter / RAPL driver
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
