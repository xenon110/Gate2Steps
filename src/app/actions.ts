'use server';

import { summarizeSyllabusTopic } from '@/ai/flows/syllabus-summarization';
import { resourceRecommendation } from '@/ai/flows/resource-recommendation';
import { suggestVideo } from '@/ai/flows/content-suggestion';
import { z } from 'zod';

const summarizeSchema = z.object({
  topic: z.string(),
});
export async function handleSummarize(formData: FormData) {
  try {
    const { topic } = summarizeSchema.parse({
      topic: formData.get('topic'),
    });
    const result = await summarizeSyllabusTopic({ topic });
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}

const recommendSchema = z.object({
  subject: z.string(),
  subSection: z.string(),
});
export async function handleRecommend(formData: FormData) {
  try {
    const { subject, subSection } = recommendSchema.parse({
      subject: formData.get('subject'),
      subSection: formData.get('subSection'),
    });
    const result = await resourceRecommendation({ subject, subSection });
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}

const suggestSchema = z.object({
    syllabusTopic: z.string(),
    courseList: z.string(),
});
export async function handleSuggest(formData: FormData) {
    try {
        const { syllabusTopic, courseList } = suggestSchema.parse({
            syllabusTopic: formData.get('syllabusTopic'),
            courseList: formData.get('courseList'),
        });
        if (!courseList.trim()) {
            return { success: false, error: "Course list cannot be empty." };
        }
        const result = await suggestVideo({ syllabusTopic, courseList });
        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred." };
    }
}
