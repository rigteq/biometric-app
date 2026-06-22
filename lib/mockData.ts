export interface Tenant {
  id: string;
  name: string;
  location: string;
  subscriptionPlan: 'Growth' | 'Enterprise' | 'Custom';
  status: 'active' | 'suspended';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Company Admin' | 'Reception' | 'Manager';
  tenantId: string;
  avatar?: string;
}

export interface Gate {
  id: string;
  name: string;
  tenantId: string;
  status: 'locked' | 'unlocked' | 'offline';
  location: string;
  lastActive: string;
  allowedRoles: string[];
}

export interface BiometricDevice {
  id: string;
  name: string;
  tenantId: string;
  type: 'Face ID' | 'Fingerprint' | 'Palm Vein' | 'QR Reader';
  ipAddress: string;
  location: string;
  status: 'online' | 'offline' | 'syncing';
  latency: number; // in ms
  lastSync: string;
  firmwareVersion: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  hostName: string;
  hostEmail: string;
  purpose: string;
  tenantId: string;
  status: 'Pre-registered' | 'Checked In' | 'Checked Out' | 'Pending Approval' | 'Blacklisted';
  checkInTime?: string;
  checkOutTime?: string;
  scheduledTime: string;
  visitType: 'Single' | 'Repeat' | 'VIP';
  photoUrl?: string;
  notes?: string;
}

export interface QRCode {
  id: string;
  visitorName: string;
  visitorPhone: string;
  tenantId: string;
  type: 'single' | 'multi';
  gates: string[]; // Gate IDs
  expiryTime: string;
  maxScans: number;
  scansCount: number;
  status: 'active' | 'expired' | 'revoked';
  code: string; // The raw text/hash for the QR code
}

export interface AccessLog {
  id: string;
  timestamp: string;
  tenantId: string;
  visitorName?: string;
  userName?: string;
  gateName: string;
  deviceName?: string;
  type: 'Visitor Entry' | 'Visitor Exit' | 'Employee Entry' | 'Employee Exit' | 'Unauthorized Attempt' | 'Emergency Override' | 'Bypassed';
  status: 'success' | 'denied' | 'pending';
  details: string;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  tenantId: string;
  deviceName: string;
  recordsSynced: number;
  status: 'success' | 'failed';
  errorDetails?: string;
}

export interface SystemAlert {
  id: string;
  timestamp: string;
  tenantId: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  read: boolean;
}

// Seed Data
export const mockTenants: Tenant[] = [
  { id: 't1', name: 'Acme Enterprise HQ', location: 'San Francisco, CA', subscriptionPlan: 'Enterprise', status: 'active' },
  { id: 't2', name: 'Tesla Gigafactory Berlin', location: 'Berlin, Germany', subscriptionPlan: 'Custom', status: 'active' },
  { id: 't3', name: 'Stripe Dublin Office', location: 'Dublin, Ireland', subscriptionPlan: 'Growth', status: 'active' },
];

export const mockUsers: User[] = [
  { id: 'u1', name: 'Alexander Wright', email: 'superadmin@aegis.com', role: 'Super Admin', tenantId: 't1', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces' },
  { id: 'u2', name: 'Sarah Jenkins', email: 'admin@acme.com', role: 'Company Admin', tenantId: 't1', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces' },
  { id: 'u3', name: 'Officer Marcus Vance', email: 'security@acme.com', role: 'Reception', tenantId: 't1', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces' },
  { id: 'u4', name: 'Elena Rostova', email: 'manager@acme.com', role: 'Manager', tenantId: 't1', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=faces' },
];

export const mockGates: Gate[] = [
  { id: 'g1', name: 'Main Lobby Turnstile East', tenantId: 't1', status: 'locked', location: 'Lobby - Floor 1', lastActive: '2026-06-22T11:40:00Z', allowedRoles: ['Employee', 'Visitor', 'Admin', 'Security'] },
  { id: 'g2', name: 'Main Lobby Turnstile West', tenantId: 't1', status: 'locked', location: 'Lobby - Floor 1', lastActive: '2026-06-22T11:42:00Z', allowedRoles: ['Employee', 'Visitor', 'Admin', 'Security'] },
  { id: 'g3', name: 'Secure R&D Server Room', tenantId: 't1', status: 'locked', location: 'Basement - B1', lastActive: '2026-06-22T11:30:00Z', allowedRoles: ['Super Admin', 'Company Admin', 'R&D Lead'] },
  { id: 'g4', name: 'Executive Suite Entrance', tenantId: 't1', status: 'unlocked', location: 'Penthouse - Floor 40', lastActive: '2026-06-22T11:45:00Z', allowedRoles: ['Super Admin', 'Company Admin', 'Executive', 'Manager'] },
  { id: 'g5', name: 'Tesla Giga-Gate North', tenantId: 't2', status: 'locked', location: 'North Parking', lastActive: '2026-06-22T11:44:00Z', allowedRoles: ['All'] },
  { id: 'g6', name: 'Stripe Reception Entry', tenantId: 't3', status: 'locked', location: 'Main Entrance', lastActive: '2026-06-22T11:41:00Z', allowedRoles: ['All'] },
];

export const mockBiometricDevices: BiometricDevice[] = [
  { id: 'd1', name: 'Lobby East Face Scanner', tenantId: 't1', type: 'Face ID', ipAddress: '192.168.10.45', location: 'Main Lobby East', status: 'online', latency: 12, lastSync: '2026-06-22T11:30:00Z', firmwareVersion: 'v2.4.12' },
  { id: 'd2', name: 'Lobby West Face Scanner', tenantId: 't1', type: 'Face ID', ipAddress: '192.168.10.46', location: 'Main Lobby West', status: 'online', latency: 14, lastSync: '2026-06-22T11:30:00Z', firmwareVersion: 'v2.4.12' },
  { id: 'd3', name: 'R&D Fingerprint Vault', tenantId: 't1', type: 'Fingerprint', ipAddress: '192.168.20.101', location: 'Basement Server Vault', status: 'online', latency: 28, lastSync: '2026-06-22T11:00:00Z', firmwareVersion: 'v1.8.9' },
  { id: 'd4', name: 'Executive Suite Palm Reader', tenantId: 't1', type: 'Palm Vein', ipAddress: '192.168.30.22', location: 'Penthouse Foyer', status: 'online', latency: 31, lastSync: '2026-06-22T11:15:00Z', firmwareVersion: 'v3.0.2' },
  { id: 'd5', name: 'Basement QR Code Relay', tenantId: 't1', type: 'QR Reader', ipAddress: '192.168.10.99', location: 'Parking Elevator', status: 'offline', latency: 0, lastSync: '2026-06-22T10:45:00Z', firmwareVersion: 'v1.2.0' },
  { id: 'd6', name: 'Tesla Giga-Gate Scanner', tenantId: 't2', type: 'Face ID', ipAddress: '10.0.1.50', location: 'Gate North Gatehouse', status: 'online', latency: 8, lastSync: '2026-06-22T11:40:00Z', firmwareVersion: 'v2.4.12' },
];

export const mockVisitors: Visitor[] = [
  {
    id: 'v1',
    name: 'Dianne Russell',
    phone: '+1 (555) 234-5678',
    email: 'dianne.r@gmail.com',
    company: 'Capital Ventures',
    hostName: 'Sarah Jenkins',
    hostEmail: 'admin@acme.com',
    purpose: 'Quarterly Review & Board Meeting',
    tenantId: 't1',
    status: 'Checked In',
    checkInTime: '2026-06-22T09:15:00Z',
    scheduledTime: '2026-06-22T09:00:00Z',
    visitType: 'VIP',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces',
    notes: 'Requires VIP visitor pass and escort to 40th Floor Executive Room.'
  },
  {
    id: 'v2',
    name: 'Guy Hawkins',
    phone: '+1 (555) 876-5432',
    email: 'guy.hawkins@microsoft.com',
    company: 'Microsoft Corp',
    hostName: 'Elena Rostova',
    hostEmail: 'manager@acme.com',
    purpose: 'Azure Partnership Integration Integration',
    tenantId: 't1',
    status: 'Pre-registered',
    scheduledTime: '2026-06-22T14:30:00Z',
    visitType: 'Single',
    notes: 'Will bring 2 laptops, security clear authorized.'
  },
  {
    id: 'v3',
    name: 'Cody Fisher',
    phone: '+1 (555) 901-2345',
    email: 'cody.fisher@fedex.com',
    company: 'FedEx Express',
    hostName: 'Lobby Reception',
    hostEmail: 'security@acme.com',
    purpose: 'Delivery of Secure Server Hardware',
    tenantId: 't1',
    status: 'Checked Out',
    checkInTime: '2026-06-22T10:00:00Z',
    checkOutTime: '2026-06-22T10:45:00Z',
    scheduledTime: '2026-06-22T10:00:00Z',
    visitType: 'Repeat',
    notes: 'Regular courier delivery. Approved badge ID #441.'
  },
  {
    id: 'v4',
    name: 'Jane Cooper',
    phone: '+1 (555) 345-6789',
    email: 'jane.cooper@cloudy.io',
    company: 'Cloudy Solutions',
    hostName: 'Sarah Jenkins',
    hostEmail: 'admin@acme.com',
    purpose: 'Sales Demo Pitch',
    tenantId: 't1',
    status: 'Pending Approval',
    scheduledTime: '2026-06-22T12:00:00Z',
    visitType: 'Single'
  },
  {
    id: 'v5',
    name: 'Ronald Richards',
    phone: '+1 (555) 789-0123',
    email: 'ron.richards@competitor.net',
    company: 'ShadowCorp Inc',
    hostName: 'None',
    hostEmail: 'none@acme.com',
    purpose: 'Unknown / Direct Entry Attempt',
    tenantId: 't1',
    status: 'Blacklisted',
    scheduledTime: '2026-06-22T08:00:00Z',
    visitType: 'Single',
    notes: 'Caught attempting to access R&D Server Room without clearance. Permanently banned.'
  }
];

export const mockQRCodes: QRCode[] = [
  {
    id: 'qr1',
    visitorName: 'Guy Hawkins',
    visitorPhone: '+1 (555) 876-5432',
    tenantId: 't1',
    type: 'single',
    gates: ['g1', 'g2'],
    expiryTime: '2026-06-22T18:00:00Z',
    maxScans: 1,
    scansCount: 0,
    status: 'active',
    code: 'AEGIS-QR-8827A-GUY'
  },
  {
    id: 'qr2',
    visitorName: 'Dianne Russell',
    visitorPhone: '+1 (555) 234-5678',
    tenantId: 't1',
    type: 'multi',
    gates: ['g1', 'g2', 'g4'],
    expiryTime: '2026-06-23T23:59:59Z',
    maxScans: 10,
    scansCount: 3,
    status: 'active',
    code: 'AEGIS-QR-0019V-DIANNE'
  },
  {
    id: 'qr3',
    visitorName: 'Cody Fisher',
    visitorPhone: '+1 (555) 901-2345',
    tenantId: 't1',
    type: 'single',
    gates: ['g1'],
    expiryTime: '2026-06-22T10:45:00Z',
    maxScans: 1,
    scansCount: 1,
    status: 'expired',
    code: 'AEGIS-QR-5421E-CODY'
  }
];

export const mockAccessLogs: AccessLog[] = [
  { id: 'al1', timestamp: '2026-06-22T11:45:00Z', tenantId: 't1', visitorName: 'Dianne Russell', gateName: 'Executive Suite Entrance', deviceName: 'Executive Suite Palm Reader', type: 'Visitor Entry', status: 'success', details: 'Authorized VIP biometric palm access.' },
  { id: 'al2', timestamp: '2026-06-22T11:42:00Z', tenantId: 't1', userName: 'Elena Rostova', gateName: 'Main Lobby Turnstile West', deviceName: 'Lobby West Face Scanner', type: 'Employee Entry', status: 'success', details: 'Active staff member facial match (14ms).' },
  { id: 'al3', timestamp: '2026-06-22T11:30:00Z', tenantId: 't1', visitorName: 'Ronald Richards', gateName: 'Secure R&D Server Room', deviceName: 'R&D Fingerprint Vault', type: 'Unauthorized Attempt', status: 'denied', details: 'Biometric mismatch: fingerprint rejected. Target on watchlist.' },
  { id: 'al4', timestamp: '2026-06-22T10:45:00Z', tenantId: 't1', visitorName: 'Cody Fisher', gateName: 'Main Lobby Turnstile East', deviceName: 'Lobby East Face Scanner', type: 'Visitor Exit', status: 'success', details: 'QR single-use code scanned. Checkout processed.' },
  { id: 'al5', timestamp: '2026-06-22T10:00:00Z', tenantId: 't1', visitorName: 'Cody Fisher', gateName: 'Main Lobby Turnstile East', deviceName: 'Lobby East Face Scanner', type: 'Visitor Entry', status: 'success', details: 'QR single-use code validated successfully.' }
];

export const mockSyncLogs: SyncLog[] = [
  { id: 'sl1', timestamp: '2026-06-22T11:30:00Z', tenantId: 't1', deviceName: 'Lobby East Face Scanner', recordsSynced: 145, status: 'success' },
  { id: 'sl2', timestamp: '2026-06-22T11:30:00Z', tenantId: 't1', deviceName: 'Lobby West Face Scanner', recordsSynced: 145, status: 'success' },
  { id: 'sl3', timestamp: '2026-06-22T11:00:00Z', tenantId: 't1', deviceName: 'R&D Fingerprint Vault', recordsSynced: 12, status: 'success' },
  { id: 'sl4', timestamp: '2026-06-22T10:45:00Z', tenantId: 't1', deviceName: 'Basement QR Code Relay', recordsSynced: 0, status: 'failed', errorDetails: 'Connection timeout - Device offline.' }
];

export const mockSystemAlerts: SystemAlert[] = [
  { id: 'alt1', timestamp: '2026-06-22T11:30:00Z', tenantId: 't1', severity: 'critical', title: 'Intrusion Alert', message: 'Ronald Richards (Blacklisted) attempted access to Secure R&D Server Room.', read: false },
  { id: 'alt2', timestamp: '2026-06-22T10:45:00Z', tenantId: 't1', severity: 'warning', title: 'Device Offline', message: 'Basement QR Code Relay has been offline for over 15 minutes.', read: false },
  { id: 'alt3', timestamp: '2026-06-22T09:00:00Z', tenantId: 't1', severity: 'info', title: 'Tenant Sync Complete', message: 'Biometric records successfully synchronized across 4 active scanners.', read: true }
];
