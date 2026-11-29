import React from 'react';
import type { PublicNetworkNode } from '../types';
import { StatusBadge, VerificationBadge } from './ui';

export function PublicNodeCard({
  node,
  action,
}: {
  node: PublicNetworkNode;
  action?: React.ReactNode;
}) {
  return (
    <article className="ic-surface p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold truncate">{node.displayName}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {node.deviceType} · {node.os} ({node.architecture})
            </p>
          </div>
          <StatusBadge status={node.online ? 'online' : 'offline'} />
        </div>

        <div className="flex flex-wrap gap-2">
          <VerificationBadge status={node.verificationStatus} />
          {node.region && (
            <span
              className="inline-flex items-center px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-muted)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Region: {node.region}
            </span>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <dt style={{ color: 'var(--text-secondary)' }}>CPU</dt>
            <dd className="font-medium mt-0.5 truncate" title={node.cpuModel}>
              {node.cpuCores}c / {node.cpuThreads}t · {node.cpuModel}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--text-secondary)' }}>RAM Available</dt>
            <dd className="font-medium mt-0.5">
              {node.ramAvailableGb} / {node.ramTotalGb} GB
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--text-secondary)' }}>GPU</dt>
            <dd className="font-medium mt-0.5 truncate">
              {node.gpuModel && node.gpuModel !== 'None'
                ? `${node.gpuModel}${node.gpuVramGb ? ` (${node.gpuVramGb} GB)` : ''}`
                : 'CPU only'}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--text-secondary)' }}>Link Speed</dt>
            <dd className="font-medium mt-0.5">
              {node.networkUploadMbps} up / {node.networkDownloadMbps} down Mbps
            </dd>
          </div>
        </dl>
      </div>

      {action && (
        <div className="pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {node.id}
          </span>
          {action}
        </div>
      )}
    </article>
  );
}
