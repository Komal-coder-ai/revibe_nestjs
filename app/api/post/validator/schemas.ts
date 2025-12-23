// For poll voting
export const votePollSchema = z.object({
  postId: z.string().min(1),
  userId: z.string().min(1),
  optionIndex: z.number().min(0)
});
import { z } from 'zod';

export const createPostSchema = z.object({
  userId: z.string().min(1),
  type: z.enum(['image', 'video', 'text', 'carousel', 'poll', 'quiz']),
  media: z.array(z.object({
    url: z.string().url(),
    type: z.enum(['image', 'video'])
  })).optional(),
  text: z.string().optional(),
  caption: z.string().optional(),
  location: z.string().optional(),
  hashtags: z.array(z.string()).optional(),
  taggedUsers: z.array(z.string()).optional(),
  // For poll/quiz
  options: z.array(z.object({
    text: z.string(),
    isCorrect: z.boolean().optional() // Only for quiz
  })).optional(),
  correctOption: z.number().optional() // Only for quiz
});

export const updatePostSchema = z.object({
  postId: z.string().min(1),
  text: z.string().optional(),
  caption: z.string().optional(),
  location: z.string().optional(),
  hashtags: z.array(z.string()).optional(),
  taggedUsers: z.array(z.string()).optional(),
  media: z.array(z.object({
    url: z.string().url(),
    type: z.enum(['image', 'video'])
  })).optional(),
  options: z.array(z.object({
    text: z.string(),
    isCorrect: z.boolean().optional()
  })).optional(),
  correctOption: z.number().optional()
});
