"use client";

import React, { useState, FormEvent } from "react";
import { useAuth } from "@/app/context/AuthContext";
import Card from "@/app/components/ui/card";
import Input from "@/app/components/ui/input";
import Button from "@/app/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [personalEmail, setPersonalEmail] = useState(""); // <-- Changed
  const [companyEmail, setCompanyEmail] = useState("");   // <-- Added
  const [phoneNo, setPhoneNo] = useState("");             // <-- Added
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register } = useAuth();
  const router = useRouter();

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    // Updated validation to check all fields
    if (name && personalEmail && companyEmail && phoneNo && password && companyName) {
      setIsLoading(true);
      setError(null);
      try {
        // Pass all new fields to the register function
        await register(name, personalEmail, companyEmail, phoneNo, password, companyName);
        alert("Registration successful! Please login.");
        // Navigation to login is handled in context
      } catch (err: any) {
        setError(err.message);
        setIsLoading(false);
      }
    } else {
      setError("Please fill all fields.");
    }
  };

  return (
    <div className="p-4 flex items-center justify-center min-h-screen">
      <Card className="max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Create Account
        </h2>
        <p className="text-center text-gray-500 mb-8">Join our platform today!</p>
        <form onSubmit={handleRegister}>
          <Input
            id="name"
            type="text"
            label="Full Name"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            id="company-name-register"
            type="text"
            label="Company Name"
            placeholder="e.g., Acme Corp"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          <Input
            id="personal-email-register" // <-- Changed
            type="email"
            label="Personal Email" // <-- Changed
            placeholder="john.doe@gmail.com"
            value={personalEmail} // <-- Changed
            onChange={(e) => setPersonalEmail(e.target.value)} // <-- Changed
          />
          <Input
            id="company-email-register" // <-- Added
            type="email"
            label="Company Email" // <-- Added
            placeholder="hr@acme.com"
            value={companyEmail}
            onChange={(e) => setCompanyEmail(e.target.value)}
          />
           <Input
            id="phone-register" // <-- Added
            type="tel"
            label="Phone Number" // <-- Added
            placeholder="+91..."
            value={phoneNo}
            onChange={(e) => setPhoneNo(e.target.value)}
          />
          <Input
            id="password-register"
            type="password"
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm text-center my-4">{error}</p>}
          <div className="mt-6">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Registering..." : "Register"}
            </Button>
          </div>
        </form>
        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-slate-700 hover:underline">
            Login here
          </Link>
        </p>
      </Card>
    </div>
  );
}