# InterCompute

InterCompute is a peer-to-peer distributed computing marketplace web platform connecting **Customers** who need compute capacity with **Providers** who contribute idle desktops, laptops, and supported edge devices.

## Architecture Overview

- **Frontend (`src/`):** React 19 + TypeScript + Vite + Tailwind CSS v4 with light and dark navy themes, WCAG AA verified color pairings, role-protected customer/provider consoles, and responsive mobile layouts.
- **Companion API (`backend/server.mjs`):** Express REST API using `httpOnly` signed session cookies, `scrypt` password hashing, privacy-filtered public network discovery, workload lifecycle persistence, and authenticated Worker Agent hardware verification.
- **Worker Agent (`worker-agent/agent.mjs`):** Lightweight Node.js agent that inspects host OS/CPU/RAM specifications, verifies them against a one-time enrollment token, and streams liveness/utilization heartbeats.

## Running Locally

```bash
npm install
npm run dev
```

- Frontend UI: `http://localhost:5173`
- Companion API: `http://localhost:4000`

To verify a registered provider device with the Worker Agent, generate an enrollment command inside **Provider Console -> Verification** or **Step 3 of Onboarding**, then run:

```bash
node worker-agent/agent.mjs --token <enrollment_token>
```

## Documentation

- [UI/UX Design System](docs/UI_UX_DESIGN_SYSTEM.md)
- [Frontend Page Structure & API Matrix](docs/FRONTEND_PAGE_STRUCTURE.md)
- [User Flows](docs/USER_FLOWS.md)
