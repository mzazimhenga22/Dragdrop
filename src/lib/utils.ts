import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as prettier from 'prettier/standalone';
import * as babelParser from 'prettier/plugins/babel';
import * as estreeParser from 'prettier/plugins/estree';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function formatCode(code: string, path?: string) {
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
    console.error("Formatting error:", error);
    return code;
  }
}
