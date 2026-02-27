"use client";

import { Button } from '@/components/ui/button';
import { Zap, Eye, Code2, Grid, Download, History, Share2, Play, Save, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  projectName: string;
  viewTab: 'design' | 'code' | 'overview' | 'split';
  setViewTab: (tab: 'design' | 'code' | 'overview' | 'split') => void;
  onBundle: () => void;
  onBuild: () => void;
  onSave?: () => void;
  onNewProject?: () => void;
}

export function EditorHeader({ projectName, viewTab, setViewTab, onBundle, onBuild, onSave, onNewProject }: HeaderProps) {
  const isMobile = useIsMobile();

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-50">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 pr-4 border-r border-border/50">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-black text-xs tracking-tight hidden lg:block uppercase text-primary">Forge Studio</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em] px-2 truncate max-w-[100px] md:max-w-none">{projectName}</span>
          {!isMobile && (
            <>
              <div className="h-4 w-px bg-white/10" />
              <span className="text-[9px] font-bold uppercase px-2 text-green-500/60 flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> SDK 55
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50">
        <Button 
          variant={viewTab === 'design' ? 'secondary' : 'ghost'} 
          size="sm" 
          onClick={() => setViewTab('design')} 
          className={cn("h-8 rounded-lg text-[10px] font-black uppercase px-2 md:px-4", viewTab === 'design' && "bg-card shadow-sm text-primary")}
        >
          <Eye className="h-3.5 w-3.5 md:mr-2" /> <span className="hidden md:inline">Design</span>
        </Button>
        <Button 
          variant={viewTab === 'code' ? 'secondary' : 'ghost'} 
          size="sm" 
          onClick={() => setViewTab('code')} 
          className={cn("h-8 rounded-lg text-[10px] font-black uppercase px-2 md:px-4", viewTab === 'code' && "bg-card shadow-sm text-primary")}
        >
          <Code2 className="h-3.5 w-3.5 md:mr-2" /> <span className="hidden md:inline">Code</span>
        </Button>
        <Button 
          variant={viewTab === 'overview' ? 'secondary' : 'ghost'} 
          size="sm" 
          onClick={() => setViewTab('overview')} 
          className={cn("h-8 rounded-lg text-[10px] font-black uppercase px-2 md:px-4", viewTab === 'overview' && "bg-card shadow-sm text-primary")}
        >
          <Grid className="h-3.5 w-3.5 md:mr-2" /> <span className="hidden md:inline">Arch</span>
        </Button>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {!isMobile && (
          <Button variant="ghost" size="sm" className="h-9 px-3 border border-white/5 rounded-lg text-[10px] font-black uppercase text-green-500 hover:bg-green-500/10" onClick={onBuild}>
            <Play className="w-3.5 h-3.5 mr-2" /> Run Build
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 border border-white/5">
              <History className="w-4 h-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-black border-white/10">
            <DropdownMenuItem className="text-xs uppercase font-bold tracking-widest cursor-pointer" onClick={onNewProject}>
              <Plus className="w-3.5 h-3.5 mr-2" /> New Project
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs uppercase font-bold tracking-widest cursor-pointer" onClick={onSave}>
              <Save className="w-3.5 h-3.5 mr-2" /> Save Snapshot
            </DropdownMenuItem>
            {isMobile && (
              <>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem className="text-xs uppercase font-bold tracking-widest cursor-pointer" onClick={onBuild}>
                  <Play className="w-3.5 h-3.5 mr-2" /> Run Build
                </DropdownMenuItem>
                <DropdownMenuItem className="text-xs uppercase font-bold tracking-widest cursor-pointer" onClick={onBundle}>
                  <Download className="w-3.5 h-3.5 mr-2" /> Bundle
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {!isMobile && (
          <>
            <Button variant="outline" size="sm" className="h-9 px-4 border-white/10 rounded-lg text-[10px] font-black uppercase">
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
            <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg text-[10px] font-black uppercase" onClick={onBundle}>
              <Download className="h-4 w-4 mr-2" /> Bundle
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
