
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
  ChevronDown,
  FilePlus2,
  Trash2,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useProgress } from '@/hooks/use-progress';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';
import type { Subject, Planner, StudyComponent } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const TrackerPage = () => {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { 
    isLoaded, 
    planners, 
    activePlanner, 
    setActivePlannerId,
    getProgressForPlanner,
    getProgressForSubject,
    updateProgress,
    createPlanner
  } = useProgress();

  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [currentFilter, setCurrentFilter] = useState('all');
  const [isCreatePlannerOpen, setCreatePlannerOpen] = useState(false);
  const [newPlannerName, setNewPlannerName] = useState('');
  const [newPlannerSubjects, setNewPlannerSubjects] = useState<{name: string}[]>([]);
  const [newPlannerComponents, setNewPlannerComponents] = useState<{name: string}[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const getSubjectsForCurrentPlanner = (): (Subject | {id: string; name: string, marks?: number, topics: any[]})[] => {
    if (activePlanner.isDefault) {
      return gateCseSyllabus;
    }
    return activePlanner.subjects.map(s => ({...s, topics: []}));
  };
  
  const subjectsToDisplay = getSubjectsForCurrentPlanner();
  const studyComponentsForCurrentPlanner = activePlanner.studyComponents || defaultStudyComponents;

  const getSubjectProgress = (subjectId: string) => {
    let total = 0;
    const maxPossible = studyComponentsForCurrentPlanner.length * 10;
    if (maxPossible === 0) return 0;
    
    const subjectProgress = getProgressForSubject(activePlanner.id, subjectId);
    total = Object.values(subjectProgress).reduce((sum, val) => sum + (val as number), 0);

    return Math.min((total / maxPossible) * 100, 100);
  };
  
  const getTotalProgress = () => {
    let totalSum = 0;
    let totalPossible = 0;
    const plannerProgress = getProgressForPlanner(activePlanner.id);

    subjectsToDisplay.forEach(subject => {
        const subjectProgress = plannerProgress[subject.id] || {};
        totalSum += Object.values(subjectProgress).reduce((sum, val) => sum + (val as number), 0);
        totalPossible += studyComponentsForCurrentPlanner.length * 10;
    });
    return totalPossible > 0 ? Math.min((totalSum / totalPossible) * 100, 100) : 0;
  };

  const getWeightedProgress = () => {
    if (!activePlanner.isDefault) return getTotalProgress(); // No weights for custom planners

    let weightedSum = 0;
    let totalWeight = 0;
    subjectsToDisplay.forEach(subject => {
      const defaultSubject = gateCseSyllabus.find(s => s.id === subject.id);
      const marks = defaultSubject?.marks;
      if (marks && marks > 0) {
        const subjectProgress = getSubjectProgress(subject.id);
        weightedSum += subjectProgress * marks;
        totalWeight += marks;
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
        return subjectsToDisplay.filter(subject => {
          const defaultSubject = gateCseSyllabus.find(s => s.id === subject.id);
          return defaultSubject?.marks && defaultSubject.marks >= 10;
        });
      case 'incomplete':
        return subjectsToDisplay.filter(subject => getSubjectProgress(subject.id) < 100);
      case 'completed':
        return subjectsToDisplay.filter(subject => getSubjectProgress(subject.id) >= 80);
      default:
        return subjectsToDisplay;
    }
  };

  const getSubjectStatus = (subjectId: string) => {
    const progress = getSubjectProgress(subjectId);
    if (progress === 0) return { status: 'not-started', color: 'text-gray-500', icon: AlertCircle };
    if (progress < 50) return { status: 'in-progress', color: 'text-orange-500', icon: Clock };
    if (progress < 80) return { status: 'good-progress', color: 'text-blue-500', icon: TrendingUp };
    return { status: 'nearly-complete', color: 'text-green-500', icon: CheckCircle };
  };

  const handleCreatePlanner = async () => {
    if (!newPlannerName.trim() || newPlannerSubjects.length === 0 || newPlannerComponents.length === 0) {
        alert("Please provide a planner name, at least one subject, and at least one component to track.");
        return;
    }

    const newPlanner: Omit<Planner, 'id'> = {
        name: newPlannerName,
        subjects: newPlannerSubjects.map((s, i) => ({ id: `s-${Date.now()}-${i}`, name: s.name })),
        studyComponents: newPlannerComponents.map((c, i) => ({
            key: `c-${Date.now()}-${i}`,
            label: c.name,
            fullName: c.name,
            icon: '📊',
            color: 'bg-gray-50 border-gray-200',
            priority: 'Medium'
        })),
    };

    await createPlanner(newPlanner);

    // Reset form and close dialog
    setCreatePlannerOpen(false);
    setNewPlannerName('');
    setNewPlannerSubjects([]);
    setNewPlannerComponents([]);
  }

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
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-3xl font-bold text-gray-900 p-0 h-auto">
                      {activePlanner.name} <ChevronDown className="h-6 w-6 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {planners.map(planner => (
                      <DropdownMenuItem key={planner.id} onSelect={() => setActivePlannerId(planner.id)}>
                        {planner.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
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
              {activePlanner.isDefault && (
                <div className="text-center">
                  <div className="flex items-center space-x-2 mb-1">
                    <Award className="h-5 w-5 text-purple-500" />
                    <span className="text-2xl font-bold text-gray-900">{getWeightedProgress().toFixed(1)}%</span>
                  </div>
                  <p className="text-sm text-gray-500">Weighted Progress</p>
                </div>
              )}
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
            {activePlanner.isDefault && (
              <>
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
              </>
            )}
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
                All Subjects ({subjectsToDisplay.length})
              </button>
              {activePlanner.isDefault && (
                <button 
                  onClick={() => setCurrentFilter('high-priority')}
                  className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'high-priority' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  High Priority ({subjectsToDisplay.filter(s => {
                    const defaultSubject = gateCseSyllabus.find(sub => sub.id === s.id);
                    return defaultSubject?.marks && defaultSubject.marks >=10;
                  }).length})
                </button>
              )}
              <button 
                onClick={() => setCurrentFilter('incomplete')}
                className={`px-4 py-2 rounded-lg transition-colors ${currentFilter === 'incomplete' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                In Progress ({subjectsToDisplay.filter(subject => getSubjectProgress(subject.id) > 0 && getSubjectProgress(subject.id) < 80).length})
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {subjectsToDisplay.filter(subject => getSubjectProgress(subject.id) >= 80).length}
                </div>
                <div className="text-xs text-gray-500">Nearly Done</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {subjectsToDisplay.filter(subject => getSubjectProgress(subject.id) > 0).length}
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
            const defaultSubject = gateCseSyllabus.find(s => s.id === subject.id);
            const marks = defaultSubject?.marks;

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
                      {marks && marks > 0 && activePlanner.isDefault && (
                        <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                          {marks} marks
                        </span>
                      )}
                      {marks && marks >= 10 && activePlanner.isDefault && (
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
                      {studyComponentsForCurrentPlanner.map((component) => {
                          const subjectProgressData = getProgressForSubject(activePlanner.id, subject.id);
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
                                    onClick={() => updateProgress(activePlanner.id, subject.id, component.key, -1)}
                                    className="w-7 h-7 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200 group"
                                    disabled={componentProgress === 0}
                                  >
                                    <Minus className="h-3 w-3 text-red-600 group-hover:scale-110 transition-transform" />
                                  </button>
                                  
                                  <span className="w-6 text-center font-bold text-md text-gray-700">
                                    {componentProgress}
                                  </span>
                                  
                                  <button 
                                    onClick={() => updateProgress(activePlanner.id, subject.id, component.key, 1)}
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

        <div className="mt-8">
            <Button variant="outline" className="w-full bg-white" onClick={() => setCreatePlannerOpen(true)}>
                <FilePlus2 className="h-5 w-5 mr-2" />
                Create Your Own Study Planner
            </Button>
        </div>
      </div>
      
      <Dialog open={isCreatePlannerOpen} onOpenChange={setCreatePlannerOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create a New Study Planner</DialogTitle>
            <DialogDescription>
              Customize your subjects and what you want to track.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="planner-name" className="text-right">
                Planner Name
              </Label>
              <Input
                id="planner-name"
                value={newPlannerName}
                onChange={(e) => setNewPlannerName(e.target.value)}
                className="col-span-3"
              />
            </div>

            <div>
              <Label>Subjects</Label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const input = form.elements.namedItem('subject-input') as HTMLInputElement;
                  if (input.value.trim()) {
                    setNewPlannerSubjects([...newPlannerSubjects, { name: input.value.trim() }]);
                    input.value = '';
                  }
                }}
                className="flex gap-2 mt-2"
              >
                <Input name="subject-input" placeholder="Add a subject" />
                <Button type="submit">Add</Button>
              </form>
              <div className="space-y-2 mt-2 max-h-24 overflow-y-auto">
                {newPlannerSubjects.map((s, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
                    <span>{s.name}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setNewPlannerSubjects(newPlannerSubjects.filter((_, idx) => idx !== i))}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

             <div>
              <Label>Tracking Components</Label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const input = form.elements.namedItem('component-input') as HTMLInputElement;
                  if (input.value.trim()) {
                    setNewPlannerComponents([...newPlannerComponents, { name: input.value.trim() }]);
                    input.value = '';
                  }
                }}
                className="flex gap-2 mt-2"
              >
                <Input name="component-input" placeholder="e.g., Lecture, Quiz" />
                <Button type="submit">Add</Button>
              </form>
              <div className="space-y-2 mt-2 max-h-24 overflow-y-auto">
                {newPlannerComponents.map((c, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
                    <span>{c.name}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setNewPlannerComponents(newPlannerComponents.filter((_, idx) => idx !== i))}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

          </div>
          <DialogFooter>
            <Button onClick={handleCreatePlanner}>Create Planner</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TrackerPage;
