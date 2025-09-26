"use client";

import { gateCseSyllabus } from '@/lib/syllabus';
import type { Progress } from '@/lib/types';
import { useProgress } from '@/hooks/use-progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, MinusCircle } from 'lucide-react';
import { TopicActions } from './topic-actions';
import { Skeleton } from './ui/skeleton';

const progressCategories: { key: keyof Progress; label: string }[] = [
  { key: 'pyq', label: 'PYQ' },
  { key: 'dpp', label: 'DPP' },
  { key: 'excelTest', label: 'Excel Test' },
  { key: 'pwTest', label: 'PW Test' },
  { key: 'sRevision', label: 'S.Revision' },
  { key: 'nRevision', label: 'N.Revision' },
];

export function SyllabusDisplay() {
  const { updateProgress, getProgress, isLoaded } = useProgress();

  return (
    <div className="container py-8">
      <Accordion type="multiple" className="w-full space-y-4">
        {gateCseSyllabus.map(subject => (
          <AccordionItem value={subject.id} key={subject.id} className="border-none">
            <AccordionTrigger className="bg-card text-card-foreground rounded-lg px-6 text-xl font-headline font-bold hover:no-underline hover:bg-secondary transition-colors shadow">
              {subject.name}
            </AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              {subject.topics.map(topic => {
                const topicProgress = getProgress(topic.id);
                return (
                  <Card key={topic.id} className="overflow-hidden transition-shadow hover:shadow-md">
                    <CardHeader>
                      <CardTitle className="font-headline text-lg">{topic.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
                        {isLoaded ? progressCategories.map(cat => (
                          <div key={cat.key} className="flex flex-col items-center space-y-2">
                            <span className="font-medium text-muted-foreground text-sm">{cat.label}</span>
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:bg-accent/20 hover:text-accent-foreground" onClick={() => updateProgress(topic.id, cat.key, -1)}>
                                <MinusCircle className="h-5 w-5" />
                              </Button>
                              <span className="text-lg font-bold w-6 text-center">{topicProgress[cat.key] || 0}</span>
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:bg-accent/20 hover:text-accent-foreground" onClick={() => updateProgress(topic.id, cat.key, 1)}>
                                <PlusCircle className="h-5 w-5" />
                              </Button>
                            </div>
                          </div>
                        )) : (
                           Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="flex flex-col items-center space-y-2">
                              <Skeleton className="h-5 w-20" />
                              <div className="flex items-center space-x-2">
                                <Skeleton className="h-7 w-7 rounded-full" />
                                <Skeleton className="h-7 w-6" />
                                <Skeleton className="h-7 w-7 rounded-full" />
                              </div>
                            </div>
                           ))
                        )}
                      </div>
                      <TopicActions subjectName={subject.name} topicName={topic.name} />
                    </CardContent>
                  </Card>
                );
              })}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
