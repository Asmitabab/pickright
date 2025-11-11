"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/app/types'; // Import from your new types file

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>; 
  // Updated register function signature
  register: (
    name: string, 
    personalEmail: string, 
    companyEmail: string, 
    phoneNo: string, 
    password: string, 
    companyName: string
  ) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check if user is logged in on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch('/api/auth/me'); 
        if (res.ok) {
          const { data: user } = await res.json();
          setUser(user);
        }
      } catch (error) {
        console.error("Failed to fetch user", error);
      }
      setIsLoading(false);
    };
    checkUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (res.ok) {
      const { data: user } = await res.json();
      setUser(user);
      router.push('/dashboard');
    } else {
      throw new Error('Login failed. Please check your credentials.');
    }
  };

  // Updated register function to send all fields
  const register = async (
    name: string, 
    personalEmail: string, 
    companyEmail: string, 
    phoneNo: string, 
    password: string, 
    companyName: string
  ) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name, 
        personalEmail, 
        companyEmail, 
        phoneNo, 
        password, 
        companyName 
      }),
    });

    if (res.ok) {
      router.push('/login');
    } else {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Registration failed.');
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error("Logout failed", error);
    }
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      login, 
      register,
      logout, 
      isLoading 
    }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};