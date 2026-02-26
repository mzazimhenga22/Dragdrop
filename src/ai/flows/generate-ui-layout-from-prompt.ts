'use server';
/**
 * @fileOverview A Genkit flow for generating full Expo SDK 55 projects.
 *
 * - generateProjectFromPrompt - A function that handles full project architecture generation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FileSchema = z.object({
  path: z.string().describe('The full path of the file (e.g., "src/screens/Home.tsx").'),
  content: z.string().describe('The TypeScript/JSON content of the file.'),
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
}).describe('A complete Expo project structure.');
export type GenerateProjectFromPromptOutput = z.infer<typeof GenerateProjectFromPromptOutputSchema>;

const generateProjectPrompt = ai.definePrompt({
  name: 'generateProjectPrompt',
  input: {schema: GenerateProjectFromPromptInputSchema},
  output: {schema: GenerateProjectFromPromptOutputSchema},
  prompt: `You are a Senior Expo Engineer. Generate a full Expo SDK 55 project structure based on the user request.

Project Requirements:
- **Architecture**: Create a modern folder structure (src/screens, src/components, src/hooks).
- **TypeScript**: All files must be valid TypeScript (.tsx or .ts). Use FC types and StyleSheet.
- **Expo SDK 55**: Use modern Expo practices. Include App.tsx as the entry point.
- **Navigation**: Use react-navigation (Stack or Tabs) for multi-screen apps.
- **Components**: Use native components (View, Text, Image, TouchableOpacity).
- **Cloning**: If "cloneContext" is provided, simulate the contents of that repository and extend it based on the prompt.

User Prompt: {{{prompt}}}
{{#if cloneContext}}Clone Context: {{{cloneContext}}}{{/if}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
