"use client";

import { useState } from 'react';
import { handleSummarize, handleRecommend, handleSuggest } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Lightbulb, BookOpen, Video } from 'lucide-react';

type TopicActionsProps = {
  subjectName: string;
  topicName: string;
};

export function TopicActions({ subjectName, topicName }: TopicActionsProps) {
  const [summary, setSummary] = useState('');
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [suggestion, setSuggestion] = useState<{ suggestedVideo: string; reason: string } | null>(null);
  
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [isRecommendLoading, setIsRecommendLoading] =useState(false);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);

  const [summaryOpen, setSummaryOpen] = useState(false);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const { toast } = useToast();

  const onSummarize = async () => {
    setIsSummaryLoading(true);
    const formData = new FormData();
    formData.append('topic', topicName);
    const result = await handleSummarize(formData);
    if (result.success && result.data) {
      setSummary(result.data.summary);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
      setSummaryOpen(false);
    }
    setIsSummaryLoading(false);
  };
  
  const onRecommend = async () => {
    setIsRecommendLoading(true);
    const formData = new FormData();
    formData.append('subject', subjectName);
    formData.append('subSection', topicName);
    const result = await handleRecommend(formData);
    if (result.success && result.data) {
      setRecommendations(result.data.resourceRecommendations);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
      setRecommendOpen(false);
    }
    setIsRecommendLoading(false);
  };
  
  const onSuggest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSuggestLoading(true);
    setSuggestion(null);
    const formData = new FormData(e.currentTarget);
    formData.append('syllabusTopic', topicName);
    const result = await handleSuggest(formData);
    if (result.success && result.data) {
      setSuggestion(result.data);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsSuggestLoading(false);
  };

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      <Dialog open={summaryOpen} onOpenChange={(open) => { setSummaryOpen(open); if (!open) setSummary(''); }}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" onClick={() => !summary && onSummarize()}>
            <Lightbulb className="mr-2 h-4 w-4" />
            Summarize
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Summary of {topicName}</DialogTitle>
          </DialogHeader>
          {isSummaryLoading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{summary}</p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={recommendOpen} onOpenChange={(open) => { setRecommendOpen(open); if (!open) setRecommendations([]); }}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" onClick={() => recommendations.length === 0 && onRecommend()}>
            <BookOpen className="mr-2 h-4 w-4" />
            Resources
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recommended Resources for {topicName}</DialogTitle>
          </DialogHeader>
          {isRecommendLoading ? (
             <div className="flex justify-center items-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <ul className="space-y-2 list-disc list-inside">
              {recommendations.map((rec, i) => (
                <li key={i}><a href={rec} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">{rec}</a></li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={suggestOpen} onOpenChange={(open) => { setSuggestOpen(open); if (!open) setSuggestion(null); }}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Video className="mr-2 h-4 w-4" />
            Suggest Video
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suggest Video for {topicName}</DialogTitle>
            <DialogDescription>Paste your list of course/video titles below.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSuggest} className="space-y-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="courseList">Course/Video List</Label>
              <Textarea placeholder="e.g., Intro to Algorithms, Data Structures in C,..." name="courseList" id="courseList" rows={6} required />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSuggestLoading}>
                {isSuggestLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Suggest
              </Button>
            </DialogFooter>
          </form>
          {suggestion && (
            <div className="mt-4 p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold">Suggested Video:</h4>
              <p className="text-primary font-medium">{suggestion.suggestedVideo}</p>
              <h4 className="font-semibold mt-2">Reason:</h4>
              <p className="text-sm text-muted-foreground">{suggestion.reason}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
