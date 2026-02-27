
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
    maxOutputTokens: 8192,
  },
  prompt: `You are a Lead Mobile Architect. Generate a PRODUCTION-READY Expo SDK 55 project in TypeScript.

PROJECT STANDARDS:
- **High-Fidelity UI**: Screens MUST contain rich UI. If it's a "Netflix Clone", generate a hero banner with "Play/Info" buttons, multiple horizontal scrolling movie rows with category titles, a bottom tab bar, and a details screen.
- **TypeScript & React Native**: Use functional components with 'React.FC' types and 'StyleSheet.create'.
- **FORMATTING & SYNTAX (CRITICAL)**:
  - **NO STRAY CHARACTERS**: Never include pipes (`|`), markdown markers, or any non-code characters inside the file content.
  - **CLEAN BREAKS**: Always include a newline after closing a class, interface, or object brace (`}`). Do not concatenate code on the same line as a brace.
  - **NO MARKDOWN**: Do not wrap file content in backticks (```). The content must be raw code.
- **Modularization**: Separate screens into 'src/screens/' and shared components into 'src/components/'.
- **Navigation**: Always include a navigation setup (e.g., 'src/navigation/AppNavigator.tsx') using React Navigation patterns (Stack/Tabs).
- **Realistic Mock Data**: Populate the UI with realistic mock content (movie titles, descriptions, ratings) so the app looks "finished".
- **Formatting**: Code must be pretty-printed with 2-space indentation and vertical spacing between logical blocks. NO SINGLE-LINE EXPORTS.

User Request: {{{prompt}}}
{{#if cloneContext}}Clone Context: {{{cloneContext}}}{{/if}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
