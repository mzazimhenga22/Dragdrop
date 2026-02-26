'use server';
/**
 * @fileOverview A Genkit flow for refining existing React Native layouts using Gemini.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UiComponentSchema = z.object({
  type: z.string(),
  text: z.string().optional(),
  src: z.string().optional(),
  className: z.string().optional(),
  style: z.record(z.string(), z.string()).optional(),
  children: z.array(z.lazy(() => UiComponentSchema)).optional(),
});

const RefineUILayoutInputSchema = z.object({
  currentLayout: z.array(UiComponentSchema).describe('The current layout structure of the app.'),
  refinementPrompt: z.string().describe('The user\'s request for how to modify the current layout.'),
});
export type RefineUILayoutInput = z.infer<typeof RefineUILayoutInputSchema>;

const RefineUILayoutOutputSchema = z.object({
  layout: z.array(UiComponentSchema).describe('The modified mobile UI layout.'),
});
export type RefineUILayoutOutput = z.infer<typeof RefineUILayoutOutputSchema>;

const refineUILayoutPrompt = ai.definePrompt({
  name: 'refineUILayoutPrompt',
  input: {schema: RefineUILayoutInputSchema},
  output: {schema: RefineUILayoutOutputSchema},
  prompt: `You are an expert React Native developer. You are given a JSON representation of a mobile app screen and a refinement request from the user.

Your goal is to MODIFY the current layout to satisfy the request while maintaining the existing style and structure where possible.

Rules:
- Use only View, Text, Image, TouchableOpacity, ScrollView, TextInput, SafeAreaView.
- Maintain the ForgeAI Studio theme (vibrant purple #D54AF7, background #121014).
- If the user asks for a new component, add it logically.
- If the user asks for a style change (e.g., "make it more rounded"), update the 'style' objects of the relevant components.

Current Layout JSON:
{{{currentLayout}}}

User's Refinement Request:
{{{refinementPrompt}}}

Return the full updated layout as valid JSON.`
});

export async function refineUILayout(input: RefineUILayoutInput): Promise<RefineUILayoutOutput> {
  const {output} = await refineUILayoutPrompt(input);
  return output!;
}
