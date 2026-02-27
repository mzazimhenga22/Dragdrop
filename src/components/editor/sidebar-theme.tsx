
"use client";

import { ProjectTheme } from '@/app/editor/types';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Palette, RefreshCcw, Sparkles, Droplets, Box, Wand2, Check } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SidebarThemeProps {
  theme: ProjectTheme;
  setTheme: (t: ProjectTheme) => void;
  onApply: () => void;
}

export function SidebarTheme({ theme, setTheme, onApply }: SidebarThemeProps) {
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = () => {
    setIsApplying(true);
    onApply();
    setTimeout(() => setIsApplying(false), 2000);
  };

  return (
    <div className="p-5 space-y-10">
      <div className="space-y-2">
        <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary flex items-center gap-2.5">
          <Palette className="w-4 h-4" /> Branding tokens
        </h3>
        <p className="text-[10px] text-muted-foreground opacity-60 leading-relaxed">
          Sync brand identity across all generated TypeScript StyleSheet modules.
        </p>
      </div>

      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
             <Label className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground">Primary Accent</Label>
             <span className="text-[9px] font-mono text-primary/60 uppercase">{theme.primary}</span>
          </div>
          <div className="flex gap-3">
            <div 
              className="w-12 h-12 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden group cursor-pointer" 
              style={{ backgroundColor: theme.primary }} 
            >
               <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Droplets className="w-4 h-4 text-white" />
               </div>
            </div>
            <Input 
              value={theme.primary} 
              onChange={(e) => setTheme({ ...theme, primary: e.target.value })} 
              className="h-12 text-[11px] font-mono uppercase bg-white/[0.02] border-white/5 focus-visible:ring-primary/20 rounded-xl flex-1"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
             <Label className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground">Secondary Identity</Label>
             <span className="text-[9px] font-mono text-secondary/60 uppercase">{theme.secondary}</span>
          </div>
          <div className="flex gap-3">
            <div 
              className="w-12 h-12 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden group cursor-pointer" 
              style={{ backgroundColor: theme.secondary }} 
            >
               <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Droplets className="w-4 h-4 text-white" />
               </div>
            </div>
            <Input 
              value={theme.secondary} 
              onChange={(e) => setTheme({ ...theme, secondary: e.target.value })} 
              className="h-12 text-[11px] font-mono uppercase bg-white/[0.02] border-white/5 focus-visible:ring-secondary/20 rounded-xl flex-1"
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <Label className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground">Global Border Radius</Label>
            <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-md">{theme.radius}px</span>
          </div>
          <Slider 
            value={[theme.radius]} 
            max={32} 
            step={1} 
            onValueChange={([v]) => setTheme({ ...theme, radius: v })} 
            className="py-2"
          />
        </div>
      </div>

      <div className="pt-10 border-t border-white/5 space-y-3">
        <Button 
          disabled={isApplying}
          className={cn(
            "w-full h-14 font-black uppercase tracking-[0.15em] text-[10px] rounded-2xl transition-all relative overflow-hidden",
            isApplying ? "bg-green-500 hover:bg-green-500" : "bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(213,74,247,0.2)]"
          )} 
          onClick={handleApply}
        >
          {isApplying ? (
            <span className="flex items-center gap-2">TOKENS SYNCED <Check className="w-4 h-4" /></span>
          ) : (
            <span className="flex items-center gap-2">REGENERATE STYLES <RefreshCcw className="w-3.5 h-3.5" /></span>
          )}
        </Button>
        <Button variant="outline" className="w-full border-white/10 bg-white/[0.02] h-14 font-bold uppercase text-[9px] tracking-[0.1em] rounded-2xl hover:bg-white/5 group">
          <Sparkles className="mr-2.5 w-4 h-4 text-secondary group-hover:animate-pulse" /> Auto-Generate Palette
        </Button>
      </div>

      <div className="p-5 rounded-[24px] bg-primary/5 border border-primary/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
        <p className="text-[10px] text-primary/70 italic leading-relaxed">
          "Gemini Forge automatically maps your tokens to Tailwind-compatible StyleSheet objects during synthesis."
        </p>
      </div>
    </div>
  );
}
