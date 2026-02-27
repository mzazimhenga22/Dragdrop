"use client";

import { useEffect, useRef, useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { X, Terminal as TerminalIcon, Trash2, ChevronRight, AlertCircle, Info, Send, Sparkles } from 'lucide-react';

interface TerminalProps {
  logs: string[];
  outputLogs?: string[];
  onClose: () => void;
  onRunCommand: (cmd: string) => void;
  onSendToAI?: (text: string) => void;
}

export function Terminal({ logs, outputLogs = [], onClose, onRunCommand, onSendToAI }: TerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<'problems' | 'output' | 'terminal'>('terminal');

  const problems = useMemo(() => logs.filter(log => log.includes('ERROR')), [logs]);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [logs, outputLogs, activeTab]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const cmd = inputValue.trim();
      if (cmd) {
        onRunCommand(cmd);
        setHistory(prev => [cmd, ...prev]);
        setInputValue('');
        setHistoryIndex(-1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInputValue(history[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > -1) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInputValue(nextIndex === -1 ? '' : history[nextIndex]);
      }
    }
  };

  const handleSendAllErrorsToAI = () => {
    if (onSendToAI && problems.length > 0) {
      const errorText = problems.map(p => p.replace('METRO ERROR: ', '')).join('\n');
      onSendToAI(`I am encountering the following errors in my project. Please help me fix them:\n\n${errorText}`);
    }
  };

  return (
    <div className="h-80 border-t border-border/50 bg-[#020202] flex flex-col relative z-[60]" onClick={() => activeTab === 'terminal' && inputRef.current?.focus()}>
      {/* Header / Tabs */}
      <div className="h-10 border-b border-border/50 bg-muted/20 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center h-full">
          {[
            { id: 'problems', label: 'Problems', count: problems.length },
            { id: 'output', label: 'Output' },
            { id: 'terminal', label: 'Terminal' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={(e) => {
                e.stopPropagation();
                setActiveTab(tab.id as any);
              }}
              className={cn(
                "h-full px-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center gap-2",
                activeTab === tab.id 
                  ? "text-primary border-primary bg-primary/5" 
                  : "text-muted-foreground border-transparent hover:text-foreground opacity-60 hover:opacity-100"
              )}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="bg-destructive text-white text-[8px] px-1.5 rounded-full min-w-[14px] h-[14px] flex items-center justify-center">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2">
          {activeTab === 'problems' && problems.length > 0 && (
            <Button 
              variant="outline" 
              size="sm" 
              className="h-6 px-2 text-[9px] font-black uppercase tracking-tighter border-primary/30 text-primary hover:bg-primary/10 gap-1.5 animate-pulse"
              onClick={(e) => {
                e.stopPropagation();
                handleSendAllErrorsToAI();
              }}
            >
              <Sparkles className="w-3 h-3" />
              Fix all with AI
            </Button>
          )}
          <div className="w-px h-4 bg-border/50 mx-1" />
          <Button variant="ghost" size="icon" className="h-6 w-6 hover:text-destructive" onClick={onClose}>
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        <ScrollArea ref={scrollRef} className="flex-1 p-4 font-mono text-[11px] leading-relaxed selection:bg-primary/30">
          <div className="space-y-1 pb-4">
            {activeTab === 'terminal' && (
              <>
                {logs.map((log, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-muted-foreground/40 shrink-0 select-none w-6">{i + 1}</span>
                    <span className={cn(
                      "flex-1 break-all",
                      log.includes('ERROR') ? 'text-destructive' : log.includes('SUCCESS') ? 'text-green-500' : 'text-white/70'
                    )}>
                      {log.includes('ERROR') ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="bg-destructive/20 text-destructive text-[8px] px-1 rounded font-black border border-destructive/30">ERROR</span>
                          {log.replace('METRO ERROR: ', '').replace('$ ', '')}
                        </span>
                      ) : log.includes('SUCCESS') ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="bg-green-500/20 text-green-500 text-[8px] px-1 rounded font-black border border-green-500/30">OK</span>
                          {log.replace('SUCCESS: ', '')}
                        </span>
                      ) : log}
                    </span>
                  </div>
                ))}
                <div className="flex items-center gap-2 text-primary mt-2">
                  <ChevronRight className="w-3 h-3 shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    autoFocus
                    className="flex-1 bg-transparent border-none outline-none text-white/90 font-mono text-[11px] p-0 focus:ring-0"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
              </>
            )}

            {activeTab === 'output' && (
              <>
                {outputLogs.length === 0 && <div className="text-muted-foreground/40 italic">No output logs yet.</div>}
                {outputLogs.map((log, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-muted-foreground/40 shrink-0 select-none w-6">{i + 1}</span>
                    <span className="flex-1 text-white/70">{log}</span>
                  </div>
                ))}
              </>
            )}

            {activeTab === 'problems' && (
              <>
                {problems.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 opacity-20">
                    <Info className="w-12 h-12 mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em]">No problems detected</p>
                  </div>
                )}
                {problems.map((log, i) => (
                  <div key={i} className="group flex items-start gap-4 p-2 rounded-lg hover:bg-destructive/5 border border-transparent hover:border-destructive/20 transition-all">
                    <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="text-destructive font-bold mb-1">[Error] Metro Bundler</div>
                      <div className="text-white/80 break-words">{log.replace('METRO ERROR: ', '')}</div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="opacity-0 group-hover:opacity-100 h-8 text-[9px] font-bold uppercase tracking-widest text-primary hover:text-primary hover:bg-primary/10 transition-all"
                      onClick={() => onSendToAI?.(`I have an error in my code: ${log.replace('METRO ERROR: ', '')}. Please fix it.`)}
                    >
                      <Sparkles className="w-3 h-3 mr-2" />
                      Fix with AI
                    </Button>
                  </div>
                ))}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
      
      {/* Footer */}
      <div className="h-7 border-t border-white/5 bg-black px-4 flex items-center justify-between text-[9px] font-mono text-muted-foreground/40 shrink-0">
        <div className="flex items-center gap-4">
          <span>{activeTab === 'terminal' ? "Connected to Metro Bundler" : activeTab === 'problems' ? `${problems.length} errors found` : "Forge Studio logs"}</span>
        </div>
        <span>Press Ctrl+` to toggle</span>
      </div>
    </div>
  );
}
