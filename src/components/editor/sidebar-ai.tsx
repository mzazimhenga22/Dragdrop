
"use client";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Github, Sparkles, Cpu, Plus } from 'lucide-react';

interface SidebarAIProps {
  prompt: string;
  setPrompt: (p: string) => void;
  githubUrl: string;
  setGithubUrl: (url: string) => void;
  isGenerating: boolean;
  onGenerate: (isClone?: boolean) => void;
  logs: string[];
}

const PROJECT_ATOMS = [
  { name: 'Row', dep: {} },
  { name: 'Card', dep: {} },
  { name: 'Native Module', dep: {} },
  { name: 'Blur View', dep: { "expo-blur": "~13.0.0" } },
  { name: 'Video Player', dep: { "expo-av": "~15.0.0" } },
  { name: 'Camera', dep: { "expo-camera": "~16.0.0" } },
];

export function SidebarAI({ prompt, setPrompt, githubUrl, setGithubUrl, isGenerating, onGenerate, logs }: SidebarAIProps) {
  return (
    <div className="p-4 space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
            <Github className="w-3 h-3" /> GitHub Clone
          </label>
          <div className="flex gap-2">
            <Input placeholder="repo url..." className="h-9 bg-muted/10 text-xs" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
            <Button size="sm" className="h-9 px-3" onClick={() => onGenerate(true)} disabled={isGenerating}>Clone</Button>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Mobile Vision</label>
          <Textarea placeholder="Describe your mobile app vision..." className="min-h-[120px] text-xs bg-muted/10" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          <Button className="w-full bg-primary h-11 font-bold" onClick={() => onGenerate(false)} disabled={isGenerating}>
            {isGenerating ? <Cpu className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {isGenerating ? "FORGING..." : "GENERATE PROJECT"}
          </Button>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-border/30">
        <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Drag & Drop Atoms</label>
        <div className="grid grid-cols-2 gap-2">
          {PROJECT_ATOMS.map(item => (
            <div 
              key={item.name} 
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('atomName', item.name);
                e.dataTransfer.setData('atomDeps', JSON.stringify(item.dep));
              }}
              className="flex items-center gap-2 p-3 rounded-lg border border-border/50 bg-muted/5 hover:bg-primary/10 cursor-grab active:cursor-grabbing transition-all text-[10px] font-bold uppercase tracking-tight group"
            >
              <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <Plus className="w-3 h-3" />
              </div>
              {item.name}
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border/30">
        <div className="bg-black/40 rounded-lg p-3 font-mono text-[9px] text-primary/60 min-h-[120px] space-y-1">
          {logs.map((log, i) => <div key={i}>{log}</div>)}
          {isGenerating && <div className="animate-pulse">_</div>}
        </div>
      </div>
    </div>
  );
}
