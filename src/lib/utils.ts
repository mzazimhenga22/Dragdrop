import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as prettier from 'prettier/standalone';
import * as babelParser from 'prettier/plugins/babel';
import * as estreeParser from 'prettier/plugins/estree';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function formatCode(code: string, path?: string) {
  if (!code || typeof code !== 'string') return code;
  
  try {
    const isJson = path?.endsWith('.json');
    const formatted = await prettier.format(code, {
      parser: isJson ? "json" : "babel-ts",
      plugins: [babelParser, estreeParser],
      semi: true,
      singleQuote: true,
      tabWidth: 2,
      trailingComma: "es5",
      printWidth: 80,
    });
    return formatted;
  } catch (error) {
    // If formatting fails (e.g. invalid syntax from AI), return original code
    // gracefully rather than breaking the UI.
    console.warn("Formatting failed, returning raw source:", error);
    return code;
  }
}
