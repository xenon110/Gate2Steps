'use server';

/**
 * @fileOverview AI agent that recommends external learning resources based on the selected subject and sub-section.
 *
 * - resourceRecommendation - A function that recommends external learning resources.
 * - ResourceRecommendationInput - The input type for the resourceRecommendation function.
 * - ResourceRecommendationOutput - The return type for the resourceRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResourceRecommendationInputSchema = z.object({
  subject: z.string().describe('The subject of the syllabus.'),
  subSection: z.string().describe('The specific sub-section within the subject.'),
});
export type ResourceRecommendationInput = z.infer<typeof ResourceRecommendationInputSchema>;

const ResourceRecommendationOutputSchema = z.object({
  resourceRecommendations: z
    .array(z.string())
    .describe('A list of recommended external learning resources (videos, articles, tutorials).'),
});
export type ResourceRecommendationOutput = z.infer<typeof ResourceRecommendationOutputSchema>;

export async function resourceRecommendation(input: ResourceRecommendationInput): Promise<ResourceRecommendationOutput> {
  return resourceRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'resourceRecommendationPrompt',
  input: {schema: ResourceRecommendationInputSchema},
  output: {schema: ResourceRecommendationOutputSchema},
  prompt: `You are an AI assistant designed to recommend external learning resources for GATE CSE preparation.

  Based on the subject and sub-section provided, suggest relevant learning resources such as videos, articles, and tutorials.

  Subject: {{{subject}}}
  Sub-section: {{{subSection}}}

  Please provide a list of resources that would be helpful for understanding the topic.
  The resources should be a list of strings, each string representing a URL.
  `,
});

const resourceRecommendationFlow = ai.defineFlow(
  {
    name: 'resourceRecommendationFlow',
    inputSchema: ResourceRecommendationInputSchema,
    outputSchema: ResourceRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
