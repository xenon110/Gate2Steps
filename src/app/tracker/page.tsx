'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Minus,
  BookOpen,
  Target,
  TrendingUp,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useProgress } from '@/hooks/use-progress';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';
import { Button } from '@/components/ui/button';

const TrackerPage = () => {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { isLoaded, getProgressForPlanner, getProgressForSubject, updateProgress } = useProgress();
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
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
    const total = Object.values(subjectProgress).reduce((sum, val) => sum + (val as number), 0);
    const maxPossible = defaultStudyComponents.length * 10;
    if (maxPossible === 0) return 0;
    return Math.min((total / maxPossible) * 100, 100);
  };

  const getTotalProgress = () => {
    const plannerProgress = getProgressForPlanner('gate-cse-tracker');
    let totalSum = 0;
    let totalPossible = 0;
    gateCseSyllabus.forEach(subject => {
        const subjectProgress = plannerProgress[subject.id] || {};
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

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects(prev => ({
      ...prev,
      [subjectId]: !prev[subjectId],
    }));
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
              <div className="bg-indigo-100 p-3 rounded-full">
                <BookOpen className="h-8 w-8 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">GATE CSE Tracker</h1>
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
            <div key={subject.id} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 cursor-pointer hover:from-indigo-600 hover:to-purple-700 transition-all duration-300"
                onClick={() => toggleSubject(subject.id)}
              >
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
                    <div className={`transform transition-transform duration-300 ${expandedSubjects[subject.id] ? 'rotate-45' : ''}`}>
                      <Plus className="h-5 w-5" />
                    </div>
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

              {expandedSubjects[subject.id] && (
                <div className="p-4 space-y-4">
                    <div className="p-4 rounded-lg border bg-gray-50">
                        <p className="font-semibold mb-3 text-center text-gray-700">Your status of {subject.name}</p>
                      {defaultStudyComponents.map((component) => {
                          const subjectProgressData = getProgressForSubject('gate-cse-tracker', subject.id);
                          const componentProgress = (subjectProgressData[component.key] as number) || 0;
                          return (
                            <div key={component.key} className={`p-3 rounded-lg border-2 ${component.color} transition-all duration-200 hover:shadow-md mb-2`}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div>
                                    <span className="font-medium text-gray-700 text-sm">{component.label}</span>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button 
                                    onClick={() => updateProgress('gate-cse-tracker', subject.id, component.key, -1)}
                                    className="w-7 h-7 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200 group"
                                    disabled={componentProgress === 0}
                                  >
                                    <Minus className="h-3 w-3 text-red-600 group-hover:scale-110 transition-transform" />
                                  </button>
                                  
                                  <span className="w-6 text-center font-bold text-md text-gray-700">
                                    {componentProgress}
                                  </span>
                                  
                                  <button 
                                    onClick={() => updateProgress('gate-cse-tracker', subject.id, component.key, 1)}
                                    className="w-7 h-7 bg-green-100 hover:bg-green-200 rounded-full flex items-center justify-center transition-colors duration-200 group"
                                  >
                                    <Plus className="h-3 w-3 text-green-600 group-hover:scale-110 transition-transform" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )
                      })}
                    </div>
                </div>
              )}
            </div>
          );})}
        </div>
      </div>
    </div>
  );
};

export default TrackerPage;
