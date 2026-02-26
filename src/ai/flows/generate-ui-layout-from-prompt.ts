'use server';
/**
 * @fileOverview A Genkit flow for generating full Expo SDK 55 projects.
 *
 * - generateProjectFromPrompt - A function that handles full project architecture generation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const maxDuration = 60; // Increase timeout for complex project generation

const FileSchema = z.object({
  path: z.string().describe('Full path (e.g., "src/screens/Home.tsx").'),
  content: z.string().describe('TypeScript/JSON content.'),
});

const GenerateProjectFromPromptInputSchema = z.object({
  prompt: z.string().describe('A prompt describing the mobile app project.'),
  cloneContext: z.string().optional().describe('Optional context if cloning a repo.'),
});
export type GenerateProjectFromPromptInput = z.infer<typeof GenerateProjectFromPromptInputSchema>;

const GenerateProjectFromPromptOutputSchema = z.object({
  projectName: z.string(),
  files: z.array(FileSchema),
  dependencies: z.record(z.string(), z.string()).describe('Npm dependencies required.'),
  theme: z.object({
    primary: z.string(),
    background: z.string(),
    accent: z.string(),
  }),
}).describe('A flat Expo project structure.');
export type GenerateProjectFromPromptOutput = z.infer<typeof GenerateProjectFromPromptOutputSchema>;

const generateProjectPrompt = ai.definePrompt({
  name: 'generateProjectPrompt',
  input: {schema: GenerateProjectFromPromptInputSchema},
  output: {schema: GenerateProjectFromPromptOutputSchema},
  prompt: `You are a Senior Expo Engineer. Generate a full Expo SDK 55 project structure.

Project Requirements:
- **Architecture**: Flat folder structure (src/screens/Home.tsx, src/components/Header.tsx).
- **TypeScript**: Valid .tsx or .ts files. Use FC types and StyleSheet.
- **Expo SDK 55**: Include a main entry screen.
- **Components**: Use native components (View, Text, Image, TouchableOpacity).

User Prompt: {{{prompt}}}
{{#if cloneContext}}Clone Context: {{{cloneContext}}}{{/if}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
