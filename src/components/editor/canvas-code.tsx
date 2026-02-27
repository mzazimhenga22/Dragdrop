
"use client";

import { VFile } from '@/app/editor/types';
import { Button } from '@/components/ui/button';
import { FileCode, Copy, Check, Terminal, Braces, Wand2, ChevronRight, Folder } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useRef, useMemo } from 'react';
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

  const breadcrumbs = useMemo(() => {
    if (!activeFile) return [];
    return activeFile.path.split('/');
  }, [activeFile]);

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
      {/* Editor Header / Tabs & Breadcrumbs */}
      <div className="bg-[#0a0a0a] border-b border-white/5 z-20">
        <div className="h-9 flex items-center px-4 justify-between bg-black/40">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
            {breadcrumbs.map((crumb, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[10px] text-muted-foreground shrink-0">
                {idx === 0 ? <Folder className="w-3 h-3 opacity-40" /> : <ChevronRight className="w-2.5 h-2.5 opacity-20" />}
                <span className={cn(idx === breadcrumbs.length - 1 && "text-white/80 font-bold")}>{crumb}</span>
              </div>
            ))}
          </div>
          
          <div className="flex items-center gap-2 shrink-0 ml-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 text-[9px] font-black uppercase rounded bg-primary/10 hover:bg-primary/20 text-primary px-3"
              onClick={handleAutoFormat}
            >
              <Wand2 className="w-3 h-3 mr-1.5" /> Format
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 text-[9px] font-black uppercase rounded hover:bg-white/5 px-3"
              onClick={handleCopy}
            >
              {copied ? <Check className="w-3 h-3 mr-1.5 text-green-500" /> : <Copy className="w-3 h-3 mr-1.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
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
            lineHeight: 22,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontWeight: '500',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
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
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
            },
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true, indentation: true },
          }}
        />
      </div>
    </div>
  );
}
