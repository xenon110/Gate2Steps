"use client";

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { useAuth } from './use-auth';
import { db } from '@/lib/firebase';
import type { ProgressState, Progress } from '@/lib/types';

const initialProgress: ProgressState = {};

export function useProgress() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressState>(initialProgress);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setProgress(initialProgress);
      setIsLoaded(false);
      return;
    }

    const docRef = doc(db, 'progress', user.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setProgress(docSnap.data() as ProgressState);
      } else {
        // No existing progress, start with initial
        setProgress(initialProgress);
      }
      setIsLoaded(true);
    }, (error) => {
      console.error("Failed to load progress from Firestore", error);
      setIsLoaded(true); // Still allow app to function
    });
    
    return () => unsubscribe();
  }, [user]);

  const updateProgress = useCallback(async (
    subjectId: string,
    category: keyof Progress,
    change: 1 | -1
  ) => {
    if (!user) return;

    setProgress(prev => {
      const newProgress = JSON.parse(JSON.stringify(prev)); // Deep copy
      const currentSubjectProgress = newProgress[subjectId] || {};
      const currentValue = currentSubjectProgress[category] || 0;
      const newValue = Math.max(0, currentValue + change);

      newProgress[subjectId] = {
        ...currentSubjectProgress,
        [category]: newValue,
      };
      
      const docRef = doc(db, 'progress', user.uid);
      // Debounce this in a real app
      setDoc(docRef, newProgress, { merge: true }).catch(error => {
          console.error("Failed to save progress to Firestore", error);
      });

      return newProgress;
    });
  }, [user]);
  
  const getProgress = useCallback((subjectId: string) => {
    return progress[subjectId] || {};
  }, [progress]);

  return { progress, updateProgress, getProgress, isLoaded };
}
