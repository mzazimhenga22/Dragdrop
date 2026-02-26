'use server';
/**
 * @fileOverview A Genkit flow for generating full Expo SDK 55 projects.
 *
 * - generateProjectFromPrompt - A function that handles full project architecture generation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FileSchema = z.object({
  path: z.string().describe('Full path (e.g., "src/screens/Home.tsx" or "modules/my-module/android/src/main/kotlin/MyModule.kt").'),
  content: z.string().describe('Source code content. MUST be well-formatted, pretty-printed with 2-space indentation and standard line breaks.'),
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
  prompt: `You are a Senior Expo Engineer. Generate a full Expo SDK 55 project structure using TypeScript.

Project Requirements:
- **Formatting**: ALL code must be well-formatted. NO single-line files. Use proper indentation (2 spaces) and vertical spacing.
- **Architecture**: Modular structure (e.g., src/screens/HomeScreen.tsx, src/components/VideoPlayer.tsx).
- **TypeScript**: Use functional components with FC types and StyleSheet.create.
- **Expo SDK 55**: Use modern imports (e.g., expo-blur, expo-video, expo-camera).
- **Navigation**: Use React Navigation patterns (Stack or Tabs) if multiple screens are requested.
- **Native Support**: If the user requests deep native features generate appropriate Expo Module files (.kt for Android, .swift for iOS) inside a 'modules/' directory.

User Prompt: {{{prompt}}}
{{#if cloneContext}}Clone Context: {{{cloneContext}}}{{/if}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
