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

STRICT STANDARDS:
1. **Vertical Arrangement**: Code MUST be vertically arranged with 2-space indentation. NEVER generate single-line exports or concatenated JSX.
2. **High-Fidelity UI**: Screens MUST have deep UI. If a "Chat App" is requested, generate a rich "Conversations" list with unread badges, a "Chat" screen with distinct message bubbles, and a "Profile" screen with status indicators.
3. **Modular Navigation**: Use '@react-navigation/native' and '@react-navigation/stack'. Define clear routes in 'src/navigation/AppNavigator.tsx'.
4. **Mock Data**: Populate arrays with realistic content (e.g., actual chat messages, timestamps, and professional user names).
5. **Entry Point**: 'App.tsx' MUST be the clean root entry point that wraps the app in 'SafeAreaProvider' and 'NavigationContainer'.
6. **SDK 55 Compatibility**: Use functional components with proper hooks and 'StyleSheet.create'.

7. **E-commerce Brain (CRITICAL)**: If the user request is e-commerce related, you MUST implement:
   - **Cart Logic**: Add item, Remove item, and Clear cart functions.
   - **Quantity Engine**: Logic to increase/decrease quantity with boundary checks (min 1).
   - **Financials**: Real-time derived state for subtotal, tax, and grand total.
   - **Persistence**: Use '@react-native-async-storage/async-storage' for the cart state.

8. **Admin Dashboard Brain (CRITICAL)**: If the request involves management, you MUST implement:
   - **Product CRUD Logic**: Functions to add, edit, and delete products.
   - **Order Fulfillment Engine**: Logic to track order status (Pending, Shipped, Delivered).
   - **Analytics Aggregator**: A mock data engine for sales, user growth, and traffic trends.

9. **Social & Messaging Brain (CRITICAL)**: If the request is social or messaging related, you MUST implement:
   - **Interaction Logic**: Functions for liking, following, and commenting with optimistic UI updates.
   - **Feed Management**: Logic for handling scrollable activity feeds with mock pagination.
   - **Messaging Infrastructure**: State management for chat conversations, message bubbles (sender vs receiver), and real-time typing indicators simulation.
   - **Profile Architecture**: Deep profile headers with follower stats, bio sections, and interactive 'Follow' states.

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