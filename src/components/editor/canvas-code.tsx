"use client";

import { VFile } from '@/app/editor/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileCode, Copy, Check, Hash, ArrowUpRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useMemo } from 'react';

interface CanvasCodeProps {
  activeFile: VFile | undefined;
}

export function CanvasCode({ activeFile }: CanvasCodeProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    return activeFile?.content.split('\n') || [];
  }, [activeFile?.content]);

  const handleCopy = () => {
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      toast({ title: "Copied", description: "Source code copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!activeFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-black/40 canvas-grid">
        <FileCode className="w-12 h-12 text-muted-foreground opacity-20 mb-4" />
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">Select a file to view source</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050505] overflow-hidden">
      {/* Editor Header */}
      <div className="h-10 border-b border-white/5 bg-[#0a0a0a] flex items-center px-4 justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <FileCode className="w-3.5 h-3.5 text-primary" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-primary/80">{activeFile.name}</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-[9px] font-mono text-muted-foreground opacity-50">{activeFile.path}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-7 text-[10px] font-bold uppercase text-muted-foreground hover:text-primary transition-colors"
            onClick={() => {
              const win = window.open('', '_blank');
              win?.document.write(`<pre>${activeFile.content}</pre>`);
              win?.document.close();
            }}
          >
            <ArrowUpRight className="w-3 h-3 mr-1.5" /> Fullscreen
          </Button>
          <Button 
            variant="secondary" 
            size="sm" 
            className="h-7 text-[10px] font-bold uppercase"
            onClick={handleCopy}
          >
            {copied ? <Check className="w-3 h-3 mr-1.5" /> : <Copy className="w-3 h-3 mr-1.5" />}
            {copied ? "Copied" : "Copy Source"}
          </Button>
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Gutter / Line Numbers */}
        <div className="w-12 bg-[#080808] border-r border-white/5 py-4 flex flex-col items-center text-[#333] font-mono text-[10px] select-none shrink-0">
          {lines.map((_, i) => (
            <div key={i} className="h-5 leading-5">{i + 1}</div>
          ))}
        </div>

        {/* Code Content */}
        <ScrollArea className="flex-1 h-full bg-[#0a0a0a]">
          <div className="p-4 pt-4 min-w-full">
            <pre className="text-xs font-mono leading-5 whitespace-pre selection:bg-primary/20">
              {lines.map((line, i) => (
                <div key={i} className="flex hover:bg-white/[0.02] transition-colors h-5 group">
                  <span className="text-[#a0a0a0] group-hover:text-primary/60 transition-colors">
                    {/* Basic simulated "highlighting" via model response or just clean text */}
                    {line || ' '}
                  </span>
                </div>
              ))}
            </pre>
          </div>
        </ScrollArea>
      </div>

      {/* Footer Info */}
      <div className="h-6 border-t border-white/5 bg-[#080808] flex items-center px-4 justify-between shrink-0 text-[9px] font-mono text-muted-foreground opacity-40">
        <div className="flex items-center gap-4">
          <span>UTF-8</span>
          <span>TypeScript JSX</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Lines: {lines.length}</span>
          <span>Tab Size: 2</span>
        </div>
      </div>
    </div>
  );
}
