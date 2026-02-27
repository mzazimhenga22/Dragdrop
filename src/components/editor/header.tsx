"use client";

import { Button } from '@/components/ui/button';
import { 
  Zap, 
  Eye, 
  Code2, 
  Grid, 
  Download, 
  History, 
  Share2, 
  Play, 
  Save, 
  Plus, 
  Search, 
  Settings, 
  Users, 
  Cloud,
  ChevronDown,
  Command,
  GitBranch,
  Activity,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
    <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-[100] relative">
      {/* Left: Project & Navigation */}
      <div className="flex items-center gap-4 lg:gap-6 flex-1">
        <div className="flex items-center gap-2 pr-4 border-r border-border/50">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-black text-xs tracking-tight hidden xl:block uppercase text-primary">Forge Studio</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-white tracking-[0.15em] truncate max-w-[120px] md:max-w-none">
                {projectName}
              </span>
              <ChevronDown className="w-3 h-3 text-muted-foreground/40" />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
                <GitBranch className="w-2.5 h-2.5 text-muted-foreground/60" />
                <span className="text-[8px] font-bold text-muted-foreground/60 uppercase tracking-tighter">main*</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-tighter">Syncing...</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Center: Command Center & View Switcher */}
      <div className="hidden lg:flex flex-1 items-center justify-center gap-4">
        <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50 backdrop-blur-md">
          <Button 
            variant={viewTab === 'design' ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => setViewTab('design')} 
            className={cn(
              "h-8 rounded-lg text-[10px] font-black uppercase px-4 transition-all", 
              viewTab === 'design' ? "bg-card shadow-sm text-primary" : "text-muted-foreground/60 hover:text-white"
            )}
          >
            <Eye className="h-3.5 w-3.5 mr-2" /> Design
          </Button>
          <Button 
            variant={viewTab === 'code' ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => setViewTab('code')} 
            className={cn(
              "h-8 rounded-lg text-[10px] font-black uppercase px-4 transition-all", 
              viewTab === 'code' ? "bg-card shadow-sm text-primary" : "text-muted-foreground/60 hover:text-white"
            )}
          >
            <Code2 className="h-3.5 w-3.5 mr-2" /> Code
          </Button>
          <Button 
            variant={viewTab === 'overview' ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => setViewTab('overview')} 
            className={cn(
              "h-8 rounded-lg text-[10px] font-black uppercase px-4 transition-all", 
              viewTab === 'overview' ? "bg-card shadow-sm text-primary" : "text-muted-foreground/60 hover:text-white"
            )}
          >
            <Grid className="h-3.5 w-3.5 mr-2" /> Arch
          </Button>
        </div>

        <button className="h-9 w-[280px] bg-white/[0.03] border border-white/5 rounded-xl px-3 flex items-center justify-between group hover:bg-white/[0.05] transition-all">
          <div className="flex items-center gap-2 text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
            <Search className="w-3.5 h-3.5" />
            <span className="text-[10px] font-medium uppercase tracking-widest">Command Palette</span>
          </div>
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-bold text-muted-foreground/30">
            <Command className="w-2.5 h-2.5" /> K
          </div>
        </button>
      </div>

      {/* Right: Actions, Collab & Profile */}
      <div className="flex items-center justify-end gap-3 flex-1">
        <div className="hidden md:flex items-center -space-x-2 mr-2">
          <TooltipProvider>
            {[
              { name: 'Alex', color: 'bg-blue-500', img: 'https://picsum.photos/seed/1/32/32' },
              { name: 'Sarah', color: 'bg-emerald-500', img: 'https://picsum.photos/seed/2/32/32' },
              { name: 'AI Forge', color: 'bg-primary', img: '' },
            ].map((collab, i) => (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <div className={cn("w-7 h-7 rounded-full border-2 border-card relative group cursor-pointer transition-transform hover:scale-110", collab.color)}>
                    {collab.img ? (
                      <img src={collab.img} className="w-full h-full rounded-full object-cover grayscale group-hover:grayscale-0 transition-all" alt={collab.name} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary text-[8px] font-black text-white">AI</div>
                    )}
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-card" />
                  </div>
                </TooltipTrigger>
                <TooltipContent className="bg-black border-white/10 text-[9px] font-bold uppercase tracking-widest">
                  {collab.name} is online
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
          <Button variant="ghost" size="icon" className="w-7 h-7 rounded-full bg-white/5 ml-4 hover:bg-primary/20 hover:text-primary border border-white/5">
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="h-8 w-px bg-white/10 mx-2 hidden lg:block" />

        {!isMobile && (
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 border border-white/5 rounded-lg text-muted-foreground hover:text-primary">
                    <History className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="bg-black border-white/10 text-[9px] font-bold uppercase">History</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button variant="ghost" size="sm" className="h-9 px-3 border border-white/5 rounded-lg text-[10px] font-black uppercase text-green-500 hover:bg-green-500/10 transition-all group" onClick={onBuild}>
              <Play className="w-3.5 h-3.5 mr-2 group-hover:fill-green-500" /> Build
            </Button>
            <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg text-[10px] font-black uppercase shadow-primary/20 transition-all" onClick={onBundle}>
              <Download className="h-4 w-4 mr-2" /> Bundle
            </Button>
          </div>
        )}

        <div className="h-8 w-px bg-white/10 mx-1 hidden sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 hover:bg-white/5 p-1.5 rounded-xl transition-all border border-transparent hover:border-white/10">
              <Avatar className="h-7 w-7 border border-white/20">
                <AvatarImage src="https://picsum.photos/seed/4/64/64" />
                <AvatarFallback className="bg-primary/20 text-primary text-[10px] font-bold">JD</AvatarFallback>
              </Avatar>
              <div className="hidden xl:flex flex-col items-start text-left">
                <span className="text-[10px] font-black uppercase text-white tracking-tighter">John Doe</span>
                <span className="text-[8px] font-bold text-muted-foreground/40 uppercase tracking-widest leading-none">Pro Architect</span>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 bg-black border-white/10 backdrop-blur-3xl p-2">
            <DropdownMenuLabel className="px-2 pb-2 pt-1">
              <div className="flex flex-col space-y-1">
                <p className="text-[11px] font-black uppercase text-white">Project Admin</p>
                <p className="text-[9px] text-muted-foreground font-medium truncate">john.doe@forge-studio.ai</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem className="text-[10px] uppercase font-bold tracking-widest cursor-pointer py-2" onClick={onNewProject}>
              <Plus className="w-3.5 h-3.5 mr-2 text-primary" /> New Project
            </DropdownMenuItem>
            <DropdownMenuItem className="text-[10px] uppercase font-bold tracking-widest cursor-pointer py-2" onClick={onSave}>
              <Save className="w-3.5 h-3.5 mr-2 text-primary" /> Save Snapshot
            </DropdownMenuItem>
            <DropdownMenuItem className="text-[10px] uppercase font-bold tracking-widest cursor-pointer py-2">
              <Share2 className="w-3.5 h-3.5 mr-2 text-primary" /> Collaboration
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem className="text-[10px] uppercase font-bold tracking-widest cursor-pointer py-2">
              <Settings className="w-3.5 h-3.5 mr-2 text-muted-foreground" /> IDE Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="text-[10px] uppercase font-bold tracking-widest cursor-pointer py-2 text-red-500 hover:bg-red-500/10 hover:text-red-500">
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
