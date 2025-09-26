'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import './login.css';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { signIn } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      await signIn(values.email, values.password);
      router.push('/tracker');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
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

      <div className="login-container">
        <div className="logo">
          <svg
            className="logo-svg"
            width="80"
            height="80"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M50 0C63.8071 0 75 11.1929 75 25V50H50C36.1929 50 25 38.8071 25 25C25 11.1929 36.1929 0 50 0Z"
              fill="#6B8E23"
            />
            <path
              d="M100 50C100 63.8071 88.8071 75 75 75H50V50C50 36.1929 61.1929 25 75 25C88.8071 25 100 36.1929 100 50Z"
              fill="#B3EE3A"
            />
            <path
              d="M50 100C36.1929 100 25 88.8071 25 75V50H50C63.8071 50 75 61.1929 75 75C75 88.8071 63.8071 100 50 100Z"
              fill="#36454F"
            />
            <path
              d="M0 50C0 36.1929 11.1929 25 25 25H50V50C50 63.8071 38.8071 75 25 75C11.1929 75 0 63.8071 0 50Z"
              fill="#B3EE3A"
            />
          </svg>
          <h1>Gate2Steps</h1>
          <p>Track your prep, conquer your GATE.</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)}>
           {form.formState.errors.root && (
             <p className="form-message">{form.formState.errors.root.message}</p>
           )}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              {...form.register('email')}
              disabled={isLoading}
            />
            {form.formState.errors.email && (
              <p className="form-message">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              {...form.register('password')}
              disabled={isLoading}
            />
             {form.formState.errors.password && (
              <p className="form-message">{form.formState.errors.password.message}</p>
            )}
          </div>

          <button type="submit" className="action-btn" disabled={isLoading}>
            {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin inline-block" />
                  Signing in...
                </>
              ) : (
                'Sign In'
            )}
          </button>
        </form>

        <div className="bottom-link">
          <Link href="/create-account">
            Don't have an account? Sign up now
          </Link>
        </div>
      </div>
    </div>
  );
}
