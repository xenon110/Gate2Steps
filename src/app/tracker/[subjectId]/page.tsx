'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Minus,
  ArrowLeft,
  BookOpen,
  Target,
  BarChart,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useProgress } from '@/hooks/use-progress';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';
import { Button } from '@/components/ui/button';
import { Topic } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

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

  const getTopicProgress = (topicId: string) => {
    const topicProgress = getProgressForSubject('gate-cse-tracker', topicId);
    const total = Object.values(topicProgress).reduce((sum, val) => sum + (val as number), 0);
    const maxPossible = defaultStudyComponents.length * 10;
    return maxPossible > 0 ? (total / maxPossible) * 100 : 0;
  };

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
                    <p className="text-gray-500">Detailed Progress View</p>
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
        <Accordion type="single" collapsible className="w-full space-y-4" defaultValue={subject.topics[0]?.id}>
            {subject.topics.map((topic) => {
                const topicProgress = getTopicProgress(topic.id);
                return (
                    <AccordionItem value={topic.id} key={topic.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
                        <AccordionTrigger className="w-full text-left p-4 hover:bg-gray-50 rounded-t-lg">
                           <div className="flex items-center justify-between w-full">
                                <div className='flex-1'>
                                    <h3 className="font-semibold text-gray-800">{topic.name}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <BarChart className="w-4 h-4" />
                                        <span>Progress: {topicProgress.toFixed(0)}%</span>
                                    </div>
                                </div>
                                <div className="bg-gray-200 rounded-full h-2.5 w-1/3 mr-4">
                                    <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${topicProgress}%` }}></div>
                                </div>
                           </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-4 border-t border-gray-200">
                           <p className="font-semibold mb-3 text-center text-gray-700">Your status for {topic.name}</p>
                            <div className="space-y-2">
                            {defaultStudyComponents.map((component) => {
                                const componentProgress = (getProgressForSubject('gate-cse-tracker', topic.id)[component.key] as number) || 0;
                                return (
                                    <div key={component.key} className={`p-3 rounded-lg border-2 ${component.color} transition-all duration-200 hover:shadow-md`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                        <div>
                                            <span className="font-medium text-gray-700 text-sm">{component.label}</span>
                                        </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                        <button 
                                            onClick={() => updateProgress('gate-cse-tracker', topic.id, component.key, -1)}
                                            className="w-7 h-7 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                                            disabled={componentProgress === 0}
                                        >
                                            <Minus className="h-3 w-3 text-red-600 group-hover:scale-110 transition-transform" />
                                        </button>
                                        
                                        <span className="w-6 text-center font-bold text-md text-gray-700">
                                            {componentProgress}
                                        </span>
                                        
                                        <button 
                                            onClick={() => updateProgress('gate-cse-tracker', topic.id, component.key, 1)}
                                            className="w-7 h-7 bg-green-100 hover:bg-green-200 rounded-full flex items-center justify-center transition-colors duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                                            disabled={componentProgress === 10}
                                        >
                                            <Plus className="h-3 w-3 text-green-600 group-hover:scale-110 transition-transform" />
                                        </button>
                                        </div>
                                    </div>
                                    </div>
                                )
                            })}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                )
            })}
        </Accordion>
      </main>
    </div>
  );
};

export default SubjectDetailPage;

    