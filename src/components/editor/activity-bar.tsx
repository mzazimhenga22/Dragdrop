
"use client";

import { Files, Search, Sparkles, MessageSquare, Palette, Settings, Layers, Network, LayoutTemplate, Braces, Zap, Database } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ActivityBarProps {
  active: 'explorer' | 'search' | 'forge' | 'chat' | 'theme' | 'templates' | 'schematic' | 'icons' | 'state';
  onSelect: (a: 'explorer' | 'search' | 'forge' | 'chat' | 'theme' | 'templates' | 'schematic' | 'icons' | 'state') => void;
}

export function ActivityBar({ active, onSelect }: ActivityBarProps) {
  const items = [
    { id: 'explorer', icon: Files, label: 'Explorer & Logic' },
    { id: 'schematic', icon: Network, label: 'Widget Tree' },
    { id: 'state', icon: Database, label: 'App State' },
    { id: 'icons', icon: Sparkles, label: 'Icon Forge' },
    { id: 'search', icon: Search, label: 'Global Search' },
    { id: 'forge', icon: Zap, label: 'AI Architect' },
    { id: 'templates', icon: LayoutTemplate, label: 'Templates' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'theme', icon: Palette, label: 'Appearance' },
  ];

  return (
    <div className="w-[48px] bg-[#0d0d0d] border-r flex flex-col items-center py-4 shrink-0 z-50">
      <TooltipProvider delayDuration={0}>
        <div className="flex-1 flex flex-col gap-4">
          {items.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onSelect(item.id as any)}
                  className={cn(
                    "w-12 h-12 flex items-center justify-center transition-all relative group",
                    active === item.id ? "text-primary" : "text-muted-foreground opacity-40 hover:opacity-100"
                  )}
                >
                  <item.icon className={cn("w-[22px] h-[22px]", active === item.id && "drop-shadow-[0_0_8px_rgba(213,74,247,0.4)]")} />
                  {active === item.id && (
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-[2px] bg-primary rounded-r-full" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-[10px] font-bold uppercase bg-black border-white/10">
                {item.label}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex flex-col gap-4 mt-auto">
          <button className="w-12 h-12 flex items-center justify-center text-muted-foreground opacity-40 hover:opacity-100 transition-all">
            <Braces className="w-[20px] h-[20px]" />
          </button>
          <button className="w-12 h-12 flex items-center justify-center text-muted-foreground opacity-40 hover:opacity-100 transition-all">
            <Settings className="w-[20px] h-[20px]" />
          </button>
        </div>
      </TooltipProvider>
    </div>
  );
}
