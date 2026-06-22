"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, Mail, KeyRound, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState(1); // 1: Email Input, 2: OTP Verification
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const mockOTP = "4812";

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    setError("");

    setTimeout(() => {
      setStep(2);
      setIsLoading(false);
    }, 1200);
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    setTimeout(() => {
      if (otp === mockOTP) {
        router.push("/reset-password");
      } else {
        setError(`Invalid code. Enter the verification code: ${mockOTP}`);
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4 md:p-6 font-sans glow-mesh relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[80px] -z-10" />

      <div className="w-full max-w-md space-y-6">
        <Link href="/login" className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/20">
            <Shield className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            AEGIS<span className="text-blue-500">ACCESS</span>
          </span>
        </Link>

        <Card className="border-zinc-800 bg-zinc-950/60 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-xl font-bold tracking-tight text-white">Reset credentials</CardTitle>
            <CardDescription className="text-zinc-400">
              {step === 1 
                ? "Enter your registered corporate email to receive a verification OTP."
                : "A secure verification code has been dispatched to your email."
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 1 ? (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <Input
                  label="Corporate Email Address"
                  placeholder="name@company.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <Button type="submit" isLoading={isLoading} className="w-full">
                  Generate Verification Code
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                {error && (
                  <div className="p-3 text-xs bg-red-950/40 border border-red-950 text-red-400 rounded-lg">
                    {error}
                  </div>
                )}

                <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
                  <div className="text-xs text-zinc-400">Simulation Console Notification</div>
                  <div className="text-sm font-semibold text-indigo-400 font-mono">
                    Incoming SMS/Email Alert: MOCK OTP Code is <span className="underline font-bold text-white">{mockOTP}</span>
                  </div>
                </div>

                <Input
                  label="4-Digit OTP Code"
                  placeholder="••••"
                  maxLength={4}
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />

                <Button type="submit" isLoading={isLoading} className="w-full">
                  Verify Credentials Code
                </Button>
              </form>
            )}

            <div className="flex justify-center pt-2">
              <Link href="/login" className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                <ArrowLeft className="h-4.5 w-4.5" /> Back to Sign In
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
