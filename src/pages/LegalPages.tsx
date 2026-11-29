import { PublicLayout } from '../components/PublicLayout';

export function TermsPage() {
  return (
    <PublicLayout>
      <div className="max-w-[840px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="text-3xl font-bold">Terms of Use and Resource-Sharing Responsibilities</h1>
        <div className="ic-surface p-6 sm:p-8 space-y-5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <section className="space-y-2">
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              1. Prototype Scope
            </h2>
            <p>
              InterCompute is an active engineering prototype exploring peer-to-peer distributed
              computing coordination. Arbitrary user code execution is not enabled in this local
              build; workload submissions record scheduling and lifecycle metadata only.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              2. Provider Responsibilities &amp; Controls
            </h2>
            <p>
              Providers retain full control over their hardware. Availability can be paused,
              resumed, or disconnected at any time. Providers must only register machines they own
              or are explicitly authorized to share.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              3. Hardware Verification Integrity
            </h2>
            <p>
              Manually entered browser specifications are marked as User Declared. Elevated trust
              states require authentication and measurement through the InterCompute Worker Agent.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="max-w-[840px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="text-3xl font-bold">Privacy Policy &amp; Data Minimization</h1>
        <div className="ic-surface p-6 sm:p-8 space-y-5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <section className="space-y-2">
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              1. Public Network Exposure Rules
            </h2>
            <p>
              The Explore Network directory displays hardware capabilities only when the provider
              consents to public listing. Email addresses, exact IP addresses, local file paths,
              and exact physical locations are never exposed to visitors or customers.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              2. Telemetry &amp; Monitoring Scope
            </h2>
            <p>
              When the Worker Agent runs, it sends CPU load percentages, memory availability, and
              liveness heartbeats. Thermal and power readings are collected only if supported
              hardware sensor drivers are explicitly enabled.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              3. Session Security
            </h2>
            <p>
              Authentication state is stored in HttpOnly signed session cookies rather than
              browser localStorage to protect credentials from script access.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
