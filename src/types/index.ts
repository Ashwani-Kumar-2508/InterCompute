export type UserRole = 'customer' | 'provider';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  organization?: string;
  country?: string;
  createdAt: string;
}

export type FieldVerificationState =
  | 'user_declared'
  | 'agent_detected'
  | 'server_validated'
  | 'hardware_verified'
  | 'unavailable';

export type DeviceVerificationStatus = 'pending' | 'agent_detected' | 'server_validated' | 'hardware_verified';

export type DeviceAvailabilityStatus = 'active' | 'paused' | 'disconnected';

export interface DeviceSpecs {
  os: string;
  architecture: string;
  cpuModel: string;
  cpuCores: number;
  cpuThreads: number;
  ramTotalGb: number;
  ramAvailableGb: number;
  storageTotalGb: number;
  storageAvailableGb: number;
  gpuModel: string;
  gpuVramGb: number;
  networkUploadMbps: number;
  networkDownloadMbps: number;
  availabilityPreference?: string;
  connectedReady?: boolean;
}

export interface TelemetrySample {
  timestamp: string;
  cpuPercent: number;
  ramPercent: number;
  source: 'worker_agent';
}

export interface ProviderDevice {
  id: string;
  userId: string;
  deviceName: string;
  deviceType: 'Laptop' | 'Desktop' | 'Raspberry Pi' | 'Other';
  declared: DeviceSpecs;
  detected: DeviceSpecs | null;
  fieldVerification: Record<string, FieldVerificationState>;
  verificationStatus: DeviceVerificationStatus;
  availabilityStatus: DeviceAvailabilityStatus;
  consent: {
    sharePublicly: boolean;
    shareRegion: boolean;
    shareTelemetry: boolean;
  };
  lastHeartbeat: string | null;
  agentEnrolled: boolean;
  online: boolean;
  telemetry?: TelemetrySample[];
  agreementAccepted?: boolean;
  createdAt: string;
}

export interface PublicNetworkNode {
  id: string;
  displayName: string;
  deviceType: string;
  os: string;
  architecture: string;
  cpuModel: string;
  cpuCores: number;
  cpuThreads: number;
  ramTotalGb: number;
  ramAvailableGb: number;
  storageTotalGb: number;
  storageAvailableGb: number;
  gpuModel: string;
  gpuVramGb: number;
  networkUploadMbps: number;
  networkDownloadMbps: number;
  availabilityStatus: DeviceAvailabilityStatus;
  online: boolean;
  verificationStatus: DeviceVerificationStatus;
  hasVerifiedSpecs: boolean;
  region: string | null;
  lastHeartbeat: string | null;
}

export interface NetworkSummary {
  dataSource: 'live_backend';
  totalRegisteredNodes: number;
  onlineNodes: number;
  verifiedNodes: number;
  availableCpuCores: number;
  availableRamGb: number;
  gpuNodes: number;
  activeJobs: number;
}

export type JobStatus = 'submitted' | 'queued' | 'scheduled' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface JobTimelineEntry {
  stage: string;
  timestamp: string;
  note: string;
}

export interface ComputeJob {
  id: string;
  customerId: string;
  name: string;
  description: string;
  workloadType: string;
  runtime: string;
  sourceRef: string;
  requirements: {
    cpuCores: number;
    ramGb: number;
    gpuRequired: boolean;
    storageGb: number;
  };
  estimatedMinutes: number;
  creditLimit: number;
  deadline: string;
  status: JobStatus;
  assignedDeviceId: string | null;
  assignedDeviceName: string | null;
  progressPercent: number | null;
  executionMode: 'tracked_metadata_only';
  timeline: JobTimelineEntry[];
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  matchesCapacity?: boolean;
}
