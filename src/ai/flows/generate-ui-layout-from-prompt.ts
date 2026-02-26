
'use server';
/**
 * @fileOverview A Genkit flow for generating professional multi-screen React Native Expo projects.
 *
 * - generateProjectFromPrompt - A function that handles the full project generation process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UiComponentSchema = z.object({
  type: z.string().describe('The React Native component type (e.g., "View", "Text", "Image", "TouchableOpacity", "ScrollView", "TextInput", "Camera", "Video", "LinearGradient").'),
  text: z.string().optional().describe('The text content.'),
  src: z.string().optional().describe('The source URL for images/video.'),
  style: z.record(z.string(), z.any()).optional().describe('React Native StyleProp properties (camelCase).'),
  navigationLink: z.string().optional().describe('The ID or Name of a screen to navigate to on press.'),
  children: z.array(z.lazy(() => UiComponentSchema)).optional().describe('Child components.'),
});

const ScreenSchema = z.object({
  name: z.string().describe('The name of the screen (e.g., "HomeScreen", "MovieDetails").'),
  fileName: z.string().describe('The .tsx filename.'),
  layout: z.array(UiComponentSchema).describe('The component tree for this screen.'),
});

const GenerateProjectFromPromptInputSchema = z.object({
  prompt: z.string().describe('A prompt describing the mobile app project.'),
});
export type GenerateProjectFromPromptInput = z.infer<typeof GenerateProjectFromPromptInputSchema>;

const GenerateProjectFromPromptOutputSchema = z.object({
  projectName: z.string(),
  navigationType: z.enum(['tabs', 'stack', 'none']),
  screens: z.array(ScreenSchema),
  theme: z.object({
    primary: z.string(),
    background: z.string(),
    accent: z.string(),
  }),
}).describe('A complete multi-screen Expo project layout.');
export type GenerateProjectFromPromptOutput = z.infer<typeof GenerateProjectFromPromptOutputSchema>;

const generateProjectPrompt = ai.definePrompt({
  name: 'generateProjectPrompt',
  input: {schema: GenerateProjectFromPromptInputSchema},
  output: {schema: GenerateProjectFromPromptOutputSchema},
  prompt: `You are a world-class React Native and Expo developer. Generate a professional, high-fidelity multi-screen mobile app project in JSON based on the user prompt.

Project Requirements:
- **Architecture**: Create multiple related screens (e.g., if it's a Movie app, create Home, Search, and Details).
- **TypeScript**: The output will be used to generate .tsx files. Use standard React Native components.
- **Expo Modules**: Use "Camera" for camera features and "Video" for video playback.
- **Styling**: Use professional React Native StyleSheet patterns. Default to dark theme unless specified.
- **Navigation**: Determine if the app needs 'tabs' or a 'stack' based on the prompt. Implement navigationLink properties for touchable components to link screens.

User Prompt: {{{prompt}}}
`
});

export async function generateProjectFromPrompt(input: GenerateProjectFromPromptInput): Promise<GenerateProjectFromPromptOutput> {
  const {output} = await generateProjectPrompt(input);
  return output!;
}
