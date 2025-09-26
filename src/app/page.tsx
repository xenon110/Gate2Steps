"use client";

import React, { useState } from 'react';
import { Plus, Minus, BookOpen, Target, TrendingUp, Award, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const StudyTracker = () => {
  const subjects = [
    { name: "General Aptitude", marks: 15 },
    { name: "Engineering Mathematics", marks: 13 },
    { name: "Discrete Mathematics", marks: 0 },
    { name: "Digital Logic", marks: 6 },
    { name: "Computer Organization and Architecture", marks: 8 },
    { name: "Programming and Data Structures", marks: 15 },
    { name: "Algorithms", marks: 7 },
    { name: "Theory of Computation", marks: 6 },
    { name: "Compiler Design", marks: 4 },
    { name: "Operating System", marks: 9 },
    { name: "Databases", marks: 7 },
    { name: "Computer Networks", marks: 0 }
  ];

  const studyComponents = [
    { key: 'pyq', label: 'PYQ', fullName: 'Previous Year Questions', icon: '📝', color: 'bg-blue-50 border-blue-200', priority: 'High' },
    { key: 'dpp', label: 'DPP', fullName: 'Daily Practice Problems', icon: '📚', color: 'bg-green-50 border-green-200', priority: 'High' },
    { key: 'excelTest', label: 'Excel Test', fullName: 'Excel Mock Tests', icon: '📊', color: 'bg-purple-50 border-purple-200', priority: 'Medium' },
    { key: 'pwTest', label: 'PW Test', fullName: 'Physics Wallah Tests', icon: '🎯', color: 'bg-orange-50 border-orange-200', priority: 'Medium' },
    { key: 'sRevision', label: 'S.Revision', fullName: 'Short Revision', icon: '🔄', color: 'bg-pink-50 border-pink-200', priority: 'High' },
    { key: 'nRevision', label: 'N.Revision', fullName: 'Notes Revision', icon: '✨', color: 'bg-yellow-50 border-yellow-200', priority: 'Medium' }
  ];

  const [progress, setProgress] = useState(() => {
    const initialProgress = {};
    subjects.forEach(subject => {
      initialProgress[subject.name] = {};
      studyComponents.forEach(component => {
        initialProgress[subject.name][component.key] = 0;
      });
    });
    return initialProgress;
  });

  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [currentFilter, setCurrentFilter] = useState('all');

  const updateProgress = (subject, component, increment) => {
    setProgress(prev => ({
      ...prev,
      [subject]: {
        ...prev[subject],
        [component]: Math.max(0, prev[subject][component] + increment)
      }
    }));
  };

  const toggleSubject = (subject) => {
    setExpandedSubjects(prev => ({
      ...prev,
      [subject]: !prev[subject]
    }));
  };

  const getSubjectProgress = (subject) => {
    if (!progress[subject]) return 0;
    const total = Object.values(progress[subject]).reduce((sum, val) => sum + val, 0);
    const maxPossible = studyComponents.length * 10;
    return maxPossible > 0 ? Math.min((total / maxPossible) * 100, 100) : 0;
  };

  const getTotalProgress = () => {
    let totalSum = 0;
    let totalPossible = 0;
    subjects.forEach(subject => {
      totalSum += Object.values(progress[subject.name] || {}).reduce((sum, val) => sum + val, 0);
      totalPossible += studyComponents.length * 10;
    });
    return totalPossible > 0 ? Math.min((totalSum / totalPossible) * 100, 100) : 0;
  };

  const getWeightedProgress = () => {
    let weightedSum = 0;
    let totalWeight = 0;
    subjects.forEach(subject => {
      if (subject.marks > 0) {
        const subjectProgress = getSubjectProgress(subject.name);
        weightedSum += (subjectProgress * subject.marks);
        totalWeight += subject.marks;
      }
    });
    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  };

  const getFilteredSubjects = () => {
    switch (currentFilter) {
      case 'high-priority':
        return subjects.filter(subject => subject.marks >= 10);
      case 'incomplete':
        return subjects.filter(subject => getSubjectProgress(subject.name) < 100);
      case 'completed':
        return subjects.filter(subject => getSubjectProgress(subject.name) >= 80);
      default:
        return subjects;
    }
  };

  const getSubjectStatus = (subjectName) => {
    const progress = getSubjectProgress(subjectName);
    if (progress === 0) return { status: 'not-started', color: 'text-gray-500', icon: AlertCircle };
    if (progress < 50) return { status: 'in-progress', color: 'text-orange-500', icon: Clock };
    if (progress < 80) return { status: 'good-progress', color: 'text-blue-500', icon: TrendingUp };
    return { status: 'nearly-complete', color: 'text-green-500', icon: CheckCircle };
  };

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
            </div>
          </div>
          
          {/* Progress Bars */}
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

      {/* Filters and Quick Stats */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex space-x-2">
              <button 
                onClick={() => setCurrentFilter('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'all' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                All Subjects ({subjects.length})
              </button>
              <button 
                onClick={() => setCurrentFilter('high-priority')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'high-priority' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                High Priority ({subjects.filter(s => s.marks >= 10).length})
              </button>
              <button 
                onClick={() => setCurrentFilter('incomplete')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'incomplete' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                In Progress ({subjects.filter(subject => getSubjectProgress(subject.name) > 0 && getSubjectProgress(subject.name) < 80).length})
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {subjects.filter(subject => getSubjectProgress(subject.name) >= 80).length}
                </div>
                <div className="text-xs text-gray-500">Nearly Done</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {subjects.filter(subject => getSubjectProgress(subject.name) > 0).length}
                </div>
                <div className="text-xs text-gray-500">Started</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {getFilteredSubjects().map((subject, index) => {
            const status = getSubjectStatus(subject.name);
            const StatusIcon = status.icon;
            return (
            <div key={subject.name} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300">
              {/* Subject Header */}
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 cursor-pointer hover:from-indigo-600 hover:to-purple-700 transition-all duration-300"
                onClick={() => toggleSubject(subject.name)}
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
                      {getSubjectProgress(subject.name).toFixed(0)}%
                    </span>
                    <div className={`transform transition-transform duration-300 ${expandedSubjects[subject.name] ? 'rotate-45' : ''}`}>
                      <Plus className="h-5 w-5" />
                    </div>
                  </div>
                </div>
                
                {/* Subject Progress Bar */}
                <div className="mt-3">
                  <div className="bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${getSubjectProgress(subject.name)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Study Components */}
              {expandedSubjects[subject.name] && (
                <div className="p-4 space-y-4">
                  {studyComponents.map((component) => (
                    <div key={component.key} className={`p-4 rounded-lg border-2 ${component.color} transition-all duration-200 hover:shadow-md`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{component.icon}</span>
                          <div>
                            <span className="font-medium text-gray-700">{component.label}</span>
                            <div className="text-xs text-gray-500">{component.fullName}</div>
                            <span className={`text-xs px-2 py-1 rounded-full ${component.priority === 'High' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                              {component.priority}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <button 
                            onClick={() => updateProgress(subject.name, component.key, -1)}
                            className="w-8 h-8 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200 group"
                            disabled={progress[subject.name][component.key] === 0}
                          >
                            <Minus className="h-4 w-4 text-red-600 group-hover:scale-110 transition-transform" />
                          </button>
                          
                          <span className="w-8 text-center font-bold text-lg text-gray-700">
                            {progress[subject.name][component.key]}
                          </span>
                          
                          <button 
                            onClick={() => updateProgress(subject.name, component.key, 1)}
                            className="w-8 h-8 bg-green-100 hover:bg-green-200 rounded-full flex items-center justify-center transition-colors duration-200 group"
                          >
                            <Plus className="h-4 w-4 text-green-600 group-hover:scale-110 transition-transform" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Component Progress Bar */}
                      <div className="bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${Math.min((progress[subject.name][component.key] / 10) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );})}
        </div>

        {/* Enhanced Statistics Footer */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Study Statistics */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Target className="h-6 w-6 mr-2 text-indigo-600" />
              Study Statistics
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">{subjects.length}</div>
                <div className="text-sm text-gray-600 mt-1">Total Subjects</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600">
                  {subjects.filter(subject => getSubjectProgress(subject.name) > 0).length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Started Subjects</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">
                  {subjects.filter(subject => getSubjectProgress(subject.name) >= 80).length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Nearly Complete</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-3xl font-bold text-orange-600">
                  {Object.values(progress).reduce((total, subject) => 
                    total + Object.values(subject).reduce((sum, val) => sum + val, 0), 0
                  )}
                </div>
                <div className="text-sm text-gray-600 mt-1">Total Sessions</div>
              </div>
            </div>
          </div>

          {/* Priority Subjects */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Award className="h-6 w-6 mr-2 text-red-600" />
              High Priority Subjects
            </h2>
            
            <div className="space-y-3">
              {subjects.filter(subject => subject.marks >= 10).map(subject => {
                const progress = getSubjectProgress(subject.name);
                const status = getSubjectStatus(subject.name);
                const StatusIcon = status.icon;
                return (
                  <div key={subject.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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

export default StudyTracker;
