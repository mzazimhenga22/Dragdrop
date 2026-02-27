
"use client";

import { VFile } from '@/app/editor/types';
import { Button } from '@/components/ui/button';
import { FileCode, Copy, Check, Terminal, Braces, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useRef } from 'react';
import { cn, formatCode } from '@/lib/utils';
import Editor from '@monaco-editor/react';

interface CanvasCodeProps {
  activeFile: VFile | undefined;
  onChange?: (content: string) => void;
}

export function CanvasCode({ activeFile, onChange }: CanvasCodeProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<any>(null);

  const handleCopy = () => {
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      toast({ title: "Copied", description: "Source code copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAutoFormat = async () => {
    if (onChange && activeFile) {
      const formatted = await formatCode(activeFile.content);
      onChange(formatted);
      toast({ title: "Auto-Formatted", description: "Applied Prettier formatting." });
    }
  };

  function handleEditorDidMount(editor: any) {
    editorRef.current = editor;
  }

  const getLanguage = (filename: string) => {
    if (filename.endsWith('.tsx') || filename.endsWith('.ts')) return 'typescript';
    if (filename.endsWith('.json')) return 'json';
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
    return 'typescript';
  };

  if (!activeFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#050505] canvas-grid">
        <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
           <Braces className="w-10 h-10 text-muted-foreground opacity-20" />
        </div>
        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Select a file to inspect source</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050505] overflow-hidden relative">
      {/* Editor Header */}
      <div className="h-12 border-b border-white/5 bg-[#0a0a0a] flex items-center px-6 justify-between shrink-0 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className={cn(
              "w-6 h-6 rounded flex items-center justify-center",
              activeFile.type === 'native' ? "bg-orange-500/10" : "bg-primary/10"
            )}>
              {activeFile.type === 'native' ? <Terminal className="w-3.5 h-3.5 text-orange-500" /> : <FileCode className="w-3.5 h-3.5 text-primary" />}
            </div>
            <span className="text-[11px] font-black uppercase tracking-widest text-white/90">{activeFile.name}</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-[9px] font-mono text-muted-foreground opacity-40 lowercase">{activeFile.path}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 text-[10px] font-black uppercase rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 px-4 text-primary"
            onClick={handleAutoFormat}
          >
            <Wand2 className="w-3.5 h-3.5 mr-2" /> Format
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 text-[10px] font-black uppercase rounded-lg border border-white/5 hover:bg-white/5 px-4"
            onClick={handleCopy}
          >
            {copied ? <Check className="w-3.5 h-3.5 mr-2 text-green-500" /> : <Copy className="w-3.5 h-3.5 mr-2" />}
            {copied ? "Copied" : "Copy Source"}
          </Button>
        </div>
      </div>

      {/* Monaco Editor Body */}
      <div className="flex-1 overflow-hidden relative">
        <Editor
          height="100%"
          defaultLanguage={getLanguage(activeFile.name)}
          language={getLanguage(activeFile.name)}
          value={activeFile.content}
          theme="vs-dark"
          onChange={(value) => onChange?.(value || '')}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: true },
            fontSize: 13,
            lineHeight: 24,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontWeight: '500',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 24, bottom: 24 },
            backgroundColor: '#0a0a0a',
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              useShadows: false,
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true, indentation: true },
          }}
        />
      </div>

      {/* Footer Info */}
      <div className="h-8 border-t border-white/5 bg-[#080808] flex items-center px-6 justify-between shrink-0 text-[10px] font-mono text-muted-foreground/40 font-bold z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500/50" />
            <span>UTF-8</span>
          </div>
          <span>{activeFile.name.endsWith('.tsx') ? 'TypeScript JSX' : activeFile.name.endsWith('.json') ? 'JSON Config' : 'Source Code'}</span>
        </div>
        <div className="flex items-center gap-6">
          <span>Tab Size: 2</span>
        </div>
      </div>
    </div>
  );
}


