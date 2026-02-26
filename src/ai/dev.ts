import { config } from 'dotenv';
config();

import '@/ai/flows/generate-ui-layout-from-prompt.ts';
import '@/ai/flows/refine-ui-layout.ts';