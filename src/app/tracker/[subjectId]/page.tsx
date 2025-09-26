'use client';

import React, { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Minus,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useProgress } from '@/hooks/use-progress';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';
import { Button } from '@/components/ui/button';

const SubjectDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const { user, loading } = useAuth();
  const { isLoaded, getProgressForSubject, updateProgress } = useProgress();
  
  const subjectId = Array.isArray(params.subjectId) ? params.subjectId[0] : params.subjectId;
  const subject = gateCseSyllabus.find((s) => s.id === subjectId);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);
  
  if (loading || !isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary" />
          <span>Loading subject details...</span>
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="flex h-screen flex-col items-center justify-center">
        <p className="text-xl mb-4">Subject not found.</p>
        <Link href="/tracker" passHref>
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" /> Go back to tracker
          </Button>
        </Link>
      </div>
    );
  }

  const subjectProgress = getProgressForSubject('gate-cse-tracker', subject.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className='flex items-center gap-4'>
                <Link href="/tracker" passHref>
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{subject.name}</h1>
                    <p className="text-gray-500">Track your progress for this subject</p>
                </div>
            </div>
            {subject.marks && (
                <div className="text-right">
                    <p className="text-lg font-bold text-indigo-600">{subject.marks} Marks</p>
                    <p className="text-sm text-gray-500">GATE Weightage</p>
                </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold mb-4 text-center text-lg text-gray-700">Your status for {subject.name}</h3>
            <div className="space-y-3 max-w-md mx-auto">
            {defaultStudyComponents.map((component) => {
                const componentProgress = (subjectProgress[component.key] as number) || 0;
                return (
                    <div key={component.key} className={`p-3 rounded-lg border-2 ${component.color} transition-all duration-200 hover:shadow-md`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <span className="font-bold text-gray-600 text-2xl">{component.icon}</span>
                            <div>
                                <span className="font-medium text-gray-800">{component.label}</span>
                                <p className="text-xs text-gray-500">{component.fullName}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                        <button 
                            onClick={() => updateProgress('gate-cse-tracker', subject.id, component.key, -1)}
                            className="w-8 h-8 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={componentProgress === 0}
                        >
                            <Minus className="h-4 w-4 text-red-600 group-hover:scale-110 transition-transform" />
                        </button>
                        
                        <span className="w-8 text-center font-bold text-xl text-gray-700">
                            {componentProgress}
                        </span>
                        
                        <button 
                            onClick={() => updateProgress('gate-cse-tracker', subject.id, component.key, 1)}
                            className="w-8 h-8 bg-green-100 hover:bg-green-200 rounded-full flex items-center justify-center transition-colors duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={componentProgress === 10}
                        >
                            <Plus className="h-4 w-4 text-green-600 group-hover:scale-110 transition-transform" />
                        </button>
                        </div>
                    </div>
                    </div>
                )
            })}
            </div>
        </div>
      </main>
    </div>
  );
};

export default SubjectDetailPage;
