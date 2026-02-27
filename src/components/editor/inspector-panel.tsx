
"use client";

import { VFile, ProjectTheme, DataSource } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, Type, Palette, Layout, MousePointer2, Box, Sparkles, Cpu, 
  Zap, Code, Database, Link, ArrowRight, AlignLeft, AlignCenter, 
  AlignRight, MoveHorizontal, Droplets, Trash2, PlayCircle, 
  Navigation, Globe, Bell, History, Info
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface InspectorPanelProps {
  activeFile: VFile | undefined;
  theme: ProjectTheme;
  onRefine: (p: string) => void;
  onDelete: () => void;
  dataSources?: DataSource[];
}

export function InspectorPanel({ activeFile, theme, onRefine, onDelete, dataSources = [] }: InspectorPanelProps) {
  const [rawStyle, setRawStyle] = useState("");
  const [contentUpdate, setContentUpdate] = useState("");
  const [selectedSourceId, setSelectedSourceId] = useState("");
  const [bgColor, setBgColor] = useState("#000000");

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

  const activeSource = dataSources.find(s => s.id === selectedSourceId);

  return (
    <ScrollArea className="flex-1">
      <div className="p-5 space-y-8 pb-12">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
              <h3 className="text-[11px] font-black uppercase tracking-widest text-white">{activeFile.name}</h3>
              <p className="text-[9px] text-primary font-mono uppercase tracking-tighter">Active Node</p>
           </div>
           <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={onDelete}>
              <Trash2 className="w-4 h-4" />
           </Button>
        </div>

        <Tabs defaultValue="props" className="w-full">
          <TabsList className="w-full grid grid-cols-4 bg-white/5 border border-white/5 p-1 rounded-xl h-10">
            <TabsTrigger value="props" className="text-[8px] font-black uppercase rounded-lg">Props</TabsTrigger>
            <TabsTrigger value="styles" className="text-[8px] font-black uppercase rounded-lg">Style</TabsTrigger>
            <TabsTrigger value="actions" className="text-[8px] font-black uppercase rounded-lg">Actions</TabsTrigger>
            <TabsTrigger value="data" className="text-[8px] font-black uppercase rounded-lg">Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="props" className="pt-6 space-y-8">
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
                <Layout className="w-3.5 h-3.5" /> Alignment & Layout
              </label>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" size="sm" className="h-8 p-0 border-white/5" onClick={() => onRefine("Align left.")}>
                  <AlignLeft className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 p-0 border-white/5" onClick={() => onRefine("Center horizontally.")}>
                  <AlignCenter className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 p-0 border-white/5" onClick={() => onRefine("Align right.")}>
                  <AlignRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="actions" className="pt-6 space-y-6">
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[9px] font-black uppercase text-primary">On Tap Action</label>
                <Zap className="w-3 h-3 text-primary animate-pulse" />
              </div>
              
              <div className="grid grid-cols-1 gap-2">
                {[
                  { label: 'Navigate to Screen', icon: <Navigation className="w-3 h-3" />, prompt: "Add navigation logic to this component to go to a movie details screen." },
                  { label: 'Open Bottom Sheet', icon: <Box className="w-3 h-3" />, prompt: "Add a bottom sheet action to this component." },
                  { label: 'Show Alert', icon: <Bell className="w-3 h-3" />, prompt: "Add an Alert notification when this is pressed." },
                  { label: 'API Request', icon: <Globe className="w-3 h-3" />, prompt: "Trigger an API fetch action when this is pressed." },
                ].map((action) => (
                  <Button 
                    key={action.label}
                    variant="outline" 
                    className="h-10 justify-start border-white/5 hover:bg-primary/5 text-[9px] font-bold uppercase text-white/60"
                    onClick={() => onRefine(action.prompt)}
                  >
                    <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center mr-3">{action.icon}</div>
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
            
            <p className="text-[8px] text-muted-foreground italic text-center px-4">
              Action logic is synthesized directly into your TypeScript event handlers.
            </p>
          </TabsContent>

          <TabsContent value="styles" className="pt-6 space-y-8">
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Droplets className="w-3.5 h-3.5" /> Background Color
              </label>
              <div className="flex gap-3">
                <div 
                  className="w-10 h-10 rounded-xl border border-white/10 shadow-lg relative overflow-hidden" 
                  style={{ backgroundColor: bgColor }} 
                >
                   <input type="color" className="absolute inset-0 opacity-0 cursor-pointer" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                </div>
                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-10 text-[11px] font-mono bg-black/40 border-white/5 rounded-xl flex-1" />
                <Button size="sm" className="h-10 bg-primary/10 text-primary" onClick={() => onRefine(`Set background to ${bgColor}`)}>Apply</Button>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 flex items-center gap-2">
                <Code className="w-3.5 h-3.5 text-primary" /> Raw StyleSheet
              </label>
              <textarea 
                className="w-full min-h-[100px] font-mono text-[10px] bg-black/40 border border-white/5 rounded-xl p-3 resize-none text-white/80"
                placeholder="flex: 1, backgroundColor: '#000'..."
                value={rawStyle}
                onChange={(e) => setRawStyle(e.target.value)}
              />
              <Button size="sm" className="w-full bg-primary/10 text-primary" onClick={() => onRefine(`Update style: ${rawStyle}`)}>Apply Custom CSS</Button>
            </div>
          </TabsContent>

          <TabsContent value="data" className="pt-6 space-y-8">
            <div className="space-y-6">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-sky-500" /> API Logic Mapper
              </label>
              <select 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 h-10 text-[11px] text-white/80 outline-none"
                value={selectedSourceId}
                onChange={(e) => setSelectedSourceId(e.target.value)}
              >
                <option value="">Select Generic Connector...</option>
                {dataSources.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {activeSource && (
                <Button size="sm" className="w-full h-10 bg-primary/20 text-primary border border-primary/30 text-[9px] font-black uppercase rounded-xl" onClick={() => onRefine(`Fetch data from ${activeSource.endpoint}`)}>
                  <Zap className="w-3.5 h-3.5 mr-2 fill-primary" /> Architect Binding
                </Button>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}
