"use client";

import React, { useState, FormEvent } from "react";
import { useAuth } from "@/app/context/AuthContext";
import Card from "@/app/components/ui/card";
import Input from "@/app/components/ui/input";
import Button from "@/app/components/ui/button";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // const [companyName, setCompanyName] = useState(""); // <-- Removed
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (email && password) { // <-- Simplified validation
      setIsLoading(true);
      setError(null);
      try {
        await login(email, password); // <-- Removed companyName
        // Navigation is handled inside the login function
      } catch (err: any) {
        setError(err.message);
        setIsLoading(false);
      }
    } else {
      setError("Please fill in all fields.");
    }
  };

  return (
    <div className="p-4 flex items-center justify-center min-h-screen">
      <Card className="max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Welcome Back!
        </h2>
        <p className="text-center text-gray-500 mb-8">Sign in to continue</p>
        <form onSubmit={handleLogin}>
          {/* Company Name Input Removed */}
          <Input
            id="email"
            type="email"
            label="Email Address"
            placeholder="hr@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm text-center my-4">{error}</p>}
          <div className="mt-6">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </Button>
          </div>
        </form>
        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?{" "}
          <Link href="/register" className="font-bold text-slate-700 hover:underline">
            Register here
          </Link>
        </p>
      </Card>
    </div>
  );
}