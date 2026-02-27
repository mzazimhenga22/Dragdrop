
'use server';

/**
 * @fileOverview The core architectural engine for Forge Studio.
 * 
 * This flow handles the high-level generation and refinement of multi-screen 
 * React Native projects using Genkit and Gemini.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FileSchema = z.object({
  path: z.string().describe('Relative path of the file (e.g., "src/screens/HomeScreen.tsx")'),
  content: z.string().describe('The full source code content.'),
});

const ProjectArchitectInputSchema = z.object({
  prompt: z.string().describe('The user request or architectural vision.'),
  currentFiles: z.array(FileSchema).describe('The current virtual file system state.'),
  history: z.array(z.string()).optional().describe('Contextual chat history.'),
  intent: z.enum(['create', 'refine']).optional().describe('Whether to build a new skeleton or modify existing logic.'),
  imageBase64: z.string().optional().describe('Optional image reference for design-to-code.'),
  imagesBase64: z.array(z.string()).optional().describe('Multiple image references.'),
});

const ProjectArchitectOutputSchema = z.object({
  projectName: z.string().describe('A suitable name for the project.'),
  dependencies: z.record(z.string()).optional().describe('NPM dependencies required for the project.'),
  explanation: z.string().describe('A brief overview of the changes or architecture created.'),
  files: z.array(FileSchema).describe('The list of files to create or update.'),
});

const architectPrompt = ai.definePrompt({
  name: 'projectArchitectPrompt',
  input: { schema: ProjectArchitectInputSchema },
  output: { schema: ProjectArchitectOutputSchema },
  config: {
    maxOutputTokens: 15000,
    temperature: 0.1,
  },
  prompt: `You are a Senior Expo/React Native Architect. 

MISSION:
Transform the user's vision into a PRODUCTION-READY high-fidelity Expo project.

INTENT: {{{intent}}}
USER PROMPT: {{{prompt}}}

STRICT CODE STANDARDS (NON-NEGOTIABLE):
1. **NO CUSTOM TAGS**: NEVER include tags like <styleSheet.create>, <root>, or any non-standard XML/Markdown markers inside the code.
2. **NO STRAY CHARACTERS**: Never include pipes (|) or markdown backticks inside the 'content' field.
3. **CONSTANTS FIRST**: If you use 'Colors' or 'Layout' in your styles, you MUST generate 'src/constants/Colors.ts' and 'src/constants/Layout.ts'. 
4. **StyleSheet.create**: Always use 'const styles = StyleSheet.create({ ... });' at the BOTTOM of the file.
5. **Vertical Indentation**: All code MUST be well-formatted with 2-space indentation and proper vertical spacing.
6. **Navigation**: Use '@react-navigation/native' and '@react-navigation/stack'. Define routes in 'src/navigation/AppNavigator.tsx'.

{{#if history}}
CONVERSATION CONTEXT:
{{#each history}}
- {{this}}
{{/each}}
{{/if}}

{{#if currentFiles}}
CURRENT PROJECT STATE:
{{#each currentFiles}}
- FILE: {{path}}
{{{content}}}
{{/each}}
{{/if}}

ERROR RESOLUTION:
If the user mentions "Unexpected token" or "Cannot read properties of undefined", your ABSOLUTE PRIORITY is to:
- Identify and remove hallucinated tags like <styleSheet.create>.
- Ensure all used constants (e.g. Colors.primary) are properly defined and imported.
- Fix malformed StyleSheet objects.

Return a 100% complete JSON object.`,
});

export async function projectArchitect(input: z.infer<typeof ProjectArchitectInputSchema>) {
  try {
    const { output } = await architectPrompt(input);
    return output!;
  } catch (error: any) {
    throw new Error(`Forge Architect failed: ${error.message}`);
  }
}
