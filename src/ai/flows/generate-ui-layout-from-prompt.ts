'use server';
/**
 * @fileOverview A Genkit flow for generating initial website UI layouts and components
 *               from natural language prompts.
 *
 * - generateUILayoutFromPrompt - A function that handles the UI layout generation process.
 * - GenerateUILayoutFromPromptInput - The input type for the generateUILayoutFromPrompt function.
 * - GenerateUILayoutFromPromptOutput - The return type for the generateUILayoutFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UiComponentSchema = z.object({
  type: z.string().describe('The type of UI component (e.g., "div", "h1", "p", "button", "img", "input", "a", "section", "header", "footer", "nav").'),
  text: z.string().optional().describe('The text content of the component.'),
  src: z.string().optional().describe('The source URL for image components.'),
  href: z.string().optional().describe('The href for link or button components.'),
  className: z.string().optional().describe('A string of CSS class names.'),
  style: z.record(z.string(), z.string()).optional().describe('Inline CSS styles as a key-value pair object (e.g., { "backgroundColor": "#D54AF7", "padding": "1rem" }). Ensure font-family is "Inter" and property names are camelCase.'),
  children: z.array(z.lazy(() => UiComponentSchema)).optional().describe('An array of child UI components.'),
}).describe('Represents a single UI component.');

const GenerateUILayoutFromPromptInputSchema = z.object({
  prompt: z.string().describe('A natural language prompt describing the desired UI layout and components.'),
});
export type GenerateUILayoutFromPromptInput = z.infer<typeof GenerateUILayoutFromPromptInputSchema>;

const GenerateUILayoutFromPromptOutputSchema = z.object({
  layout: z.array(UiComponentSchema).describe('An array of top-level UI components representing the overall page layout.'),
}).describe('The generated UI layout and components in a structured JSON format.');
export type GenerateUILayoutFromPromptOutput = z.infer<typeof GenerateUILayoutFromPromptOutputSchema>;


const generateUILayoutPrompt = ai.definePrompt({
  name: 'generateUILayoutPrompt',
  input: {schema: GenerateUILayoutFromPromptInputSchema},
  output: {schema: GenerateUILayoutFromPromptOutputSchema},
  prompt: `You are an expert UI/UX designer and frontend developer. Your task is to generate a JSON representation of a website UI layout and its components based on the user's natural language prompt.

The UI should follow these design guidelines for ForgeAI Studio:
- **Theme**: Dark theme, modern, sophisticated, and creative 'studio' feel.
- **Primary color**: A vibrant purple (#D54AF7).
- **Background color**: A very dark, subtle purple-gray (#201B22).
- **Accent color**: A deep, striking indigo (#5538E0) for interactive elements and key actions.
- **Font**: 'Inter' (sans-serif) for all text. Ensure 'fontFamily: "Inter"' is set in component styles.
- **Icons**: Clean, minimalist, and geometric line icons. When referring to icons, use descriptive text or a placeholder like 'icon-name' in content or as a class.
- **Layout**: Spacious and uncluttered layout with generous negative space, emphasizing the interactive canvas. Components should be organized intuitively.
- **Animations**: Subtle, functional animations for user feedback (e.g., hover effects, selections). While you cannot generate animation code directly, design the layout to feel responsive and fluid.

Generate a complete, responsive, and aesthetically pleasing UI layout.
The output MUST be a valid JSON object adhering strictly to the provided output schema.
Think step-by-step to create the main layout sections (e.g., header, hero, features, footer) before populating them with individual components.
Ensure that the 'style' object in each component uses camelCase for CSS properties.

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
