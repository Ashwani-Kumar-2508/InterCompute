import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/ui';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ExploreNetworkPage } from './pages/ExploreNetworkPage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { SubmitWorkloadPage } from './pages/customer/SubmitWorkloadPage';
import { CustomerJobsPage } from './pages/customer/CustomerJobsPage';
import { CustomerJobDetailPage } from './pages/customer/CustomerJobDetailPage';
import {
  CustomerProfilePage,
  CustomerResourcesPage,
  CustomerResultsPage,
  CustomerSettingsPage,
  CustomerUsagePage,
} from './pages/customer/CustomerSecondaryPages';

import { ProviderDashboardPage } from './pages/provider/ProviderDashboardPage';
import { ProviderOnboardingPage } from './pages/provider/ProviderOnboardingPage';
import { ProviderDevicesPage } from './pages/provider/ProviderDevicesPage';
import { ProviderDeviceDetailPage } from './pages/provider/ProviderDeviceDetailPage';
import { ProviderMonitoringPage } from './pages/provider/ProviderMonitoringPage';
import { ProviderJobsPage } from './pages/provider/ProviderJobsPage';
import {
  ProviderEarningsPage,
  ProviderHistoryPage,
  ProviderProfilePage,
  ProviderSettingsPage,
  ProviderVerificationPage,
} from './pages/provider/ProviderSecondaryPages';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/network" element={<ExploreNetworkPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Customer Protected Routes */}
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/jobs"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerJobsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/jobs/new"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <SubmitWorkloadPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/jobs/:id"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerJobDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/resources"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerResourcesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/usage"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerUsagePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/results"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerResultsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/profile"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/settings"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Provider Protected Routes */}
              <Route
                path="/provider/dashboard"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/onboarding"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderOnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/devices"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderDevicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/devices/:id"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderDeviceDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/monitoring"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderMonitoringPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/jobs"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderJobsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/history"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/earnings"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderEarningsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/verification"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderVerificationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/profile"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/settings"
                element={
                  <ProtectedRoute allowedRole="provider">
                    <ProviderSettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
