'use server';
/**
 * @fileOverview A Genkit flow for refining React Native Expo layouts.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UiComponentSchema = z.object({
  type: z.string(),
  text: z.string().optional(),
  src: z.string().optional(),
  style: z.record(z.string(), z.any()).optional(),
  children: z.array(z.lazy(() => UiComponentSchema)).optional(),
});

const RefineUILayoutInputSchema = z.object({
  currentLayout: z.array(UiComponentSchema).describe('Current layout.'),
  refinementPrompt: z.string().describe('The refinement request.'),
});
export type RefineUILayoutInput = z.infer<typeof RefineUILayoutInputSchema>;

const RefineUILayoutOutputSchema = z.object({
  layout: z.array(UiComponentSchema).describe('The updated layout.'),
});
export type RefineUILayoutOutput = z.infer<typeof RefineUILayoutOutputSchema>;

const refineUILayoutPrompt = ai.definePrompt({
  name: 'refineUILayoutPrompt',
  input: {schema: RefineUILayoutInputSchema},
  output: {schema: RefineUILayoutOutputSchema},
  prompt: `You are an expert React Native developer. Modify the provided JSON layout based on the refinement request.

Rules:
- Keep existing structure where possible.
- Support "Camera" and "Video" components.
- Maintain consistency with Forge Mobile theme (#D54AF7 primary, #121014 background).
- Return the full updated layout.

Current Layout:
{{{currentLayout}}}

Refinement Request:
{{{refinementPrompt}}}
`
});

export async function refineUILayout(input: RefineUILayoutInput): Promise<RefineUILayoutOutput> {
  const {output} = await refineUILayoutPrompt(input);
  return output!;
}
