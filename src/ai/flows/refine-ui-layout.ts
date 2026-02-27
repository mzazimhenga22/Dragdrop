
'use server';
/**
 * @fileOverview A Genkit flow for refining React Native Expo layouts and native modules.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineUILayoutInputSchema = z.object({
  currentFileContent: z.string().describe('The current content of the active file.'),
  refinementPrompt: z.string().describe('The refinement request.'),
});
export type RefineUILayoutInput = z.infer<typeof RefineUILayoutInputSchema>;

const RefineUILayoutOutputSchema = z.object({
  updatedContent: z.string().describe('The full updated source code for the file. MUST be well-formatted with 2-space indentation.'),
});
export type RefineUILayoutOutput = z.infer<typeof RefineUILayoutOutputSchema>;

const refineUILayoutPrompt = ai.definePrompt({
  name: 'refineUILayoutPrompt',
  input: {schema: RefineUILayoutInputSchema},
  output: {schema: RefineUILayoutOutputSchema},
  prompt: `You are an expert React Native developer. Modify the provided source code based on the refinement request.

CRITICAL SYNTAX RULES:
1. **NO HALLUCINATED TAGS**: If the current code contains <styleSheet.create> or </styleSheet.create>, REMOVE THEM IMMEDIATELY.
2. **NO STRAY CHARACTERS**: Remove any pipes (|), backticks, or non-code artifacts.
3. **StyleSheet.create**: Ensure 'const styles = StyleSheet.create({ ... });' is correctly structured at the bottom.
4. **Imports**: Ensure all referenced constants (Colors, Layout, etc.) are imported. If they don't exist in the project, define them inline or create them.
5. **INDENTATION**: Return only the full source code, perfectly formatted with 2-space indentation.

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
