
"use client";

import { VFile } from '@/app/editor/types';
import { GitBranch, Wifi, Cpu, CheckCircle2, ChevronUp, Bell, AlertTriangle, Terminal as TerminalIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusBarProps {
  projectName: string;
  lineCount: number;
  activeFile?: VFile;
  problemsCount?: number;
  onToggleTerminal?: () => void;
}

export function StatusBar({ projectName, lineCount, activeFile, problemsCount = 0, onToggleTerminal }: StatusBarProps) {
  return (
    <footer className="h-6 bg-primary text-primary-foreground flex items-center justify-between px-3 text-[10px] font-medium shrink-0 z-[100] selection:bg-white/30">
      <div className="flex items-center h-full">
        <button className="flex items-center gap-1.5 px-3 h-full hover:bg-black/10 transition-colors">
          <GitBranch className="w-3 h-3" />
          <span>main*</span>
        </button>
        <button 
          onClick={onToggleTerminal}
          className="flex items-center gap-1.5 px-3 h-full hover:bg-black/10 transition-colors"
        >
          {problemsCount > 0 ? (
            <AlertTriangle className="w-3 h-3 text-red-900" />
          ) : (
            <CheckCircle2 className="w-3 h-3" />
          )}
          <span>{problemsCount}</span>
        </button>
        <div className="flex items-center gap-2 px-3 h-full hover:bg-black/10 transition-colors">
          <Wifi className="w-3 h-3" />
          <span className="opacity-80 uppercase tracking-tighter">Expo-Sync: Active</span>
        </div>
        
        <button 
          onClick={onToggleTerminal}
          className="flex items-center gap-2 px-3 h-full hover:bg-black/10 transition-colors border-l border-white/10"
        >
          <TerminalIcon className="w-3 h-3" />
          <span className="uppercase tracking-widest font-bold">Terminal</span>
        </button>
      </div>

      <div className="flex items-center h-full">
        <div className="px-3 opacity-80 border-l border-white/10 h-full flex items-center">
          Ln {lineCount}, Col 1
        </div>
        <div className="px-3 opacity-80 border-l border-white/10 h-full flex items-center">
          Spaces: 2
        </div>
        <div className="px-3 opacity-80 border-l border-white/10 h-full flex items-center uppercase tracking-widest">
          UTF-8
        </div>
        <div className="px-3 opacity-80 border-l border-white/10 h-full flex items-center uppercase font-bold text-[9px]">
          TypeScript JSX
        </div>
        <button className="flex items-center gap-1 px-3 h-full hover:bg-black/10 transition-colors border-l border-white/10">
          <Bell className="w-3 h-3" />
        </button>
      </div>
    </footer>
  );
}
