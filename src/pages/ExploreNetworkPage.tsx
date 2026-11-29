import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { PublicNodeCard } from '../components/DeviceCard';
import { EmptyState, ErrorState, HonestyNoticeBanner, LoadingSkeleton, StatCard } from '../components/ui';
import { apiRequest } from '../lib/api';
import type { NetworkSummary, PublicNetworkNode } from '../types';
import { ILLUSTRATIVE_DEMO_NODES } from '../data/illustrativeBenchmark';

export function ExploreNetworkPage() {
  const [summary, setSummary] = useState<NetworkSummary | null>(null);
  const [nodes, setNodes] = useState<PublicNetworkNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDemoNodes, setShowDemoNodes] = useState(false);

  const [minCores, setMinCores] = useState('');
  const [minRam, setMinRam] = useState('');
  const [gpuOnly, setGpuOnly] = useState(false);
  const [osFilter, setOsFilter] = useState('all');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [verificationFilter, setVerificationFilter] = useState('all');

  const fetchNetwork = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumData, nodeData] = await Promise.all([
        apiRequest<NetworkSummary>('/api/network/summary'),
        apiRequest<{ nodes: PublicNetworkNode[] }>('/api/network/nodes'),
      ]);
      setSummary(sumData);
      setNodes(nodeData.nodes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch registered network nodes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNetwork();
  }, [fetchNetwork]);

  const activeSourceNodes = showDemoNodes ? ILLUSTRATIVE_DEMO_NODES : nodes;

  const filteredNodes = useMemo(() => {
    return activeSourceNodes.filter((n) => {
      if (minCores && n.cpuCores < Number(minCores)) return false;
      if (minRam && n.ramAvailableGb < Number(minRam)) return false;
      if (gpuOnly && (!n.gpuModel || n.gpuModel === 'None')) return false;
      if (osFilter !== 'all' && !n.os.toLowerCase().includes(osFilter.toLowerCase())) return false;
      if (onlineOnly && !n.online) return false;
      if (verificationFilter !== 'all' && n.verificationStatus !== verificationFilter) return false;
      return true;
    });
  }, [activeSourceNodes, minCores, minRam, gpuOnly, osFilter, onlineOnly, verificationFilter]);

  const resetFilters = () => {
    setMinCores('');
    setMinRam('');
    setGpuOnly(false);
    setOsFilter('all');
    setOnlineOnly(false);
    setVerificationFilter('all');
  };

  return (
    <PublicLayout>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-3xl font-bold">Explore Compute Network</h1>
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
              Inspect registered compute nodes that providers consented to list publicly. Private
              identifiers such as email addresses, exact IP addresses, and home locations are never
              exposed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowDemoNodes((v) => !v)}
              aria-pressed={showDemoNodes}
              className="ic-btn-secondary text-sm"
            >
              {showDemoNodes ? 'Return to Live Registry' : 'View Illustrative Demo Nodes'}
            </button>
            <Link to="/register?role=provider" className="ic-btn-primary text-sm">
              Contribute a Device
            </Link>
          </div>
        </header>

        {showDemoNodes && (
          <HonestyNoticeBanner
            badge="Illustrative Demo Data"
            tone="warning"
            title="Simulated node catalog"
            message="Showing 3 illustrative sample nodes to preview filtering and verification badges. Switch back to view live backend registrations."
          />
        )}

        {/* Capacity Summary */}
        {!showDemoNodes && summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label="Registered Nodes" value={summary.totalRegisteredNodes} />
            <StatCard label="Online Nodes" value={summary.onlineNodes} />
            <StatCard label="Available CPU Cores" value={summary.availableCpuCores} />
            <StatCard label="Available RAM" value={`${summary.availableRamGb} GB`} />
            <StatCard label="GPU-Capable Nodes" value={summary.gpuNodes} />
          </div>
        )}

        {/* Filters */}
        <section aria-label="Filter compute nodes" className="ic-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Filter nodes</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--brand-link)' }}
            >
              Reset filters
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div>
              <label htmlFor="filter-cores" className="block text-xs font-medium mb-1">
                Min CPU Cores
              </label>
              <input
                id="filter-cores"
                type="number"
                min={1}
                placeholder="Any"
                value={minCores}
                onChange={(e) => setMinCores(e.target.value)}
                className="ic-input"
              />
            </div>

            <div>
              <label htmlFor="filter-ram" className="block text-xs font-medium mb-1">
                Min RAM (GB)
              </label>
              <input
                id="filter-ram"
                type="number"
                min={1}
                placeholder="Any"
                value={minRam}
                onChange={(e) => setMinRam(e.target.value)}
                className="ic-input"
              />
            </div>

            <div>
              <label htmlFor="filter-os" className="block text-xs font-medium mb-1">
                Operating System
              </label>
              <select
                id="filter-os"
                value={osFilter}
                onChange={(e) => setOsFilter(e.target.value)}
                className="ic-input"
              >
                <option value="all">All OS</option>
                <option value="windows">Windows</option>
                <option value="ubuntu">Ubuntu / Linux</option>
                <option value="debian">Debian / Raspberry Pi</option>
                <option value="darwin">macOS</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-verify" className="block text-xs font-medium mb-1">
                Verification Status
              </label>
              <select
                id="filter-verify"
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="ic-input"
              >
                <option value="all">All statuses</option>
                <option value="server_validated">Server Validated</option>
                <option value="agent_detected">Detected by Worker Agent</option>
                <option value="pending">Pending Verification</option>
              </select>
            </div>

            <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium">
              <input
                type="checkbox"
                checked={gpuOnly}
                onChange={(e) => setGpuOnly(e.target.checked)}
                className="w-4 h-4"
              />
              GPU available
            </label>

            <label className="flex items-center gap-2 min-h-[44px] text-sm font-medium">
              <input
                type="checkbox"
                checked={onlineOnly}
                onChange={(e) => setOnlineOnly(e.target.checked)}
                className="w-4 h-4"
              />
              Online only
            </label>
          </div>
        </section>

        {/* Results */}
        {!showDemoNodes && loading ? (
          <LoadingSkeleton rows={4} label="Loading consented network nodes..." />
        ) : !showDemoNodes && error ? (
          <ErrorState title="Could not load network registry" message={error} onRetry={fetchNetwork} />
        ) : filteredNodes.length === 0 ? (
          <EmptyState
            title={
              activeSourceNodes.length === 0
                ? 'No public compute nodes registered yet'
                : 'No nodes match your current filters'
            }
            description={
              activeSourceNodes.length === 0
                ? 'Become the first provider to register and verify a device, or toggle Illustrative Demo Nodes above to inspect the card layout.'
                : 'Try lowering CPU/RAM minimums or clearing the verification and OS filters.'
            }
            action={
              activeSourceNodes.length === 0 ? (
                <Link to="/register?role=provider" className="ic-btn-primary">
                  Become a Provider
                </Link>
              ) : (
                <button type="button" onClick={resetFilters} className="ic-btn-secondary">
                  Clear Filters
                </button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNodes.map((node) => (
              <PublicNodeCard key={node.id} node={node} />
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
