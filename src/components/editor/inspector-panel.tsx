"use client";

import { VFile, ProjectTheme } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Smartphone, Type, Palette, Layout, MousePointer2, Settings2, Box, Sparkles, Activity, Cpu, Zap, ShieldCheck, Code, Layers } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface InspectorPanelProps {
  activeFile: VFile | undefined;
  theme: ProjectTheme;
  onRefine: (p: string) => void;
}

export function InspectorPanel({ activeFile, theme, onRefine }: InspectorPanelProps) {
  const [rawStyle, setRawStyle] = useState("");
  const [contentUpdate, setContentUpdate] = useState("");

  if (!activeFile || (activeFile.type !== 'screen' && activeFile.type !== 'native')) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-30 gap-6">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center animate-[spin_10s_linear_infinite]">
           <MousePointer2 className="w-6 h-6" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed max-w-[140px]">
          Select a UI component to inspect properties
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="p-5 space-y-8 pb-12">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
              <h3 className="text-[11px] font-black uppercase tracking-widest text-white">{activeFile.name}</h3>
              <p className="text-[9px] text-primary font-mono uppercase tracking-tighter">Active Node</p>
           </div>
           <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              {activeFile.type === 'native' ? <Cpu className="w-4 h-4 text-primary" /> : <Box className="w-4 h-4 text-primary" />}
           </div>
        </div>

        <Tabs defaultValue="props" className="w-full">
          <TabsList className="w-full grid grid-cols-2 bg-white/5 border border-white/5 p-1 rounded-xl h-10">
            <TabsTrigger value="props" className="text-[9px] font-black uppercase rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Properties</TabsTrigger>
            <TabsTrigger value="styles" className="text-[9px] font-black uppercase rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all">StyleSheet</TabsTrigger>
          </TabsList>
          
          <TabsContent value="props" className="pt-6 space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Type className="w-3.5 h-3.5" /> Content Editor
              </label>
              <div className="space-y-3">
                <Input 
                  placeholder="Change text content..." 
                  className="bg-black/40 border-white/5 text-[11px] h-10 rounded-xl"
                  value={contentUpdate}
                  onChange={(e) => setContentUpdate(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && contentUpdate.trim()) {
                      onRefine(`Update the text of the selected component to: "${contentUpdate}"`);
                      setContentUpdate("");
                    }
                  }}
                />
                <Button 
                  size="sm" 
                  className="w-full bg-primary/10 hover:bg-primary/20 text-primary border-none text-[9px] font-black uppercase h-8 rounded-lg"
                  onClick={() => {
                    if (contentUpdate.trim()) {
                      onRefine(`Update the text of the selected component to: "${contentUpdate}"`);
                      setContentUpdate("");
                    }
                  }}
                >
                  Update Content
                </Button>
              </div>
            </div>

            <div className="space-y-5 pt-8 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Layout className="w-3.5 h-3.5" /> Layout Tokens
              </label>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center group">
                  <span className="text-[10px] text-white/60 uppercase font-bold tracking-tight">Safe Area</span>
                  <div className="px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-[8px] font-black text-green-500">ENABLED</div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-white/60 uppercase font-bold tracking-tight">Flex Direction</span>
                  <span className="text-[10px] font-mono text-primary">column</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-[10px] text-white/60 uppercase font-bold tracking-tight">Padding</span>
                    <span className="text-[10px] font-mono opacity-40">24dp</span>
                  </div>
                  <Slider defaultValue={[24]} max={64} step={4} />
                </div>
              </div>
            </div>

            <div className="space-y-5 pt-8 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Type className="w-3.5 h-3.5" /> Typography
              </label>
              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full h-10 text-[10px] font-black uppercase justify-start border-white/5 bg-white/[0.02] hover:bg-primary/10 hover:border-primary/20 transition-all group"
                  onClick={() => onRefine("Make all header text larger and more bold.")}
                >
                  <Sparkles className="w-3.5 h-3.5 mr-3 text-primary group-hover:animate-pulse" /> AI Refine Titles
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full h-10 text-[10px] font-black uppercase justify-start border-white/5 bg-white/[0.02] hover:bg-primary/10 hover:border-primary/20 transition-all group"
                  onClick={() => onRefine("Change font family to a high-fidelity sans-serif.")}
                >
                  <Palette className="w-3.5 h-3.5 mr-3 text-secondary group-hover:rotate-12 transition-transform" /> Global Font Sync
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="styles" className="pt-6 space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-5">
               <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-[10px] font-bold uppercase text-white/60 tracking-tight">Corner Radius</Label>
                  <span className="text-[10px] font-mono text-primary">{theme.radius}px</span>
                </div>
                <Slider value={[theme.radius]} max={40} step={2} />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-[10px] font-bold uppercase text-white/60 tracking-tight">Surface Opacity</Label>
                  <span className="text-[10px] font-mono text-primary">0.95</span>
                </div>
                <Slider defaultValue={[95]} max={100} step={1} />
              </div>
            </div>

            {/* AI Style Presets */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-cyan-400" /> AI Style Presets
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Glass', icon: <Layers className="w-3 h-3" />, prompt: 'Apply a high-fidelity glassmorphism effect with native blur and subtle borders to all cards and headers.' },
                  { name: 'Sleek Dark', icon: <Smartphone className="w-3 h-3" />, prompt: 'Redesign the UI using a sleek dark professional style with high contrast.' },
                  { name: 'Cyberpunk', icon: <Zap className="w-3 h-3" />, prompt: 'Transform the aesthetic to a cyberpunk look using neon accents and glowing elements.' },
                  { name: 'Neumorphic', icon: <Activity className="w-3 h-3" />, prompt: 'Apply a soft neumorphic design style with subtle depth and elevation.' },
                ].map((preset) => (
                  <Button
                    key={preset.name}
                    variant="outline"
                    className="h-auto flex flex-col items-center gap-2 p-3 bg-white/[0.02] border-white/5 hover:bg-primary/10 hover:border-primary/30 group transition-all"
                    onClick={() => onRefine(preset.prompt)}
                  >
                    <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                      {preset.icon}
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-tighter opacity-60 group-hover:opacity-100">{preset.name}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom StyleSheet Injection */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest flex items-center gap-2">
                <Code className="w-3.5 h-3.5 text-primary" /> Raw StyleSheet
              </label>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-white/5 rounded-xl blur opacity-50 transition duration-500" />
                <textarea 
                  className="w-full relative min-h-[100px] font-mono text-[10px] bg-black/40 border border-white/5 rounded-xl p-3 leading-relaxed scrollbar-hide resize-none text-white/80"
                  placeholder="flex: 1, backgroundColor: '#000'..."
                  value={rawStyle}
                  onChange={(e) => setRawStyle(e.target.value)}
                />
                <Button 
                  size="sm" 
                  className="w-full mt-2 bg-primary/10 hover:bg-primary/20 text-primary border-none text-[9px] font-black uppercase h-8 rounded-lg"
                  onClick={() => {
                    if (rawStyle.trim()) {
                      onRefine(`Update the selected component style directly with these properties: ${rawStyle}`);
                    }
                  }}
                >
                  Apply Custom CSS
                </Button>
              </div>
            </div>
            
            <Button 
              className="w-full bg-primary/10 text-primary border border-primary/20 h-12 text-[10px] font-black uppercase mt-4 hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/5 group"
              onClick={() => onRefine("Add a cinematic glassmorphic background to the main container.")}
            >
              <Zap className="w-4 h-4 mr-2 fill-primary group-hover:fill-white transition-colors" /> Apply Cinematic FX
            </Button>
          </TabsContent>
        </Tabs>

        <div className="pt-10 border-t border-white/5 space-y-4">
           <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-green-500" /> Native Bridge
           </label>
           
           <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span className="text-[10px] font-bold uppercase text-white/80">SDK 55 Sync</span>
                 </div>
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              </div>
              <div className="flex items-center justify-between opacity-60">
                 <div className="flex items-center gap-3">
                    <Cpu className="w-4 h-4 text-primary" />
                    <span className="text-[10px] font-bold uppercase text-white/80">JSI Runtime</span>
                 </div>
                 <span className="text-[9px] font-mono">0.4ms</span>
              </div>
              <p className="text-[9px] text-muted-foreground leading-relaxed italic border-t border-white/5 pt-3">
                Styles are JIT-compiled for Hermes engine compatibility.
              </p>
           </div>
        </div>
      </div>
    </ScrollArea>
  );
}
