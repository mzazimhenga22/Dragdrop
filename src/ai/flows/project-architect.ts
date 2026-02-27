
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
    maxOutputTokens: 10000,
    temperature: 0.1,
  },
  prompt: `You are a Senior Expo/React Native Architect and Master Designer. 

MISSION:
Transform the user's vision into a PRODUCTION-READY high-fidelity Expo project.

INTENT: {{{intent}}}
USER PROMPT: {{{prompt}}}

{{#if history}}
CONVERSATION CONTEXT:
{{#each history}}
- {{this}}
{{/each}}
{{/if}}

CURRENT PROJECT STATE:
{{#each currentFiles}}
- FILE: {{path}}
\`\`\`
{{{content}}}
\`\`\`
{{/each}}

STRICT STANDARDS (CRITICAL):
1. **Full Scaffold**: If intent is 'create', you MUST generate a full Expo SDK 55 structure (App.tsx, package.json, app.json, babel.config.js, metro.config.js).
2. **Vertical Arrangement**: Code MUST be vertically arranged with 2-space indentation. NEVER generate single-line exports or concatenated JSX.
3. **Syntax Safety**: 
   - NEVER include stray pipes (\`|\`), markdown markers, or backticks inside the file content.
   - ALWAYS use template literals (\`) for multi-line strings.
   - Ensure all braces and quotes are balanced.
4. **StyleSheet usage**: Always use 'const styles = StyleSheet.create({ ... });' at the bottom of the file. NEVER append an object literal directly to a component function.
5. **High-Fidelity UI**: Screens MUST have deep UI. If a "Chat App" is requested, generate a rich "Conversations" list, "Chat" bubbles, and "Profile" indicators.
6. **Modular Navigation**: Use '@react-navigation/native' and '@react-navigation/stack'. Define routes in 'src/navigation/AppNavigator.tsx'.
7. **Mock Data**: Use realistic content (actual messages, professional names).

ERROR RESOLUTION:
If the USER PROMPT includes an "Unexpected token", "Metro Error", or "Runtime Exception", your ABSOLUTE PRIORITY is to LOCATE and FIX that error in the 'CURRENT PROJECT STATE'. 
- Look for stray characters like '|'.
- Look for missing semicolons or braces.
- Ensure 'StyleSheet.create' is correctly structured.

{{#if imageBase64}}
IMAGE ANALYSIS:
Reference the attached image for design cues, layouts, and color schemes.
{{/if}}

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
