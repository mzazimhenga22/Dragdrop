'use server';
/**
 * @fileOverview A Genkit flow for generating React Native Expo layouts and components
 *               from natural language prompts.
 *
 * - generateUILayoutFromPrompt - A function that handles the UI layout generation process.
 * - GenerateUILayoutFromPromptInput - The input type for the generateUILayoutFromPrompt function.
 * - GenerateUILayoutFromPromptOutput - The return type for the generateUILayoutFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UiComponentSchema = z.object({
  type: z.string().describe('The React Native component type (e.g., "View", "Text", "Image", "TouchableOpacity", "ScrollView", "TextInput", "SafeAreaView").'),
  text: z.string().optional().describe('The text content for Text or Button components.'),
  src: z.string().optional().describe('The source URL for Image components.'),
  className: z.string().optional().describe('A string of Tailwind-style classes (compatible with native-wind/styled-components patterns).'),
  style: z.record(z.string(), z.string()).optional().describe('React Native StyleProp properties as a key-value pair object (e.g., { "backgroundColor": "#D54AF7", "padding": "20" }). Use camelCase.'),
  children: z.array(z.lazy(() => UiComponentSchema)).optional().describe('An array of child mobile components.'),
}).describe('Represents a single React Native component.');

const GenerateUILayoutFromPromptInputSchema = z.object({
  prompt: z.string().describe('A natural language prompt describing the desired mobile app layout.'),
});
export type GenerateUILayoutFromPromptInput = z.infer<typeof GenerateUILayoutFromPromptInputSchema>;

const GenerateUILayoutFromPromptOutputSchema = z.object({
  layout: z.array(UiComponentSchema).describe('An array of top-level React Native components representing the app screen.'),
}).describe('The generated mobile UI layout in a structured JSON format.');
export type GenerateUILayoutFromPromptOutput = z.infer<typeof GenerateUILayoutFromPromptOutputSchema>;


const generateUILayoutPrompt = ai.definePrompt({
  name: 'generateUILayoutPrompt',
  input: {schema: GenerateUILayoutFromPromptInputSchema},
  output: {schema: GenerateUILayoutFromPromptOutputSchema},
  prompt: `You are an expert React Native and Expo mobile developer. Your task is to generate a JSON representation of a mobile app screen layout based on the user's prompt.

The UI should follow these design guidelines for ForgeAI Studio (Mobile Edition):
- **Components**: Use only valid React Native components: View, Text, Image, TouchableOpacity, ScrollView, TextInput, SafeAreaView.
- **Theme**: Dark theme by default, modern, high-contrast.
- **Primary color**: A vibrant purple (#D54AF7).
- **Background color**: A very dark purple-gray (#121014).
- **Layout**: Mobile-first, vertical stacking, use Flexbox (React Native's default).
- **Styling**: Provide styles in the 'style' object using React Native property names (camelCase). Values for margins/paddings should be numbers or strings where appropriate.

Generate a complete, high-fidelity mobile app screen.
The output MUST be a valid JSON object adhering strictly to the provided output schema.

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
