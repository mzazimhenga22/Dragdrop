
"use client";

import { Button } from '@/components/ui/button';
import { Zap, Eye, Code2, Grid, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  projectName: string;
  viewTab: 'design' | 'code' | 'overview';
  setViewTab: (tab: 'design' | 'code' | 'overview') => void;
  onBundle: () => void;
}

export function EditorHeader({ projectName, viewTab, setViewTab, onBundle }: HeaderProps) {
  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-50">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 pr-4 border-r border-border/50">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-bold text-sm tracking-tight hidden lg:block uppercase text-primary">Forge Studio</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest px-2">{projectName}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50">
        <Button variant={viewTab === 'design' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewTab('design')} className={cn("h-8 rounded-lg text-xs", viewTab === 'design' && "bg-card shadow-sm")}><Eye className="h-3.5 w-3.5 mr-2" /> Design</Button>
        <Button variant={viewTab === 'code' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewTab('code')} className={cn("h-8 rounded-lg text-xs", viewTab === 'code' && "bg-card shadow-sm")}><Code2 className="h-3.5 w-3.5 mr-2" /> Code</Button>
        <Button variant={viewTab === 'overview' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewTab('overview')} className={cn("h-8 rounded-lg text-xs", viewTab === 'overview' && "bg-card shadow-sm")}><Grid className="h-3.5 w-3.5 mr-2" /> Project</Button>
      </div>

      <div className="flex items-center gap-3">
        <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg" onClick={onBundle}>
          <Download className="h-4 w-4 mr-2" /> Bundle Project
        </Button>
      </div>
    </header>
  );
}
