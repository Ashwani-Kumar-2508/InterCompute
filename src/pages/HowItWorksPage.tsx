import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';

interface PipelineStage {
  id: string;
  label: string;
  actor: string;
  summary: string;
  status: string;
}

const CUSTOMER_PIPELINE: PipelineStage[] = [
  {
    id: 'c-customer',
    label: 'Customer',
    actor: 'Account',
    summary: 'Authenticated customer signs in through an HttpOnly cookie session.',
    status: 'Implemented',
  },
  {
    id: 'c-submit',
    label: 'Workload Submission',
    actor: 'Submit Form',
    summary: 'Customer declares CPU, RAM, GPU, storage, runtime format, deadline, and credit ceiling.',
    status: 'Implemented',
  },
  {
    id: 'c-discovery',
    label: 'Resource Discovery',
    actor: 'Feasibility Gate',
    summary: 'Queries consented, available provider devices matching hard resource bounds.',
    status: 'Implemented (Basic Match)',
  },
  {
    id: 'c-scheduling',
    label: 'Scheduling',
    actor: 'Risk Engine',
    summary: 'Selects optimal placement based on uplink throughput and node availability.',
    status: 'Simulated / Provider Queue',
  },
  {
    id: 'c-device',
    label: 'Provider Device',
    actor: 'Verified Node',
    summary: 'Verified worker node accepts the queued workload assignment.',
    status: 'Implemented (Queue Handoff)',
  },
  {
    id: 'c-isolated',
    label: 'Isolated Execution',
    actor: 'Sandbox Runtime',
    summary: 'Runs workload inside resource-capped containers/microVMs with periodic checkpoints.',
    status: 'Planned (Not Executed Live)',
  },
  {
    id: 'c-result',
    label: 'Result Delivery',
    actor: 'Output Store',
    summary: 'Returns final artifacts, status timeline, and checksums to the customer console.',
    status: 'Tracked Metadata',
  },
];

const PROVIDER_PIPELINE: PipelineStage[] = [
  {
    id: 'p-reg',
    label: 'Provider Registration',
    actor: 'Onboarding Step 1-2',
    summary: 'Provider registers an account and declares baseline device details.',
    status: 'Implemented',
  },
  {
    id: 'p-detect',
    label: 'Device Detection',
    actor: 'Worker Agent',
    summary: 'Local Worker Agent inspects actual OS, architecture, CPU threads, and memory.',
    status: 'Implemented (node agent)',
  },
  {
    id: 'p-verify',
    label: 'Resource Verification',
    actor: 'Backend API',
    summary: 'API validates agent-detected values separately from user-declared browser form data.',
    status: 'Implemented',
  },
  {
    id: 'p-approve',
    label: 'Node Approval',
    actor: 'Verification Gate',
    summary: 'Device moves from Pending Verification to Server Validated once enrollment succeeds.',
    status: 'Implemented',
  },
  {
    id: 'p-heartbeat',
    label: 'Heartbeats',
    actor: 'Liveness Loop',
    summary: 'Enrolled agent streams CPU load, memory usage, and availability status every 5 seconds.',
    status: 'Implemented',
  },
  {
    id: 'p-available',
    label: 'Available for Jobs',
    actor: 'Scheduler Pool',
    summary: 'Provider controls pause/resume state and sees matching workloads.',
    status: 'Implemented',
  },
  {
    id: 'p-exec',
    label: 'Workload Execution',
    actor: 'Compute Runner',
    summary: 'Executes accepted tasks within declared CPU/RAM caps and thermal limits.',
    status: 'Planned Sandbox',
  },
  {
    id: 'p-rewards',
    label: 'Rewards',
    actor: 'Credit Ledger',
    summary: 'Tracks estimated prototype credits per completed execution.',
    status: 'Prototype Ledger',
  },
];

export function HowItWorksPage() {
  const [activeCustomer, setActiveCustomer] = useState(CUSTOMER_PIPELINE[0]);
  const [activeProvider, setActiveProvider] = useState(PROVIDER_PIPELINE[0]);

  return (
    <PublicLayout>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        <header className="max-w-2xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold">How InterCompute Works</h1>
          <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
            Select any stage in either workflow below to inspect responsibilities, verification
            boundaries, and current implementation status.
          </p>
        </header>

        {/* Customer Workflow */}
        <section className="ic-surface p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold uppercase" style={{ color: 'var(--brand-link)' }}>
                Workflow A
              </span>
              <h2 className="text-2xl font-bold mt-1">Customer Workload Pipeline</h2>
            </div>
            <Link to="/register?role=customer" className="ic-btn-primary text-sm">
              Start as Customer
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
            {CUSTOMER_PIPELINE.map((stage, idx) => {
              const selected = activeCustomer.id === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveCustomer(stage)}
                  aria-pressed={selected}
                  className="p-3.5 rounded-lg border text-left transition-colors min-h-[72px] flex flex-col justify-between"
                  style={{
                    backgroundColor: selected ? 'var(--bg-subtle)' : 'var(--bg-canvas)',
                    borderColor: selected ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <span className="font-mono text-xs" style={{ color: 'var(--brand-link)' }}>
                    0{idx + 1}
                  </span>
                  <span className="text-xs font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="p-5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase" style={{ color: 'var(--brand-link)' }}>
                {activeCustomer.actor}
              </div>
              <h3 className="text-lg font-semibold">{activeCustomer.label}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeCustomer.summary}
              </p>
            </div>
            <span
              className="text-xs font-semibold px-3 py-1.5 self-start shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              {activeCustomer.status}
            </span>
          </div>
        </section>

        {/* Provider Workflow */}
        <section className="ic-surface p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold uppercase" style={{ color: 'var(--brand-link)' }}>
                Workflow B
              </span>
              <h2 className="text-2xl font-bold mt-1">Provider Node Lifecycle</h2>
            </div>
            <Link to="/register?role=provider" className="ic-btn-secondary text-sm">
              Onboard a Device
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PROVIDER_PIPELINE.map((stage, idx) => {
              const selected = activeProvider.id === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveProvider(stage)}
                  aria-pressed={selected}
                  className="p-4 rounded-lg border text-left transition-colors flex flex-col justify-between gap-2 min-h-[80px]"
                  style={{
                    backgroundColor: selected ? 'var(--bg-subtle)' : 'var(--bg-canvas)',
                    borderColor: selected ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs" style={{ color: 'var(--brand-link)' }}>
                      0{idx + 1}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {stage.actor}
                    </span>
                  </div>
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="p-5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase" style={{ color: 'var(--brand-link)' }}>
                {activeProvider.actor}
              </div>
              <h3 className="text-lg font-semibold">{activeProvider.label}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeProvider.summary}
              </p>
            </div>
            <span
              className="text-xs font-semibold px-3 py-1.5 self-start shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              {activeProvider.status}
            </span>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
