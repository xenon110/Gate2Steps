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
import { gateCseSyllabus } from '@/lib/syllabus';
import type { Subject as SubjectType } from '@/lib/types';
import { Button } from '@/components/ui/button';

const studyComponents = [
  {
    key: 'pyq',
    label: 'PYQ',
    fullName: 'Previous Year Questions',
    icon: '📝',
    color: 'bg-blue-50 border-blue-200',
    priority: 'High',
  },
  {
    key: 'dpp',
    label: 'DPP',
    fullName: 'Daily Practice Problems',
    icon: '📚',
    color: 'bg-green-50 border-green-200',
    priority: 'High',
  },
  {
    key: 'excelTest',
    label: 'Excel Test',
    fullName: 'Excel Mock Tests',
    icon: '📊',
    color: 'bg-purple-50 border-purple-200',
    priority: 'Medium',
  },
  {
    key: 'pwTest',
    label: 'PW Test',
    fullName: 'Physics Wallah Tests',
    icon: '🎯',
    color: 'bg-orange-50 border-orange-200',
    priority: 'Medium',
  },
  {
    key: 'sRevision',
    label: 'S.Revision',
    fullName: 'Short Revision',
    icon: '🔄',
    color: 'bg-pink-50 border-pink-200',
    priority: 'High',
  },
  {
    key: 'nRevision',
    label: 'N.Revision',
    fullName: 'Notes Revision',
    icon: '✨',
    color: 'bg-yellow-50 border-yellow-200',
    priority: 'Medium',
  },
];

const subjectsWithMarks = gateCseSyllabus.map(subject => {
    const marksMapping = {
        "Engineering Mathematics": 13,
        "Digital Logic": 6,
        "Computer Organization and Architecture": 8,
        "Programming and Data Structures": 15,
        "Theory of Computation": 6,
        "Compiler Design": 4,
        "Operating System": 9,
        "Databases": 7,
        "Computer Networks": 0, // Should be updated if marks are known
        "General Aptitude": 15, // Not in syllabus but in original code
        "Discrete Mathematics": 0, // Part of Eng. Math
    };
    
    // A bit of a hack to map existing subjects to marks
    let marks = 0;
    if(subject.name in marksMapping) {
        marks = marksMapping[subject.name];
    } else if (subject.id === 'engineering-mathematics') {
        marks = 13;
    }
    
    return {...subject, marks };
})

const TrackerPage = () => {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { progress, updateProgress, getProgress, isLoaded } = useProgress();

  const [expandedSubjects, setExpandedSubjects] = useState({});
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

  const getSubjectProgress = (subject: SubjectType) => {
    let total = 0;
    const maxPossible = subject.topics.length * studyComponents.length * 10;
    if(maxPossible === 0) return 0;
    
    subject.topics.forEach(topic => {
      const topicProgress = getProgress(topic.id);
      total += Object.values(topicProgress).reduce((sum, val) => sum + (val as number), 0);
    });

    return Math.min((total / maxPossible) * 100, 100);
  };
  
  const getTopicProgress = (topicId: string) => {
    const topicProgress = getProgress(topicId);
    const total = Object.values(topicProgress).reduce((sum, val) => sum + (val as number), 0);
    const maxPossible = studyComponents.length * 10;
    return maxPossible > 0 ? Math.min((total / maxPossible) * 100, 100) : 0;
  }

  const getTotalProgress = () => {
    let totalSum = 0;
    let totalPossible = 0;
    subjectsWithMarks.forEach(subject => {
        subject.topics.forEach(topic => {
            const topicProgress = getProgress(topic.id);
            totalSum += Object.values(topicProgress).reduce((sum, val) => sum + (val as number), 0);
            totalPossible += studyComponents.length * 10;
        })
    });
    return totalPossible > 0 ? Math.min((totalSum / totalPossible) * 100, 100) : 0;
  };

  const getWeightedProgress = () => {
    let weightedSum = 0;
    let totalWeight = 0;
    subjectsWithMarks.forEach(subject => {
      if (subject.marks > 0) {
        const subjectProgress = getSubjectProgress(subject);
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
        return subjectsWithMarks.filter(subject => subject.marks >= 10);
      case 'incomplete':
        return subjectsWithMarks.filter(subject => getSubjectProgress(subject) < 100);
      case 'completed':
        return subjectsWithMarks.filter(subject => getSubjectProgress(subject) >= 80);
      default:
        return subjectsWithMarks;
    }
  };

  const getSubjectStatus = (subject: SubjectType) => {
    const progress = getSubjectProgress(subject);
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
                <h1 className="text-3xl font-bold text-gray-900">GATE 2026 + PSU</h1>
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
                All Subjects ({subjectsWithMarks.length})
              </button>
              <button 
                onClick={() => setCurrentFilter('high-priority')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'high-priority' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                High Priority ({subjectsWithMarks.filter(s => s.marks >= 10).length})
              </button>
              <button 
                onClick={() => setCurrentFilter('incomplete')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'incomplete' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                In Progress ({subjectsWithMarks.filter(subject => getSubjectProgress(subject) > 0 && getSubjectProgress(subject) < 80).length})
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {subjectsWithMarks.filter(subject => getSubjectProgress(subject) >= 80).length}
                </div>
                <div className="text-xs text-gray-500">Nearly Done</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {subjectsWithMarks.filter(subject => getSubjectProgress(subject) > 0).length}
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
            const status = getSubjectStatus(subject);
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
                      {subject.marks > 0 && (
                        <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                          {subject.marks} marks
                        </span>
                      )}
                      {subject.marks >= 10 && (
                        <span className="text-xs bg-red-400/30 px-2 py-1 rounded-full">
                          High Priority
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm bg-white/20 px-2 py-1 rounded-full">
                      {getSubjectProgress(subject).toFixed(0)}%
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
                      style={{ width: `${getSubjectProgress(subject)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {expandedSubjects[subject.id] && (
                <div className="p-4 space-y-4">
                  {subject.topics.map(topic => (
                    <div key={topic.id} className="p-4 rounded-lg border bg-gray-50">
                        <p className="font-semibold mb-2">{topic.name}</p>
                         <div className="bg-gray-200 rounded-full h-2 mb-4">
                            <div 
                              className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-500 ease-out"
                              style={{ width: `${getTopicProgress(topic.id)}%` }}
                            ></div>
                        </div>
                      {studyComponents.map((component) => {
                          const topicProgress = getProgress(topic.id);
                          const componentProgress = (topicProgress[component.key] as number) || 0;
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
                                    onClick={() => updateProgress(topic.id, component.key, -1)}
                                    className="w-7 h-7 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200 group"
                                    disabled={componentProgress === 0}
                                  >
                                    <Minus className="h-3 w-3 text-red-600 group-hover:scale-110 transition-transform" />
                                  </button>
                                  
                                  <span className="w-6 text-center font-bold text-md text-gray-700">
                                    {componentProgress}
                                  </span>
                                  
                                  <button 
                                    onClick={() => updateProgress(topic.id, component.key, 1)}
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
                  ))}
                </div>
              )}
            </div>
          );})}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Target className="h-6 w-6 mr-2 text-indigo-600" />
              Study Statistics
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">{subjectsWithMarks.length}</div>
                <div className="text-sm text-gray-600 mt-1">Total Subjects</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">
                  {subjectsWithMarks.filter(subject => getSubjectProgress(subject) > 0).length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Started Subjects</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">
                  {subjectsWithMarks.filter(subject => getSubjectProgress(subject) >= 80).length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Nearly Complete</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-3xl font-bold text-orange-600">
                  {Object.values(progress).reduce((total, subject) => 
                    total + Object.values(subject).reduce((sum, val) => sum + (val as number), 0), 0
                  )}
                </div>
                <div className="text-sm text-gray-600 mt-1">Total Sessions</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Award className="h-6 w-6 mr-2 text-red-600" />
              High Priority Subjects
            </h2>
            
            <div className="space-y-3">
              {subjectsWithMarks.filter(subject => subject.marks >= 10).map(subject => {
                const progress = getSubjectProgress(subject);
                const status = getSubjectStatus(subject);
                const StatusIcon = status.icon;
                return (
                  <div key={subject.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <StatusIcon className={`h-4 w-4 ${status.color}`} />
                      <div>
                        <div className="font-medium text-gray-900">{subject.name}</div>
                        <div className="text-sm text-gray-500">{subject.marks} marks</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">{progress.toFixed(0)}%</div>
                      <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className={`h-2 rounded-full ${progress >= 80 ? 'bg-green-500' : progress >= 50 ? 'bg-blue-500' : progress > 0 ? 'bg-orange-500' : 'bg-gray-300'}`}
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackerPage;
