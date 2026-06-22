"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Shield, 
  ArrowRight, 
  CheckCircle, 
  Cpu, 
  QrCode, 
  Users, 
  DoorOpen, 
  Menu, 
  X,
  Activity,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const features = [
    {
      icon: <Users className="h-6 w-6 text-blue-500" />,
      title: "Smart Visitor Management",
      description: "Seamless pre-registration, real-time host approval queues, blacklist screening, and full audit logs for visitors."
    },
    {
      icon: <QrCode className="h-6 w-6 text-purple-500" />,
      title: "QR Code Passes",
      description: "Generate secure single-use or multi-use entry passes with auto-expiry and immediate digital revocation."
    },
    {
      icon: <Cpu className="h-6 w-6 text-emerald-500" />,
      title: "Biometric Hardware Sync",
      description: "Synchronize facial records, fingerprints, and palm scans instantly across unlimited Edge-IoT biometric readers."
    },
    {
      icon: <DoorOpen className="h-6 w-6 text-pink-500" />,
      title: "Gate & Door Controls",
      description: "Remote lock/unlock integrations, live status pings, gate permissions matrix, and global emergency lockdowns."
    }
  ];

  const clientLogos = ["Stripe", "Linear", "Vercel", "Notion", "Tesla", "Supabase"];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans glow-mesh">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/20">
              <Shield className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              AEGIS<span className="text-blue-500">ACCESS</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-zinc-100 transition-colors">Features</a>
            <a href="#telemetry" className="hover:text-zinc-100 transition-colors">IoT Telemetry</a>
            <a href="#enterprise" className="hover:text-zinc-100 transition-colors">Enterprise</a>
            <a href="#pricing" className="hover:text-zinc-100 transition-colors">Pricing</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-zinc-300 hover:text-white">
                Sign In
              </Button>
            </Link>
            <Link href="/login?register=true">
              <Button variant="glow" size="sm">
                Request Demo
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-zinc-400 hover:text-zinc-100 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-zinc-900 bg-zinc-950 px-6 py-4 flex flex-col gap-4 text-base font-medium">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-zinc-400 hover:text-zinc-100 transition-colors py-2"
            >
              Features
            </a>
            <a 
              href="#telemetry" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-zinc-400 hover:text-zinc-100 transition-colors py-2"
            >
              IoT Telemetry
            </a>
            <a 
              href="#enterprise" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-zinc-400 hover:text-zinc-100 transition-colors py-2"
            >
              Enterprise
            </a>
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-zinc-400 hover:text-zinc-100 transition-colors py-2">
              Sign In
            </Link>
            <Link href="/login?register=true" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="glow" className="w-full mt-2">
                Request Demo
              </Button>
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[600px] h-[250px] md:h-[400px] bg-indigo-600/10 rounded-full blur-[100px] -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse-slow">
          <Activity className="h-3 w-3" />
          <span>SaaS Ready • Next.js 15 Platform</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white max-w-4xl leading-tight md:leading-none mb-6">
          Smart Access Management for <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Modern Connected Facilities
          </span>
        </h1>

        <p className="text-zinc-400 text-base md:text-xl max-w-2xl mb-10 leading-relaxed">
          Unify biometric devices, secure QR generation, visitor registration workflows, and remote smart locks in a Vercel-like premium web experience.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/login">
            <Button size="lg" className="w-full sm:w-auto bg-white text-zinc-950 hover:bg-zinc-200 gap-2">
              Launch Platform Demo <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <a href="#features">
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-zinc-300 border-zinc-800 hover:bg-zinc-900/50">
              Explore Features
            </Button>
          </a>
        </div>

        {/* Live Gate Preview Frame */}
        <div className="w-full max-w-5xl mt-20 rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-2 shadow-2xl shadow-indigo-950/20 backdrop-blur-sm">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 md:p-6 text-left">
            {/* Window bar */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-900 mb-6">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/80 block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 block" />
                <span className="w-3 h-3 rounded-full bg-green-500/80 block" />
              </div>
              <div className="text-xs text-zinc-600 font-mono">telemetry.aegisaccess.io</div>
              <div className="w-12" />
            </div>

            {/* Dashboard Telemetry Mock */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Device Sync Status</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse block" />
                </div>
                <div className="text-2xl font-bold font-mono">100.0%</div>
                <p className="text-xs text-emerald-400 mt-1">4 Online Scanners Synchronized</p>
              </div>

              <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Active Visitors Today</span>
                  <span className="text-xs text-blue-400 font-mono">LIVE FEED</span>
                </div>
                <div className="text-2xl font-bold font-mono">248</div>
                <p className="text-xs text-zinc-400 mt-1">12 pending check-ins</p>
              </div>

              <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Global Gate Lockout</span>
                  <span className="text-xs text-zinc-500">STANDBY</span>
                </div>
                <div className="text-2xl font-bold font-mono text-zinc-300">SAFE</div>
                <p className="text-xs text-zinc-500 mt-1">Safety override disarmed</p>
              </div>
            </div>

            {/* Simulated Live Event Stream */}
            <div className="mt-6 bg-zinc-900/20 border border-zinc-900 rounded-xl p-4 font-mono text-xs text-zinc-400 space-y-2">
              <div className="flex gap-4"><span className="text-blue-500">11:45:00</span><span>Lobby East QR Scanner : Single-use pass validated. Visitor "Guy Hawkins" granted entry.</span></div>
              <div className="flex gap-4"><span className="text-emerald-500">11:42:15</span><span>Lobby West Face Scanner : Staff "Sarah Jenkins" matched (99.8% match confidence). Gate unlocking.</span></div>
              <div className="flex gap-4 text-amber-500"><span className="text-amber-500">11:30:10</span><span>Server Vault scanner sync complete. 12 authorized employee face-profiles updated.</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Logowall */}
      <section id="enterprise" className="border-t border-zinc-900 bg-zinc-950/50 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-8">
            Powering smart building access control at
          </p>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-center justify-items-center opacity-40 hover:opacity-60 transition-opacity">
            {clientLogos.map((logo) => (
              <span key={logo} className="text-xl font-bold tracking-tight text-white select-none">
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section id="features" className="py-24 border-t border-zinc-900 bg-zinc-950 relative">
        <div className="absolute top-1/2 left-1/4 w-[250px] h-[250px] bg-blue-600/5 rounded-full blur-[80px] -z-10" />
        
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-semibold text-blue-500 uppercase tracking-widest mb-3">Enterprise Capabilities</h2>
            <p className="text-3xl font-bold text-white tracking-tight">
              Hardware integrity coupled with premium SaaS telemetry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, idx) => (
              <div 
                key={idx} 
                className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-6 md:p-8 hover:border-zinc-800 transition-all duration-300 group"
              >
                <div className="mb-4 bg-zinc-900 p-3.5 rounded-xl w-fit group-hover:scale-105 transition-transform duration-200">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live QR Access Teaser */}
      <section id="telemetry" className="py-20 border-t border-zinc-900 bg-zinc-950/40">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="text-blue-500 font-semibold text-xs uppercase tracking-wider">Dynamic QR Verification</div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
              Instantly Generates Self-Expiring Entry Passes
            </h2>
            <p className="text-zinc-400 leading-relaxed">
              Ditch old plastic cards. AegisAccess lets managers generate secure, time-bound visitor QR passes. Scanners at turnstiles read the code, check context dynamically, and unlock relays in under 50ms.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-indigo-500 shrink-0" />
                <span className="text-zinc-300 text-sm">Automated expiration and rotation triggers</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-indigo-500 shrink-0" />
                <span className="text-zinc-300 text-sm">One-click revocation from administrator panels</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-indigo-500 shrink-0" />
                <span className="text-zinc-300 text-sm">Offline scanning capability using edge cryptographic tokens</span>
              </div>
            </div>
          </div>

          {/* Interactive QR Simulation Preview */}
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 md:p-8 max-w-md mx-auto w-full relative overflow-hidden">
            {/* Glowing line overlay */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-scan" />
            
            <div className="flex flex-col items-center text-center">
              <div className="bg-white p-4 rounded-xl shadow-lg mb-6">
                {/* Mock QR Code Pattern */}
                <div className="w-36 h-36 bg-zinc-950 flex flex-col gap-2 p-2 items-center justify-center rounded-lg">
                  <div className="grid grid-cols-3 gap-2 w-full h-full">
                    <div className="bg-white rounded-sm border border-zinc-950" />
                    <div className="bg-zinc-800 rounded-sm" />
                    <div className="bg-white rounded-sm border border-zinc-950" />
                    <div className="bg-zinc-800 rounded-sm" />
                    <div className="bg-zinc-700 rounded-sm" />
                    <div className="bg-zinc-800 rounded-sm" />
                    <div className="bg-white rounded-sm border border-zinc-950" />
                    <div className="bg-zinc-800 rounded-sm" />
                    <div className="bg-white rounded-sm border border-zinc-950" />
                  </div>
                </div>
              </div>

              <div className="text-white font-mono font-bold text-sm tracking-widest mb-1">
                AEGIS-QR-0019V-DIANNE
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
                Active • Expiry in 4 hours
              </span>

              <div className="w-full border-t border-zinc-800/80 pt-4 mt-2 grid grid-cols-2 gap-4 text-left text-xs">
                <div>
                  <span className="text-zinc-500 block">Visitor</span>
                  <span className="font-semibold text-zinc-300">Dianne Russell</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Gate Privileges</span>
                  <span className="font-semibold text-zinc-300">Main + Executive Lobby</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Unified CTA Section */}
      <section id="pricing" className="py-24 border-t border-zinc-900 bg-zinc-950 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-indigo-600/5 rounded-full blur-[100px] -z-10" />

        <div className="max-w-4xl mx-auto text-center px-6 space-y-8">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-tight">
            Ready to upgrade your enterprise facilities?
          </h2>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Experience our mock sandboxed environment containing Super Admin, Company Admin, and Security Desk workspaces instantly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/login">
              <Button size="lg" variant="glow" className="w-full sm:w-auto font-bold px-8">
                Launch Sandbox MVP
              </Button>
            </Link>
            <Link href="/login?register=true">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-zinc-800 text-zinc-300 hover:bg-zinc-900">
                Talk to Security Architect
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-900 bg-zinc-950 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-500" />
            <span className="font-bold text-white tracking-tight">AEGISACCESS</span>
            <span>© 2026. All rights reserved.</span>
          </div>

          <div className="flex gap-8">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">IoT Security Standards</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
