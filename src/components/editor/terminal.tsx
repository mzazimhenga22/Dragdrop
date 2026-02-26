
"use client";

import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { X, Terminal as TerminalIcon, Play, Trash2 } from 'lucide-react';

interface TerminalProps {
  logs: string[];
  onClose: () => void;
  onRunCommand: (cmd: string) => void;
}

export function Terminal({ logs, onClose, onRunCommand }: TerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [logs]);

  return (
    <div className="h-64 border-t border-border/50 bg-[#020202] flex flex-col relative z-[60]">
      <div className="h-9 border-b border-border/50 bg-muted/20 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3.5 h-3.5 text-green-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Expo Native Console</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6 hover:text-primary" onClick={() => onRunCommand('npx expo run:build')}>
            <Play className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6 hover:text-destructive" onClick={onClose}>
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <ScrollArea ref={scrollRef} className="flex-1 p-4 font-mono text-[11px] leading-relaxed selection:bg-primary/30">
        <div className="space-y-1">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-3">
              <span className="text-muted-foreground/40 shrink-0">{i + 1}</span>
              <span className={log.includes('ERROR') ? 'text-destructive' : log.includes('SUCCESS') ? 'text-green-500' : 'text-white/70'}>
                {log}
              </span>
            </div>
          ))}
          <div className="flex gap-2 text-primary animate-pulse mt-2">
            <span>$</span>
            <span className="w-2 h-4 bg-primary" />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
