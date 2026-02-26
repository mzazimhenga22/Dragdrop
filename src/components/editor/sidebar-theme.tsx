
"use client";

import { ProjectTheme } from '@/app/editor/types';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Palette, RefreshCcw, Sparkles } from 'lucide-react';

interface SidebarThemeProps {
  theme: ProjectTheme;
  setTheme: (t: ProjectTheme) => void;
  onApply: () => void;
}

export function SidebarTheme({ theme, setTheme, onApply }: SidebarThemeProps) {
  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
          <Palette className="w-4 h-4" /> Global Style Tokens
        </h3>
        <p className="text-[10px] text-muted-foreground opacity-60">Sync brand identity across all generated screens.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Primary Identity</Label>
          <div className="flex gap-3">
            <div 
              className="w-10 h-10 rounded-xl border border-white/10 shadow-inner" 
              style={{ backgroundColor: theme.primary }} 
            />
            <Input 
              value={theme.primary} 
              onChange={(e) => setTheme({ ...theme, primary: e.target.value })} 
              className="h-10 text-xs font-mono uppercase bg-muted/10 border-white/5"
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Secondary Accent</Label>
          <div className="flex gap-3">
            <div 
              className="w-10 h-10 rounded-xl border border-white/10 shadow-inner" 
              style={{ backgroundColor: theme.secondary }} 
            />
            <Input 
              value={theme.secondary} 
              onChange={(e) => setTheme({ ...theme, secondary: e.target.value })} 
              className="h-10 text-xs font-mono uppercase bg-muted/10 border-white/5"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Border Radius</Label>
            <span className="text-[10px] font-mono opacity-40">{theme.radius}px</span>
          </div>
          <Slider 
            value={[theme.radius]} 
            max={32} 
            step={1} 
            onValueChange={([v]) => setTheme({ ...theme, radius: v })} 
          />
        </div>
      </div>

      <div className="pt-6 border-t border-white/5 space-y-3">
        <Button className="w-full bg-primary hover:bg-primary/90 h-12 font-black uppercase tracking-widest text-[10px]" onClick={onApply}>
          Apply To All Files <RefreshCcw className="ml-2 w-3.5 h-3.5" />
        </Button>
        <Button variant="outline" className="w-full border-white/10 h-12 font-bold uppercase text-[10px]">
          Generate Color Palette <Sparkles className="ml-2 w-3.5 h-3.5 text-secondary" />
        </Button>
      </div>

      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
        <p className="text-[9px] text-primary/60 italic leading-relaxed">
          "Gemini automatically updates your StyleSheet definitions when you apply theme changes."
        </p>
      </div>
    </div>
  );
}
