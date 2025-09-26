
'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useProgress } from '@/hooks/use-progress';
import { gateCseSyllabus, defaultStudyComponents } from '@/lib/syllabus';
import './styles.css';

const SubjectDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  const { isLoaded, getProgressForSubject, updateProgress } = useProgress();

  const subjectId = Array.isArray(params.subjectId)
    ? params.subjectId[0]
    : params.subjectId;
  const subject = useMemo(() => gateCseSyllabus.find((s) => s.id === subjectId), [subjectId]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    // This effect is for entry animations.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, { threshold: 0.1 });

    const items = document.querySelectorAll('.status-item');
    items.forEach(item => observer.observe(item));

    return () => items.forEach(item => observer.unobserve(item));
  }, [subject, isLoaded]); // Rerun when subject or loaded status changes

  const handleUpdateProgress = (componentKey: string, change: 1 | -1) => {
      if (subject) {
          const currentProgress = getProgressForSubject('gate-cse-tracker', subject.id)[componentKey] as number || 0;
          if (change === 1 && currentProgress >= 10) return;
          if (change === -1 && currentProgress <= 0) return;
          updateProgress('gate-cse-tracker', subject.id, componentKey, change);
      }
  };

  if (authLoading || !isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary" />
          <span>Loading subject details...</span>
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="page-container">
          <main className="main-content flex flex-col items-center justify-center text-center h-full">
              <p className="text-xl mb-4">Subject not found.</p>
              <Link href="/tracker" passHref>
                  <button className="back-btn !text-black">
                      <ArrowLeft className="h-5 w-5 mr-2" /> Go Back
                  </button>
              </Link>
          </main>
      </div>
    );
  }

  const subjectProgress = getProgressForSubject('gate-cse-tracker', subject.id);
  const iconClasses = ['pyq-icon', 'dpp-icon', 'test-icon', 'revision-icon', 'notes-icon'];

  return (
    <div className="page-container">
      <header className="header">
        <div className="header-top">
          <button className="back-btn" onClick={() => router.push('/tracker')}>
            <ArrowLeft size={20}/>
          </button>
          {subject.marks && (
            <div className="marks-info">
              <span className="marks-number">{subject.marks} Marks</span>
              <div className="marks-label">GATE Weightage</div>
            </div>
          )}
        </div>
        <div className="header-content">
          <h1 className="subject-title">{subject.name}</h1>
          <p className="subject-subtitle">
            Track your progress for this subject
          </p>
        </div>
      </header>

      <main className="main-content">
        <h2 className="section-title">Your status for {subject.name}</h2>
        <div className="status-grid">
            {defaultStudyComponents.map((component, index) => {
                const componentProgress = (subjectProgress[component.key] as number) || 0;
                return (
                    <div key={component.key} className="status-item" style={{animationDelay: `${0.2 + index * 0.1}s`}}>
                        <div className="status-left">
                            <div className={`status-icon ${iconClasses[index % iconClasses.length]}`}>
                                {component.icon}
                            </div>
                            <div className="status-info">
                                <div className="status-title">{component.label}</div>
                                <div className="status-subtitle">{component.fullName}</div>
                            </div>
                        </div>
                        <div className="status-right">
                            <button
                                className="control-btn subtract-btn"
                                onClick={() => handleUpdateProgress(component.key, -1)}
                                disabled={componentProgress === 0}
                            >
                                −
                            </button>
                            <div className="status-count">{componentProgress}</div>
                            <button
                                className="control-btn add-btn"
                                onClick={() => handleUpdateProgress(component.key, 1)}
                                disabled={componentProgress >= 10}
                            >
                                +
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
      </main>
    </div>
  );
};

export default SubjectDetailPage;
