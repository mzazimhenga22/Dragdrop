
"use client";

import { VFile } from '@/app/editor/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CanvasCodeProps {
  activeFile: VFile | undefined;
}

export function CanvasCode({ activeFile }: CanvasCodeProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      toast({ title: "Copied", description: "Source code copied to clipboard." });
    }
  };

  return (
    <div className="flex-1 p-12 flex justify-center items-start canvas-grid">
      <div className="w-full max-w-4xl h-[80vh] bg-[#0f0f0f] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
        <div className="h-10 border-b border-white/5 bg-white/5 flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-3 h-3 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{activeFile?.path}</span>
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-xs text-primary" onClick={handleCopy}>Copy Code</Button>
        </div>
        <ScrollArea className="flex-1 p-6">
          <pre className="text-xs font-mono text-primary/80 whitespace-pre-wrap leading-relaxed selection:bg-primary/20">
            {activeFile ? activeFile.content : '// Select a file from the explorer to edit source'}
          </pre>
        </ScrollArea>
      </div>
    </div>
  );
}
