"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  DoorOpen, 
  Cpu, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Fingerprint,
  QrCode,
  ShieldCheck
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAegisStore } from "@/store/useAegisStore";

// Dynamic Recharts import for client-only rendering
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from "recharts";

export default function DashboardPage() {
  const { 
    currentTenant, 
    visitors, 
    gates, 
    devices, 
    accessLogs, 
    systemAlerts,
    isEmergencyMode 
  } = useAegisStore();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter logs & details for current tenant
  const tenantVisitors = visitors.filter(v => v.tenantId === currentTenant.id);
  const tenantGates = gates.filter(g => g.tenantId === currentTenant.id);
  const tenantDevices = devices.filter(d => d.tenantId === currentTenant.id);
  const tenantLogs = accessLogs.filter(l => l.tenantId === currentTenant.id);
  const activeAlerts = systemAlerts.filter(a => a.tenantId === currentTenant.id && !a.read);

  // Metrics
  const checkedInCount = tenantVisitors.filter(v => v.status === "Checked In").length;
  const lockedGatesCount = tenantGates.filter(g => g.status === "locked").length;
  const onlineDevicesCount = tenantDevices.filter(d => d.status === "online").length;

  // Chart Data: Visitor flows by hour
  const hourlyData = [
    { hour: "08:00", count: 18 },
    { hour: "10:00", count: 75 },
    { hour: "12:00", count: 48 },
    { hour: "14:00", count: 89 },
    { hour: "16:00", count: 62 },
    { hour: "18:00", count: 24 }
  ];

  // Chart Data: Access methods distribution
  const accessMethods = [
    { name: "Face Scan", value: 142, color: "#3b82f6" },
    { name: "QR Pass", value: 89, color: "#818cf8" },
    { name: "Fingerprint", value: 35, color: "#10b981" },
    { name: "Palm Vein", value: 12, color: "#ec4899" }
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Access Telemetry Center
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Real-time biometric validation and gate logs for {currentTenant.name}.
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-xs font-semibold">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse block" />
          <span className="text-zinc-600 dark:text-zinc-400">Security Gateways Synced</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Checked In</span>
              <Users className="h-5 w-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold font-mono tracking-tight">{checkedInCount}</div>
            <p className="text-xs text-zinc-400 mt-1">
              Active visitors inside facility
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Locked Relays</span>
              <DoorOpen className="h-5 w-5 text-indigo-500" />
            </div>
            <div className="text-3xl font-bold font-mono tracking-tight">
              {isEmergencyMode ? "0" : `${lockedGatesCount}/${tenantGates.length}`}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {isEmergencyMode ? "Emergency unlock active" : "Gates secured under standard state"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Hardware Sync</span>
              <Cpu className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="text-3xl font-bold font-mono tracking-tight">
              {tenantDevices.length > 0 
                ? `${Math.round((onlineDevicesCount / tenantDevices.length) * 100)}%`
                : "100%"
              }
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {onlineDevicesCount} of {tenantDevices.length} edge devices online
            </p>
          </CardContent>
        </Card>

        <Card className={activeAlerts.length > 0 ? "border-red-500/30 bg-red-500/5" : ""}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Active Alerts</span>
              <AlertTriangle className={`h-5 w-5 ${activeAlerts.length > 0 ? "text-red-500 animate-bounce" : "text-zinc-400"}`} />
            </div>
            <div className={`text-3xl font-bold font-mono tracking-tight ${activeAlerts.length > 0 ? "text-red-500" : ""}`}>
              {activeAlerts.length}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Requires immediate supervisor review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hourly Volume Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                  Visitor Entry Trends
                </CardTitle>
                <p className="text-xs text-zinc-400 mt-1">Hourly count of validated scans today</p>
              </div>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent className="h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hour" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'rgba(9, 9, 11, 0.95)', 
                      border: '1px solid rgba(39, 39, 42, 0.8)', 
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#fafafa'
                    }} 
                  />
                  <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400">Loading charts...</div>
            )}
          </CardContent>
        </Card>

        {/* Access Method Distribution */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                Access Methods
              </CardTitle>
              <p className="text-xs text-zinc-400 mt-1">Telemetry split by verification type</p>
            </div>
          </CardHeader>
          <CardContent className="h-64 flex flex-col justify-between">
            {mounted ? (
              <div className="h-44 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={accessMethods}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {accessMethods.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        background: 'rgba(9, 9, 11, 0.95)', 
                        border: '1px solid rgba(39, 39, 42, 0.8)', 
                        borderRadius: '8px',
                        fontSize: '11px',
                        color: '#fafafa'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold font-mono">278</span>
                  <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Total Scans</span>
                </div>
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-zinc-400">Loading charts...</div>
            )}

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {accessMethods.map((method) => (
                <div key={method.name} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full block" style={{ backgroundColor: method.color }} />
                  <span className="text-zinc-600 dark:text-zinc-400 truncate">{method.name} ({method.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Activity Feed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
              Live Gateway Activity Feed
            </CardTitle>
            <p className="text-xs text-zinc-400 mt-1">Synchronized audit log of entry and exits</p>
          </div>
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-900 max-h-[350px] overflow-y-auto pr-2">
            {tenantLogs.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs">
                Zero gate access occurrences recorded today.
              </div>
            ) : (
              tenantLogs.map((log) => {
                const getPill = () => {
                  switch (log.status) {
                    case "success":
                      return <Badge variant="success">Access Granted</Badge>;
                    case "denied":
                      return <Badge variant="destructive">Access Denied</Badge>;
                    default:
                      return <Badge variant="warning">Pending</Badge>;
                  }
                };

                return (
                  <div key={log.id} className="py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 group transition-all duration-200">
                    <div className="flex gap-3 items-center">
                      <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 shrink-0">
                        {log.type.includes("QR") ? (
                          <QrCode className="h-4 w-4 text-indigo-400" />
                        ) : (
                          <Fingerprint className="h-4 w-4 text-blue-400" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          {log.visitorName || log.userName || "System Override"}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5">
                          <span className="font-medium text-zinc-600 dark:text-zinc-300">{log.gateName}</span>
                          <span>•</span>
                          <span>{log.details}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                      {getPill()}
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
