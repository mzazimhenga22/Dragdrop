
"use client";

import { VFile, ProjectTheme } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Smartphone, Type, Palette, Layout, MousePointer2, Settings2, Box, Sparkles } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface InspectorPanelProps {
  activeFile: VFile | undefined;
  theme: ProjectTheme;
  onRefine: (p: string) => void;
}

export function InspectorPanel({ activeFile, theme, onRefine }: InspectorPanelProps) {
  if (!activeFile || activeFile.type !== 'screen') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-30">
        <MousePointer2 className="w-12 h-12 mb-4" />
        <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
          Select a screen element to inspect properties
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-8">
        <Tabs defaultValue="props" className="w-full">
          <TabsList className="w-full grid grid-cols-2 bg-muted/10">
            <TabsTrigger value="props" className="text-[9px] font-black uppercase">Props</TabsTrigger>
            <TabsTrigger value="styles" className="text-[9px] font-black uppercase">Styles</TabsTrigger>
          </TabsList>
          
          <TabsContent value="props" className="pt-4 space-y-6">
            <div className="space-y-4">
              <label className="text-[9px] font-black uppercase text-primary/60 tracking-widest flex items-center gap-2">
                <Box className="w-3 h-3" /> Layout Tokens
              </label>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Safe Area Padding</span>
                  <span className="text-[10px] font-mono">True</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">StatusBar</span>
                  <span className="text-[10px] font-mono">Light</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-primary/60 tracking-widest flex items-center gap-2">
                <Type className="w-3 h-3" /> Typography
              </label>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full h-9 text-[10px] font-bold uppercase justify-start"
                  onClick={() => onRefine("Make all header text larger and more bold.")}
                >
                  <Sparkles className="w-3 h-3 mr-2 text-primary" /> Refine Titles
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="styles" className="pt-4 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">Opacity</Label>
                <span className="text-[10px] font-mono">1.0</span>
              </div>
              <Slider defaultValue={[100]} max={100} step={1} />
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground">Shadow Intensity</Label>
              <Slider defaultValue={[20]} max={100} step={1} />
            </div>
            
            <Button 
              className="w-full bg-primary/10 text-primary border border-primary/20 h-10 text-[10px] font-black uppercase mt-4"
              onClick={() => onRefine("Add a cinematic glassmorphic background to the main container.")}
            >
              Apply Cinematic FX
            </Button>
          </TabsContent>
        </Tabs>

        <div className="pt-8 border-t border-white/5">
           <div className="p-4 rounded-xl bg-muted/20 border border-white/5 space-y-3">
              <div className="flex items-center gap-2">
                <Settings2 className="w-3.5 h-3.5 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest">System Settings</span>
              </div>
              <p className="text-[9px] text-muted-foreground leading-relaxed italic">
                These properties are synchronized with the generated TypeScript StyleSheet objects.
              </p>
           </div>
        </div>
      </div>
    </ScrollArea>
  );
}
