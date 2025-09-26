'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { useAuth } from './use-auth';
import { db } from '@/lib/firebase';
import type { ProgressState } from '@/lib/types';
import { gateCseSyllabus } from '@/lib/syllabus';

export function useProgress() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressState>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setProgress({});
      setIsLoaded(false); // Reset loaded state on logout
      return;
    }

    setIsLoaded(false); // Set loading state to false initially
    const docRef = doc(db, 'progress', user.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const remoteProgress = docSnap.data() as ProgressState;

        // Initialize missing progress data
        const newProgress = JSON.parse(JSON.stringify(remoteProgress)) || {};
        if (!newProgress['gate-cse-tracker']) {
            newProgress['gate-cse-tracker'] = {};
        }

        gateCseSyllabus.forEach(subject => {
            subject.topics.forEach(topic => {
                if (!newProgress['gate-cse-tracker'][topic.id]) {
                    newProgress['gate-cse-tracker'][topic.id] = {};
                }
            });
        });
        setProgress(newProgress);
        
      } else {
        const initialProgress: ProgressState = { 'gate-cse-tracker': {} };
        gateCseSyllabus.forEach(subject => {
            subject.topics.forEach(topic => {
                initialProgress['gate-cse-tracker'][topic.id] = {};
            })
        });
        setProgress(initialProgress);
      }
      setIsLoaded(true); // Set loaded to true after data is fetched
    }, (error) => {
      console.error("Failed to load progress from Firestore", error);
      setIsLoaded(true); // Also set loaded to true on error to not block UI
    });

    return () => unsubscribe();
  }, [user]);

  const updateProgress = useCallback(
    async (plannerId: string, itemId: string, category: string, change: 1 | -1) => {
      if (!user) return;

      const docRef = doc(db, 'progress', user.uid);

      // Create a deep copy of the progress state to avoid direct mutation
      const newProgress = JSON.parse(JSON.stringify(progress));

      // Ensure planner and item keys exist
      if (!newProgress[plannerId]) {
        newProgress[plannerId] = {};
      }
      if (!newProgress[plannerId][itemId]) {
        newProgress[plannerId][itemId] = {};
      }

      const currentValue = newProgress[plannerId][itemId][category] || 0;
      let newValue = currentValue + change;
      
      newValue = Math.max(0, newValue); // Ensure progress doesn't go below 0
      newValue = Math.min(10, newValue); // Ensure progress doesn't go above 10
      
      newProgress[plannerId][itemId][category] = newValue;
      
      // Update the local state immediately for a responsive UI
      setProgress(newProgress);
      
      // Asynchronously update Firestore
      try {
        await setDoc(docRef, newProgress, { merge: true });
      } catch (error) {
        console.error("Failed to save progress to Firestore", error);
        // Optionally revert state or show an error to the user
      }
    },
    [user, progress]
  );
  
  const getProgressForPlanner = useCallback((plannerId: string) => {
      return progress[plannerId] || {};
  }, [progress]);

  const getProgressForSubject = useCallback((plannerId: string, subjectId: string) => {
    return progress[plannerId]?.[subjectId] || {};
  }, [progress]);


  return {
    progress,
    updateProgress,
    isLoaded,
    getProgressForPlanner,
    getProgressForSubject,
  };
}

    