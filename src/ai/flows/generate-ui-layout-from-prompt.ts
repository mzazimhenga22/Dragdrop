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
  content: z.string().describe('Source code content.'),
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
- **Architecture**: Modular structure (e.g., src/screens/HomeScreen.tsx, src/components/VideoPlayer.tsx).
- **TypeScript**: Use functional components with FC types and StyleSheet.create.
- **Expo SDK 55**: Use modern imports (e.g., expo-blur, expo-video, expo-camera).
- **Navigation**: Use React Navigation patterns (Stack or Tabs) if multiple screens are requested.
- **Native Support**: If the user requests deep native features (e.g., "Kotlin support", "Native Modules"), generate appropriate Expo Module files (.kt for Android, .swift for iOS) inside a 'modules/' directory and explain the bridge in the TS code.

User Prompt: {{{prompt}}}
{{#if cloneContext}}Clone Context: {{{cloneContext}}}{{/if}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
