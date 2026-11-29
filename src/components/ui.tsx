import React, { useEffect, useRef } from 'react';
import { IconCheck, IconClose } from './Icons';
import { useToast } from '../context/ToastContext';
import type {
  DeviceAvailabilityStatus,
  DeviceVerificationStatus,
  FieldVerificationState,
  JobStatus,
} from '../types';

export function StatusBadge({
  status,
}: {
  status: JobStatus | DeviceAvailabilityStatus | 'online' | 'offline';
}) {
  const map: Record<string, { label: string; bg: string; border: string; text: string; dot: string }> = {
    online: {
      label: 'Online',
      bg: 'var(--status-success-bg)',
      border: 'var(--status-success-border)',
      text: 'var(--status-success-text)',
      dot: 'var(--status-success-dot)',
    },
    active: {
      label: 'Available',
      bg: 'var(--status-success-bg)',
      border: 'var(--status-success-border)',
      text: 'var(--status-success-text)',
      dot: 'var(--status-success-dot)',
    },
    completed: {
      label: 'Completed',
      bg: 'var(--status-success-bg)',
      border: 'var(--status-success-border)',
      text: 'var(--status-success-text)',
      dot: 'var(--status-success-dot)',
    },
    running: {
      label: 'Running',
      bg: 'var(--status-info-bg)',
      border: 'var(--status-info-border)',
      text: 'var(--status-info-text)',
      dot: 'var(--brand-primary)',
    },
    scheduled: {
      label: 'Scheduled',
      bg: 'var(--status-info-bg)',
      border: 'var(--status-info-border)',
      text: 'var(--status-info-text)',
      dot: 'var(--brand-primary)',
    },
    queued: {
      label: 'Queued',
      bg: 'var(--bg-muted)',
      border: 'var(--border-strong)',
      text: 'var(--text-secondary)',
      dot: 'var(--text-secondary)',
    },
    submitted: {
      label: 'Submitted',
      bg: 'var(--bg-muted)',
      border: 'var(--border-strong)',
      text: 'var(--text-secondary)',
      dot: 'var(--text-secondary)',
    },
    paused: {
      label: 'Paused',
      bg: 'var(--status-warning-bg)',
      border: 'var(--status-warning-border)',
      text: 'var(--status-warning-text)',
      dot: 'var(--status-warning-dot)',
    },
    offline: {
      label: 'Offline',
      bg: 'var(--bg-muted)',
      border: 'var(--border-strong)',
      text: 'var(--text-secondary)',
      dot: 'var(--text-secondary)',
    },
    disconnected: {
      label: 'Disconnected',
      bg: 'var(--status-error-bg)',
      border: 'var(--status-error-border)',
      text: 'var(--status-error-text)',
      dot: 'var(--status-error-dot)',
    },
    failed: {
      label: 'Failed',
      bg: 'var(--status-error-bg)',
      border: 'var(--status-error-border)',
      text: 'var(--status-error-text)',
      dot: 'var(--status-error-dot)',
    },
    cancelled: {
      label: 'Cancelled',
      bg: 'var(--status-error-bg)',
      border: 'var(--status-error-border)',
      text: 'var(--status-error-text)',
      dot: 'var(--status-error-dot)',
    },
  };

  const style = map[status] || map.queued;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium"
      style={{
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
        color: style.text,
        borderRadius: 'var(--radius-sm)',
      }}
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: style.dot }}
      />
      {style.label}
    </span>
  );
}

export function VerificationBadge({
  status,
}: {
  status: DeviceVerificationStatus | FieldVerificationState;
}) {
  const labels: Record<string, { label: string; tone: 'neutral' | 'info' | 'brand' | 'success' }> = {
    pending: { label: 'Pending Verification', tone: 'neutral' },
    user_declared: { label: 'User Declared', tone: 'neutral' },
    agent_detected: { label: 'Detected by Worker Agent', tone: 'info' },
    server_validated: { label: 'Server Validated', tone: 'brand' },
    hardware_verified: { label: 'Hardware Verified', tone: 'success' },
    unavailable: { label: 'Unavailable (No Sensor/TPM)', tone: 'neutral' },
  };

  const entry = labels[status] || labels.pending;
  const tones = {
    neutral: {
      bg: 'var(--bg-muted)',
      border: 'var(--border-strong)',
      text: 'var(--text-secondary)',
    },
    info: {
      bg: 'var(--status-info-bg)',
      border: 'var(--status-info-border)',
      text: 'var(--status-info-text)',
    },
    brand: {
      bg: 'var(--status-info-bg)',
      border: 'var(--brand-primary)',
      text: 'var(--status-info-text)',
    },
    success: {
      bg: 'var(--status-success-bg)',
      border: 'var(--status-success-border)',
      text: 'var(--status-success-text)',
    },
  }[entry.tone];

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium"
      style={{
        backgroundColor: tones.bg,
        border: `1px solid ${tones.border}`,
        color: tones.text,
        borderRadius: 'var(--radius-sm)',
      }}
    >
      {(entry.tone === 'brand' || entry.tone === 'success') && <IconCheck size={12} />}
      {entry.label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="ic-surface p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
        {icon && (
          <span style={{ color: 'var(--brand-link)' }} aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <div>
        <div
          className="text-2xl font-bold tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          {value}
        </div>
        {hint && (
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

export function HonestyNoticeBanner({
  badge,
  title,
  message,
  tone = 'info',
}: {
  badge: string;
  title: string;
  message: string;
  tone?: 'info' | 'warning';
}) {
  const isWarning = tone === 'warning';
  return (
    <div
      className="p-4 flex flex-col sm:flex-row sm:items-center gap-3"
      style={{
        backgroundColor: isWarning ? 'var(--status-warning-bg)' : 'var(--status-info-bg)',
        border: `1px solid ${isWarning ? 'var(--status-warning-border)' : 'var(--status-info-border)'}`,
        borderRadius: 'var(--radius-md)',
      }}
    >
      <span
        className="inline-flex self-start px-2.5 py-0.5 text-xs font-semibold shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: isWarning ? 'var(--status-warning-text)' : 'var(--status-info-text)',
          border: `1px solid ${isWarning ? 'var(--status-warning-border)' : 'var(--status-info-border)'}`,
          borderRadius: 'var(--radius-sm)',
        }}
      >
        {badge}
      </span>
      <div className="text-sm">
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {title}:{' '}
        </span>
        <span style={{ color: 'var(--text-secondary)' }}>{message}</span>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="ic-surface p-8 text-center flex flex-col items-center justify-center gap-3">
      <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="text-sm max-w-md" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      style={{
        backgroundColor: 'var(--status-error-bg)',
        border: '1px solid var(--status-error-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <div>
        <h3 className="text-sm font-semibold" style={{ color: 'var(--status-error-text)' }}>
          {title}
        </h3>
        <p className="text-sm mt-1" style={{ color: 'var(--text-primary)' }}>
          {message}
        </p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="ic-btn-secondary shrink-0">
          Retry request
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ rows = 3, label = 'Loading data...' }: { rows?: number; label?: string }) {
  return (
    <div className="ic-surface p-6 space-y-3" aria-busy="true" aria-label={label}>
      <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </p>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-10 rounded-md animate-pulse"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        />
      ))}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(11, 17, 30, 0.56)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="ic-surface w-full max-w-lg p-6"
        style={{ boxShadow: 'var(--shadow-md)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {description}
              </p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-md hover:opacity-80 min-w-[44px] min-h-[44px] flex items-center justify-center"
            style={{ color: 'var(--text-secondary)' }}
          >
            <IconClose size={18} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} description={message}>
      <div className="flex flex-wrap justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="ic-btn-secondary" disabled={loading}>
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={destructive ? 'ic-btn-danger' : 'ic-btn-primary'}
        >
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        {label}
        {required && (
          <span className="ml-1" style={{ color: 'var(--status-error-text)' }} aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {hint}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium" style={{ color: 'var(--status-error-text)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((t) => {
        const toneStyles = {
          success: {
            bg: 'var(--status-success-bg)',
            border: 'var(--status-success-border)',
            text: 'var(--status-success-text)',
          },
          warning: {
            bg: 'var(--status-warning-bg)',
            border: 'var(--status-warning-border)',
            text: 'var(--status-warning-text)',
          },
          error: {
            bg: 'var(--status-error-bg)',
            border: 'var(--status-error-border)',
            text: 'var(--status-error-text)',
          },
          info: {
            bg: 'var(--bg-surface)',
            border: 'var(--brand-primary)',
            text: 'var(--text-primary)',
          },
        }[t.tone];

        return (
          <div
            key={t.id}
            className="p-4 flex items-start justify-between gap-3 pointer-events-auto"
            style={{
              backgroundColor: toneStyles.bg,
              border: `1px solid ${toneStyles.border}`,
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div>
              <p className="text-sm font-semibold" style={{ color: toneStyles.text }}>
                {t.title}
              </p>
              {t.description && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {t.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded hover:opacity-75"
              style={{ color: 'var(--text-secondary)' }}
            >
              <IconClose size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
