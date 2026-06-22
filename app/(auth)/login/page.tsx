"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, Key, Eye, EyeOff, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useAegisStore } from "@/store/useAegisStore";

export default function LoginPage() {
  const router = useRouter();
  const { users, setCurrentUser } = useAegisStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all credentials.");
      return;
    }
    setError("");
    setIsLoading(true);
    
    // Simulate API authorization response
    setTimeout(() => {
      // Find matching user by email
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (matched) {
        setCurrentUser(matched.id);
        router.push("/dashboard");
      } else {
        setError("Invalid email or password. Feel free to use the sandbox quick-logins below!");
      }
      setIsLoading(false);
    }, 1200);
  };

  const handleQuickLogin = (userId: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentUser(userId);
      router.push("/dashboard");
    }, 400);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4 md:p-6 font-sans glow-mesh relative">
      {/* Background glow orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[80px] -z-10" />

      <div className="w-full max-w-md space-y-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/20">
            <Shield className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            AEGIS<span className="text-blue-500">ACCESS</span>
          </span>
        </Link>

        {/* Credentials Form */}
        <Card className="border-zinc-800 bg-zinc-950/60 backdrop-blur-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold tracking-tight text-white">Welcome back</CardTitle>
            <CardDescription className="text-zinc-400">
              Sign in to secure access control dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-xs bg-red-950/40 border border-red-950 text-red-400 rounded-lg">
                  {error}
                </div>
              )}

              <Input
                label="Corporate Email Address"
                placeholder="you@acme.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div className="relative">
                <Input
                  label="Password"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-7 text-zinc-500 hover:text-zinc-300"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-zinc-400 select-none">
                  <input type="checkbox" className="rounded bg-zinc-900 border-zinc-800 focus:ring-blue-500 text-blue-500" />
                  Remember this device
                </label>
                <Link href="/forgot-password" className="text-blue-400 hover:text-blue-300 transition-colors">
                  Forgot Password?
                </Link>
              </div>

              <Button type="submit" isLoading={isLoading} className="w-full">
                Sign In to Platform
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Sandbox Role Switcher */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 justify-center">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
              Developer Sandbox Shortcuts
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => handleQuickLogin(user.id)}
                className="flex items-center gap-3 p-3 text-left rounded-xl border border-zinc-900 bg-zinc-900/20 hover:border-zinc-800 hover:bg-zinc-900/50 transition-all duration-200"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full border border-zinc-800 shrink-0"
                />
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-zinc-200 truncate">{user.name}</div>
                  <div className="text-[10px] text-indigo-400 font-mono tracking-wider font-semibold uppercase">
                    {user.role}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="text-center text-xs text-zinc-600 font-mono">
          Demo Sandboxed Environment. Credentials auto-approve.
        </div>
      </div>
    </div>
  );
}
