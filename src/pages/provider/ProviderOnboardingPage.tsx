import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { FormField, HonestyNoticeBanner, VerificationBadge } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { ApiError, apiRequest } from '../../lib/api';
import type { ProviderDevice } from '../../types';

export function ProviderOnboardingPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const [step, setStep] = useState<2 | 3 | 4>(2);
  const [createdDevice, setCreatedDevice] = useState<ProviderDevice | null>(null);

  // Step 2: Device Registration (User Declared)
  const [deviceName, setDeviceName] = useState('');
  const [deviceType, setDeviceType] = useState<'Laptop' | 'Desktop' | 'Raspberry Pi' | 'Other'>('Laptop');
  const [os, setOs] = useState('Windows 11');
  const [architecture, setArchitecture] = useState('x64');
  const [cpuModel, setCpuModel] = useState('');
  const [cpuCores, setCpuCores] = useState('4');
  const [cpuThreads, setCpuThreads] = useState('8');
  const [ramTotalGb, setRamTotalGb] = useState('16');
  const [ramAvailableGb, setRamAvailableGb] = useState('10');
  const [storageTotalGb, setStorageTotalGb] = useState('512');
  const [storageAvailableGb, setStorageAvailableGb] = useState('120');
  const [gpuModel, setGpuModel] = useState('');
  const [gpuVramGb, setGpuVramGb] = useState('0');
  const [networkUploadMbps, setNetworkUploadMbps] = useState('20');
  const [networkDownloadMbps, setNetworkDownloadMbps] = useState('100');
  const [availabilityPreference, setAvailabilityPreference] = useState('Evenings & Weekends');
  const [connectedReady, setConnectedReady] = useState(true);
  const [sharePublicly, setSharePublicly] = useState(true);
  const [shareRegion, setShareRegion] = useState(false);
  const [shareTelemetry, setShareTelemetry] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Step 3: Worker Agent Enrollment
  const [agentCommand, setAgentCommand] = useState<string | null>(null);
  const [generatingToken, setGeneratingToken] = useState(false);
  const [polling, setPolling] = useState(false);

  // Step 4: Agreement
  const [agreeResponsibilities, setAgreeResponsibilities] = useState(false);
  const [agreeMonitoring, setAgreeMonitoring] = useState(false);

  const refreshDevice = useCallback(async () => {
    if (!createdDevice) return;
    setPolling(true);
    try {
      const data = await apiRequest<{ device: ProviderDevice }>(`/api/provider/devices/${createdDevice.id}`);
      setCreatedDevice(data.device);
    } catch {
      // Keep current state cleanly
    } finally {
      setPolling(false);
    }
  }, [createdDevice]);

  useEffect(() => {
    if (step !== 3 || !createdDevice || createdDevice.verificationStatus === 'server_validated') {
      return;
    }
    const timer = window.setInterval(() => {
      void refreshDevice();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [step, createdDevice, refreshDevice]);

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (deviceName.trim().length < 2) errors.deviceName = 'Enter a device name.';
    if (!cpuModel.trim()) errors.cpuModel = 'Enter your CPU model.';
    if (Number(cpuCores) < 1) errors.cpuCores = 'Must be >= 1 core.';
    if (Number(cpuThreads) < Number(cpuCores)) errors.cpuThreads = 'Threads must be >= CPU cores.';
    if (Number(ramAvailableGb) > Number(ramTotalGb)) errors.ramAvailableGb = 'Cannot exceed total RAM.';
    if (Number(storageAvailableGb) > Number(storageTotalGb)) errors.storageAvailableGb = 'Cannot exceed total storage.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await apiRequest<{ device: ProviderDevice }>('/api/provider/devices', {
        method: 'POST',
        body: JSON.stringify({
          deviceName,
          deviceType,
          os,
          architecture,
          cpuModel,
          cpuCores: Number(cpuCores),
          cpuThreads: Number(cpuThreads),
          ramTotalGb: Number(ramTotalGb),
          ramAvailableGb: Number(ramAvailableGb),
          storageTotalGb: Number(storageTotalGb),
          storageAvailableGb: Number(storageAvailableGb),
          gpuModel,
          gpuVramGb: Number(gpuVramGb) || 0,
          networkUploadMbps: Number(networkUploadMbps),
          networkDownloadMbps: Number(networkDownloadMbps),
          availabilityPreference,
          connectedReady,
          sharePublicly,
          shareRegion,
          shareTelemetry,
        }),
      });
      setCreatedDevice(data.device);
      setStep(3);
      pushToast({
        title: 'Device saved as User Declared',
        description: 'Proceed to Step 3 to verify specs with the Worker Agent.',
        tone: 'success',
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setFormError('Unable to register device.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateToken = async () => {
    if (!createdDevice) return;
    setGeneratingToken(true);
    try {
      const data = await apiRequest<{ command: string }>(`/api/provider/devices/${createdDevice.id}/agent-token`, {
        method: 'POST',
      });
      setAgentCommand(data.command);
      pushToast({ title: 'Enrollment command generated', description: 'Valid for 30 minutes.', tone: 'info' });
    } catch (err) {
      pushToast({
        title: 'Could not generate token',
        description: err instanceof Error ? err.message : 'Request failed.',
        tone: 'error',
      });
    } finally {
      setGeneratingToken(false);
    }
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeResponsibilities || !agreeMonitoring) {
      setFormError('Please confirm both provider agreement acknowledgements.');
      return;
    }
    if (!createdDevice) return;
    setSubmitting(true);
    try {
      await apiRequest(`/api/provider/devices/${createdDevice.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ agreementAccepted: true }),
      });
      pushToast({
        title: 'Provider onboarding complete',
        description:
          createdDevice.verificationStatus === 'server_validated'
            ? 'Your device is verified and ready.'
            : 'Saved with Pending Verification status until the Worker Agent connects.',
        tone: 'success',
      });
      navigate('/provider/dashboard', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to finalize agreement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="provider"
      title="Provider Device Onboarding"
      subtitle="Register hardware specifications, verify them with the Worker Agent, and review provider terms."
    >
      {/* Stepper */}
      <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Onboarding steps">
        {[
          { num: 1, title: 'Personal Info', state: 'Done' },
          { num: 2, title: 'Device Registration', state: step === 2 ? 'Current' : step > 2 ? 'Done' : 'Pending' },
          { num: 3, title: 'Agent Verification', state: step === 3 ? 'Current' : step > 3 ? 'Done' : 'Pending' },
          { num: 4, title: 'Provider Agreement', state: step === 4 ? 'Current' : 'Pending' },
        ].map((item) => (
          <li
            key={item.num}
            className="ic-surface p-3.5 flex items-center justify-between gap-2"
            style={{
              borderColor: item.state === 'Current' ? 'var(--brand-primary)' : 'var(--border-subtle)',
              backgroundColor: item.state === 'Current' ? 'var(--bg-subtle)' : 'var(--bg-surface)',
            }}
          >
            <div>
              <div className="font-mono text-xs" style={{ color: 'var(--brand-link)' }}>
                STEP 0{item.num}
              </div>
              <div className="text-sm font-semibold">{item.title}</div>
            </div>
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {item.state}
            </span>
          </li>
        ))}
      </ol>

      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="ic-surface p-6 sm:p-8 space-y-6 max-w-4xl" noValidate>
          <HonestyNoticeBanner
            badge="Trust Boundary"
            title="User Declared Specifications"
            message="Values entered in this browser form are tagged User Declared and never trusted as verified hardware capacity until confirmed by the Worker Agent."
          />

          {formError && (
            <div
              role="alert"
              className="p-3.5 text-sm rounded-lg"
              style={{
                backgroundColor: 'var(--status-error-bg)',
                border: '1px solid var(--status-error-border)',
                color: 'var(--status-error-text)',
              }}
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField id="dev-name" label="Device Name" error={fieldErrors.deviceName} required>
              <input
                id="dev-name"
                type="text"
                placeholder="e.g. Lab Desktop Workstation"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-type" label="Device Type" required>
              <select
                id="dev-type"
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value as 'Laptop' | 'Desktop' | 'Raspberry Pi' | 'Other')}
                className="ic-input"
              >
                <option value="Laptop">Laptop</option>
                <option value="Desktop">Desktop</option>
                <option value="Raspberry Pi">Raspberry Pi</option>
                <option value="Other">Other supported device</option>
              </select>
            </FormField>

            <FormField id="dev-os" label="Operating System" required>
              <input id="dev-os" type="text" value={os} onChange={(e) => setOs(e.target.value)} className="ic-input" />
            </FormField>

            <FormField id="dev-arch" label="Architecture" required>
              <select
                id="dev-arch"
                value={architecture}
                onChange={(e) => setArchitecture(e.target.value)}
                className="ic-input"
              >
                <option value="x64">x64 / x86_64</option>
                <option value="arm64">ARM64 / aarch64</option>
              </select>
            </FormField>

            <FormField id="dev-cpu-model" label="CPU Model" error={fieldErrors.cpuModel} required>
              <input
                id="dev-cpu-model"
                type="text"
                placeholder="e.g. AMD Ryzen 7 7840HS"
                value={cpuModel}
                onChange={(e) => setCpuModel(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField id="dev-cores" label="CPU Cores" error={fieldErrors.cpuCores} required>
                <input
                  id="dev-cores"
                  type="number"
                  min={1}
                  value={cpuCores}
                  onChange={(e) => setCpuCores(e.target.value)}
                  className="ic-input"
                />
              </FormField>
              <FormField id="dev-threads" label="CPU Threads" error={fieldErrors.cpuThreads} required>
                <input
                  id="dev-threads"
                  type="number"
                  min={1}
                  value={cpuThreads}
                  onChange={(e) => setCpuThreads(e.target.value)}
                  className="ic-input"
                />
              </FormField>
            </div>

            <FormField id="dev-ram-total" label="Total RAM (GB)" required>
              <input
                id="dev-ram-total"
                type="number"
                step="0.5"
                min={0.5}
                value={ramTotalGb}
                onChange={(e) => setRamTotalGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-ram-avail" label="Available RAM to Share (GB)" error={fieldErrors.ramAvailableGb} required>
              <input
                id="dev-ram-avail"
                type="number"
                step="0.5"
                min={0.5}
                value={ramAvailableGb}
                onChange={(e) => setRamAvailableGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-stor-total" label="Total Storage (GB)" required>
              <input
                id="dev-stor-total"
                type="number"
                min={1}
                value={storageTotalGb}
                onChange={(e) => setStorageTotalGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-stor-avail" label="Available Storage to Share (GB)" error={fieldErrors.storageAvailableGb} required>
              <input
                id="dev-stor-avail"
                type="number"
                min={1}
                value={storageAvailableGb}
                onChange={(e) => setStorageAvailableGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-gpu" label="GPU Model (optional)">
              <input
                id="dev-gpu"
                type="text"
                placeholder="None or e.g. NVIDIA RTX 4060"
                value={gpuModel}
                onChange={(e) => setGpuModel(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-vram" label="Available VRAM (GB)">
              <input
                id="dev-vram"
                type="number"
                min={0}
                value={gpuVramGb}
                onChange={(e) => setGpuVramGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-up" label="Network Upload (Mbps)" required>
              <input
                id="dev-up"
                type="number"
                min={1}
                value={networkUploadMbps}
                onChange={(e) => setNetworkUploadMbps(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="dev-down" label="Network Download (Mbps)" required>
              <input
                id="dev-down"
                type="number"
                min={1}
                value={networkDownloadMbps}
                onChange={(e) => setNetworkDownloadMbps(e.target.value)}
                className="ic-input"
              />
            </FormField>
          </div>

          <FormField id="dev-avail" label="Availability Preferences">
            <select
              id="dev-avail"
              value={availabilityPreference}
              onChange={(e) => setAvailabilityPreference(e.target.value)}
              className="ic-input"
            >
              <option value="Always Available (Manual Pause)">Always Available (Manual Pause)</option>
              <option value="Evenings & Weekends">Evenings &amp; Weekends</option>
              <option value="Idle / Overnight Only">Idle / Overnight Only</option>
            </select>
          </FormField>

          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <label className="flex items-center gap-2.5 text-sm min-h-[40px]">
              <input
                type="checkbox"
                checked={connectedReady}
                onChange={(e) => setConnectedReady(e.target.checked)}
                className="w-4 h-4"
              />
              <span>Device is currently connected and ready once verified</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm min-h-[40px]">
              <input
                type="checkbox"
                checked={sharePublicly}
                onChange={(e) => setSharePublicly(e.target.checked)}
                className="w-4 h-4"
              />
              <span>List anonymized hardware specifications in Explore Network</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm min-h-[40px]">
              <input
                type="checkbox"
                checked={shareRegion}
                onChange={(e) => setShareRegion(e.target.checked)}
                className="w-4 h-4"
              />
              <span>Share broad country/region publicly (never exact location or IP)</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm min-h-[40px]">
              <input
                type="checkbox"
                checked={shareTelemetry}
                onChange={(e) => setShareTelemetry(e.target.checked)}
                className="w-4 h-4"
              />
              <span>Allow live CPU/RAM utilization tracking when Worker Agent runs</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={submitting} className="ic-btn-primary">
              {submitting ? 'Saving Device...' : 'Continue to Resource Verification'}
            </button>
          </div>
        </form>
      )}

      {step === 3 && createdDevice && (
        <div className="ic-surface p-6 sm:p-8 space-y-6 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Resource Detection &amp; Verification</h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                The InterCompute Worker Agent detects actual OS, CPU, and memory values on the host
                machine and authenticates them with a one-time enrollment token.
              </p>
            </div>
            <VerificationBadge status={createdDevice.verificationStatus} />
          </div>

          <div className="p-4 rounded-lg border space-y-3" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">Connect InterCompute Worker Agent</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Run this command inside the InterCompute project directory on the target device.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateToken}
                disabled={generatingToken}
                className="ic-btn-primary text-xs"
              >
                {generatingToken ? 'Generating...' : agentCommand ? 'Regenerate Command' : 'Connect Worker Agent'}
              </button>
            </div>

            {agentCommand && (
              <div className="p-3 rounded-md border font-mono text-xs break-all" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                {agentCommand}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={refreshDevice} disabled={polling} className="ic-btn-secondary text-xs">
                {polling ? 'Checking...' : 'Check Agent Status'}
              </button>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {createdDevice.verificationStatus === 'server_validated'
                  ? `Agent verified at ${createdDevice.lastHeartbeat ? new Date(createdDevice.lastHeartbeat).toLocaleTimeString() : 'just now'}.`
                  : 'Waiting for agent connection. You can also save as pending and verify later.'}
              </span>
            </div>
          </div>

          {/* Side-by-side comparison */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  <th className="py-2.5 pr-4 font-semibold">Specification</th>
                  <th className="py-2.5 px-4 font-semibold">User Declared</th>
                  <th className="py-2.5 px-4 font-semibold">Detected by Worker Agent</th>
                  <th className="py-2.5 pl-4 font-semibold">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {[
                  {
                    label: 'Operating System',
                    declared: `${createdDevice.declared.os} (${createdDevice.declared.architecture})`,
                    detected: createdDevice.detected
                      ? `${createdDevice.detected.os} (${createdDevice.detected.architecture})`
                      : 'Not connected',
                    status: createdDevice.fieldVerification.os,
                  },
                  {
                    label: 'CPU Model',
                    declared: createdDevice.declared.cpuModel,
                    detected: createdDevice.detected?.cpuModel || 'Not connected',
                    status: createdDevice.fieldVerification.cpuModel,
                  },
                  {
                    label: 'CPU Cores / Threads',
                    declared: `${createdDevice.declared.cpuCores}c / ${createdDevice.declared.cpuThreads}t`,
                    detected: createdDevice.detected
                      ? `${createdDevice.detected.cpuCores}c / ${createdDevice.detected.cpuThreads}t`
                      : 'Not connected',
                    status: createdDevice.fieldVerification.cpuCores,
                  },
                  {
                    label: 'Total / Available RAM',
                    declared: `${createdDevice.declared.ramTotalGb} GB / ${createdDevice.declared.ramAvailableGb} GB`,
                    detected: createdDevice.detected
                      ? `${createdDevice.detected.ramTotalGb} GB / ${createdDevice.detected.ramAvailableGb} GB`
                      : 'Not connected',
                    status: createdDevice.fieldVerification.ramTotalGb,
                  },
                  {
                    label: 'Hardware TPM / Sensor Attestation',
                    declared: 'N/A',
                    detected: 'No hardware attestation verifier connected',
                    status: createdDevice.fieldVerification.hardwareAttestation,
                  },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 pr-4 font-medium">{row.label}</td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>
                      {row.declared}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{row.detected}</td>
                    <td className="py-3 pl-4">
                      <VerificationBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button type="button" onClick={() => setStep(2)} className="ic-btn-secondary">
              Back
            </button>
            <button type="button" onClick={() => setStep(4)} className="ic-btn-primary">
              {createdDevice.verificationStatus === 'server_validated'
                ? 'Continue to Provider Agreement'
                : 'Save as Pending & Continue'}
            </button>
          </div>
        </div>
      )}

      {step === 4 && createdDevice && (
        <form onSubmit={handleCompleteOnboarding} className="ic-surface p-6 sm:p-8 space-y-6 max-w-3xl">
          <h2 className="text-xl font-bold">Provider Agreement &amp; Completion</h2>

          {formError && (
            <div
              role="alert"
              className="p-3.5 text-sm rounded-lg"
              style={{
                backgroundColor: 'var(--status-error-bg)',
                border: '1px solid var(--status-error-border)',
                color: 'var(--status-error-text)',
              }}
            >
              {formError}
            </div>
          )}

          <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>Availability Control:</strong> You can pause
              availability, disconnect, or permanently remove any registered device at any time from My Devices.
            </p>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>Monitoring Transparency:</strong> When the Worker
              Agent is running, InterCompute records heartbeats, CPU load, and memory availability. Device
              temperature and power consumption are read only where supported sensor drivers exist.
            </p>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>Verification State:</strong>{' '}
              {createdDevice.verificationStatus === 'server_validated'
                ? 'This device has completed Worker Agent verification.'
                : 'This device is currently Pending Verification and can be verified later from the Verification page.'}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <label className="flex items-start gap-2.5 text-sm min-h-[44px] py-1">
              <input
                type="checkbox"
                checked={agreeResponsibilities}
                onChange={(e) => setAgreeResponsibilities(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>I understand my resource-sharing responsibilities and know I can pause availability anytime.</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm min-h-[44px] py-1">
              <input
                type="checkbox"
                checked={agreeMonitoring}
                onChange={(e) => setAgreeMonitoring(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>I consent to heartbeat, utilization, and supported sensor monitoring while the agent runs.</span>
            </label>
          </div>

          <div className="flex justify-between gap-3 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button type="button" onClick={() => setStep(3)} className="ic-btn-secondary">
              Back to Verification
            </button>
            <button type="submit" disabled={submitting} className="ic-btn-primary">
              {submitting ? 'Finishing...' : 'Finish & Open Provider Dashboard'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
