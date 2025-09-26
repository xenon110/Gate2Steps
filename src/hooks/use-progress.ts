"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ProgressState } from '@/lib/types';

const PROGRESS_STORAGE_KEY = 'gateCseProgress';

const initialProgress: ProgressState = {};

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(initialProgress);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedProgress = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
    } catch (error) {
      console.error("Failed to load progress from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
      } catch (error) {
        console.error("Failed to save progress to localStorage", error);
      }
    }
  }, [progress, isLoaded]);

  const updateProgress = useCallback((
    topicId: string,
    category: keyof import('@/lib/types').Progress,
    change: 1 | -1
  ) => {
    setProgress(prev => {
      const newProgress = { ...prev };
      const currentTopicProgress = newProgress[topicId] || {};
      const currentValue = currentTopicProgress[category] || 0;
      const newValue = Math.max(0, currentValue + change);

      newProgress[topicId] = {
        ...currentTopicProgress,
        [category]: newValue,
      };

      return newProgress;
    });
  }, []);
  
  const getProgress = useCallback((topicId: string) => {
    return progress[topicId] || {};
  }, [progress]);

  return { progress, updateProgress, getProgress, isLoaded };
}
