
"use client";

import { ProjectTheme } from '@/app/editor/types';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Palette, 
  RefreshCcw, 
  Sparkles, 
  Droplets, 
  Box, 
  Wand2, 
  Check, 
  ShieldCheck, 
  UserPlus, 
  Zap,
  Layout,
  Globe
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SidebarThemeProps {
  theme: ProjectTheme;
  setTheme: (t: ProjectTheme) => void;
  onApply: () => void;
  onQuickForge?: (instruction: string) => void;
}

export function SidebarTheme({ theme, setTheme, onApply, onQuickForge }: SidebarThemeProps) {
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = () => {
    setIsApplying(true);
    onApply();
    setTimeout(() => setIsApplying(false), 2000);
  };

  return (
    <div className="p-5 space-y-10 h-full overflow-y-auto pb-32 scrollbar-hide">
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
               <input 
                 type="color" 
                 className="absolute inset-0 opacity-0 cursor-pointer"
                 value={theme.primary}
                 onChange={(e) => setTheme({ ...theme, primary: e.target.value })}
               />
               <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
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
             <Label className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground">Page Background</Label>
             <span className="text-[9px] font-mono text-muted-foreground uppercase">{theme.background}</span>
          </div>
          <div className="flex gap-3">
            <div 
              className="w-12 h-12 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden group cursor-pointer" 
              style={{ backgroundColor: theme.background }} 
            >
               <input 
                 type="color" 
                 className="absolute inset-0 opacity-0 cursor-pointer"
                 value={theme.background}
                 onChange={(e) => setTheme({ ...theme, background: e.target.value })}
               />
               <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <Droplets className="w-4 h-4 text-white" />
               </div>
            </div>
            <Input 
              value={theme.background} 
              onChange={(e) => setTheme({ ...theme, background: e.target.value })} 
              className="h-12 text-[11px] font-mono uppercase bg-white/[0.02] border-white/5 focus-visible:ring-primary/20 rounded-xl flex-1"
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

      <div className="space-y-4 pt-4 border-t border-white/5">
        <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-sky-400 flex items-center gap-2.5">
          <Wand2 className="w-4 h-4" /> Quick Forge UI
        </h3>
        <p className="text-[10px] text-muted-foreground opacity-60 leading-relaxed">
          Instantly synthesize complex high-fidelity screens.
        </p>
        
        <div className="grid grid-cols-1 gap-3">
          <Button 
            variant="outline" 
            className="h-20 border border-white/10 bg-white/[0.02] hover:bg-primary/5 hover:border-primary/20 flex flex-col items-start gap-1 p-4 rounded-2xl group transition-all"
            onClick={() => onQuickForge?.("Architect a high-fidelity Signup screen with modern blurred background, glassmorphic card, and professional social auth buttons for Google, Facebook, and GitHub. Use Expo SDK 55 standards and Lucide icons.")}
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-black uppercase tracking-widest text-white group-hover:text-primary">Signup Screen</span>
              <ShieldCheck className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <span className="text-[8px] text-muted-foreground font-medium uppercase tracking-tight">Social Auth + Glassmorphism</span>
          </Button>

          <Button 
            variant="outline" 
            className="h-20 border border-white/10 bg-white/[0.02] hover:bg-sky-400/5 hover:border-sky-400/20 flex flex-col items-start gap-1 p-4 rounded-2xl group transition-all"
            onClick={() => onQuickForge?.("Architect a premium Onboarding screen with animated walkthrough steps, high-fidelity mock data, and a cinematic finish button. Use Expo SDK 55.")}
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-black uppercase tracking-widest text-white group-hover:text-sky-400">Onboarding Flow</span>
              <Globe className="w-4 h-4 text-muted-foreground group-hover:text-sky-400 transition-colors" />
            </div>
            <span className="text-[8px] text-muted-foreground font-medium uppercase tracking-tight">Step-by-step synthesized logic</span>
          </Button>
        </div>
      </div>

      <div className="pt-6 border-t border-white/5 space-y-3">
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
      </div>
    </div>
  );
}
