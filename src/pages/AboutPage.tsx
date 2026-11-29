import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';

const PROBLEMS = [
  'Underutilized personal computing resources sitting idle across laptops and desktops.',
  'Expensive access to additional computing capacity on centralized cloud platforms.',
  'Difficulty discovering suitable distributed resources matching specific CPU, RAM, or GPU needs.',
  'Reliability and resource availability challenges when consumer devices disconnect unpredictably.',
  'Lack of transparent resource monitoring and hardware specification verification.',
];

const DIFFERENTIATORS = [
  {
    title: 'Peer-to-peer resource contribution',
    state: 'Prototype Implemented',
    description:
      'Coordinates capacity contributed by individual device owners rather than relying solely on centralized data centers.',
  },
  {
    title: 'Resource-aware scheduling across CPU, GPU, RAM, storage, and network',
    state: 'Research Engine / Planned Integration',
    description:
      'Models asymmetric upload/download bandwidth and device resource envelopes based on the GhostInTheMachine feasibility gate.',
  },
  {
    title: 'Risk-aware allocation considering availability and reliability',
    state: 'Research Engine / Planned Integration',
    description:
      'Balances predicted execution finish time against node preemption probability and transfer delays.',
  },
  {
    title: 'Fault recovery and checkpointing for supported workloads',
    state: 'Planned Integration',
    description:
      'Designed to stream incremental state deltas to durable storage so replacement nodes can resume without starting over.',
  },
  {
    title: 'Hardware telemetry integration through supported external devices',
    state: 'Partial (CPU/RAM Live)',
    description:
      'Collects OS, CPU load, and memory availability via the local Worker Agent; thermal and power readings require host sensor drivers.',
  },
  {
    title: 'Explicit focus on transparent resource verification',
    state: 'Prototype Implemented',
    description:
      'Strictly separates user-declared form values from Worker Agent detections and server-side validation.',
  },
];

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        <header className="space-y-4 border-b pb-8" style={{ borderColor: 'var(--border-subtle)' }}>
          <h1 className="text-3xl sm:text-4xl font-bold">About InterCompute</h1>
          <p className="text-base sm:text-lg max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            An honest technical overview of what InterCompute is exploring, what works in this
            prototype today, and which infrastructure capabilities remain on the engineering roadmap.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="ic-surface p-6 space-y-2">
            <h2 className="text-lg font-bold">Who are we?</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              InterCompute is a distributed computing marketplace project exploring how unused
              computing resources across personal devices can be coordinated and made useful.
            </p>
          </div>
          <div className="ic-surface p-6 space-y-2">
            <h2 className="text-lg font-bold">What are we doing?</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              We are developing a platform that connects customers requiring computing resources with
              providers who can contribute available device capacity.
            </p>
          </div>
          <div className="ic-surface p-6 space-y-2">
            <h2 className="text-lg font-bold">Why are we doing it?</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Many personal computers remain underutilized while other users need additional computing
              resources. InterCompute explores whether these resources can be coordinated efficiently,
              transparently, and reliably.
            </p>
          </div>
        </section>

        <section className="ic-surface p-6 sm:p-8 space-y-4">
          <h2 className="text-2xl font-bold">What problem are we solving?</h2>
          <ul className="space-y-3">
            {PROBLEMS.map((item, index) => (
              <li key={index} className="flex items-start gap-3 text-sm sm:text-base">
                <span
                  className="font-mono text-xs font-semibold px-2 py-0.5 mt-0.5 shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--brand-link)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  0{index + 1}
                </span>
                <span style={{ color: 'var(--text-primary)' }}>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold">What makes InterCompute different?</h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Each design goal below clearly marks whether it is live in this web prototype or
              pending full runtime integration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DIFFERENTIATORS.map((diff) => (
              <div key={diff.title} className="ic-surface p-5 space-y-2.5">
                <span
                  className="inline-block text-xs font-medium px-2.5 py-0.5"
                  style={{
                    backgroundColor:
                      diff.state === 'Prototype Implemented'
                        ? 'var(--status-success-bg)'
                        : 'var(--bg-muted)',
                    color:
                      diff.state === 'Prototype Implemented'
                        ? 'var(--status-success-text)'
                        : 'var(--text-secondary)',
                    border: `1px solid ${
                      diff.state === 'Prototype Implemented'
                        ? 'var(--status-success-border)'
                        : 'var(--border-subtle)'
                    }`,
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  {diff.state}
                </span>
                <h3 className="text-base font-semibold">{diff.title}</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {diff.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          className="p-6 sm:p-8 rounded-xl border space-y-3"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--status-info-border)',
          }}
        >
          <h2 className="text-2xl font-bold">Our Vision</h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
            Our goal is to make distributed computing more accessible and improve utilization of
            existing personal hardware. By combining honest capability verification, fault-aware
            scheduling, and clear provider consent controls, idle devices can support meaningful
            computational workloads without opaque trust assumptions.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/how-it-works" className="ic-btn-primary">
              Inspect System Workflows
            </Link>
            <Link to="/network" className="ic-btn-secondary">
              Explore Registered Nodes
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
