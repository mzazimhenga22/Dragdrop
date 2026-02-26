'use server';
/**
 * @fileOverview A Genkit flow for generating professional React Native Expo layouts.
 *
 * - generateUILayoutFromPrompt - A function that handles the UI layout generation process.
 * - GenerateUILayoutFromPromptInput - The input type for the generateUILayoutFromPrompt function.
 * - GenerateUILayoutFromPromptOutput - The return type for the generateUILayoutFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UiComponentSchema = z.object({
  type: z.string().describe('The React Native component type (e.g., "View", "Text", "Image", "TouchableOpacity", "ScrollView", "TextInput", "Camera", "Video").'),
  text: z.string().optional().describe('The text content for Text or Button components.'),
  src: z.string().optional().describe('The source URL for Image or Video components.'),
  className: z.string().optional(),
  style: z.record(z.string(), z.any()).optional().describe('React Native StyleProp properties (camelCase). Values like margin/padding should be numbers.'),
  children: z.array(z.lazy(() => UiComponentSchema)).optional().describe('Child components.'),
}).describe('Represents a single React Native component.');

const GenerateUILayoutFromPromptInputSchema = z.object({
  prompt: z.string().describe('A prompt describing the mobile app screen.'),
});
export type GenerateUILayoutFromPromptInput = z.infer<typeof GenerateUILayoutFromPromptInputSchema>;

const GenerateUILayoutFromPromptOutputSchema = z.object({
  layout: z.array(UiComponentSchema).describe('The generated mobile UI layout.'),
}).describe('The generated mobile UI layout.');
export type GenerateUILayoutFromPromptOutput = z.infer<typeof GenerateUILayoutFromPromptOutputSchema>;

const generateUILayoutPrompt = ai.definePrompt({
  name: 'generateUILayoutPrompt',
  input: {schema: GenerateUILayoutFromPromptInputSchema},
  output: {schema: GenerateUILayoutFromPromptOutputSchema},
  prompt: `You are a world-class React Native and Expo mobile developer. Generate a high-fidelity mobile app screen JSON based on the user prompt.

Guidelines:
- **Components**: Use View, Text, Image, TouchableOpacity, ScrollView, TextInput, SafeAreaView.
- **Native Modules**: If the user asks for a camera, use "Camera". If they ask for video playback, use "Video".
- **Styling**: Use React Native StyleSheet properties (camelCase). Colors: #D54AF7 (primary), #121014 (bg), #FFFFFF (text).
- **Layout**: Use Flexbox (flex: 1, flexDirection, etc.). Ensure vertical stacking is logical.
- **Images**: Use placeholder URLs if specific ones aren't provided.

Generate a complete, beautiful screen layout.

User Prompt: {{{prompt}}}
`
});

const generateUILayoutFromPromptFlow = ai.defineFlow(
  {
    name: 'generateUILayoutFromPromptFlow',
    inputSchema: GenerateUILayoutFromPromptInputSchema,
    outputSchema: GenerateUILayoutFromPromptOutputSchema,
  },
  async (input) => {
    const {output} = await generateUILayoutPrompt(input);
    return output!;
  }
);

export async function generateUILayoutFromPrompt(input: GenerateUILayoutFromPromptInput): Promise<GenerateUILayoutFromPromptOutput> {
  return generateUILayoutFromPromptFlow(input);
}
