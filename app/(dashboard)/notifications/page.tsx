"use client";

import React, { useState } from "react";
import { 
  Bell, 
  Trash2, 
  Check, 
  Mail, 
  Sparkles, 
  Activity, 
  Send,
  Monitor,
  Code,
  Laptop
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAegisStore } from "@/store/useAegisStore";

type EmailTemplate = "invitation" | "device_offline" | "visitor_arrived";

export default function NotificationsPage() {
  const { 
    currentTenant, 
    systemAlerts, 
    markAlertsAsRead, 
    clearAlerts 
  } = useAegisStore();

  const tenantAlerts = systemAlerts.filter(a => a.tenantId === currentTenant.id);

  // Email Template Previewer State
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate>("invitation");
  
  // Customizable fields
  const [visitorName, setVisitorName] = useState("Guy Hawkins");
  const [hostName, setHostName] = useState("Sarah Jenkins");
  const [deviceName, setDeviceName] = useState("Basement QR Code Relay");
  const [deviceIp, setDeviceIp] = useState("192.168.10.99");
  
  // Simulation feedback
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  const triggerMockSend = () => {
    setIsSending(true);
    setSendSuccess(false);

    setTimeout(() => {
      setIsSending(false);
      setSendSuccess(true);
      setTimeout(() => setSendSuccess(false), 3000);
    }, 1500);
  };

  // Render HTML markup for email preview
  const getEmailContent = () => {
    const headerStyle = "background-color: #09090b; padding: 24px; text-align: center; border-top-left-radius: 8px; border-top-right-radius: 8px; border-bottom: 1px solid #1f1f23;";
    const containerStyle = "max-w-600px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #ffffff; color: #18181b; border: 1px solid #e4e4e7; border-radius: 8px; font-size: 14px;";
    const bodyStyle = "padding: 32px; line-height: 1.5;";
    const footerStyle = "background-color: #f4f4f5; padding: 16px; font-size: 11px; text-align: center; color: #71717a; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; border-top: 1px solid #e4e4e7;";
    const buttonStyle = "display: inline-block; background-color: #09090b; color: #ffffff; padding: 12px 24px; font-weight: 600; text-decoration: none; border-radius: 6px; font-size: 13px; margin: 16px 0;";

    switch (selectedTemplate) {
      case "invitation":
        return `
          <div style="${containerStyle}">
            <div style="${headerStyle}">
              <span style="font-size: 16px; font-weight: bold; color: #ffffff; letter-spacing: 1px;">AEGIS<span style="color: #3b82f6;">ACCESS</span></span>
            </div>
            <div style="${bodyStyle}">
              <p style="font-size: 16px; font-weight: bold; margin-top: 0; color: #09090b;">Facility Access Invitation</p>
              <p>Hello <strong>${visitorName}</strong>,</p>
              <p>You have been pre-registered for a scheduled visit at <strong>${currentTenant.name}</strong> by your host, <strong>${hostName}</strong>.</p>
              
              <div style="background-color: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 8px; padding: 16px; margin: 20px 0; text-align: center;">
                <div style="font-size: 11px; color: #71717a; text-transform: uppercase; font-weight: bold; margin-bottom: 8px; letter-spacing: 0.5px;">Your Entry Passcode</div>
                <div style="font-size: 18px; font-weight: bold; color: #3b82f6; font-family: monospace; letter-spacing: 2px;">AEGIS-QR-0082X-HAWK</div>
                <div style="font-size: 11px; color: #71717a; margin-top: 6px;">Please present the attached QR code at turnstile scanners to unlock gates automatically.</div>
              </div>

              <p><strong>Scheduled Time:</strong> Today, active for 24 hours.</p>
              <p><strong>Allowed Gate Groupings:</strong> Main Entrance, Lobby Turnstile East/West.</p>
              
              <a href="#" style="${buttonStyle}">Download Secure Pass</a>
              <p style="font-size: 12px; color: #71717a; margin-bottom: 0;">If you have any questions, contact corporate security desks at ${currentTenant.location}.</p>
            </div>
            <div style="${footerStyle}">
              This is a secure automated notification sent by AegisAccess IoT Relays on behalf of ${currentTenant.name}.
            </div>
          </div>
        `;

      case "device_offline":
        return `
          <div style="${containerStyle}">
            <div style="${headerStyle}">
              <span style="font-size: 16px; font-weight: bold; color: #ffffff; letter-spacing: 1px;">AEGIS<span style="color: #ef4444;">ACCESS</span></span>
            </div>
            <div style="${bodyStyle}">
              <div style="background-color: #fef2f2; border: 1px solid #fecaca; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; color: #b91c1c; font-weight: 600; display: inline-block;">
                CRITICAL WARNING: EDGE SCANNER DISCONNECTED
              </div>
              <p style="font-size: 16px; font-weight: bold; margin-top: 0; color: #991b1b;">Hardware Alert: Terminal Offline</p>
              <p>An administrator alert has been raised for the device: <strong>${deviceName}</strong>.</p>
              
              <table style="width: 100%; font-size: 12px; border-collapse: collapse; margin: 16px 0;">
                <tr style="border-bottom: 1px solid #e4e4e7;"><td style="padding: 8px 0; font-weight: bold; color: #71717a;">Device IP:</td><td style="padding: 8px 0; font-family: monospace;">${deviceIp}</td></tr>
                <tr style="border-bottom: 1px solid #e4e4e7;"><td style="padding: 8px 0; font-weight: bold; color: #71717a;">Facility Context:</td><td style="padding: 8px 0;">${currentTenant.name}</td></tr>
                <tr style="border-bottom: 1px solid #e4e4e7;"><td style="padding: 8px 0; font-weight: bold; color: #71717a;">Failure Trigger:</td><td style="padding: 8px 0; color: #b91c1c;">Connection Timeout (exceeded 900s)</td></tr>
              </table>

              <p>Biometric template synch registers are paused. Gateway relays are operating in cached offline fallback mode.</p>
              <a href="#" style="${buttonStyle}; background-color: #ef4444;">Check Hardware Console</a>
            </div>
            <div style="${footerStyle}">
              AegisAccess Monitoring Suite • Cryptographic Relay Network
            </div>
          </div>
        `;

      case "visitor_arrived":
        return `
          <div style="${containerStyle}">
            <div style="${headerStyle}">
              <span style="font-size: 16px; font-weight: bold; color: #ffffff; letter-spacing: 1px;">AEGIS<span style="color: #10b981;">ACCESS</span></span>
            </div>
            <div style="${bodyStyle}">
              <p style="font-size: 16px; font-weight: bold; margin-top: 0; color: #065f46;">Lobby Arrival Notification</p>
              <p>Hello <strong>${hostName}</strong>,</p>
              <p>Your scheduled visitor, <strong>${visitorName}</strong>, has checked in at the reception desk.</p>
              
              <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 16px; margin: 20px 0; display: flex; align-items: center; gap: 16px;">
                <div style="font-size: 13px; color: #065f46; line-height: 1.4;">
                  <strong>Checked In:</strong> Today • ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}<br/>
                  <strong>Location Scope:</strong> Main Reception Lobby turnstiles.<br/>
                  <strong>Badge Issued:</strong> TEMP-VIS-883
                </div>
              </div>

              <p>Please meet your guest in the Lobby. Access clearance tokens have been uploaded to elevators.</p>
              <a href="#" style="${buttonStyle}; background-color: #10b981;">Acknowledge Arrival</a>
            </div>
            <div style="${footerStyle}">
              AegisAccess Host Alerting System
            </div>
          </div>
        `;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Alerts Feed & Email Dispatcher
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Inspect security alerts and configure automatic SMTP email notifications.
        </p>
      </div>

      {/* Two Column Layout: Feed vs Email Compiler */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Column: Security Feed (2 cols) */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-4">
            <div>
              <CardTitle className="text-sm font-semibold uppercase tracking-wider">
                System Security Alerts
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time warnings from smart lockways
              </CardDescription>
            </div>
            
            <div className="flex gap-1">
              <Button onClick={markAlertsAsRead} variant="ghost" size="sm" className="h-8 text-[10px] px-2">
                <Check className="h-3 w-3 mr-1" /> Read All
              </Button>
              <Button onClick={clearAlerts} variant="ghost" size="sm" className="h-8 text-[10px] px-2 text-red-500 hover:text-red-650">
                <Trash2 className="h-3.5 w-3.5 mr-1" /> Clear
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="pt-4">
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
              {tenantAlerts.length === 0 ? (
                <div className="text-center py-20 text-zinc-400 text-xs">
                  Zero active system warnings. Hardware operating parameters nominal.
                </div>
              ) : (
                tenantAlerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-3.5 rounded-xl border transition-colors flex gap-3 text-xs ${
                      alert.read 
                        ? "bg-zinc-50/50 dark:bg-zinc-900/10 border-zinc-200 dark:border-zinc-800 text-zinc-500" 
                        : alert.severity === 'critical'
                        ? "bg-red-500/5 border-red-500/20 text-red-500 dark:text-red-400"
                        : "bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    <div className="p-1 rounded-full bg-white dark:bg-zinc-900 shrink-0 h-fit mt-0.5">
                      <Bell className="h-3.5 w-3.5 text-current" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold uppercase tracking-wider">{alert.title}</span>
                        <span className="text-[9px] text-zinc-400 font-mono">
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="leading-relaxed text-zinc-655 dark:text-zinc-300">{alert.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Email Compiler Previewer (3 cols) */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
              <Mail className="h-4.5 w-4.5 text-zinc-400" />
              SMTP Email Notification Architecture
            </CardTitle>
            <CardDescription className="text-xs">
              Test and compile transactional email layouts sent to hosts and visitors.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Form control sidebar */}
            <div className="space-y-4 md:col-span-1 border-b md:border-b-0 md:border-r border-zinc-150 dark:border-zinc-900 pb-6 md:pb-0 md:pr-6 text-xs">
              
              {/* Select template */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-550 uppercase tracking-wider block">
                  Select Email Trigger
                </label>
                <div className="flex flex-col gap-2">
                  {[
                    { id: "invitation", name: "Guest Pass Invitation" },
                    { id: "device_offline", name: "Hardware Offline Alert" },
                    { id: "visitor_arrived", name: "Host Lobby Arrival" }
                  ].map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => {
                        setSelectedTemplate(tpl.id as EmailTemplate);
                        setSendSuccess(false);
                      }}
                      className={`w-full text-left p-2 rounded-lg border text-xs font-semibold transition-all ${
                        selectedTemplate === tpl.id
                          ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950 border-transparent shadow-sm"
                          : "text-zinc-650 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                      }`}
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Inputs */}
              {selectedTemplate === "invitation" && (
                <>
                  <Input
                    label="Visitor Name"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="h-8.5 text-xs"
                  />
                  <Input
                    label="Host Employee"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="h-8.5 text-xs"
                  />
                </>
              )}

              {selectedTemplate === "device_offline" && (
                <>
                  <Input
                    label="Scanner Name"
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                    className="h-8.5 text-xs"
                  />
                  <Input
                    label="Scanner IP address"
                    value={deviceIp}
                    onChange={(e) => setDeviceIp(e.target.value)}
                    className="h-8.5 text-xs"
                  />
                </>
              )}

              {selectedTemplate === "visitor_arrived" && (
                <>
                  <Input
                    label="Visitor Name"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="h-8.5 text-xs"
                  />
                  <Input
                    label="Host Employee"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="h-8.5 text-xs"
                  />
                </>
              )}

              {/* Action */}
              <div className="pt-2">
                <Button 
                  onClick={triggerMockSend} 
                  disabled={isSending} 
                  variant="primary" 
                  className="w-full text-xs"
                >
                  <Send className="h-3 w-3 mr-2" />
                  {isSending ? "Dispatching..." : "Send Test Email"}
                </Button>
                
                {sendSuccess && (
                  <div className="mt-2 text-center text-[10px] text-emerald-500 font-semibold bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg animate-pulse">
                    SMTP dispatch successful!
                  </div>
                )}
              </div>
            </div>

            {/* Email Render Container */}
            <div className="md:col-span-2 space-y-2">
              <div className="flex items-center gap-1.5 text-zinc-400 text-[10px] font-semibold uppercase tracking-wider px-1">
                <Monitor className="h-3.5 w-3.5" />
                <span>Responsive Email Sandbox Preview</span>
              </div>
              
              {/* Box simulating client viewport */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-100 dark:bg-zinc-950 p-4 max-h-[350px] overflow-y-auto">
                <div 
                  dangerouslySetInnerHTML={{ __html: getEmailContent() }} 
                  className="w-full text-left"
                />
              </div>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
