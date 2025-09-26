
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  doc,
  onSnapshot,
  setDoc,
  collection,
} from 'firebase/firestore';
import { useAuth } from './use-auth';
import { db } from '@/lib/firebase';
import type { ProgressState, Planner } from '@/lib/types';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';

const defaultPlanner: Planner = {
  id: 'gate-cse-tracker',
  name: 'GATE CSE Tracker',
  subjects: gateCseSyllabus.map(s => ({ id: s.id, name: s.name })),
  studyComponents: defaultStudyComponents,
  isDefault: true,
};

export function useProgress() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressState>({});
  const [planners, setPlanners] = useState<Planner[]>([defaultPlanner]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activePlannerId, setActivePlannerId] = useState<string>(defaultPlanner.id);

  const activePlanner = planners.find(p => p.id === activePlannerId) || defaultPlanner;

  // Fetch and listen for planners
  useEffect(() => {
    if (!user) {
      setPlanners([defaultPlanner]);
      setActivePlannerId(defaultPlanner.id);
      setIsLoaded(false);
      return;
    }

    const plannersColRef = collection(db, 'users', user.uid, 'planners');
    const unsubscribe = onSnapshot(plannersColRef, (snapshot) => {
      const userPlanners = snapshot.docs.map(doc => doc.data() as Planner);
      const allPlanners = [defaultPlanner, ...userPlanners];
      setPlanners(allPlanners);
      if (!allPlanners.some(p => p.id === activePlannerId)) {
        setActivePlannerId(defaultPlanner.id);
      }
    }, (error) => {
      console.error("Failed to load planners from Firestore", error);
      setPlanners([defaultPlanner]);
    });
    
    return () => unsubscribe();
  }, [user, activePlannerId]);

  // Fetch and listen for progress
  useEffect(() => {
    if (!user) {
      setProgress({});
      setIsLoaded(false);
      return;
    }

    setIsLoaded(false);
    const progressDocRef = doc(db, 'progress', user.uid);
    const unsubscribe = onSnapshot(progressDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setProgress(docSnap.data() as ProgressState);
      } else {
        setProgress({});
      }
      setIsLoaded(true);
    }, (error) => {
      console.error("Failed to load progress from Firestore", error);
      setIsLoaded(true); 
    });

    return () => unsubscribe();
  }, [user]);

  const updateProgress = useCallback(
    async (plannerId: string, subjectId: string, category: string, change: 1 | -1) => {
      if (!user) return;

      const docRef = doc(db, 'progress', user.uid);

      setProgress(prev => {
        const newProgress = JSON.parse(JSON.stringify(prev));
        
        const plannerProgress = newProgress[plannerId] || {};
        const subjectProgress = plannerProgress[subjectId] || {};
        const currentValue = subjectProgress[category] || 0;
        const newValue = Math.max(0, currentValue + change);

        if (!newProgress[plannerId]) newProgress[plannerId] = {};
        if (!newProgress[plannerId][subjectId]) newProgress[plannerId][subjectId] = {};
        
        newProgress[plannerId][subjectId][category] = newValue;
        
        // Asynchronously update Firestore without blocking the UI
        setDoc(docRef, newProgress, { merge: true }).catch(error => {
          console.error("Failed to save progress to Firestore", error);
          // Optionally, handle the error, e.g., show a toast notification
        });

        return newProgress;
      });
    },
    [user]
  );

  const getProgressForPlanner = useCallback((plannerId: string) => {
      return progress[plannerId] || {};
  }, [progress]);

  const getProgressForSubject = useCallback((plannerId: string, subjectId: string) => {
    return progress[plannerId]?.[subjectId] || {};
  }, [progress]);

  const createPlanner = useCallback(async (newPlanner: Omit<Planner, 'id'>) => {
    if (!user) return;
    
    const plannerId = `custom-${Date.now()}`;
    const plannerWithId: Planner = { ...newPlanner, id: plannerId };
    
    const plannerDocRef = doc(db, 'users', user.uid, 'planners', plannerId);
    await setDoc(plannerDocRef, plannerWithId);

    setActivePlannerId(plannerId);
  }, [user]);

  return {
    progress,
    updateProgress,
    getProgressForPlanner,
    getProgressForSubject,
    isLoaded,
    planners,
    activePlanner,
    setActivePlannerId,
    createPlanner
  };
}
