# InterCompute Frontend Page Structure & Architecture

## 1. Repository Audit Summary

- **Initial Repository State:** `https://github.com/Ashwani-Kumar-2508/InterCompute` contained only `README.md`. No pre-existing frontend framework, CSS pipeline, routing, or HTTP backend existed.
- **Reference Codebase (`GhostInTheMachine`):** A Python 3.10+ simulation and research CLI (`cli.py`, `dag_engine.py`, `risk_engine.py`, `schedulers.py`, `worker.py`, `checkpoint.py`, `network_fault_injector.py`, `experiment_logger.py`) modeling risk-aware DAG scheduling $J(i,k)$, feasibility gates $F(i,k)$, asymmetric uplink bottlenecks ($D_k \gg U_k$), incremental state-delta checkpointing, and remote attestation taxes.
- **Selected Frontend Stack:**
  - **Framework:** React 19 + TypeScript + Vite
  - **Routing:** `react-router-dom` v7 with dedicated public layout, auth routes, and role-protected `customer` / `provider` dashboard shells
  - **Styling:** Semantic CSS custom properties (`tokens.css`) + utility classes + Tailwind CSS v4 (strictly respecting `prefers-reduced-motion`, theme switching, and WCAG AA tokens)
  - **Backend Companion (`backend/`):** Lightweight Node.js + Express REST API with `httpOnly` signed session cookies (`cookie-parser`, HMAC-SHA256 signed session tokens, `scrypt` password hashing) and local JSON persistence (`backend/data/store.json`), plus a runnable Node Worker Agent (`worker-agent/agent.mjs`) for real local OS/CPU/RAM detection and heartbeat verification.

---

## 2. Route Architecture

### Public & Legal Routes (`PublicLayout`)

| Route | Page Component | Purpose |
|---|---|---|
| `/` | `LandingPage` | Hero ("Computing Power, Shared."), interactive topology schematic, 5-step How It Works, two-sided comparison, 6 engineering differentiators, live/illustrative network overview, CTA & footer |
| `/about` | `AboutPage` | Project mission (Who/What/Why/Problem), honest Current Prototype vs Planned Roadmap differentiators, Vision |
| `/how-it-works` | `HowItWorksPage` | Interactive step-by-step diagrams for Customer Workload Pipeline and Provider Node Lifecycle |
| `/network` | `ExploreNetworkPage` | Public explorer for consented registered nodes, multi-criteria filtering, privacy boundaries, and optional GhostInTheMachine illustrative benchmark mode |
| `/terms` | `TermsPage` | Platform terms covering resource sharing, sandbox limitations, and monitoring consent |
| `/privacy` | `PrivacyPage` | Data minimization policy detailing consented node specs vs private fields |

### Authentication & Role Onboarding Routes

| Route | Page Component | Purpose |
|---|---|---|
| `/login` | `LoginPage` | Email/password sign-in, password visibility toggle, remember-me session duration, forgot-password guidance, role-based redirect |
| `/register` | `RegisterPage` | Explicit role selector (Customer vs Provider). Customer form stays focused on account creation; Provider routes into guided 4-step onboarding |

### Customer Workspace (`DashboardLayout`, protected `role === 'customer'`)

| Route | Sidebar Label | Page Component |
|---|---|---|
| `/customer/dashboard` | Overview | `CustomerDashboardPage` |
| `/customer/jobs/new` | Submit Workload | `SubmitWorkloadPage` |
| `/customer/jobs` | My Jobs | `CustomerJobsPage` |
| `/customer/jobs/:id` | (Job Detail) | `CustomerJobDetailPage` |
| `/customer/resources` | Available Resources | `CustomerResourcesPage` |
| `/customer/usage` | Usage & Billing | `CustomerUsagePage` |
| `/customer/results` | Results | `CustomerResultsPage` |
| `/customer/profile` | Profile | `CustomerProfilePage` |
| `/customer/settings` | Settings | `CustomerSettingsPage` |

### Provider Workspace (`DashboardLayout`, protected `role === 'provider'`)

| Route | Sidebar Label | Page Component |
|---|---|---|
| `/provider/dashboard` | Overview | `ProviderDashboardPage` |
| `/provider/onboarding` | (Add / Onboard Device) | `ProviderOnboardingPage` |
| `/provider/devices` | My Devices | `ProviderDevicesPage` |
| `/provider/devices/:id` | (Device Detail) | `ProviderDeviceDetailPage` |
| `/provider/monitoring` | Resource Monitoring | `ProviderMonitoringPage` |
| `/provider/jobs` | Available Jobs | `ProviderJobsPage` |
| `/provider/earnings` | Earnings & Rewards | `ProviderEarningsPage` |
| `/provider/history` | Execution History | `ProviderHistoryPage` |
| `/provider/verification` | Verification | `ProviderVerificationPage` |
| `/provider/profile` | Profile | `ProviderProfilePage` |
| `/provider/settings` | Settings | `ProviderSettingsPage` |

---

## 3. Shared Component Inventory (`src/components/`)

- **Navigation & Layout:** `Navbar`, `Footer`, `DashboardShell`, `Sidebar`, `DashboardHeader`, `ThemeToggle`, `SkipLink`
- **Data Display:** `StatCard`, `StatusBadge`, `VerificationBadge`, `DeviceCard`, `JobCard`, `DataTable` (responsive mobile card reflow), `SvgAreaChart`, `JobTimeline`
- **Feedback & States:** `EmptyState`, `LoadingSkeleton`, `ErrorState`, `ToastContainer` (`ToastContext`), `HonestyNoticeBanner`
- **Overlays & Forms:** `Modal`, `ConfirmDialog`, `FormField`, `TextInput`, `SelectInput`, `CheckboxField`

---

## 4. Backend API Integration & Missing Dependencies

### Connected Endpoints (`backend/server.mjs`)

- `GET /api/health` - Backend connectivity & capability manifest
- `POST /api/auth/register/customer` - Create customer account & set `httpOnly` session cookie
- `POST /api/auth/register/provider` - Create provider account + initial device (`User Declared`, `Pending Verification`)
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` - Cookie-based auth lifecycle
- `POST /api/auth/forgot-password` - Validated request handler reporting SMTP delivery is not configured in local dev
- `GET /api/network/summary`, `GET /api/network/nodes` - Privacy-filtered public node directory & aggregate capacity
- `GET /api/customer/jobs`, `POST /api/customer/jobs`, `GET /api/customer/jobs/:id`, `POST /api/customer/jobs/:id/cancel` - Real workload persistence & lifecycle transitions
- `GET /api/provider/devices`, `POST /api/provider/devices`, `GET /api/provider/devices/:id`, `PATCH /api/provider/devices/:id`, `DELETE /api/provider/devices/:id` - Device management (pause/resume, disconnect, remove)
- `POST /api/provider/devices/:id/agent-token` - Issue one-time enrollment token for the Worker Agent
- `POST /api/worker/verify`, `POST /api/worker/heartbeat` - Authenticated Worker Agent hardware detection & liveness updates
- `GET /api/provider/jobs`, `POST /api/provider/jobs/:id/accept`, `POST /api/provider/jobs/:id/reject` - Provider job queue actions

### Explicitly Documented Missing Production Dependencies

1. **Sandboxed Container/VM Execution Engine:** Real execution of uploaded customer binaries/packages (e.g., Firecracker microVMs, Docker/rootless container isolation, cgroups v2 enforcement) is not present in this frontend/API starter; job lifecycle and execution simulation reflect scheduler state rather than executing untrusted user payloads.
2. **Hardware TPM 2.0 / IETF RATS Remote Attestation Service:** Server validates Worker Agent enrollment tokens and OS-reported values, whereas cryptographic TPM quote verification requires an external RATS verifier service.
3. **Hardware Thermal & Power Telemetry Sensors:** CPU/RAM utilization can be streamed by the local Worker Agent (`os` module), while CPU temperature and wattage sensors require platform-specific native drivers (`lm-sensors`, WMI/OpenHardwareMonitor) and are marked unavailable or simulated when absent.
4. **Live Credit & Payment Settlement:** Budget limits and estimated rewards are tracked as prototype ledger units only; no payment processor or payout rail is integrated.
5. **Email Delivery (SMTP):** Password reset validates email format and returns an honest notice that outbound email is disabled in local development.
