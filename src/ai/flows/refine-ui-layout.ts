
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
  prompt: `You are an expert React Native and Native Module developer. Modify the provided source code based on the refinement request.

Rules:
- **IMPORTANT**: Return only the full source code, perfectly formatted with standard line breaks and 2-space indentation. Do NOT return single-line code.
- **FORMATTING & SYNTAX (CRITICAL)**:
  - **NO STRAY CHARACTERS**: Never include pipes (\`|\`), markdown markers, or any non-code characters inside the file content.
  - **CLEAN BREAKS**: Always include a newline after closing a class, interface, or object brace (\`}\`). Do not concatenate code on the same line as a brace.
  - **NO MARKDOWN**: Do not wrap file content in backticks (\` \` \`). The content must be raw code.
- Keep existing logic and imports where possible.
- If editing TypeScript (.tsx), update styles using StyleSheet.create and ensure correct typing.
- If editing Kotlin (.kt) or Swift (.swift), maintain proper Expo Module syntax.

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

