
"use client";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Github, Sparkles, Cpu, Plus, Zap, Box, Video, Camera, Info, Terminal, Layout, Layers, List, Image as ImageIcon, Search, Shield, Database, LayoutTemplate } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SidebarAIProps {
  prompt: string;
  setPrompt: (p: string) => void;
  githubUrl: string;
  setGithubUrl: (url: string) => void;
  isGenerating: boolean;
  onGenerate: (customPrompt?: string, isClone?: boolean) => void;
  logs: string[];
}

const QUICK_PROMPTS = [
  { id: 'auth', label: 'Auth Flow', icon: <Shield className="w-3 h-3" />, prompt: 'Generate a professional authentication flow with Login, Signup, and Password Recovery screens using Expo and TypeScript.' },
  { id: 'netflix', label: 'Netflix Clone', icon: <Video className="w-3 h-3" />, prompt: 'Create a high-fidelity Netflix clone with a hero banner, horizontal scrolling movie categories, and a search screen.' },
  { id: 'data', label: 'Data API', icon: <Database className="w-3 h-3" />, prompt: 'Integrate a mock data API service and generate a dashboard to visualize user statistics and activity.' },
  { id: 'nav', label: 'Tab Nav', icon: <LayoutTemplate className="w-3 h-3" />, prompt: 'Architect a 5-tab navigation system with Home, Explore, Notifications, Messages, and Profile screens.' },
];

const PROJECT_ATOMS = [
  { name: 'Row', icon: <Layout className="w-3.5 h-3.5" />, dep: {} },
  { name: 'Column', icon: <Layout className="w-3.5 h-3.5 rotate-90" />, dep: {} },
  { name: 'Card', icon: <Box className="w-3.5 h-3.5" />, dep: {} },
  { name: 'FlatList', icon: <List className="w-3.5 h-3.5" />, dep: {} },
  { name: 'Blur View', icon: <Layers className="w-3.5 h-3.5" />, dep: { "expo-blur": "~14.0.0" } },
  { name: 'Video', icon: <Video className="w-3.5 h-3.5" />, dep: { "expo-video": "~2.0.0" } },
  { name: 'Camera', icon: <Camera className="w-3.5 h-3.5" />, dep: { "expo-camera": "~16.0.0" } },
  { name: 'Icon', icon: <Zap className="w-3.5 h-3.5" />, dep: { "@expo/vector-icons": "^14.0.0" } },
  { name: 'Image', icon: <ImageIcon className="w-3.5 h-3.5" />, dep: { "expo-image": "~2.0.0" } },
  { name: 'Native Mod', icon: <Terminal className="w-3.5 h-3.5" />, dep: {} },
];

export function SidebarAI({ prompt, setPrompt, githubUrl, setGithubUrl, isGenerating, onGenerate, logs }: SidebarAIProps) {
  return (
    <div className="p-4 space-y-6">
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-primary/5 border border-primary/10 flex items-start gap-3">
          <Info className="w-4 h-4 text-primary mt-0.5" />
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Gemini 2.5 Flash is tuned for <span className="text-primary font-bold">Expo SDK 55</span>. 
            Describe a complete app or drop a GitHub URL to start architecting.
          </p>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
            <Sparkles className="w-3 h-3 text-primary" /> Quick Forge
          </label>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_PROMPTS.map(item => (
              <Button 
                key={item.id}
                variant="outline" 
                size="sm" 
                className="h-9 px-2 text-[9px] font-bold uppercase border-white/5 bg-white/[0.02] hover:bg-primary/10"
                onClick={() => onGenerate(item.prompt)}
                disabled={isGenerating}
              >
                {item.icon}
                <span className="ml-2">{item.label}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
            <Github className="w-3 h-3" /> GitHub Repository
          </label>
          <div className="flex gap-2">
            <Input 
              placeholder="https://github.com/..." 
              className="h-9 bg-muted/10 text-xs border-white/5 focus:ring-primary" 
              value={githubUrl} 
              onChange={(e) => setGithubUrl(e.target.value)} 
            />
            <Button size="sm" className="h-9 px-3 bg-white/5 hover:bg-white/10" onClick={() => onGenerate(undefined, true)} disabled={isGenerating}>
              Clone
            </Button>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">App Vision</label>
          <Textarea 
            placeholder="e.g., 'A Netflix clone with movie categories, search, and details...'" 
            className="min-h-[140px] text-xs bg-muted/10 border-white/5 focus:ring-primary leading-relaxed" 
            value={prompt} 
            onChange={(e) => setPrompt(e.target.value)} 
          />
          <Button 
            className="w-full bg-primary hover:bg-primary/90 h-12 font-black shadow-xl shadow-primary/20 rounded-xl transition-all active:scale-95" 
            onClick={() => onGenerate()} 
            disabled={isGenerating}
          >
            {isGenerating ? <Cpu className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {isGenerating ? "FORGING PROJECT..." : "GENERATE PROJECT"}
          </Button>
        </div>
      </div>

      <div className="space-y-3 pt-6 border-t border-white/5">
        <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
          <Zap className="w-3 h-3 text-yellow-500" /> Native Atoms
        </label>
        <div className="grid grid-cols-2 gap-2">
          {PROJECT_ATOMS.map(item => (
            <div 
              key={item.name}
              className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-primary/10 hover:border-primary/20 cursor-grab transition-all text-[9px] font-black uppercase tracking-widest group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                {item.icon}
              </div>
              {item.name}
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-white/5">
        <div className="bg-black/40 rounded-xl p-4 font-mono text-[9px] text-primary/60 min-h-[120px] max-h-[120px] overflow-auto space-y-1.5 scrollbar-hide border border-white/5">
          {logs.map((log, i) => <div key={i} className="opacity-80">{log}</div>)}
          {isGenerating && <div className="animate-pulse text-primary">_ SYSTEM_BUSY: Generating code...</div>}
        </div>
      </div>
    </div>
  );
}
