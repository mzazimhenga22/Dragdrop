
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

STRICT CODE STANDARDS (CRITICAL):
1. **NO CUSTOM TAGS**: NEVER generate tags like <styleSheet.create>, <root>, or markdown markers (|) inside file content.
2. **VALID TYPESCRIPT**: All files MUST be valid .tsx or .ts. 
3. **StyleSheet.create**: Always use 'const styles = StyleSheet.create({ ... });' at the VERY BOTTOM of the file.
4. **CONSTANTS**: If you use 'Colors' or 'Layout', you MUST ensure 'src/constants/Colors.ts' exists or define them inline.
5. **Formatting**: Use 2-space indentation and vertical spacing between components.
6. **ENTRY POINT**: Ensure 'App.tsx' is generated as the root entry point that renders the main navigation or dashboard.

USER PROMPT: {{{prompt}}}
INTENT: {{{intent}}}

{{#if currentFiles}}
CURRENT PROJECT STATE:
{{#each currentFiles}}
- FILE: {{path}}
{{{content}}}
{{/each}}
{{/if}}

ERROR RESOLUTION:
If the user is fixing a "Metro Error" or "Unexpected token", scan the code for hallucinated tags like <styleSheet.create> and REMOVE THEM. Replace them with standard 'const styles = StyleSheet.create({...})' calls.

Return a 100% complete JSON object with all necessary files to make the app work.`
});

export async function projectArchitect(input: z.infer<typeof ProjectArchitectInputSchema>) {
  try {
    const { output } = await architectPrompt(input);
    return output!;
  } catch (error: any) {
    throw new Error(`Forge Architect failed: ${error.message}`);
  }
}
