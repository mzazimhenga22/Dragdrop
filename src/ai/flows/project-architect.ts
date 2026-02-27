'use server';

import axios from 'axios';
import { z } from 'zod';

const FileSchema = z.object({
  path: z.string(),
  content: z.string(),
});

const ProjectArchitectInputSchema = z.object({
  prompt: z.string(),
  currentFiles: z.array(FileSchema),
  history: z.array(z.string()).optional(),
  intent: z.enum(['create', 'refine']).optional(),
  imageBase64: z.string().optional(),
  imagesBase64: z.array(z.string()).optional(),
});

const ProjectArchitectOutputSchema = z.object({
  projectName: z.string(),
  dependencies: z.record(z.string(), z.string()).optional().default({}),
  explanation: z.string().optional().default(''),
  files: z.array(FileSchema),
});

const invokeUrl = "https://integrate.api.nvidia.com/v1/chat/completions";
const API_KEY = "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";

export async function projectArchitect(input: z.infer<typeof ProjectArchitectInputSchema>) {
  // DEBUG LOGGING
  console.log(`[Architect] Received request. Intent: ${input.intent || 'auto'}`);
  console.log(`[Architect] Total files in context: ${input.currentFiles.length}`);
  
  // OPTIMIZATION: If we have too many files, we only send the contents of the most important ones
  // to prevent prompt bloat which leads to timeouts.
  const optimizedFiles = input.currentFiles.length > 15 
    ? input.currentFiles.filter(f => 
        f.path.endsWith('.tsx') || 
        f.path.endsWith('.ts') || 
        f.path === 'package.json' ||
        f.path === 'app.json'
      ).slice(0, 15)
    : input.currentFiles;

  if (optimizedFiles.length < input.currentFiles.length) {
    console.log(`[Architect] Optimized context from ${input.currentFiles.length} down to ${optimizedFiles.length} files.`);
  }

  const userMessage = `
USER PROMPT: ${input.prompt}
INTENT: ${input.intent || 'Auto-detect'}

CONVERSATION HISTORY:
${input.history?.length ? input.history.join('\n') : 'No previous history.'}

CURRENT PROJECT FILES:
${optimizedFiles.map(f => `- FILE: ${f.path}\n\`\`\`\n${f.content}\n\`\`\``).join('\n')}
`;

  const systemPrompt = `You are a Senior Expo/React Native Architect & Master Designer. 

STRICT INSTRUCTIONS:
1. **DETERMINE INTENT:** 
   - 'create': Generate a high-fidelity project skeleton.
   - 'refine': Modify existing files or add specific missing components/logic.
2. **APP CLONES & COMPLEX APPS (TIMEOUT PREVENTION):** Kimi API has a strict time limit. To prevent 504 timeouts:
   - **MAX 5 FILES:** You MUST NOT generate more than 5 files in a single response.
   - **PRIORITIZE:** Generate the Navigation structure (\`App.tsx\`) and the **2-3 most important screens** (e.g., Home, Search, Player).
   - **CONCISE MOCK DATA:** Keep mock data arrays small (3-4 items max).
   - **EXPLAIN:** In the \`explanation\` field, tell the user you've built the core architecture and they can ask for specific additional screens (e.g., "Settings", "Profile") in the next message.
3. **FORMATTING & SYNTAX (CRITICAL):**
   - **NO STRAY CHARACTERS:** Never include pipes (\`|\`), markdown markers, or any non-code characters inside the file content.
   - **CLEAN BREAKS:** Always include a newline after closing a class, interface, or object brace (\`}\`). Do not concatenate code on the same line as a brace.
   - **NO MARKDOWN:** Do not wrap file content in backticks (\` \` \`). The content must be raw code.
4. **ARCHITECTURE:** Use \`src/screens/\`, \`src/components/\`, \`src/navigation/\`, \`src/theme/\`.
5. **THEME CONSTANTS:** Always generate \`src/theme/colors.ts\` with a complete set of exports.
6. **NO TRUNCATION:** You MUST return the 100% COMPLETE file content for the files you chose to generate.
7. **JSON INTEGRITY:** Ensure the final output is a valid JSON object.
8. **MANDATORY FIELDS:** \`projectName\`, \`dependencies\`, \`explanation\`, \`files\`.
9. **REACT NATIVE WEB COMPATIBILITY:** Use StyleSheet.create. For icons, use \`lucide-react-native\`.
10. **STRICT INITIALIZATION:** All variables used in JSX MUST be declared.
11. **ENVIRONMENT VARIABLES:** Use \`src/config/env.ts\` for API keys.`;

  const content: any[] = [{ type: "text", text: userMessage }];

  if (input.imageBase64) {
    content.push({
      type: "image_url",
      image_url: { url: input.imageBase64.startsWith('data:') ? input.imageBase64 : `data:image/jpeg;base64,${input.imageBase64}` }
    });
  }

  if (input.imagesBase64) {
    input.imagesBase64.forEach(img => {
      content.push({
        type: "image_url",
        image_url: { url: img.startsWith('data:') ? img : `data:image/jpeg;base64,${img}` }
      });
    });
  }

  console.log(`[Architect] Sending request to NVIDIA/Kimi... (Payload size: ${JSON.stringify(content).length} chars)`);

  try {
    const startTime = Date.now();
    const response = await axios.post(invokeUrl, {
      model: "moonshotai/kimi-k2.5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: content }
      ],
      temperature: 0.2,
      top_p: 0.7,
      max_tokens: 8192,
      response_format: { type: "json_object" }
    }, {
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      timeout: 300000 // 5 minute timeout explicitly
    });

    const duration = Date.now() - startTime;
    console.log(`[Architect] Kimi responded in ${duration}ms`);

    const output = response.data.choices[0].message.content;
    const parsedOutput = ProjectArchitectOutputSchema.parse(JSON.parse(output));
    console.log(`[Architect] Successfully parsed Kimi output. ${parsedOutput.files.length} files generated.`);
    return parsedOutput;
  } catch (error: any) {
    console.error("Architect Error Details:");
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Data:`, error.response.data);
      console.error(`Headers:`, error.response.headers);
    } else {
      console.error(`Message: ${error.message}`);
    }
    throw new Error(`Architect failed: ${error.message}`);
  }
}
