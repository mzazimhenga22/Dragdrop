'use server';
/**
 * @fileOverview A Genkit flow for refining React Native Expo layouts.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const maxDuration = 60;

const RefineUILayoutInputSchema = z.object({
  currentFileContent: z.string().describe('The current content of the active file.'),
  refinementPrompt: z.string().describe('The refinement request.'),
});
export type RefineUILayoutInput = z.infer<typeof RefineUILayoutInputSchema>;

const RefineUILayoutOutputSchema = z.object({
  updatedContent: z.string().describe('The full updated TypeScript code for the file.'),
});
export type RefineUILayoutOutput = z.infer<typeof RefineUILayoutOutputSchema>;

const refineUILayoutPrompt = ai.definePrompt({
  name: 'refineUILayoutPrompt',
  input: {schema: RefineUILayoutInputSchema},
  output: {schema: RefineUILayoutOutputSchema},
  prompt: `You are an expert React Native developer. Modify the provided TypeScript code based on the refinement request.

Rules:
- Keep existing code where possible.
- Update styles using StyleSheet.create.
- Add or modify components like Camera, Video, or Blur if requested.
- If the request is to "add" a component, find a logical place in the JSX and insert it.
- Return the full updated code.

Current File Content:
{{{currentFileContent}}}

Refinement Request:
{{{refinementPrompt}}}
`
});

export async function refineUILayout(input: RefineUILayoutInput): Promise<RefineUILayoutOutput> {
  const {output} = await refineUILayoutPrompt(input);
  return output!;
}
