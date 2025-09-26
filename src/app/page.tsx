"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import './login/login.css';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/tracker');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="loginPage">
          <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
      </div>
    );
  }
  
  if (user) {
    return (
       <div className="loginPage">
          <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
            <p className="ml-2 text-white">Redirecting...</p>
          </div>
      </div>
    )
  }

  return (
    <div className="loginPage">
      <div className="animated-bg">
        <div className="floating-shapes">
          <div className="shape"></div>
          <div className="shape"></div>
          <div className="shape"></div>
          <div className="shape"></div>
        </div>
      </div>

      <div className="login-container text-center">
        <div className="logo">
          <h1>GATE CSE Tracker</h1>
          <p>Your Gateway to Excellence</p>
        </div>

        <div className="space-y-4 mt-10">
          <Link href="/login" passHref>
            <button className="action-btn w-full mb-4">
              Sign In
            </button>
          </Link>
          <Link href="/create-account" passHref>
            <button className="action-btn w-full">
              Create Account
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
