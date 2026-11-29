import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { FormField, Modal } from '../components/ui';
import { IconEye } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError, apiRequest } from '../lib/api';
import type { User } from '../types';

export function LoginPage() {
  const { user, setUser } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [forgotSubmitting, setForgotSubmitting] = useState(false);

  if (user) {
    const dest = user.role === 'provider' ? '/provider/dashboard' : '/customer/dashboard';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Enter your password.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await apiRequest<{ user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe }),
      });
      setUser(data.user);
      pushToast({ title: 'Signed in', description: `Welcome back, ${data.user.fullName}.`, tone: 'success' });
      const from = (location.state as { from?: string } | null)?.from;
      const defaultDest = data.user.role === 'provider' ? '/provider/dashboard' : '/customer/dashboard';
      navigate(from || defaultDest, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setFormError('Unable to sign in right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatus(null);
    setForgotSubmitting(true);
    try {
      await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail }),
      });
      setForgotStatus('If an account exists, reset instructions were sent.');
    } catch (err) {
      setForgotStatus(err instanceof Error ? err.message : 'Unable to process password reset.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="ic-surface p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold">Sign in to InterCompute</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Access your customer workload console or provider device workspace.
            </p>
          </div>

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

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormField id="login-email" label="Email address" error={fieldErrors.email} required>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                className="ic-input"
              />
            </FormField>

            <FormField id="login-password" label="Password" error={fieldErrors.password} required>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="ic-input pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <IconEye off={showPassword} size={18} />
                </button>
              </div>
            </FormField>

            <div className="flex items-center justify-between gap-2 text-sm">
              <label className="inline-flex items-center gap-2 min-h-[44px]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4"
                />
                <span style={{ color: 'var(--text-secondary)' }}>Remember me (7 days)</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotStatus(null);
                  setForgotOpen(true);
                }}
                className="text-sm font-medium hover:underline min-h-[44px]"
                style={{ color: 'var(--brand-link)' }}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" disabled={submitting} className="ic-btn-primary w-full">
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-sm text-center pt-2 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
            New to InterCompute?{' '}
            <Link to="/register" className="font-semibold hover:underline" style={{ color: 'var(--brand-link)' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset password"
        description="Enter the email registered with your InterCompute account."
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <FormField id="forgot-email" label="Account email" required>
            <input
              id="forgot-email"
              type="email"
              placeholder="you@domain.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              className="ic-input"
              required
            />
          </FormField>

          {forgotStatus && (
            <div
              role="status"
              className="p-3 rounded-lg text-xs"
              style={{
                backgroundColor: 'var(--status-warning-bg)',
                border: '1px solid var(--status-warning-border)',
                color: 'var(--status-warning-text)',
              }}
            >
              {forgotStatus}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setForgotOpen(false)} className="ic-btn-secondary">
              Close
            </button>
            <button type="submit" disabled={forgotSubmitting} className="ic-btn-primary">
              {forgotSubmitting ? 'Checking...' : 'Request Reset'}
            </button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
