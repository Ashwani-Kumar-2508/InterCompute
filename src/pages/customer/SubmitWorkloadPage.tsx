import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/DashboardLayout';
import { FormField, HonestyNoticeBanner } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { ApiError, apiRequest } from '../../lib/api';
import type { ComputeJob } from '../../types';

export function SubmitWorkloadPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { pushToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [workloadType, setWorkloadType] = useState('DAG Batch Compute');
  const [runtime, setRuntime] = useState('GhostInTheMachine DAG Manifest (JSON)');
  const [sourceRef, setSourceRef] = useState('');
  const [cpuCores, setCpuCores] = useState(searchParams.get('cores') || '2');
  const [ramGb, setRamGb] = useState(searchParams.get('ram') || '4');
  const [gpuRequired, setGpuRequired] = useState(searchParams.get('gpu') === 'true');
  const [storageGb, setStorageGb] = useState('10');
  const [estimatedMinutes, setEstimatedMinutes] = useState('15');
  const [creditLimit, setCreditLimit] = useState('25');
  const [deadline, setDeadline] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSourceRef(`${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};

    if (name.trim().length < 3) errors.name = 'Workload name must be at least 3 characters.';
    if (description.trim().length < 10) errors.description = 'Description must be at least 10 characters.';
    if (!sourceRef.trim()) errors.sourceRef = 'Provide a workload manifest, repository URL, or package file.';
    if (Number(cpuCores) < 1) errors.cpuCores = 'Specify at least 1 CPU core.';
    if (Number(ramGb) < 0.5) errors.ramGb = 'Specify at least 0.5 GB RAM.';
    if (Number(storageGb) < 1) errors.storageGb = 'Specify at least 1 GB storage.';
    if (Number(estimatedMinutes) < 1) errors.estimatedMinutes = 'Estimated duration must be >= 1 minute.';
    if (Number(creditLimit) < 1) errors.creditLimit = 'Credit ceiling must be >= 1.';
    if (!deadline) errors.deadline = 'Select a target deadline.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await apiRequest<{ job: ComputeJob }>('/api/customer/jobs', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          workloadType,
          runtime,
          sourceRef,
          cpuCores: Number(cpuCores),
          ramGb: Number(ramGb),
          gpuRequired,
          storageGb: Number(storageGb),
          estimatedMinutes: Number(estimatedMinutes),
          creditLimit: Number(creditLimit),
          deadline,
        }),
      });
      pushToast({
        title: 'Workload queued',
        description: `Job ${data.job.id} is ready for provider acceptance.`,
        tone: 'success',
      });
      navigate(`/customer/jobs/${data.job.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setFormError('Failed to submit workload.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="customer"
      title="Submit Workload"
      subtitle="Define compute requirements and queue a job for compatible provider nodes."
    >
      <HonestyNoticeBanner
        badge="Execution Scope"
        tone="warning"
        title="Supported formats & sandbox notice"
        message="This prototype validates and persists workload specifications and scheduling metadata. Arbitrary uploaded executables are not executed live until container/microVM isolation is wired."
      />

      <form onSubmit={handleSubmit} className="ic-surface p-6 sm:p-8 space-y-6 max-w-4xl" noValidate>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField id="job-name" label="Job / Workload Name" error={fieldErrors.name} required>
            <input
              id="job-name"
              type="text"
              placeholder="e.g. Monte Carlo DAG Benchmark"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="ic-input"
            />
          </FormField>

          <FormField id="job-type" label="Workload Type" required>
            <select
              id="job-type"
              value={workloadType}
              onChange={(e) => setWorkloadType(e.target.value)}
              className="ic-input"
            >
              <option value="DAG Batch Compute">DAG Batch Compute</option>
              <option value="Parameter Sweep">Parameter Sweep</option>
              <option value="Data Processing">Data Processing</option>
              <option value="Model Evaluation (CPU/GPU)">Model Evaluation (CPU/GPU)</option>
            </select>
          </FormField>
        </div>

        <FormField id="job-desc" label="Description" error={fieldErrors.description} required>
          <textarea
            id="job-desc"
            rows={3}
            placeholder="Describe task stages, checkpoint needs, and expected output format..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="ic-input py-2.5"
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            id="job-runtime"
            label="Supported Runtime / Execution Format"
            hint="Container and arbitrary binary runners are marked planned."
            required
          >
            <select
              id="job-runtime"
              value={runtime}
              onChange={(e) => setRuntime(e.target.value)}
              className="ic-input"
            >
              <option value="GhostInTheMachine DAG Manifest (JSON)">GhostInTheMachine DAG Manifest (JSON)</option>
              <option value="Python 3.11 Script (Tracked Simulation)">Python 3.11 Script (Tracked Simulation)</option>
              <option value="OCI Container Image Spec (Planned Sandbox)">OCI Container Image Spec (Planned Sandbox)</option>
            </select>
          </FormField>

          <FormField
            id="job-source"
            label="Workload Package or Source Manifest"
            error={fieldErrors.sourceRef}
            hint="Enter a manifest identifier or select a local package file."
            required
          >
            <div className="space-y-2">
              <input
                id="job-source"
                type="text"
                placeholder="e.g. dag_workflow_v1.json"
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                className="ic-input"
              />
              <input
                type="file"
                aria-label="Attach workload manifest file"
                onChange={handleFilePick}
                className="block w-full text-xs"
                style={{ color: 'var(--text-secondary)' }}
              />
            </div>
          </FormField>
        </div>

        <fieldset className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <legend className="text-sm font-semibold px-1">Resource &amp; Scheduling Constraints</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField id="job-cpu" label="CPU Cores Required" error={fieldErrors.cpuCores} required>
              <input
                id="job-cpu"
                type="number"
                min={1}
                max={256}
                value={cpuCores}
                onChange={(e) => setCpuCores(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="job-ram" label="RAM Required (GB)" error={fieldErrors.ramGb} required>
              <input
                id="job-ram"
                type="number"
                min={0.5}
                step={0.5}
                max={1024}
                value={ramGb}
                onChange={(e) => setRamGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="job-storage" label="Storage Required (GB)" error={fieldErrors.storageGb} required>
              <input
                id="job-storage"
                type="number"
                min={1}
                max={5000}
                value={storageGb}
                onChange={(e) => setStorageGb(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="job-duration" label="Estimated Execution (minutes)" error={fieldErrors.estimatedMinutes} required>
              <input
                id="job-duration"
                type="number"
                min={1}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField
              id="job-budget"
              label="Budget / Credit Ceiling"
              error={fieldErrors.creditLimit}
              hint="Prototype credit units (not real currency)"
              required
            >
              <input
                id="job-budget"
                type="number"
                min={1}
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
                className="ic-input"
              />
            </FormField>

            <FormField id="job-deadline" label="Target Deadline" error={fieldErrors.deadline} required>
              <input
                id="job-deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="ic-input"
              />
            </FormField>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm min-h-[44px]">
            <input
              type="checkbox"
              checked={gpuRequired}
              onChange={(e) => setGpuRequired(e.target.checked)}
              className="w-4 h-4"
            />
            <span>Require GPU-capable provider device</span>
          </label>
        </fieldset>

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button type="button" onClick={() => navigate('/customer/jobs')} className="ic-btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="ic-btn-primary">
            {submitting ? 'Submitting Workload...' : 'Submit Workload'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
