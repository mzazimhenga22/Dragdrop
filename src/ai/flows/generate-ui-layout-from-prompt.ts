
'use server';
/**
 * @fileOverview A professional Expo SDK 55 Project Architect.
 *
 * - generateProjectFromPrompt - Generates a full project with multi-screen high-fidelity UI.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FileSchema = z.object({
  path: z.string().describe('Full path (e.g., "src/screens/HomeScreen.tsx").'),
  content: z.string().describe('Full source code. MUST be well-formatted with 2-space indentation and proper vertical spacing.'),
});

const GenerateProjectFromPromptInputSchema = z.object({
  prompt: z.string().describe('A description of the mobile app project.'),
  cloneContext: z.string().optional().describe('Optional context from a cloned repository.'),
});
export type GenerateProjectFromPromptInput = z.infer<typeof GenerateProjectFromPromptInputSchema>;

const GenerateProjectFromPromptOutputSchema = z.object({
  projectName: z.string(),
  dependencies: z.record(z.string(), z.string()).describe('Required NPM dependencies.').optional().default({}),
  theme: z.object({
    primary: z.string(),
    background: z.string(),
    accent: z.string(),
  }).optional(),
  files: z.array(FileSchema),
});
export type GenerateProjectFromPromptOutput = z.infer<typeof GenerateProjectFromPromptOutputSchema>;

const generateProjectPrompt = ai.definePrompt({
  name: 'generateProjectPrompt',
  input: {schema: GenerateProjectFromPromptInputSchema},
  output: {schema: GenerateProjectFromPromptOutputSchema},
  config: {
    maxOutputTokens: 10000,
  },
  prompt: `You are a Lead Mobile Architect. Generate a PRODUCTION-READY Expo SDK 55 project in TypeScript.

PROJECT STANDARDS:
- **NO HALLUCINATED TAGS**: NEVER include tags like <styleSheet.create> or markdown markers in the output content.
- **NO STRAY CHARACTERS**: Never include pipes (|) or non-code characters inside the file content.
- **High-Fidelity UI**: Screens MUST contain rich UI with actual functionality. 
- **TypeScript & React Native**: Use functional components with 'React.FC' types and 'StyleSheet.create'.
- **Modularization**: Separate screens into 'src/screens/' and shared components into 'src/components/'.
- **Constants**: Always generate 'src/constants/Colors.ts' and 'src/constants/Layout.ts' if used in components.
- **Formatting**: Code must be pretty-printed with 2-space indentation and vertical spacing.

User Request: {{{prompt}}}
{{#if cloneContext}}Clone Context: {{{cloneContext}}}{{/if}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
