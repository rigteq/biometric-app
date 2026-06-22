"use client";

import React, { useState } from "react";
import { 
  Cpu, 
  Plus, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Settings, 
  Database,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Info,
  Server
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useAegisStore } from "@/store/useAegisStore";

export default function DevicesPage() {
  const { 
    currentTenant, 
    devices, 
    syncLogs, 
    addDevice, 
    syncDevice, 
    syncAllDevices,
    toggleDeviceStatus 
  } = useAegisStore();

  const tenantDevices = devices.filter((d) => d.tenantId === currentTenant.id);
  const tenantSyncLogs = syncLogs.filter((l) => l.tenantId === currentTenant.id);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deviceName, setDeviceName] = useState("");
  const [deviceType, setDeviceType] = useState<"Face ID" | "Fingerprint" | "Palm Vein" | "QR Reader">("Face ID");
  const [deviceIp, setDeviceIp] = useState("");
  const [deviceLoc, setDeviceLoc] = useState("");
  const [firmware, setFirmware] = useState("v1.0.0");

  // Syncing indicator states
  const [isGlobalSyncing, setIsGlobalSyncing] = useState(false);
  const [individualSyncingId, setIndividualSyncingId] = useState("");

  const handleAddDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceName || !deviceIp || !deviceLoc) return;

    addDevice({
      name: deviceName,
      type: deviceType,
      ipAddress: deviceIp,
      location: deviceLoc,
      firmwareVersion: firmware
    });

    // Reset Form
    setDeviceName("");
    setDeviceIp("");
    setDeviceLoc("");
    setFirmware("v1.0.0");
    setIsAddModalOpen(false);
  };

  const triggerGlobalSync = async () => {
    setIsGlobalSyncing(true);
    await syncAllDevices();
    setIsGlobalSyncing(false);
  };

  const triggerIndividualSync = async (deviceId: string) => {
    setIndividualSyncingId(deviceId);
    await syncDevice(deviceId);
    setIndividualSyncingId("");
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Biometric Hardware & Edge Registry
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Manage facial recognition scanners, fingerprint locks, and edge-IoT controllers.
          </p>
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={triggerGlobalSync} 
            disabled={isGlobalSyncing || tenantDevices.length === 0}
            variant="outline" 
            className="border-zinc-300 hover:bg-zinc-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-4.5 w-4.5 mr-2 ${isGlobalSyncing ? 'animate-spin' : ''}`} />
            Sync All Terminals
          </Button>

          <Button onClick={() => setIsAddModalOpen(true)} variant="primary">
            <Plus className="h-4.5 w-4.5 mr-2" />
            Onboard Device
          </Button>
        </div>
      </div>

      {/* Grid of Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tenantDevices.length === 0 ? (
          <div className="md:col-span-3 text-center py-20 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-2xl">
            <Cpu className="h-10 w-10 text-zinc-400 mx-auto mb-4" />
            <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No Biometric Scanners Onboarded</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
              Get started by registering a new facial scanner or fingerprint terminal to secure your doorways.
            </p>
          </div>
        ) : (
          tenantDevices.map((device) => {
            const isSyncing = individualSyncingId === device.id || device.status === "syncing";
            const isOnline = device.status === "online";
            
            return (
              <Card key={device.id} className="relative overflow-hidden group">
                <CardContent className="p-5 space-y-4">
                  {/* Header details */}
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3 items-center">
                      <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 shrink-0">
                        <Cpu className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{device.name}</h3>
                        <p className="text-[10px] text-zinc-450 dark:text-zinc-400 font-medium uppercase tracking-wider">{device.type}</p>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <button
                      onClick={() => toggleDeviceStatus(device.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                        isOnline
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20"
                      }`}
                      title="Click to toggle status for testing simulation"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full block ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                      {isOnline ? "Online" : "Offline"}
                    </button>
                  </div>

                  {/* Device properties details */}
                  <div className="border-t border-zinc-100 dark:border-zinc-900 pt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono">
                    <div>
                      <span className="text-[9px] text-zinc-400 uppercase font-sans font-bold tracking-wider block">IP Address</span>
                      <span className="text-zinc-700 dark:text-zinc-300">{device.ipAddress}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-400 uppercase font-sans font-bold tracking-wider block">Latency</span>
                      <span className="text-zinc-700 dark:text-zinc-300">{device.status === 'online' ? `${device.latency}ms` : "0ms"}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-400 uppercase font-sans font-bold tracking-wider block">Location Scope</span>
                      <span className="text-zinc-700 dark:text-zinc-300 truncate block max-w-[120px]">{device.location}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-400 uppercase font-sans font-bold tracking-wider block">Last Sync</span>
                      <span className="text-zinc-700 dark:text-zinc-300">
                        {new Date(device.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Operations */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => triggerIndividualSync(device.id)}
                      disabled={isSyncing}
                      className="flex-1 text-xs border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-semibold"
                    >
                      <RefreshCw className={`h-3 w-3 mr-1.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      Sync Templates
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Sync Logs Ledger */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-zinc-400" />
            Biometric Database Synchronization Logs
          </CardTitle>
          <CardDescription className="text-xs">
            Audit history of background credential template syncing from central database to Edge IoT relays.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-900/30 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 uppercase font-bold font-mono">
                <tr>
                  <th className="p-3 text-left">Sync Time</th>
                  <th className="p-3 text-left">Scanner Terminal</th>
                  <th className="p-3 text-left">Records Synchronized</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Audit Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-zinc-700 dark:text-zinc-300">
                {tenantSyncLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-zinc-500 font-sans">
                      Zero synchronization events captured yet.
                    </td>
                  </tr>
                ) : (
                  tenantSyncLogs.slice(0, 8).map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10">
                      <td className="p-3 font-mono text-zinc-450">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-3 font-semibold">{log.deviceName}</td>
                      <td className="p-3 font-semibold">{log.recordsSynced} templates</td>
                      <td className="p-3">
                        {log.status === "success" ? (
                          <Badge variant="success">Synchronized</Badge>
                        ) : (
                          <Badge variant="destructive">Failed</Badge>
                        )}
                      </td>
                      <td className="p-3 font-sans text-zinc-500 max-w-[200px] truncate">
                        {log.errorDetails || "Active sync channel validated."}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ADD DEVICE MODAL */}
      <Dialog isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
            Onboard Smart Access Terminal
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Register a new IoT biometric reader, turnstile relay, or QR relay to the tenant registry.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAddDeviceSubmit} className="space-y-4 mt-4">
          <Input
            label="Terminal Name *"
            placeholder="e.g. South Wing Turnstile Facematch"
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Biometric scanner type
              </label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value as any)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none"
              >
                <option value="Face ID">Face ID (Facial Scanner)</option>
                <option value="Fingerprint">Fingerprint (Biometric Vault)</option>
                <option value="Palm Vein">Palm Vein Reader</option>
                <option value="QR Reader">QR Code Scanner Relay</option>
              </select>
            </div>

            <Input
              label="Static IP address *"
              placeholder="e.g. 192.168.10.60"
              value={deviceIp}
              onChange={(e) => setDeviceIp(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Facility Location *"
              placeholder="e.g. Lobby - Floor 1"
              value={deviceLoc}
              onChange={(e) => setDeviceLoc(e.target.value)}
              required
            />

            <Input
              label="Edge Firmware Version"
              placeholder="e.g. v2.4.12"
              value={firmware}
              onChange={(e) => setFirmware(e.target.value)}
            />
          </div>

          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl flex gap-2">
            <Info className="h-4.5 w-4.5 text-blue-400 shrink-0" />
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Upon submission, AegisAccess will ping the specified IP address, download matching visitor templates, and register connection telemetry logs automatically.
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Register Terminal
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
