'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Award,
  LogOut,
  Rocket,
  Flag,
  Coffee,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useProgress } from '@/hooks/use-progress';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const TrackerPage = () => {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { isLoaded, getProgressForSubject } = useProgress();
  const [currentFilter, setCurrentFilter] = useState('all');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const getSubjectProgress = (subjectId: string) => {
    const subjectProgress = getProgressForSubject('gate-cse-tracker', subjectId);
    let total = Object.values(subjectProgress).reduce((sum, val) => sum + (val as number), 0);
    const maxPossible = defaultStudyComponents.length * 10;
    if (maxPossible === 0) return 0;
    return Math.min((total / maxPossible) * 100, 100);
  };

  const getTotalProgress = () => {
    let totalSum = 0;
    let totalPossible = 0;
    gateCseSyllabus.forEach(subject => {
      const subjectProgress = getProgressForSubject('gate-cse-tracker', subject.id);
      totalSum += Object.values(subjectProgress).reduce((sum, val) => sum + (val as number), 0);
      totalPossible += defaultStudyComponents.length * 10;
    });
    return totalPossible > 0 ? Math.min((totalSum / totalPossible) * 100, 100) : 0;
  };

  const getWeightedProgress = () => {
    let weightedSum = 0;
    let totalWeight = 0;
    gateCseSyllabus.forEach(subject => {
      if (subject.marks && subject.marks > 0) {
        const subjectProgress = getSubjectProgress(subject.id);
        weightedSum += subjectProgress * subject.marks;
        totalWeight += subject.marks;
      }
    });
    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  };

  const getFilteredSubjects = () => {
    switch (currentFilter) {
      case 'high-priority':
        return gateCseSyllabus.filter(subject => subject.marks && subject.marks >= 10);
      case 'incomplete':
        return gateCseSyllabus.filter(subject => getSubjectProgress(subject.id) < 100);
      case 'completed':
        return gateCseSyllabus.filter(subject => getSubjectProgress(subject.id) >= 80);
      default:
        return gateCseSyllabus;
    }
  };

  const getSubjectStatus = (subjectId: string) => {
    const progress = getSubjectProgress(subjectId);
    if (progress === 0) return { status: 'not-started', color: 'text-gray-500', icon: AlertCircle };
    if (progress < 50) return { status: 'in-progress', color: 'text-orange-500', icon: Clock };
    if (progress < 80) return { status: 'good-progress', color: 'text-blue-500', icon: TrendingUp };
    return { status: 'nearly-complete', color: 'text-green-500', icon: CheckCircle };
  };

  const summaryStats = useMemo(() => {
    let notStarted = 0;
    let inProgress = 0;
    let completed = 0;
    
    gateCseSyllabus.forEach(subject => {
      const progress = getSubjectProgress(subject.id);
      if (progress === 0) {
        notStarted++;
      } else if (progress >= 80) {
        completed++;
      } else {
        inProgress++;
      }
    });
    
    return { notStarted, inProgress, completed };
  }, [gateCseSyllabus, getProgressForSubject]);


  if (loading || !user || !isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary" />
          <span>Loading your progress...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b-4 border-indigo-500">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
               <div className="w-16 h-16">
                  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="24" cy="24" r="24" fill="#E0E7FF"/>
                    <path d="M14 34V14.7143C14 14.7143 14 11 18 11C22 11 22 14.7143 22 14.7143V34" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M34 34V14.7143C34 14.7143 34 11 30 11C26 11 26 14.7143 26 14.7143V34" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 34C14 36 16 37 18 37H30C32 37 34 36 34 34" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M24 11V37" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
               </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Gate2Steps</h1>
                <p className="text-lg text-gray-600">Study Progress Tracker</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="flex items-center space-x-2 mb-1">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  <span className="text-2xl font-bold text-gray-900">{getTotalProgress().toFixed(1)}%</span>
                </div>
                <p className="text-sm text-gray-500">Overall Progress</p>
              </div>
              <div className="text-center">
                <div className="flex items-center space-x-2 mb-1">
                  <Award className="h-5 w-5 text-purple-500" />
                  <span className="text-2xl font-bold text-gray-900">{getWeightedProgress().toFixed(1)}%</span>
                </div>
                <p className="text-sm text-gray-500">Weighted Progress</p>
              </div>
               <Button onClick={handleSignOut} variant="ghost" size="icon">
                  <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
          
          <div className="mt-4 space-y-2">
            <div className="bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${getTotalProgress()}%` }}
              ></div>
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${getWeightedProgress()}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Overall Progress</span>
              <span>Weighted by GATE Marks</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex space-x-2">
              <button 
                onClick={() => setCurrentFilter('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'all' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                All Subjects ({gateCseSyllabus.length})
              </button>
              <button 
                onClick={() => setCurrentFilter('high-priority')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'high-priority' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                High Priority ({gateCseSyllabus.filter(s => s.marks && s.marks >= 10).length})
              </button>
              <button 
                onClick={() => setCurrentFilter('incomplete')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'incomplete' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                In Progress ({gateCseSyllabus.filter(subject => getSubjectProgress(subject.id) > 0 && getSubjectProgress(subject.id) < 80).length})
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {gateCseSyllabus.filter(subject => getSubjectProgress(subject.id) >= 80).length}
                </div>
                <div className="text-xs text-gray-500">Nearly Done</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {gateCseSyllabus.filter(subject => getSubjectProgress(subject.id) > 0).length}
                </div>
                <div className="text-xs text-gray-500">Started</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {getFilteredSubjects().map((subject) => {
            const status = getSubjectStatus(subject.id);
            const StatusIcon = status.icon;

            return (
              <Link href={`/tracker/${subject.id}`} key={subject.id} className="block group">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden h-full group-hover:shadow-xl group-hover:border-indigo-300 transition-all duration-300">
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 group-hover:from-indigo-600 group-hover:to-purple-700 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-lg">{subject.name}</h3>
                          <StatusIcon className="h-4 w-4 text-white opacity-70" />
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          {subject.marks && subject.marks > 0 && (
                            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                              {subject.marks} marks
                            </span>
                          )}
                          {subject.marks && subject.marks >= 10 && (
                            <span className="text-xs bg-red-400/30 px-2 py-1 rounded-full">
                              High Priority
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-sm bg-white/20 px-2 py-1 rounded-full">
                          {getSubjectProgress(subject.id).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <div className="bg-white/20 rounded-full h-2">
                        <div 
                          className="bg-white h-2 rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${getSubjectProgress(subject.id)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="font-semibold text-gray-700 mb-2">Topics</h4>
                    <div className="flex flex-wrap gap-2">
                      {subject.topics.map(topic => (
                        <span key={topic.id} className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
                          {topic.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
          );})}
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 border-l-4 border-orange-400">
                <div className="bg-orange-100 p-3 rounded-full">
                    <Coffee className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                    <p className="text-sm text-gray-500">Not Started</p>
                    <p className="text-2xl font-bold text-gray-900">{summaryStats.notStarted}</p>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 border-l-4 border-blue-500">
                 <div className="bg-blue-100 p-3 rounded-full">
                    <Rocket className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                    <p className="text-sm text-gray-500">In Progress</p>
                    <p className="text-2xl font-bold text-gray-900">{summaryStats.inProgress}</p>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 border-l-4 border-green-500">
                 <div className="bg-green-100 p-3 rounded-full">
                    <Flag className="h-6 w-6 text-green-600" />
                </div>
                <div>
                    <p className="text-sm text-gray-500">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">{summaryStats.completed}</p>
                </div>
            </div>
        </div>
      </div>

      <footer className="text-center py-8 px-4 text-gray-500">
        <p>
          Made by Mayank — love to all GATE aspirants. Conquer the war{' '}
          <a
            href="https://my-portfolio-28a4.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-500 hover:underline"
          >
            https://my-portfolio-28a4.vercel.app/
          </a>
        </p>
      </footer>
    </div>
  );
};

export default TrackerPage;
