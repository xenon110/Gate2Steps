'use server';

/**
 * @fileOverview An AI agent that generates summaries of syllabus topics.
 *
 * - summarizeSyllabusTopic - A function that summarizes a given syllabus topic.
 * - SummarizeSyllabusTopicInput - The input type for the summarizeSyllabusTopic function.
 * - SummarizeSyllabusTopicOutput - The return type for the summarizeSyllabusTopic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeSyllabusTopicInputSchema = z.object({
  topic: z
    .string()
    .describe('The syllabus topic to summarize, for example "Regular Expressions".'),
});
export type SummarizeSyllabusTopicInput = z.infer<
  typeof SummarizeSyllabusTopicInputSchema
>;

const SummarizeSyllabusTopicOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the syllabus topic.'),
});
export type SummarizeSyllabusTopicOutput = z.infer<
  typeof SummarizeSyllabusTopicOutputSchema
>;

export async function summarizeSyllabusTopic(
  input: SummarizeSyllabusTopicInput
): Promise<SummarizeSyllabusTopicOutput> {
  return summarizeSyllabusTopicFlow(input);
}

const summarizeSyllabusTopicPrompt = ai.definePrompt({
  name: 'summarizeSyllabusTopicPrompt',
  input: {schema: SummarizeSyllabusTopicInputSchema},
  output: {schema: SummarizeSyllabusTopicOutputSchema},
  prompt: `You are an expert in GATE CSE syllabus.

  Summarize the following syllabus topic in a concise and easy-to-understand manner.

  Topic: {{{topic}}}`,
});

const summarizeSyllabusTopicFlow = ai.defineFlow(
  {
    name: 'summarizeSyllabusTopicFlow',
    inputSchema: SummarizeSyllabusTopicInputSchema,
    outputSchema: SummarizeSyllabusTopicOutputSchema,
  },
  async input => {
    const {output} = await summarizeSyllabusTopicPrompt(input);
    return output!;
  }
);
