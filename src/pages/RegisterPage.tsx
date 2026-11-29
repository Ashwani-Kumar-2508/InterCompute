import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { FormField } from '../components/ui';
import { IconCpu, IconEye, IconNode } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError, apiRequest } from '../lib/api';
import type { User, UserRole } from '../types';

export function RegisterPage() {
  const { user, setUser } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const skipAutoRedirectRef = useRef(false);

  const initialRole = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(
    initialRole === 'customer' || initialRole === 'provider' ? initialRole : null
  );

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'customer' || paramRole === 'provider') {
      setSelectedRole(paramRole);
    }
  }, [searchParams]);

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [organization, setOrganization] = useState('');
  const [country, setCountry] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (user && !skipAutoRedirectRef.current) {
    const dest = user.role === 'provider' ? '/provider/dashboard' : '/customer/dashboard';
    return <Navigate to={dest} replace />;
  }

  const chooseRole = (role: UserRole) => {
    setSelectedRole(role);
    setSearchParams({ role });
    setFormError(null);
    setFieldErrors({});
  };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) errors.fullName = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address.';
    if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
    if (!acceptedTerms) errors.acceptedTerms = 'You must accept the terms and conditions.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await apiRequest<{ user: User }>('/api/auth/register/customer', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          organization,
          acceptedTerms,
        }),
      });
      skipAutoRedirectRef.current = true;
      setUser(data.user);
      pushToast({
        title: 'Customer account created',
        description: 'Redirecting to your workload console.',
        tone: 'success',
      });
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setFormError('Registration failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleProviderStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) errors.fullName = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address.';
    if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (country.trim().length < 2) errors.country = 'Enter your country or region.';
    if (!acceptedTerms) errors.acceptedTerms = 'You must accept the terms and provider notice.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await apiRequest<{ user: User }>('/api/auth/register/provider', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
          country,
          acceptedTerms,
        }),
      });
      skipAutoRedirectRef.current = true;
      setUser(data.user);
      pushToast({
        title: 'Provider profile created (Step 1 of 4)',
        description: 'Continue by registering and verifying your compute device.',
        tone: 'success',
      });
      navigate('/provider/onboarding', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setFormError('Provider registration failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">Create your InterCompute account</h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            Select how you plan to participate in the distributed computing marketplace.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="radiogroup" aria-label="Account role">
          <button
            type="button"
            role="radio"
            aria-checked={selectedRole === 'customer'}
            onClick={() => chooseRole('customer')}
            className="ic-surface p-5 text-left transition-colors space-y-2"
            style={{
              borderColor: selectedRole === 'customer' ? 'var(--brand-primary)' : 'var(--border-subtle)',
              backgroundColor: selectedRole === 'customer' ? 'var(--bg-subtle)' : 'var(--bg-surface)',
              borderWidth: selectedRole === 'customer' ? '2px' : '1px',
            }}
          >
            <div className="flex items-center gap-2 font-semibold text-base">
              <IconCpu size={18} />
              <span>Customer</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              I need computing resources to execute workloads.
            </p>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={selectedRole === 'provider'}
            onClick={() => chooseRole('provider')}
            className="ic-surface p-5 text-left transition-colors space-y-2"
            style={{
              borderColor: selectedRole === 'provider' ? 'var(--brand-primary)' : 'var(--border-subtle)',
              backgroundColor: selectedRole === 'provider' ? 'var(--bg-subtle)' : 'var(--bg-surface)',
              borderWidth: selectedRole === 'provider' ? '2px' : '1px',
            }}
          >
            <div className="flex items-center gap-2 font-semibold text-base">
              <IconNode size={18} />
              <span>Provider</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              I want to contribute my device&apos;s computing resources.
            </p>
          </button>
        </div>

        {/* Role-Specific Registration Form */}
        {selectedRole === 'customer' && (
          <div className="ic-surface p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold">Customer Registration</h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                Set up your account to submit workloads and inspect available compute capacity.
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

            <form onSubmit={handleCustomerSubmit} className="space-y-4" noValidate>
              <FormField id="cust-name" label="Full name" error={fieldErrors.fullName} required>
                <input
                  id="cust-name"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="ic-input"
                />
              </FormField>

              <FormField id="cust-email" label="Email address" error={fieldErrors.email} required>
                <input
                  id="cust-email"
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="ic-input"
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="cust-pass" label="Password" error={fieldErrors.password} hint="Minimum 8 characters" required>
                  <div className="relative">
                    <input
                      id="cust-pass"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="ic-input pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <IconEye off={showPassword} size={18} />
                    </button>
                  </div>
                </FormField>

                <FormField id="cust-confirm" label="Confirm password" error={fieldErrors.confirmPassword} required>
                  <input
                    id="cust-confirm"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="ic-input"
                  />
                </FormField>
              </div>

              <FormField id="cust-org" label="Organization or project name (optional)">
                <input
                  id="cust-org"
                  type="text"
                  placeholder="University lab, research team, or personal project"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="ic-input"
                />
              </FormField>

              <div className="space-y-1">
                <label className="inline-flex items-start gap-2.5 text-sm min-h-[44px] py-2">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5"
                  />
                  <span style={{ color: 'var(--text-secondary)' }}>
                    I agree to the{' '}
                    <Link to="/terms" className="underline" style={{ color: 'var(--brand-link)' }}>
                      Terms of Use
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="underline" style={{ color: 'var(--brand-link)' }}>
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                {fieldErrors.acceptedTerms && (
                  <p role="alert" className="text-xs font-medium" style={{ color: 'var(--status-error-text)' }}>
                    {fieldErrors.acceptedTerms}
                  </p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="ic-btn-primary w-full">
                {submitting ? 'Creating Customer Account...' : 'Create Customer Account'}
              </button>
            </form>
          </div>
        )}

        {selectedRole === 'provider' && (
          <div className="ic-surface p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold" style={{ color: 'var(--brand-link)' }}>
                  PROVIDER ONBOARDING · STEP 1 OF 4
                </span>
                <h2 className="text-xl font-bold mt-1">Personal Information</h2>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Next: Device Registration &amp; Agent Verification
              </span>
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

            <form onSubmit={handleProviderStep1Submit} className="space-y-4" noValidate>
              <FormField id="prov-name" label="Full name" error={fieldErrors.fullName} required>
                <input
                  id="prov-name"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="ic-input"
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="prov-email" label="Email address" error={fieldErrors.email} required>
                  <input
                    id="prov-email"
                    type="email"
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="ic-input"
                  />
                </FormField>

                <FormField
                  id="prov-country"
                  label="Country / Region"
                  error={fieldErrors.country}
                  hint="Shared publicly only if you opt in during Step 2."
                  required
                >
                  <input
                    id="prov-country"
                    type="text"
                    placeholder="e.g. India, Germany, United States"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="ic-input"
                  />
                </FormField>
              </div>

              <FormField id="prov-pass" label="Password" error={fieldErrors.password} hint="Minimum 8 characters" required>
                <div className="relative">
                  <input
                    id="prov-pass"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="ic-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <IconEye off={showPassword} size={18} />
                  </button>
                </div>
              </FormField>

              <div className="space-y-1">
                <label className="inline-flex items-start gap-2.5 text-sm min-h-[44px] py-2">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5"
                  />
                  <span style={{ color: 'var(--text-secondary)' }}>
                    I accept the{' '}
                    <Link to="/terms" className="underline" style={{ color: 'var(--brand-link)' }}>
                      Terms of Use
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="underline" style={{ color: 'var(--brand-link)' }}>
                      Privacy Policy
                    </Link>
                    , and understand that hardware specifications require Worker Agent verification.
                  </span>
                </label>
                {fieldErrors.acceptedTerms && (
                  <p role="alert" className="text-xs font-medium" style={{ color: 'var(--status-error-text)' }}>
                    {fieldErrors.acceptedTerms}
                  </p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="ic-btn-primary w-full">
                {submitting ? 'Saving Step 1...' : 'Continue to Device Registration'}
              </button>
            </form>
          </div>
        )}

        <p className="text-sm text-center" style={{ color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--brand-link)' }}>
            Sign in
          </Link>
        </p>
      </div>
    </PublicLayout>
  );
}
