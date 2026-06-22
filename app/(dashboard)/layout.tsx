"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Shield, 
  LayoutDashboard, 
  Users, 
  QrCode, 
  Cpu, 
  DoorOpen, 
  Bell, 
  LogOut, 
  Menu, 
  X,
  ChevronDown,
  Building2,
  RefreshCw,
  AlertTriangle,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAegisStore } from "@/store/useAegisStore";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  
  const {
    currentUser,
    currentTenant,
    tenants,
    users,
    systemAlerts,
    isEmergencyMode,
    setCurrentTenant,
    setCurrentUser,
    resetEmergencyUnlock,
    markAlertsAsRead
  } = useAegisStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tenantMenuOpen, setTenantMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);

  // Close menus on path changes
  useEffect(() => {
    setSidebarOpen(false);
    setTenantMenuOpen(false);
    setRoleMenuOpen(false);
    setNotifMenuOpen(false);
  }, [pathname]);

  const unreadAlerts = systemAlerts.filter(a => !a.read);

  // Navigation configurations based on User Role (RBAC)
  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" />, roles: ["Super Admin", "Company Admin", "Reception", "Manager"] },
    { name: "Visitor Lobby", href: "/visitors", icon: <Users className="h-5 w-5" />, roles: ["Super Admin", "Company Admin", "Reception", "Manager"] },
    { name: "QR Access Passes", href: "/qr-access", icon: <QrCode className="h-5 w-5" />, roles: ["Super Admin", "Company Admin", "Reception", "Manager"] },
    { name: "Biometric Hardware", href: "/devices", icon: <Cpu className="h-5 w-5" />, roles: ["Super Admin", "Company Admin"] },
    { name: "Smart Gates", href: "/gates", icon: <DoorOpen className="h-5 w-5" />, roles: ["Super Admin", "Company Admin", "Manager"] },
    { name: "Notifications Center", href: "/notifications", icon: <Bell className="h-5 w-5" />, roles: ["Super Admin", "Company Admin", "Reception", "Manager"] },
  ];

  const visibleNav = navItems.filter(item => item.roles.includes(currentUser.role));

  const handleLogout = () => {
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col font-sans">
      {/* Emergency Unlock Banner */}
      {isEmergencyMode && (
        <div className="bg-red-600 text-white py-2 px-4 text-xs font-bold text-center tracking-wide uppercase flex items-center justify-center gap-2 animate-pulse z-50 sticky top-0">
          <AlertTriangle className="h-4 w-4 animate-bounce" />
          <span>CRITICAL SECURITY EXPLOIT: ALL TENANT GATE RELAYS OPENED BY MANUAL EMERGENCY OVERRIDE</span>
          <button 
            onClick={resetEmergencyUnlock}
            className="ml-4 bg-white text-red-600 hover:bg-zinc-100 px-3 py-1 rounded font-semibold transition-colors uppercase tracking-wider"
          >
            Re-engage Locks
          </button>
        </div>
      )}

      <div className="flex flex-1 relative">
        {/* SIDEBAR FOR DESKTOP */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 h-[calc(100vh-var(--banner-height,0px))] z-30">
          {/* Brand Header */}
          <div className="h-16 px-6 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-1.5 rounded-lg text-white">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <span className="font-bold text-sm tracking-tight dark:text-white">
                AEGIS<span className="text-blue-500">ACCESS</span>
              </span>
            </Link>
            <span className="text-[10px] bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 font-semibold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
              v1.0
            </span>
          </div>

          {/* Tenant/Company switcher */}
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-900 relative">
            <button 
              disabled={currentUser.role !== "Super Admin"}
              onClick={() => setTenantMenuOpen(!tenantMenuOpen)}
              className="flex items-center justify-between w-full p-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              <div className="flex items-center gap-2.5 truncate">
                <Building2 className="h-4.5 w-4.5 text-zinc-400" />
                <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate">{currentTenant.name}</span>
              </div>
              {currentUser.role === "Super Admin" && <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" />}
            </button>

            {tenantMenuOpen && currentUser.role === "Super Admin" && (
              <div className="absolute left-4 right-4 top-14 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 p-1 py-1.5 space-y-1">
                <div className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider px-2 py-1">Switch Tenant</div>
                {tenants.map((tenant) => (
                  <button
                    key={tenant.id}
                    onClick={() => {
                      setCurrentTenant(tenant.id);
                      setTenantMenuOpen(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 text-xs rounded-md flex justify-between items-center ${
                      currentTenant.id === tenant.id 
                        ? "bg-zinc-100 text-zinc-950 font-semibold dark:bg-zinc-900 dark:text-zinc-50" 
                        : "text-zinc-650 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900/40"
                    }`}
                  >
                    <span>{tenant.name}</span>
                    <span className="text-[9px] text-zinc-400 font-mono">{tenant.location.split(',')[0]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {visibleNav.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors group relative ${
                    isActive 
                      ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950 font-semibold shadow-sm" 
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-900/60"
                  }`}
                >
                  <span className={`${isActive ? "text-white dark:text-zinc-950" : "text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-zinc-50"}`}>
                    {item.icon}
                  </span>
                  {item.name}
                  {item.name === "Notifications Center" && unreadAlerts.length > 0 && (
                    <span className="absolute right-3 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white">
                      {unreadAlerts.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User Profile Card & Quick Role-Switcher */}
          <div className="p-4 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/20 relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-3 w-full text-left p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900/40 transition-colors"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-9 h-9 rounded-full border border-zinc-200 dark:border-zinc-800"
              />
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 truncate">{currentUser.name}</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono tracking-wider uppercase font-semibold">
                  {currentUser.role}
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" />
            </button>

            {roleMenuOpen && (
              <div className="absolute bottom-16 left-4 right-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 p-1 space-y-1">
                <div className="text-[9px] text-zinc-400 uppercase font-bold tracking-widest px-2.5 py-1 flex items-center gap-1.5">
                  <RefreshCw className="h-3 w-3 animate-spin text-indigo-400" />
                  Simulate Role Change
                </div>
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      setCurrentUser(user.id);
                      setRoleMenuOpen(false);
                      router.push("/dashboard");
                    }}
                    className={`w-full text-left px-2 py-1.5 text-xs rounded-md flex items-center gap-2 ${
                      currentUser.id === user.id 
                        ? "bg-zinc-100 text-zinc-950 font-semibold dark:bg-zinc-900 dark:text-zinc-50" 
                        : "text-zinc-650 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900/40"
                    }`}
                  >
                    <img src={user.avatar} className="w-5 h-5 rounded-full" />
                    <div>
                      <div className="text-xs font-medium">{user.name}</div>
                      <div className="text-[9px] text-zinc-400 uppercase font-mono">{user.role}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* WORKSPACE CONTENT BODY */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header Panel */}
          <header className="h-16 border-b border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 px-6 flex items-center justify-between sticky top-0 z-20">
            {/* Left Mobile nav toggle */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg"
              >
                <Menu className="h-5 w-5 text-zinc-500" />
              </button>

              <div className="hidden sm:flex flex-col">
                <span className="text-xs text-zinc-400 uppercase font-bold tracking-wider">Smart Gate Control Relay</span>
                <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse block" />
                  All Remote relays online
                </span>
              </div>
            </div>

            {/* Right Control Bar */}
            <div className="flex items-center gap-4">
              {/* Notification Center */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifMenuOpen(!notifMenuOpen);
                    if (!notifMenuOpen) markAlertsAsRead();
                  }}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-zinc-500 dark:text-zinc-400 relative"
                >
                  <Bell className="h-5 w-5" />
                  {unreadAlerts.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 block" />
                  )}
                </button>

                {notifMenuOpen && (
                  <div className="absolute right-0 top-12 w-80 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-3 border-b border-zinc-100 dark:border-zinc-900 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/40">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Lobby Security Alerts</span>
                      <Link href="/notifications" className="text-[10px] text-blue-500 hover:underline">
                        View All
                      </Link>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-900">
                      {systemAlerts.length === 0 ? (
                        <div className="p-6 text-center text-xs text-zinc-450 dark:text-zinc-500">
                          Zero active alerts. System healthy.
                        </div>
                      ) : (
                        systemAlerts.slice(0, 4).map((alert) => (
                          <div key={alert.id} className="p-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/20 text-xs">
                            <div className="flex justify-between items-start gap-2 mb-1">
                              <span className={`font-semibold ${alert.severity === 'critical' ? 'text-red-500' : 'text-zinc-700 dark:text-zinc-300'}`}>
                                {alert.title}
                              </span>
                              <span className="text-[9px] text-zinc-400 font-mono">{new Date(alert.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">{alert.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Log out */}
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 transition-colors"
                title="Log out of Dashboard"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* MAIN PAGE VIEW CONTENT */}
          <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>

      {/* MOBILE DRAWER SIDEBAR NAVIGATION */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Overlay background blur */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          
          <div className="relative flex flex-col w-64 max-w-xs bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 p-4 h-full z-10">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-4 top-4 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <X className="h-5 w-5 text-zinc-500" />
            </button>

            {/* Logo */}
            <div className="flex items-center gap-2.5 pb-6 border-b border-zinc-100 dark:border-zinc-900 mb-4 mt-2">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-1.5 rounded-lg text-white">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <span className="font-bold text-sm tracking-tight dark:text-white">
                AEGISACCESS
              </span>
            </div>

            {/* Switching Tenant Context */}
            <div className="mb-4">
              <div className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider mb-2">Tenant Scope</div>
              <div className="p-2.5 bg-zinc-50 dark:bg-zinc-900 rounded-lg font-semibold text-xs text-zinc-700 dark:text-zinc-300">
                {currentTenant.name}
              </div>
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {visibleNav.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive 
                        ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950 font-semibold" 
                        : "text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Active User info */}
            <div className="border-t border-zinc-150 dark:border-zinc-900 pt-4 mt-auto flex items-center gap-3">
              <img src={currentUser.avatar} className="w-8 h-8 rounded-full" />
              <div>
                <div className="text-xs font-semibold">{currentUser.name}</div>
                <div className="text-[9px] text-zinc-400 uppercase font-mono">{currentUser.role}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
