import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { apiRequest } from '../lib/api';
import type { NetworkSummary } from '../types';
import { ILLUSTRATIVE_BENCHMARK_METRICS } from '../data/illustrativeBenchmark';
import { ErrorState, HonestyNoticeBanner, LoadingSkeleton, StatCard } from '../components/ui';
import { IconActivity, IconCpu, IconNode, IconShield } from '../components/Icons';

const TOPOLOGY_NODES = [
  {
    id: 'scheduler',
    label: 'Scheduler',
    subtitle: 'Feasibility Gate F(i,k)',
    x: 210,
    y: 44,
    detail: 'Filters candidate nodes by memory bounds, runtime capabilities, and verification state before scoring.',
  },
  {
    id: 'worker-a',
    label: 'Workstation A',
    subtitle: '18 Mbps uplink · Verified',
    x: 68,
    y: 162,
    detail: 'Scores placement via asymmetric bandwidth limits (b_kl = min(U_k, D_l)) and preemption risk.',
  },
  {
    id: 'worker-b',
    label: 'Replica Store',
    subtitle: 'Async delta checkpoint',
    x: 352,
    y: 162,
    detail: 'Stores incremental state deltas in the background so crashed tasks resume without full recompute.',
  },
];

const EXECUTION_STEPS = [
  {
    step: '01',
    title: 'Customer submits a workload',
    detail: 'Define CPU, memory, storage, runtime format, deadline, and budget limits for the task.',
  },
  {
    step: '02',
    title: 'InterCompute finds suitable devices',
    detail: 'The feasibility gate screens registered nodes by verified capacity, availability, and network uplink.',
  },
  {
    step: '03',
    title: 'Selected provider executes in isolation',
    detail: 'Scheduled workloads are intended to run inside isolated containers or microVMs (runtime isolation planned).',
  },
  {
    step: '04',
    title: 'Customer receives the result',
    detail: 'Outputs and execution logs return with integrity checksums and stage-by-stage timeline tracking.',
  },
  {
    step: '05',
    title: 'Provider earns credits or rewards',
    detail: 'Contributed compute cycles are recorded in the provider ledger once execution completes.',
  },
];

const PILLARS = [
  {
    title: 'Distributed resource utilization',
    status: 'Core model',
    detail: 'Coordinates idle desktop, laptop, and edge hardware instead of leaving local compute unused.',
  },
  {
    title: 'Risk-aware resource scheduling',
    status: 'Based on GhostInTheMachine',
    detail: 'Models asymmetric residential upload links and node preemption risk during task placement.',
  },
  {
    title: 'Transparent resource information',
    status: 'Implemented in prototype',
    detail: 'Separates user-declared hardware claims from Worker Agent detection and server validation.',
  },
  {
    title: 'Fault-aware execution',
    status: 'Research engine ready',
    detail: 'Supports incremental state-delta checkpointing concepts to reduce recomputation after node churn.',
  },
  {
    title: 'Hardware telemetry and monitoring',
    status: 'CPU/RAM live via agent',
    detail: 'Tracks heartbeats, CPU load, and memory availability; thermal and power sensors require host drivers.',
  },
  {
    title: 'Secure, isolated execution',
    status: 'Planned milestone',
    detail: 'Designed around unprivileged containers and attestation checks; sandboxed runtime is not yet wired.',
  },
];

export function LandingPage() {
  const [selectedTopo, setSelectedTopo] = useState(TOPOLOGY_NODES[0]);
  const [summary, setSummary] = useState<NetworkSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [showIllustrative, setShowIllustrative] = useState(false);

  const loadSummary = async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const data = await apiRequest<NetworkSummary>('/api/network/summary');
      setSummary(data);
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : 'Unable to load network metrics.');
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    void loadSummary();
  }, []);

  return (
    <PublicLayout>
      {/* Hero Section: asymmetric two-column technical composition */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1
              className="font-bold leading-[1.1]"
              style={{ fontSize: 'clamp(2.125rem, 4.4vw, 3.25rem)', color: 'var(--text-primary)' }}
            >
              Computing Power, Shared.
            </h1>
            <p className="text-base sm:text-lg max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              InterCompute connects people who need computing capacity for their workloads with
              contributors who share idle laptops, desktops, and supported edge devices across a
              transparent peer-to-peer marketplace.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register?role=customer" className="ic-btn-primary">
                Start Computing
              </Link>
              <Link to="/register?role=provider" className="ic-btn-secondary">
                Become a Provider
              </Link>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Active prototype: account management, device verification via Worker Agent, and workload tracking are live. Sandboxed execution and payout settlement are documented on{' '}
              <Link to="/about" className="underline font-medium" style={{ color: 'var(--brand-link)' }}>
                the About page
              </Link>
              .
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="ic-surface p-5 sm:p-6 space-y-4" style={{ boxShadow: 'var(--shadow-sm)' }}>
              <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  Coordination Model Schematic
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--brand-link)' }}>
                  Select a node to inspect
                </span>
              </div>

              <svg
                viewBox="0 0 420 225"
                className="w-full h-auto block"
                role="img"
                aria-label="Interactive distributed scheduler and replica schematic"
              >
                <line x1="210" y1="68" x2="96" y2="146" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="210" y1="68" x2="324" y2="146" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="126" y1="168" x2="294" y2="168" stroke="var(--brand-secondary)" strokeWidth="1.75" />

                {TOPOLOGY_NODES.map((node) => {
                  const isSelected = selectedTopo.id === node.id;
                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.label}: ${node.subtitle}`}
                      onClick={() => setSelectedTopo(node)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedTopo(node);
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={node.x - 64}
                        y={node.y - 24}
                        width="128"
                        height="52"
                        rx="8"
                        fill={isSelected ? 'var(--bg-subtle)' : 'var(--bg-surface)'}
                        stroke={isSelected ? 'var(--brand-primary)' : 'var(--border-strong)'}
                        strokeWidth={isSelected ? '2' : '1.25'}
                      />
                      <text
                        x={node.x}
                        y={node.y - 2}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill="var(--text-primary)"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 15}
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--text-secondary)"
                      >
                        {node.subtitle}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div
                className="p-3.5 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="font-semibold text-xs uppercase tracking-wide" style={{ color: 'var(--brand-link)' }}>
                  {selectedTopo.label}
                </div>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-primary)' }}>
                  {selectedTopo.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works: 5-stage horizontal sequence */}
      <section className="border-y py-14" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold">How InterCompute coordinates a workload</h2>
              <p className="text-sm sm:text-base mt-2" style={{ color: 'var(--text-secondary)' }}>
                Five explicit stages connect a submitted job to an eligible provider device and back.
              </p>
            </div>
            <Link to="/how-it-works" className="text-sm font-semibold hover:underline" style={{ color: 'var(--brand-link)' }}>
              View full workflow diagrams
            </Link>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {EXECUTION_STEPS.map((item) => (
              <li
                key={item.step}
                className="p-4 rounded-lg border flex flex-col gap-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span className="font-mono text-xs font-semibold" style={{ color: 'var(--brand-link)' }}>
                  STEP {item.step}
                </span>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Two-Sided Platform Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold">Built for two sides of the compute marketplace</h2>
          <p className="text-sm sm:text-base mt-2" style={{ color: 'var(--text-secondary)' }}>
            Dedicated workspaces separate workload submission from device verification and telemetry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="ic-surface p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="font-mono text-xs font-semibold uppercase" style={{ color: 'var(--brand-link)' }}>
                For Customers
              </span>
              <h3 className="text-xl font-bold">Run workloads without provisioning dedicated servers</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Specify CPU cores, RAM, storage, and target deadlines. Track every stage from submission
                to completion and inspect verified node availability before queuing tasks.
              </p>
              <ul className="space-y-2 pt-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                <li>Filter registered devices by verified specs and link capacity</li>
                <li>Set budget ceilings and track job lifecycle timelines</li>
                <li>Inspect results and execution status in one console</li>
              </ul>
            </div>
            <div>
              <Link to="/register?role=customer" className="ic-btn-primary">
                Create Customer Account
              </Link>
            </div>
          </div>

          <div
            className="p-6 sm:p-7 rounded-xl border flex flex-col justify-between gap-6"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--status-info-border)',
            }}
          >
            <div className="space-y-3">
              <span className="font-mono text-xs font-semibold uppercase" style={{ color: 'var(--brand-link)' }}>
                For Providers
              </span>
              <h3 className="text-xl font-bold">Contribute idle device capacity on your terms</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Register laptops, desktops, or supported single-board computers. Verify hardware with
                the Worker Agent, pause availability anytime, and control what metrics are shared.
              </p>
              <ul className="space-y-2 pt-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                <li>Hardware specs verified via Worker Agent, never blindly trusted</li>
                <li>Pause, disconnect, or remove any device with one confirmation</li>
                <li>Review incoming compatible workloads before accepting</li>
              </ul>
            </div>
            <div>
              <Link to="/register?role=provider" className="ic-btn-secondary">
                Register as a Provider
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why InterCompute: structured specification rows (varied rhythm from cards above) */}
      <section className="border-t py-14" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold">Why InterCompute</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Consumer peer-to-peer networks face asymmetric uplinks, unpredictable disconnects,
                and untrusted host claims. Each capability below states its current implementation status.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {PILLARS.map((pillar) => (
                <div key={pillar.title} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div className="space-y-1 max-w-xl">
                    <h3 className="text-base font-semibold">{pillar.title}</h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {pillar.detail}
                    </p>
                  </div>
                  <span
                    className="text-xs font-medium px-2.5 py-1 self-start shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {pillar.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Network Overview: Live backend metrics OR honest illustrative toggle */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Network overview</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Live aggregate counts from consented nodes in the connected InterCompute API.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowIllustrative((v) => !v)}
              aria-pressed={showIllustrative}
              className="ic-btn-secondary text-xs"
            >
              {showIllustrative ? 'Show Live Backend Counts' : 'Preview Illustrative Benchmark'}
            </button>
            <Link to="/network" className="ic-btn-primary text-xs">
              Explore Network
            </Link>
          </div>
        </div>

        {showIllustrative ? (
          <div className="space-y-4">
            <HonestyNoticeBanner
              badge="Illustrative Demo Data"
              tone="warning"
              title="GhostInTheMachine benchmark reference"
              message="These numbers come from 280 offline discrete-event DAG simulation runs, not active public marketplace nodes."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Simulation Runs Evaluated"
                value={ILLUSTRATIVE_BENCHMARK_METRICS.runsEvaluated}
                hint="5 seeds x 7 churn levels (Illustrative)"
                icon={<IconActivity size={18} />}
              />
              <StatCard
                label="Risk-Aware Avg Makespan"
                value={`${ILLUSTRATIVE_BENCHMARK_METRICS.proposedMakespanSec} s`}
                hint="Simulated DAG completion time"
                icon={<IconCpu size={18} />}
              />
              <StatCard
                label="Goodput-to-Overhead Ratio"
                value={ILLUSTRATIVE_BENCHMARK_METRICS.proposedGor}
                hint="Normalized CPU execution efficiency"
                icon={<IconShield size={18} />}
              />
              <StatCard
                label="Delta Recovery Latency"
                value={`${ILLUSTRATIVE_BENCHMARK_METRICS.deltaRecoverySec} s`}
                hint={`vs ${ILLUSTRATIVE_BENCHMARK_METRICS.baselineRecoverySec} s full recompute`}
                icon={<IconNode size={18} />}
              />
            </div>
          </div>
        ) : summaryLoading ? (
          <LoadingSkeleton rows={2} label="Fetching live network capacity from API..." />
        ) : summaryError ? (
          <ErrorState
            title="Backend API offline"
            message={summaryError}
            onRetry={loadSummary}
          />
        ) : summary ? (
          <div className="space-y-4">
            {summary.totalRegisteredNodes === 0 && (
              <HonestyNoticeBanner
                badge="Live API: 0 Nodes"
                title="No registered public nodes yet"
                message="Zero consented provider devices are currently stored in this instance. Register a provider device or preview the illustrative benchmark above."
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Total Registered Nodes"
                value={summary.totalRegisteredNodes}
                hint="Consented public listings"
                icon={<IconNode size={18} />}
              />
              <StatCard
                label="Online Nodes"
                value={summary.onlineNodes}
                hint="Active heartbeat within 60s"
                icon={<IconActivity size={18} />}
              />
              <StatCard
                label="Available CPU Cores"
                value={summary.availableCpuCores}
                hint="Across currently online nodes"
                icon={<IconCpu size={18} />}
              />
              <StatCard
                label="Available RAM"
                value={`${summary.availableRamGb} GB`}
                hint={`${summary.verifiedNodes} verified node(s)`}
                icon={<IconShield size={18} />}
              />
            </div>
          </div>
        ) : null}
      </section>

      {/* Final CTA */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-8">
        <div
          className="p-8 sm:p-10 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-bold">Ready to test the InterCompute workflow?</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Create a customer account to submit tracked workloads, or onboard a local machine as
              a provider node using the Worker Agent.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="ic-btn-primary">
              Create an Account
            </Link>
            <Link to="/network" className="ic-btn-secondary">
              Inspect Public Nodes
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
