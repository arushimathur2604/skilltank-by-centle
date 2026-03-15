'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label'; // We need to create this or use raw label
import { motion } from 'motion/react';
import { Zap, ArrowLeft } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import Link from 'next/link';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'employee';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }), // In a real app, collect password
      });

      const data = await res.json();

      if (res.ok) {
        if (data.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push(`/employee?id=${data.id}`);
        }
      } else {
        alert('Invalid credentials');
      }
    } catch (error) {
      console.error('Login failed', error);
      alert('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push(`/employee?id=${data.id}`);
        }
      } else {
        alert(data.error || 'Google login failed');
      }
    } catch (error) {
      console.error('Google login error', error);
      alert('Google login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <div className="p-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="w-8 h-8 bg-pwc-orange rounded-lg flex items-center justify-center">
            <Zap className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight font-display text-gray-900 dark:text-gray-50">
            Skilltank
          </span>
        </Link>
        <Link href="/">
          <Button variant="ghost" className="gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Button>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
        <Card className="border-none shadow-xl">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-12 h-12 bg-pwc-orange rounded-xl flex items-center justify-center mb-4">
              <Zap className="text-white w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold">
              {role === 'admin' ? 'Admin Portal' : 'Employee Login'}
            </CardTitle>
            <CardDescription>
              Enter your credentials to access Skilltank
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email</label>
                <Input 
                  type="email" 
                  placeholder={role === 'admin' ? "admin@centle.in" : "alex@centle.in"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
              <Button type="submit" className="w-full bg-pwc-orange hover:bg-pwc-orange/90" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200 dark:border-gray-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-gray-900 px-2 text-gray-500 dark:text-gray-400">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="flex justify-center w-full">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {
                  console.log('Login Failed');
                  alert('Google Login Failed');
                }}
                shape="rectangular"
                width="100%"
                logo_alignment="center"
              />
            </div>
            <div className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
              <p>Demo Credentials:</p>
              <p>Employee: alex@centle.in / emp123</p>
              <p>Admin: admin@centle.in / admin123</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
