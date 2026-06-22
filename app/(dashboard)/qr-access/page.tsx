"use client";

import React, { useState, useEffect } from "react";
import { 
  QrCode, 
  Plus, 
  Calendar, 
  Trash2, 
  Check, 
  X, 
  Timer, 
  Play, 
  Lock, 
  Download,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useAegisStore } from "@/store/useAegisStore";
import { QRCode } from "@/lib/mockData";

export default function QRAccessPage() {
  const { 
    currentTenant, 
    gates, 
    qrcodes, 
    generateQRCode, 
    revokeQRCode, 
    recordQRScan 
  } = useAegisStore();

  const tenantGates = gates.filter((g) => g.tenantId === currentTenant.id);
  const tenantQRs = qrcodes.filter((q) => q.tenantId === currentTenant.id);

  // Form State
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [passType, setPassType] = useState<"single" | "multi">("single");
  const [selectedGates, setSelectedGates] = useState<string[]>([]);
  const [expiryHours, setExpiryHours] = useState(24);
  const [maxScans, setMaxScans] = useState(1);

  // Scanner Simulator State
  const [selectedQRToScan, setSelectedQRToScan] = useState("");
  const [selectedGateToScan, setSelectedGateToScan] = useState("");
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Countdown timer trigger
  const [timeNow, setTimeNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTimeNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const handleCreateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName || !visitorPhone || selectedGates.length === 0) return;

    const expiryTime = new Date();
    expiryTime.setHours(expiryTime.getHours() + Number(expiryHours));

    generateQRCode({
      visitorName,
      visitorPhone,
      type: passType,
      gates: selectedGates,
      expiryTime: expiryTime.toISOString(),
      maxScans: passType === "single" ? 1 : Number(maxScans),
    });

    // Reset Form
    setVisitorName("");
    setVisitorPhone("");
    setPassType("single");
    setSelectedGates([]);
    setExpiryHours(24);
    setMaxScans(1);

    setIsGenModalOpen(false);
  };

  const handleGateCheckbox = (gateId: string) => {
    setSelectedGates((prev) =>
      prev.includes(gateId) ? prev.filter((id) => id !== gateId) : [...prev, gateId]
    );
  };

  const triggerScanSimulation = () => {
    if (!selectedQRToScan || !selectedGateToScan) return;
    setIsScanning(true);
    setScanResult(null);

    setTimeout(() => {
      const res = recordQRScan(selectedQRToScan, selectedGateToScan);
      setScanResult(res);
      setIsScanning(false);
    }, 1500);
  };

  // Helper: calculate time remaining string
  const getTimeRemaining = (expiryStr: string) => {
    const diff = new Date(expiryStr).getTime() - timeNow.getTime();
    if (diff <= 0) return "Expired";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${mins}m left`;
    return `${mins}m left`;
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            QR Authentication Passes
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Provision time-bound, cryptographically signed gate credentials for visitors and vendors.
          </p>
        </div>

        <Button onClick={() => setIsGenModalOpen(true)} variant="primary">
          <Plus className="h-4.5 w-4.5 mr-2" />
          Generate QR Pass
        </Button>
      </div>

      {/* Two Column Layout: Simulator & Live List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Simulator Console */}
        <Card className="lg:col-span-1 border-blue-500/20 bg-blue-500/5/10 relative overflow-hidden">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
              <QrCode className="h-4.5 w-4.5 text-blue-500" />
              Gateway Scanner Simulator
            </CardTitle>
            <CardDescription className="text-xs">
              Simulate physically scanning a QR credential card at an edge-relay gate.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Select Pass */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Select Active Pass
              </label>
              <select
                value={selectedQRToScan}
                onChange={(e) => {
                  setSelectedQRToScan(e.target.value);
                  setScanResult(null);
                }}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none"
              >
                <option value="">-- Choose active QR credential --</option>
                {tenantQRs
                  .filter((q) => q.status === "active")
                  .map((q) => (
                    <option key={q.id} value={q.code}>
                      {q.visitorName} ({q.code.substring(9, 15)}) - {q.type === 'single' ? 'Single' : 'Multi'}
                    </option>
                  ))}
              </select>
            </div>

            {/* Select Gate */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Select Scanning Gateway
              </label>
              <select
                value={selectedGateToScan}
                onChange={(e) => {
                  setSelectedGateToScan(e.target.value);
                  setScanResult(null);
                }}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none"
              >
                <option value="">-- Choose target gate --</option>
                {tenantGates.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.location.split(' - ')[0]})
                  </option>
                ))}
              </select>
            </div>

            {/* Trigger Button */}
            <Button
              onClick={triggerScanSimulation}
              disabled={!selectedQRToScan || !selectedGateToScan || isScanning}
              variant="glow"
              className="w-full mt-2"
            >
              {isScanning ? (
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping block" />
                  Analyzing Cryptographic Code...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 w-full">
                  <Play className="h-4 w-4" /> Trigger Remote Scanner
                </span>
              )}
            </Button>

            {/* Scan Output Console */}
            {scanResult && (
              <div 
                className={`p-4 rounded-xl border text-xs flex gap-3 ${
                  scanResult.success 
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                    : "bg-red-500/10 border-red-500/20 text-red-650 dark:text-red-400"
                }`}
              >
                <div className="p-1 rounded-full bg-white dark:bg-zinc-900 border shrink-0">
                  {scanResult.success ? <Check className="h-4 w-4 text-emerald-500" /> : <X className="h-4 w-4 text-red-500" />}
                </div>
                <div>
                  <div className="font-bold uppercase tracking-wider mb-0.5">
                    {scanResult.success ? "Scan Verified" : "Access Denied"}
                  </div>
                  <p className="leading-relaxed">{scanResult.message}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Column: Ledger Grid */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider">
              Issued QR Credential Ledger
            </CardTitle>
            <CardDescription className="text-xs">
              Live database tracking visitor QR status, usage ratios, and expirations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tenantQRs.length === 0 ? (
                <div className="text-center py-12 text-zinc-400 text-xs">
                  Zero active QR credentials configured for this tenant scope.
                </div>
              ) : (
                <div className="divide-y divide-zinc-150 dark:divide-zinc-900">
                  {tenantQRs.map((qr) => {
                    const timeLabel = getTimeRemaining(qr.expiryTime);
                    const isExpired = timeLabel === "Expired" || qr.status === "expired";
                    
                    return (
                      <div key={qr.id} className="py-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex gap-3 items-center">
                          <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 shrink-0 relative group">
                            <QrCode className="h-5 w-5" />
                            {/* Scanning green line simulation in micro preview */}
                            <span className="absolute top-0 left-0 right-0 h-[1.5px] bg-emerald-500 opacity-0 group-hover:opacity-100 animate-scan" />
                          </div>
                          
                          <div>
                            <div className="text-xs font-semibold text-zinc-850 dark:text-zinc-200">
                              {qr.visitorName}
                            </div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                              <span className="font-bold text-indigo-400">{qr.code}</span>
                              <span>•</span>
                              <span>
                                Usage: {qr.scansCount}/{qr.type === "single" ? "1" : qr.maxScans}
                              </span>
                              <span>•</span>
                              <span className="text-zinc-400 truncate max-w-[120px]" title={qr.gates.map(gid => gates.find(g => g.id === gid)?.name).join(', ')}>
                                Gates: {qr.gates.map(gid => gates.find(g => g.id === gid)?.name.split(' ')[0]).join(', ')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-end md:self-auto shrink-0 text-xs">
                          {/* Timer status */}
                          <span className={`inline-flex items-center gap-1 font-mono text-[10px] ${
                            isExpired 
                              ? "text-red-500 font-semibold" 
                              : "text-zinc-500 dark:text-zinc-400"
                          }`}>
                            <Timer className="h-3 w-3" />
                            {timeLabel}
                          </span>

                          {/* Status Pill */}
                          {qr.status === "active" && !isExpired ? (
                            <Badge variant="success">Active</Badge>
                          ) : qr.status === "revoked" ? (
                            <Badge variant="destructive">Revoked</Badge>
                          ) : (
                            <Badge variant="secondary">Expired</Badge>
                          )}

                          {/* Revoke button */}
                          {qr.status === "active" && !isExpired && (
                            <button
                              onClick={() => {
                                revokeQRCode(qr.id);
                                setScanResult(null);
                              }}
                              className="p-1.5 hover:bg-red-500/10 text-zinc-400 hover:text-red-500 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                              title="Revoke pass"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* GENERATE QR MODAL */}
      <Dialog isOpen={isGenModalOpen} onClose={() => setIsGenModalOpen(false)}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Generate Visitor QR Pass</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Create a cryptographically signed QR code with customizable expirations and gate restrictions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreateQR} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Visitor Name *"
              placeholder="e.g. Guy Hawkins"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              required
            />
            <Input
              label="Visitor Phone Number *"
              placeholder="e.g. +1 (555) 876-5432"
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              required
            />
          </div>

          {/* Pass Type */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
              Credential Access Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm text-zinc-650 dark:text-zinc-355 cursor-pointer">
                <input
                  type="radio"
                  name="passType"
                  checked={passType === "single"}
                  onChange={() => setPassType("single")}
                  className="text-blue-500 focus:ring-blue-500"
                />
                Single-use (One exit/entry check)
              </label>
              <label className="flex items-center gap-2 text-sm text-zinc-650 dark:text-zinc-355 cursor-pointer">
                <input
                  type="radio"
                  name="passType"
                  checked={passType === "multi"}
                  onChange={() => setPassType("multi")}
                  className="text-blue-500 focus:ring-blue-500"
                />
                Multi-use pass (Repeat entry)
              </label>
            </div>
          </div>

          {/* Conditional Multi Scans Count */}
          {passType === "multi" && (
            <Input
              label="Maximum scans allowed"
              type="number"
              min={2}
              max={50}
              value={maxScans}
              onChange={(e) => setMaxScans(Number(e.target.value))}
              required
            />
          )}

          {/* Gate Scope */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
              Authorized Gates * (Select at least one)
            </label>
            <div className="grid grid-cols-2 gap-2 p-3 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl">
              {tenantGates.map((gate) => (
                <label key={gate.id} className="flex items-center gap-2 text-xs text-zinc-650 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedGates.includes(gate.id)}
                    onChange={() => handleGateCheckbox(gate.id)}
                    className="rounded text-blue-500 focus:ring-blue-500"
                  />
                  <span>{gate.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Expiry Hours Selection */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
              Credentials Expiry Window
            </label>
            <select
              value={expiryHours}
              onChange={(e) => setExpiryHours(Number(e.target.value))}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none"
            >
              <option value={1}>1 Hour</option>
              <option value={4}>4 Hours</option>
              <option value={12}>12 Hours</option>
              <option value={24}>24 Hours (1 day)</option>
              <option value={72}>72 Hours (3 days)</option>
              <option value={168}>168 Hours (1 week)</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsGenModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary"
              disabled={selectedGates.length === 0}
            >
              Provision QR Code
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
