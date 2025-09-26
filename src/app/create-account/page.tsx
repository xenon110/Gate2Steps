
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
import '../login/login.css'; // Reusing the same CSS

const formSchema = z
  .object({
    name: z.string().min(2, { message: 'Please enter your full name.' }),
    phone: z.string().min(10, { message: 'Please enter a valid 10-digit phone number.' }).max(10, { message: 'Please enter a valid 10-digit phone number.' }),
    gateExamYear: z.string().min(4, { message: 'Please enter a valid year.' }),
    email: z.string().email({ message: 'Please enter a valid email.' }),
    password: z
      .string()
      .min(6, { message: 'Password must be at least 6 characters.' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export default function CreateAccountPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { signUp } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      gateExamYear: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      // The extra fields (name, phone, gateExamYear) are in `values`
      // You can now store them in your database (e.g., Firestore) after signing up
      await signUp(values.email, values.password);
      router.push('/');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Account Creation Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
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
          <h1>Gate2Steps</h1>
          <p>Create Your Account</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              placeholder="Enter your full name"
              {...form.register('name')}
              disabled={isLoading}
            />
            {form.formState.errors.name && (
              <p className="form-message">{form.formState.errors.name.message}</p>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="phone">Phone No.</label>
            <input
              type="tel"
              id="phone"
              placeholder="Enter your phone number"
              {...form.register('phone')}
              disabled={isLoading}
            />
            {form.formState.errors.phone && (
              <p className="form-message">{form.formState.errors.phone.message}</p>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="gateExamYear">GATE Exam Year</label>
            <input
              type="text"
              id="gateExamYear"
              placeholder="e.g., 2025"
              {...form.register('gateExamYear')}
              disabled={isLoading}
            />
            {form.formState.errors.gateExamYear && (
              <p className="form-message">{form.formState.errors.gateExamYear.message}</p>
            )}
          </div>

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
              placeholder="6+ characters"
              {...form.register('password')}
              disabled={isLoading}
            />
            {form.formState.errors.password && (
              <p className="form-message">{form.formState.errors.password.message}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="Confirm your password"
              {...form.register('confirmPassword')}
              disabled={isLoading}
            />
            {form.formState.errors.confirmPassword && (
              <p className="form-message">{form.formState.errors.confirmPassword.message}</p>
            )}
          </div>

          <button type="submit" className="action-btn" disabled={isLoading}>
             {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin inline-block" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
            )}
          </button>
        </form>

        <div className="bottom-link">
          <Link href="/login">
            Already have an account? Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

