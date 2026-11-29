import { Link } from 'react-router-dom';
import { InterComputeMark } from './Icons';

export function Footer() {
  return (
    <footer
      className="border-t mt-16"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-bold text-base"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
            >
              <span style={{ color: 'var(--brand-primary)' }}>
                <InterComputeMark size={24} />
              </span>
              <span>InterCompute</span>
            </Link>
            <p className="text-sm max-w-sm" style={{ color: 'var(--text-secondary)' }}>
              A peer-to-peer distributed computing marketplace project exploring risk-aware scheduling,
              transparent hardware verification, and resource utilization across personal devices.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Platform
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/how-it-works" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/network" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    Explore Network
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    About InterCompute
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Access
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/login" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=customer" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    Customer Sign Up
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=provider" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    Become a Provider
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Policies
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/terms" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    Terms &amp; Responsibilities
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                    Privacy &amp; Data Scope
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row justify-between gap-2 text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <span>InterCompute Prototype Platform. Built with explicit distinction between live and simulated capabilities.</span>
          <span>Research foundation: GhostInTheMachine Risk-Aware DAG Engine</span>
        </div>
      </div>
    </footer>
  );
}
