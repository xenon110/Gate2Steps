'use server';

/**
 * @fileOverview AI flow for suggesting the most relevant video from a course list
 * to a selected part of the GATE syllabus.
 *
 * - suggestVideo - A function that suggests a relevant video.
 * - ContentSuggestionInput - The input type for the suggestVideo function.
 * - ContentSuggestionOutput - The return type for the suggestVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContentSuggestionInputSchema = z.object({
  syllabusTopic: z.string().describe('The specific topic from the GATE syllabus.'),
  courseList: z.string().describe('A list of available courses or video titles.'),
});
export type ContentSuggestionInput = z.infer<typeof ContentSuggestionInputSchema>;

const ContentSuggestionOutputSchema = z.object({
  suggestedVideo: z.string().describe('The most relevant video title from the course list.'),
  reason: z.string().describe('Explanation of why this video is the most relevant.'),
});
export type ContentSuggestionOutput = z.infer<typeof ContentSuggestionOutputSchema>;

export async function suggestVideo(input: ContentSuggestionInput): Promise<ContentSuggestionOutput> {
  return suggestVideoFlow(input);
}

const suggestVideoPrompt = ai.definePrompt({
  name: 'suggestVideoPrompt',
  input: {schema: ContentSuggestionInputSchema},
  output: {schema: ContentSuggestionOutputSchema},
  prompt: `Given the following GATE syllabus topic: {{{syllabusTopic}}}, and a list of courses/video titles: {{{courseList}}}, determine the single most relevant video to the syllabus topic. Explain your reasoning. Return the video and reason in the output schema format.`,
});

const suggestVideoFlow = ai.defineFlow(
  {
    name: 'suggestVideoFlow',
    inputSchema: ContentSuggestionInputSchema,
    outputSchema: ContentSuggestionOutputSchema,
  },
  async input => {
    const {output} = await suggestVideoPrompt(input);
    return output!;
  }
);
