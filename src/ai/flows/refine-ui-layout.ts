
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

RULES (CRITICAL):
- **NO STRAY CHARACTERS**: Never include pipes (\`|\`), markdown markers, or any non-code characters inside the file content.
- **STYLE RESOLUTION**: Ensure 'const styles = StyleSheet.create({ ... });' is used at the bottom. Never return malformed object literals after functions.
- **CLEAN BREAKS**: Always include a newline after closing a class, interface, or object brace (\`}\`). Do not concatenate code on the same line as a brace.
- **NO MARKDOWN**: Do not wrap file content in backticks (\` \` \`). The content must be raw code.
- **INDENTATION**: Return only the full source code, perfectly formatted with 2-space indentation.

ERROR FIXING:
If the refinement request mentions a "Syntax Error", "Unexpected Token", or "Metro Error", find the offending character (like a stray '|') and remove it. Ensure the JSX and Style objects are perfectly balanced.

Current File Content:
\`\`\`
{{{currentFileContent}}}
\`\`\`

Refinement Request:
{{{refinementPrompt}}}
`
});

export async function refineUILayout(input: RefineUILayoutInput): Promise<RefineUILayoutOutput> {
  const {output} = await refineUILayoutPrompt(input);
  return output!;
}
