# InterCompute User Flows

## 1. Public Exploration & Discovery Flow

1. Visitor lands on `/` (`LandingPage`), sees the value proposition ("Computing Power, Shared."), an interactive distributed-topology schematic, the 5-step execution loop, two-sided platform split, and engineering principles.
2. Network Overview checks `GET /api/network/summary`:
   - If registered nodes exist in the local backend, real aggregate counts (Total Nodes, Online Nodes, Available vCPU, Available RAM) are shown.
   - If zero nodes exist (fresh setup), the section displays honest zero counts and offers an explicit **"Preview Illustrative Simulation"** toggle referencing the GhostInTheMachine benchmark model, clearly badged `Illustrative Demo Data`.
3. Visitor can navigate to `/how-it-works` to inspect both the **Customer Pipeline** and **Provider Lifecycle** step by step, `/about` to read the honest project scope and current-vs-planned matrix, or `/network` to filter registered nodes without seeing any private provider fields.

---

## 2. Authentication & Role-Based Registration Flow

### Login (`/login`)
1. User enters email and password (with show/hide toggle and optional "Keep me signed in for 7 days").
2. Submitting calls `POST /api/auth/login`.
3. On error (wrong credentials, offline backend, validation issue), an accessible inline alert explains the cause.
4. On success, `httpOnly` cookie session is set and user is redirected based on role (`/customer/dashboard` or `/provider/dashboard`).

### Customer Registration (`/register?role=customer`)
1. User selects **Customer: I need computing resources**.
2. Completes Full Name, Email, Password, Confirm Password, Optional Organization/Project Name, and accepts Terms & Privacy.
3. `POST /api/auth/register/customer` validates input, creates the user, sets session cookie, and redirects to `/customer/dashboard`.

### Provider Guided Onboarding (`/register?role=provider` -> `/provider/onboarding`)
1. **Step 1 (Personal Info):** Full name, email, password, country/region, terms acceptance. Creates provider account via `POST /api/auth/register/provider` (or continues if already logged in as provider).
2. **Step 2 (Device Registration):** Provider enters device name, device type (Laptop, Desktop, Raspberry Pi, Other), OS, architecture, CPU model, cores/threads, total/available RAM, total/available storage, optional GPU/VRAM, network upload/download estimates, availability window, and public sharing consent.
   - All browser-entered values are strictly tagged `User Declared`.
3. **Step 3 (Resource Detection & Verification):**
   - Provider clicks **Generate Worker Agent Enrollment Command** (`POST /api/provider/devices/:id/agent-token`).
   - UI displays the one-time CLI command (`node worker-agent/agent.mjs --token <token>`).
   - When the Worker Agent runs on the host machine, it inspects actual OS/CPU/RAM/uptime and calls `POST /api/worker/verify`.
   - The UI polls/refreshes and shows **User Declared** vs **Detected by Worker Agent** side by side with clear badges (`Pending Verification`, `Detected by Worker Agent`, `Server Validated`).
   - If the provider does not have the agent running yet, they can click **Save as Pending Verification** and complete verification later from `/provider/verification`.
4. **Step 4 (Agreement & Completion):** Provider reviews responsibilities (ability to pause availability, monitoring scope, thermal/resource safety) and navigates to `/provider/dashboard`.

---

## 3. Customer Workload Submission & Tracking Flow

1. Customer navigates to `/customer/jobs/new`.
2. Fills job name, description, workload type, supported runtime format (`Python DAG Script`, `Container Spec (Planned)`, `Simulated Benchmark Task`), package metadata/script input, CPU/RAM/GPU/Storage requirements, estimated runtime, prototype credit ceiling, and deadline.
3. UI clearly explains which runtimes are simulated/tracked vs unsupported for live arbitrary binary execution.
4. Submitting sends `POST /api/customer/jobs`, returns the created Job ID, shows toast confirmation, and routes to `/customer/jobs/:id`.
5. Job Detail (`/customer/jobs/:id`) displays the 5-stage timeline (`Submitted -> Queued -> Scheduled -> Running -> Completed / Failed`), resource allocation, assigned node (if scheduled), and a **Cancel Job** button protected by a confirmation dialog.

---

## 4. Provider Device Management & Monitoring Flow

1. Provider opens `/provider/devices` to view all registered devices with their verification status, online/offline state, last heartbeat timestamp, and declared vs verified specs.
2. Provider can:
   - **Pause / Resume Availability** (`PATCH /api/provider/devices/:id`) to stop receiving new jobs without removing the device.
   - **Disconnect Device** to mark it offline immediately.
   - **Remove Device** (`DELETE /api/provider/devices/:id`) after confirming in a destructive confirmation modal.
3. On `/provider/monitoring`, if a connected Worker Agent is sending heartbeats, live CPU/RAM utilization and availability history appear; if no hardware thermal/power sensors or live streams exist, the chart switches transparently to an explicit **Simulated Telemetry Preview** mode (or displays an honest empty state) with zero unlabeled mock metrics.
4. On `/provider/jobs`, providers see queued jobs compatible with their verified device capacity and can **Accept** or **Decline** eligible workloads.
