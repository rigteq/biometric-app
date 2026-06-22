"use client";

import React, { useState } from "react";
import { 
  DoorOpen, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  ShieldAlert, 
  Users, 
  Clock, 
  ShieldCheck, 
  Sliders,
  Check,
  Building,
  KeyRound
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useAegisStore } from "@/store/useAegisStore";
import { Gate } from "@/lib/mockData";

export default function GatesPage() {
  const { 
    currentTenant, 
    gates, 
    isEmergencyMode, 
    toggleGateLock, 
    emergencyUnlockAllGates, 
    resetEmergencyUnlock,
    accessLogs 
  } = useAegisStore();

  const tenantGates = gates.filter((g) => g.tenantId === currentTenant.id);
  const tenantLogs = accessLogs.filter((l) => l.tenantId === currentTenant.id);

  // Modals state
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  
  // Selection states
  const [selectedGateForPermissions, setSelectedGateForPermissions] = useState<Gate | null>(null);
  
  // Verification field
  const [emergencyCode, setEmergencyCode] = useState("");
  const [emergencyError, setEmergencyError] = useState("");
  const [isLoadingToggleId, setIsLoadingToggleId] = useState("");

  const handleToggleGateLock = (gateId: string) => {
    setIsLoadingToggleId(gateId);
    // Simulate relay delay
    setTimeout(() => {
      toggleGateLock(gateId);
      setIsLoadingToggleId("");
    }, 800);
  };

  const handleTriggerEmergencyUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (emergencyCode !== "EMERGENCY") {
      setEmergencyError("Passcode mismatch. Enter 'EMERGENCY' to bypass safety lockouts.");
      return;
    }
    
    emergencyUnlockAllGates();
    setEmergencyCode("");
    setEmergencyError("");
    setIsEmergencyModalOpen(false);
  };

  const rolesList = ["Employee", "Visitor", "Admin", "Security", "Executive", "R&D Lead"];

  const handleSavePermissions = () => {
    setIsPermissionsModalOpen(false);
    setSelectedGateForPermissions(null);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Gateway Controller & Override
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Control facility door locks, configure credentials access groups, and manage emergency override signals.
          </p>
        </div>

        {/* Emergency Trigger */}
        {isEmergencyMode ? (
          <Button 
            onClick={resetEmergencyUnlock} 
            variant="primary"
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 border-emerald-500/20"
          >
            <ShieldCheck className="h-4.5 w-4.5 mr-2" />
            Engage Security Locks
          </Button>
        ) : (
          <Button 
            onClick={() => setIsEmergencyModalOpen(true)} 
            variant="destructive"
            className="shadow-lg shadow-red-500/20"
          >
            <ShieldAlert className="h-4.5 w-4.5 mr-2" />
            Emergency Global Bypass
          </Button>
        )}
      </div>

      {/* Grid of Gates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tenantGates.map((gate) => {
          const isLocked = gate.status === "locked";
          const isToggling = isLoadingToggleId === gate.id;
          
          return (
            <Card key={gate.id} className={`border-zinc-200 dark:border-zinc-800 transition-all ${
              isEmergencyMode ? 'border-red-500/40 bg-red-500/5' : ''
            }`}>
              <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
                
                {/* Header detail */}
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border text-zinc-500 shrink-0">
                      <DoorOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-zinc-850 dark:text-zinc-200">{gate.name}</h3>
                      <p className="text-[10px] text-zinc-450 dark:text-zinc-400 font-medium uppercase tracking-wider">{gate.location}</p>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <div className="flex items-center gap-2">
                    {isEmergencyMode ? (
                      <Badge variant="destructive">Bypassed</Badge>
                    ) : isLocked ? (
                      <Badge variant="primary">Secured</Badge>
                    ) : (
                      <Badge variant="success">Unlocked</Badge>
                    )}
                  </div>
                </div>

                {/* Permissions details */}
                <div className="flex flex-wrap gap-1 text-[10px] bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900 p-2.5 rounded-lg">
                  <span className="text-zinc-450 dark:text-zinc-400 font-semibold block w-full mb-1">Permitted Credentials:</span>
                  {gate.allowedRoles.map((role) => (
                    <span key={role} className="bg-zinc-100 dark:bg-zinc-850 text-zinc-650 dark:text-zinc-300 px-2 py-0.5 rounded font-medium">
                      {role}
                    </span>
                  ))}
                </div>

                {/* Operations */}
                <div className="flex gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-900 mt-2">
                  <Button
                    variant={isLocked ? "primary" : "secondary"}
                    size="sm"
                    disabled={isEmergencyMode || isToggling}
                    onClick={() => handleToggleGateLock(gate.id)}
                    className="flex-1 text-xs"
                  >
                    {isToggling ? (
                      <span className="flex items-center gap-1.5 justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping block" />
                        Triggering Relay...
                      </span>
                    ) : isLocked ? (
                      <span className="flex items-center gap-1.5 justify-center">
                        <Unlock className="h-3.5 w-3.5" /> Unlock Gate
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 justify-center">
                        <Lock className="h-3.5 w-3.5" /> Lock Gate
                      </span>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedGateForPermissions(gate);
                      setIsPermissionsModalOpen(true);
                    }}
                    className="text-xs border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Access Logs Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-zinc-400" />
            Gateway Access Event Timeline
          </CardTitle>
          <CardDescription className="text-xs">
            Chronological order of manual controller signals and biometric scans.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative border-l border-zinc-200 dark:border-zinc-800 pl-4 ml-2 space-y-6 max-h-[300px] overflow-y-auto pr-2">
            {tenantLogs.map((log) => {
              const isOverridden = log.type === "Emergency Override";
              const isDenied = log.status === "denied";
              
              return (
                <div key={log.id} className="relative group">
                  {/* Timeline point indicator */}
                  <span className={`absolute -left-[22px] top-1 w-3 h-3 rounded-full border border-white dark:border-zinc-950 block ${
                    isOverridden 
                      ? "bg-red-500 animate-ping" 
                      : isDenied 
                      ? "bg-red-600" 
                      : "bg-emerald-500"
                  }`} />
                  
                  <div className="space-y-0.5">
                    <div className="flex gap-2 items-center text-xs">
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {log.visitorName || log.userName || "Security System Console"}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      {isOverridden && <Badge variant="destructive">Emergency Trigger</Badge>}
                      {isDenied && <Badge variant="destructive">Blocked</Badge>}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {log.gateName} • {log.details}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* EMERGENCY BYPASS MODAL */}
      <Dialog isOpen={isEmergencyModalOpen} onClose={() => setIsEmergencyModalOpen(false)}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-red-500 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            CRITICAL OVERRIDE AUTHORIZATION
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            This action triggers a central relay command to unlock all smart gates automatically, allowing unrestricted walkthroughs. Standard security logs will be flagged with override indicators.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleTriggerEmergencyUnlock} className="space-y-4 mt-4">
          {emergencyError && (
            <div className="p-3 text-xs bg-red-950/40 border border-red-950 text-red-400 rounded-lg">
              {emergencyError}
            </div>
          )}

          <Input
            label="Type 'EMERGENCY' to authorize bypass *"
            placeholder="EMERGENCY"
            value={emergencyCode}
            onChange={(e) => setEmergencyCode(e.target.value)}
            required
            className="uppercase font-mono tracking-widest text-center"
          />

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsEmergencyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" className="font-bold">
              ENGAGE GLOBAL BYPASS
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* PERMISSIONS MATRIX MODAL */}
      <Dialog isOpen={isPermissionsModalOpen} onClose={() => setIsPermissionsModalOpen(false)}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            Gateway Access Matrix : {selectedGateForPermissions?.name}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Permit or restrict check-in groups from accessing this gate relay scope.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 py-4">
          <div className="space-y-1.5 p-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
            {rolesList.map((role) => {
              const hasRole = selectedGateForPermissions?.allowedRoles.includes(role);
              return (
                <label key={role} className="flex items-center justify-between p-1 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  <span>{role} credentials pass</span>
                  <input
                    type="checkbox"
                    checked={hasRole}
                    onChange={() => {
                      if (!selectedGateForPermissions) return;
                      const currentRoles = selectedGateForPermissions.allowedRoles;
                      const updatedRoles = currentRoles.includes(role)
                        ? currentRoles.filter((r) => r !== role)
                        : [...currentRoles, role];
                      
                      setSelectedGateForPermissions({
                        ...selectedGateForPermissions,
                        allowedRoles: updatedRoles
                      });
                    }}
                    className="rounded text-blue-500 focus:ring-blue-500 w-4.5 h-4.5"
                  />
                </label>
              );
            })}
          </div>

          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl flex gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-blue-400 shrink-0" />
            <p className="text-[11px] text-zinc-400 leading-relaxed font-medium">
              Updating these policies will immediately propagate to the local Edge reader terminals and reject unauthorized QR/Biometric credentials.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setIsPermissionsModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSavePermissions} variant="primary">
            Save Access Matrix
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
