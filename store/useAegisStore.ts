import { create } from 'zustand';
import {
  Tenant,
  User,
  Gate,
  BiometricDevice,
  Visitor,
  QRCode,
  AccessLog,
  SyncLog,
  SystemAlert,
  mockTenants,
  mockUsers,
  mockGates,
  mockBiometricDevices,
  mockVisitors,
  mockQRCodes,
  mockAccessLogs,
  mockSyncLogs,
  mockSystemAlerts,
} from '@/lib/mockData';

interface AegisState {
  currentUser: User;
  currentTenant: Tenant;
  tenants: Tenant[];
  users: User[];
  gates: Gate[];
  devices: BiometricDevice[];
  visitors: Visitor[];
  qrcodes: QRCode[];
  accessLogs: AccessLog[];
  syncLogs: SyncLog[];
  systemAlerts: SystemAlert[];
  isEmergencyMode: boolean;

  // Actions
  setCurrentUser: (userId: string) => void;
  setCurrentTenant: (tenantId: string) => void;
  
  // Visitors
  addVisitor: (visitor: Omit<Visitor, 'id' | 'tenantId' | 'status' | 'checkInTime' | 'checkOutTime'> & { status?: Visitor['status'] }) => void;
  updateVisitorStatus: (id: string, status: Visitor['status']) => void;
  toggleBlacklistVisitor: (id: string) => void;
  
  // QRs
  generateQRCode: (qr: Omit<QRCode, 'id' | 'tenantId' | 'status' | 'code' | 'scansCount'>) => QRCode;
  revokeQRCode: (id: string) => void;
  recordQRScan: (code: string, gateId: string) => { success: boolean; message: string };

  // Devices
  addDevice: (device: Omit<BiometricDevice, 'id' | 'tenantId' | 'status' | 'lastSync' | 'latency' | 'lastActive'>) => void;
  syncDevice: (id: string) => Promise<void>;
  syncAllDevices: () => Promise<void>;
  toggleDeviceStatus: (id: string) => void;

  // Gates
  toggleGateLock: (id: string) => void;
  emergencyUnlockAllGates: () => void;
  resetEmergencyUnlock: () => void;
  
  // Alerts & Notifications
  addSystemAlert: (severity: SystemAlert['severity'], title: string, message: string) => void;
  markAlertsAsRead: () => void;
  clearAlerts: () => void;
}

export const useAegisStore = create<AegisState>((set, get) => ({
  currentUser: mockUsers[0], // Alexander Wright (Super Admin)
  currentTenant: mockTenants[0], // Acme Enterprise HQ
  tenants: mockTenants,
  users: mockUsers,
  gates: mockGates,
  devices: mockBiometricDevices,
  visitors: mockVisitors,
  qrcodes: mockQRCodes,
  accessLogs: mockAccessLogs,
  syncLogs: mockSyncLogs,
  systemAlerts: mockSystemAlerts,
  isEmergencyMode: false,

  setCurrentUser: (userId) => {
    const user = get().users.find((u) => u.id === userId);
    if (user) {
      set({ currentUser: user });
      // If user's tenant differs from current tenant, swap it
      const userTenant = get().tenants.find((t) => t.id === user.tenantId);
      if (userTenant) {
        set({ currentTenant: userTenant });
      }
    }
  },

  setCurrentTenant: (tenantId) => {
    const tenant = get().tenants.find((t) => t.id === tenantId);
    if (tenant) {
      set({ currentTenant: tenant });
    }
  },

  addVisitor: (visitorData) => {
    const tenantId = get().currentTenant.id;
    const newVisitor: Visitor = {
      ...visitorData,
      id: `v-${Date.now()}`,
      tenantId,
      status: visitorData.status || 'Pre-registered',
      checkInTime: visitorData.status === 'Checked In' ? new Date().toISOString() : undefined,
    };

    set((state) => {
      const updatedVisitors = [newVisitor, ...state.visitors];
      
      // Auto generate access log for immediate check-ins
      let updatedLogs = state.accessLogs;
      if (newVisitor.status === 'Checked In') {
        const logEntry: AccessLog = {
          id: `al-${Date.now()}`,
          timestamp: new Date().toISOString(),
          tenantId,
          visitorName: newVisitor.name,
          gateName: 'Main Lobby Turnstile East',
          type: 'Visitor Entry',
          status: 'success',
          details: `Manual walk-in registered and approved by receptionist. badge ID generated.`
        };
        updatedLogs = [logEntry, ...updatedLogs];
      }

      return {
        visitors: updatedVisitors,
        accessLogs: updatedLogs
      };
    });
  },

  updateVisitorStatus: (id, status) => {
    set((state) => {
      const tenantId = state.currentTenant.id;
      const updatedVisitors = state.visitors.map((v) => {
        if (v.id === id) {
          const isCheckingIn = status === 'Checked In' && v.status !== 'Checked In';
          const isCheckingOut = status === 'Checked Out' && v.status !== 'Checked Out';
          return {
            ...v,
            status,
            checkInTime: isCheckingIn ? new Date().toISOString() : v.checkInTime,
            checkOutTime: isCheckingOut ? new Date().toISOString() : v.checkOutTime,
          };
        }
        return v;
      });

      // Find the visitor to log access
      const visitor = state.visitors.find((v) => v.id === id);
      let updatedLogs = state.accessLogs;
      
      if (visitor) {
        if (status === 'Checked In') {
          updatedLogs = [
            {
              id: `al-${Date.now()}`,
              timestamp: new Date().toISOString(),
              tenantId,
              visitorName: visitor.name,
              gateName: 'Main Lobby Turnstile East',
              type: 'Visitor Entry',
              status: 'success',
              details: `Visitor checked in. Host ${visitor.hostName} notified.`
            },
            ...updatedLogs
          ];
        } else if (status === 'Checked Out') {
          updatedLogs = [
            {
              id: `al-${Date.now()}`,
              timestamp: new Date().toISOString(),
              tenantId,
              visitorName: visitor.name,
              gateName: 'Main Lobby Turnstile East',
              type: 'Visitor Exit',
              status: 'success',
              details: `Visitor checked out. Access privileges revoked.`
            },
            ...updatedLogs
          ];
        }
      }

      return {
        visitors: updatedVisitors,
        accessLogs: updatedLogs,
      };
    });
  },

  toggleBlacklistVisitor: (id) => {
    set((state) => {
      const updatedVisitors = state.visitors.map((v) => {
        if (v.id === id) {
          const isBlacklisted = v.status === 'Blacklisted';
          return {
            ...v,
            status: isBlacklisted ? 'Pre-registered' as const : 'Blacklisted' as const,
            notes: isBlacklisted ? '' : 'Manually blacklisted by Admin.'
          };
        }
        return v;
      });

      const visitor = state.visitors.find((v) => v.id === id);
      let updatedAlerts = state.systemAlerts;
      if (visitor && visitor.status !== 'Blacklisted') {
        updatedAlerts = [
          {
            id: `alt-${Date.now()}`,
            timestamp: new Date().toISOString(),
            tenantId: state.currentTenant.id,
            severity: 'critical',
            title: 'Visitor Blacklisted',
            message: `${visitor.name} has been added to the blacklist registry.`,
            read: false
          },
          ...updatedAlerts
        ];
      }

      return {
        visitors: updatedVisitors,
        systemAlerts: updatedAlerts
      };
    });
  },

  generateQRCode: (qrData) => {
    const tenantId = get().currentTenant.id;
    const newQR: QRCode = {
      ...qrData,
      id: `qr-${Date.now()}`,
      tenantId,
      status: 'active',
      scansCount: 0,
      code: `AEGIS-QR-${Math.random().toString(36).substr(2, 6).toUpperCase()}-${qrData.visitorName.split(' ')[0].toUpperCase()}`
    };

    set((state) => ({
      qrcodes: [newQR, ...state.qrcodes]
    }));

    return newQR;
  },

  revokeQRCode: (id) => {
    set((state) => ({
      qrcodes: state.qrcodes.map((q) => (q.id === id ? { ...q, status: 'revoked' as const } : q))
    }));
  },

  recordQRScan: (code, gateId) => {
    const state = get();
    const qrIndex = state.qrcodes.findIndex((q) => q.code === code);
    
    if (qrIndex === -1) {
      return { success: false, message: 'QR Code not found.' };
    }

    const qr = state.qrcodes[qrIndex];
    const gate = state.gates.find((g) => g.id === gateId);
    const gateName = gate ? gate.name : 'Unknown Gate';
    
    if (qr.status === 'revoked') {
      // Log access attempt denied
      set((s) => ({
        accessLogs: [
          {
            id: `al-${Date.now()}`,
            timestamp: new Date().toISOString(),
            tenantId: s.currentTenant.id,
            visitorName: qr.visitorName,
            gateName,
            type: 'Unauthorized Attempt',
            status: 'denied',
            details: 'Revoked QR Code used.'
          },
          ...s.accessLogs
        ]
      }));
      return { success: false, message: 'Access Denied: QR code has been revoked.' };
    }

    const now = new Date();
    const expiry = new Date(qr.expiryTime);
    if (now > expiry || qr.status === 'expired') {
      set((s) => {
        const updatedQRs = s.qrcodes.map((q) => q.id === qr.id ? { ...q, status: 'expired' as const } : q);
        return {
          qrcodes: updatedQRs,
          accessLogs: [
            {
              id: `al-${Date.now()}`,
              timestamp: new Date().toISOString(),
              tenantId: s.currentTenant.id,
              visitorName: qr.visitorName,
              gateName,
              type: 'Unauthorized Attempt',
              status: 'denied',
              details: 'Expired QR Code used.'
            },
            ...s.accessLogs
          ]
        };
      });
      return { success: false, message: 'Access Denied: QR code has expired.' };
    }

    if (qr.type === 'single' && qr.scansCount >= 1) {
      return { success: false, message: 'Access Denied: Single-use QR has already been scanned.' };
    }

    if (qr.maxScans && qr.scansCount >= qr.maxScans) {
      return { success: false, message: 'Access Denied: Max usage limit reached for this QR.' };
    }

    // Success scan
    set((s) => {
      const updatedQRs = s.qrcodes.map((q) => {
        if (q.id === qr.id) {
          const newCount = q.scansCount + 1;
          const status = (q.type === 'single' && newCount >= 1) || (q.maxScans && newCount >= q.maxScans) ? 'expired' as const : 'active' as const;
          return { ...q, scansCount: newCount, status };
        }
        return q;
      });

      // Update visitor status to checked-in if matching visitor exists
      const visitor = s.visitors.find((v) => v.name === qr.visitorName);
      let updatedVisitors = s.visitors;
      if (visitor && visitor.status !== 'Checked In') {
        updatedVisitors = s.visitors.map((v) => v.id === visitor.id ? { ...v, status: 'Checked In' as const, checkInTime: new Date().toISOString() } : v);
      }

      return {
        qrcodes: updatedQRs,
        visitors: updatedVisitors,
        accessLogs: [
          {
            id: `al-${Date.now()}`,
            timestamp: new Date().toISOString(),
            tenantId: s.currentTenant.id,
            visitorName: qr.visitorName,
            gateName,
            type: 'Visitor Entry',
            status: 'success',
            details: `QR scanned successfully. Usage: ${qr.scansCount + 1}/${qr.type === 'single' ? 1 : qr.maxScans}.`
          },
          ...s.accessLogs
        ]
      };
    });

    return { success: true, message: 'Access Granted. Gate unlocking...' };
  },

  addDevice: (deviceData) => {
    const tenantId = get().currentTenant.id;
    const newDevice: BiometricDevice = {
      ...deviceData,
      id: `dev-${Date.now()}`,
      tenantId,
      status: 'online',
      latency: Math.floor(Math.random() * 20) + 10,
      lastSync: new Date().toISOString(),
    };

    set((state) => ({
      devices: [...state.devices, newDevice],
      syncLogs: [
        {
          id: `sl-${Date.now()}`,
          timestamp: new Date().toISOString(),
          tenantId,
          deviceName: newDevice.name,
          recordsSynced: 120,
          status: 'success'
        },
        ...state.syncLogs
      ]
    }));
  },

  syncDevice: async (id) => {
    // Set device state to syncing
    set((state) => ({
      devices: state.devices.map((d) => (d.id === id ? { ...d, status: 'syncing' as const } : d))
    }));

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Resolve sync
    set((state) => {
      const device = state.devices.find((d) => d.id === id);
      const isOnline = device ? device.status !== 'offline' : true;
      const tenantId = state.currentTenant.id;
      
      const newSyncLog: SyncLog = {
        id: `sl-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tenantId,
        deviceName: device ? device.name : 'Unknown Device',
        recordsSynced: Math.floor(Math.random() * 50) + 10,
        status: isOnline ? 'success' : 'failed',
        errorDetails: isOnline ? undefined : 'Connection timed out.'
      };

      return {
        devices: state.devices.map((d) =>
          d.id === id ? { ...d, status: 'online' as const, lastSync: new Date().toISOString(), latency: Math.floor(Math.random() * 15) + 8 } : d
        ),
        syncLogs: [newSyncLog, ...state.syncLogs]
      };
    });
  },

  syncAllDevices: async () => {
    set((state) => ({
      devices: state.devices.map((d) => d.status === 'online' ? { ...d, status: 'syncing' as const } : d)
    }));

    await new Promise((resolve) => setTimeout(resolve, 3000));

    set((state) => {
      const tenantId = state.currentTenant.id;
      const logs: SyncLog[] = [];
      const updatedDevices = state.devices.map((d) => {
        if (d.tenantId !== tenantId) return d;
        if (d.status === 'offline') {
          logs.push({
            id: `sl-${Date.now()}-${d.id}`,
            timestamp: new Date().toISOString(),
            tenantId,
            deviceName: d.name,
            recordsSynced: 0,
            status: 'failed',
            errorDetails: 'Device is offline.'
          });
          return d;
        }

        logs.push({
          id: `sl-${Date.now()}-${d.id}`,
          timestamp: new Date().toISOString(),
          tenantId,
          deviceName: d.name,
          recordsSynced: Math.floor(Math.random() * 80) + 20,
          status: 'success'
        });

        return {
          ...d,
          status: 'online' as const,
          lastSync: new Date().toISOString(),
          latency: Math.floor(Math.random() * 15) + 5
        };
      });

      return {
        devices: updatedDevices,
        syncLogs: [...logs, ...state.syncLogs]
      };
    });
  },

  toggleDeviceStatus: (id) => {
    set((state) => ({
      devices: state.devices.map((d) => 
        d.id === id 
          ? { 
              ...d, 
              status: d.status === 'online' ? 'offline' as const : 'online' as const,
              latency: d.status === 'online' ? 0 : Math.floor(Math.random() * 20) + 10
            } 
          : d
      )
    }));
  },

  toggleGateLock: (id) => {
    set((state) => {
      const gate = state.gates.find((g) => g.id === id);
      const isCurrentlyLocked = gate ? gate.status === 'locked' : true;
      const targetStatus = isCurrentlyLocked ? 'unlocked' as const : 'locked' as const;
      
      const newLogs: AccessLog[] = gate ? [
        {
          id: `al-${Date.now()}`,
          timestamp: new Date().toISOString(),
          tenantId: state.currentTenant.id,
          userName: state.currentUser.name,
          gateName: gate.name,
          type: targetStatus === 'unlocked' ? 'Emergency Override' : 'Bypassed',
          status: 'success',
          details: `Gate remote-control manual action: ${targetStatus.toUpperCase()}`
        },
        ...state.accessLogs
      ] : state.accessLogs;

      return {
        gates: state.gates.map((g) => (g.id === id ? { ...g, status: targetStatus, lastActive: new Date().toISOString() } : g)),
        accessLogs: newLogs
      };
    });
  },

  emergencyUnlockAllGates: () => {
    set((state) => {
      const tenantId = state.currentTenant.id;
      
      // Log emergency override
      const emergencyLog: AccessLog = {
        id: `al-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tenantId,
        userName: state.currentUser.name,
        gateName: 'ALL GATES',
        type: 'Emergency Override',
        status: 'success',
        details: 'EMERGENCY OVERRIDE INITIATED. ALL TENANT LOCKS OPENED AUTOMATICALLY.'
      };

      const systemAlert: SystemAlert = {
        id: `alt-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tenantId,
        severity: 'critical',
        title: 'EMERGENCY OVERRIDE',
        message: `All gates have been manually unlocked by ${state.currentUser.name}. Safeguards disabled.`,
        read: false
      };

      return {
        isEmergencyMode: true,
        gates: state.gates.map((g) => g.tenantId === tenantId ? { ...g, status: 'unlocked' as const } : g),
        accessLogs: [emergencyLog, ...state.accessLogs],
        systemAlerts: [systemAlert, ...state.systemAlerts]
      };
    });
  },

  resetEmergencyUnlock: () => {
    set((state) => {
      const tenantId = state.currentTenant.id;
      const resetLog: AccessLog = {
        id: `al-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tenantId,
        userName: state.currentUser.name,
        gateName: 'ALL GATES',
        type: 'Bypassed',
        status: 'success',
        details: 'Emergency override cancelled. Standard security lockdowns re-applied.'
      };

      return {
        isEmergencyMode: false,
        gates: state.gates.map((g) => g.tenantId === tenantId ? { ...g, status: 'locked' as const } : g),
        accessLogs: [resetLog, ...state.accessLogs]
      };
    });
  },

  addSystemAlert: (severity, title, message) => {
    set((state) => {
      const newAlert: SystemAlert = {
        id: `alt-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tenantId: state.currentTenant.id,
        severity,
        title,
        message,
        read: false
      };
      return {
        systemAlerts: [newAlert, ...state.systemAlerts]
      };
    });
  },

  markAlertsAsRead: () => {
    set((state) => ({
      systemAlerts: state.systemAlerts.map((a) => ({ ...a, read: true }))
    }));
  },

  clearAlerts: () => {
    set({ systemAlerts: [] });
  }
}));
