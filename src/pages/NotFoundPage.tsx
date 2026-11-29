import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--brand-link)' }}>
          ERROR 404
        </span>
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          The route you requested does not exist in InterCompute.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link to="/" className="ic-btn-primary">
            Return Home
          </Link>
          <Link to="/network" className="ic-btn-secondary">
            Explore Network
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
