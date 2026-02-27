"use client";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Github, Sparkles, Cpu, Plus, Zap, Box, Video, Camera, Info, Terminal, 
  Layout, Layers, List, Image as ImageIcon, Search, Shield, Database, 
  LayoutTemplate, MessageSquare, CreditCard, Map, BarChart3, X, Smile, 
  Square, Type, Send, User as UserIcon, Bot, Film, Menu, Play, Link, 
  Navigation, BellRing, Share2, Eye, MousePointerClick, Wand2, Loader2, Star,
  Activity as ActivityIcon, BarChart, LineChart as LineChartIcon, PieChart as PieChartIcon,
  MessageCircle, Users, LogIn, Cloud, Globe, Lock
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useRef, useState, useEffect } from 'react';

interface SidebarAIProps {
  activeTab?: 'forge' | 'chat';
  prompt: string;
  setPrompt: (p: string) => void;
  githubUrl: string;
  setGithubUrl: (url: string) => void;
  isGenerating: boolean;
  onGenerate: (customPrompt?: string, isClone?: boolean, intent?: 'create' | 'refine', imageBase64?: string, imagesBase64?: string[]) => void;
  logs: string[];
  chatHistory?: { role: 'user' | 'assistant', content: string }[];
}

const DATA_SOURCES = [
  { id: 'tmdb-trending', name: 'TMDB Trending', icon: <Database className="w-4 h-4 text-green-500" />, desc: 'Trending movies & shows' },
  { id: 'tmdb-popular', name: 'TMDB Popular', icon: <Box className="w-4 h-4 text-green-500" />, desc: 'Currently popular titles' },
];

const CLOUD_SERVICES = [
  { name: 'FirebaseFirestore', icon: <Database className="w-4 h-4 text-orange-500" />, desc: 'Realtime NoSQL' },
  { name: 'FirebaseAuth', icon: <Lock className="w-4 h-4 text-orange-500" />, desc: 'User Authentication' },
  { name: 'FirebaseStorage', icon: <Cloud className="w-4 h-4 text-orange-500" />, desc: 'Media & File Hosting' },
  { name: 'FirebaseAnalytics', icon: <ActivityIcon className="w-4 h-4 text-orange-500" />, desc: 'Event Tracking' },
];

const PROJECT_ATOMS = [
  { name: 'Header', icon: <LayoutTemplate className="w-4 h-4" />, desc: 'Screen Top Navigation' },
  { name: 'Row', icon: <Layout className="w-4 h-4" />, desc: 'Generic Horizontal Row' },
  { name: 'Column', icon: <Layout className="w-4 h-4 rotate-90" />, desc: 'Generic Vertical Column' },
  { name: 'Card', icon: <Square className="w-4 h-4" />, desc: 'Styled Container Card' },
  { name: 'Section', icon: <Layers className="w-4 h-4" />, desc: 'Grouped content area' },
  { name: 'Spacer', icon: <ActivityIcon className="w-4 h-4" />, desc: 'Flexible negative space' },
  { name: 'Text', icon: <Type className="w-4 h-4" />, desc: 'Typography & labeling' },
  { name: 'Image', icon: <ImageIcon className="w-4 h-4" />, desc: 'High-fidelity asset display' },
];

const EXPO_POWER_ATOMS = [
  { name: 'Video', icon: <Video className="w-4 h-4 text-orange-400" />, desc: 'Expo AV Player' },
  { name: 'Map', icon: <Map className="w-4 h-4 text-green-400" />, desc: 'Interactive Maps' },
  { name: 'Lottie', icon: <Sparkles className="w-4 h-4 text-blue-400" />, desc: 'Vector Animations' },
  { name: 'Camera', icon: <Camera className="w-4 h-4 text-red-400" />, desc: 'Device Viewfinder' },
];

const CHART_ATOMS = [
  { name: 'BarChart', icon: <BarChart className="w-4 h-4 text-yellow-500" />, desc: 'Vertical data comparison' },
  { name: 'LineChart', icon: <LineChartIcon className="w-4 h-4 text-blue-500" />, desc: 'Trend visualization' },
  { name: 'PieChart', icon: <PieChartIcon className="w-4 h-4 text-green-500" />, desc: 'Distribution analysis' },
];

const SOCIAL_ATOMS = [
  { name: 'ProfileCard', icon: <UserIcon className="w-4 h-4 text-pink-400" />, desc: 'User bio & stats' },
  { name: 'FeedItem', icon: <MessageCircle className="w-4 h-4 text-sky-400" />, desc: 'Social post layout' },
  { name: 'AuthButtons', icon: <LogIn className="w-4 h-4 text-indigo-400" />, desc: 'Social login cluster' },
];

const FORM_ATOMS = [
  { name: 'Input', icon: <Type className="w-4 h-4 text-zinc-400" />, desc: 'Text entry field' },
  { name: 'Switch', icon: <Zap className="w-4 h-4 text-yellow-400" />, desc: 'Toggle setting' },
  { name: 'Slider', icon: <List className="w-4 h-4 text-zinc-400" />, desc: 'Range selector' },
  { name: 'Checkbox', icon: <Square className="w-4 h-4 text-zinc-400" />, desc: 'Multiple selection' },
];

const ADVANCED_LAYOUTS = [
  { name: 'FlashList', icon: <List className="w-4 h-4 text-blue-500" />, desc: 'High-performance list' },
  { name: 'BlurView', icon: <Layers className="w-4 h-4 text-cyan-400" />, desc: 'Native glass effect' },
  { name: 'Tabs', icon: <LayoutTemplate className="w-4 h-4 text-indigo-400" />, desc: 'Tabbed navigation' },
  { name: 'ParallaxHeader', icon: <Layout className="w-4 h-4 text-pink-400" />, desc: 'Sticky image header' },
];

const NATIVE_API_ATOMS = [
  { name: 'Location', icon: <Navigation className="w-4 h-4 text-emerald-400" />, desc: 'GPS & Geolocation' },
  { name: 'Biometrics', icon: <Shield className="w-4 h-4 text-zinc-400" />, desc: 'FaceID / Fingerprint' },
  { name: 'Notifications', icon: <BellRing className="w-4 h-4 text-amber-400" />, desc: 'Push messaging' },
  { name: 'Haptics', icon: <Zap className="w-4 h-4 text-yellow-500" />, desc: 'Native vibration' },
];

export function SidebarAI({ activeTab = 'forge', prompt, setPrompt, githubUrl, setGithubUrl, isGenerating, onGenerate, logs, chatHistory = [] }: SidebarAIProps) {
  const [imagesBase64, setImagesBase64] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles) {
      const fileArray = Array.from(selectedFiles);
      fileArray.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagesBase64(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImagesBase64(prev => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearImages = () => {
    setImagesBase64([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  const hasContent = prompt.trim() || imagesBase64.length > 0;

  return (
    <div className="flex flex-col h-full bg-[#080808]">
      <div className="p-5 flex-1 overflow-y-auto space-y-8 pb-32 scrollbar-hide">
        {activeTab === 'forge' ? (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-3 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl rounded-full -mr-12 -mt-12 transition-all group-hover:bg-primary/10" />
              <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-[10px] text-muted-foreground leading-relaxed relative z-10 font-medium">
                Drag atoms to the canvas to build visually. <span className="text-orange-500 font-bold">Orange</span> atoms inject Cloud Services like Firebase.
              </p>
            </div>

            {/* Google Cloud & Firebase */}
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Cloud className="w-3 h-3 text-orange-500" /> Google Cloud & Firebase
              </label>
              <div className="grid grid-cols-1 gap-2">
                {CLOUD_SERVICES.map(service => (
                  <div 
                    key={service.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('cloudService', service.name);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-orange-500/[0.08] hover:border-orange-500/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-orange-500 transition-colors">
                      {service.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{service.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate">{service.desc}</p>
                    </div>
                    <Zap className="w-3 h-3 text-muted-foreground/20 group-hover:text-orange-500/40" />
                  </div>
                ))}
              </div>
            </div>

            {/* Data Connectors */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Database className="w-3 h-3 text-green-500" /> Data Connectors
              </label>
              <div className="grid grid-cols-1 gap-2">
                {DATA_SOURCES.map(source => (
                  <div 
                    key={source.id}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('dataSource', source.id);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-green-500/[0.08] hover:border-green-500/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-green-500 transition-colors">
                      {source.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{source.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate">{source.desc}</p>
                    </div>
                    <Link className="w-3 h-3 text-muted-foreground/20 group-hover:text-green-500/40" />
                  </div>
                ))}
              </div>
            </div>

            {/* Charts & Visualization */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <BarChart3 className="w-3 h-3 text-yellow-500" /> Analytics & Charts
              </label>
              <div className="grid grid-cols-1 gap-2">
                {CHART_ATOMS.map(chart => (
                  <div 
                    key={chart.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', chart.name);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-yellow-500/[0.08] hover:border-yellow-500/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-yellow-500 transition-colors">
                      {chart.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{chart.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate">{chart.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Social & Community */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Users className="w-3 h-3 text-pink-400" /> Social & Profiles
              </label>
              <div className="grid grid-cols-1 gap-2">
                {SOCIAL_ATOMS.map(social => (
                  <div 
                    key={social.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', social.name);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-pink-400/[0.08] hover:border-pink-400/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-pink-400 transition-colors">
                      {social.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{social.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate">{social.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Native Components */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Cpu className="w-3 h-3 text-orange-400" /> Expo Power Atoms
              </label>
              <div className="grid grid-cols-4 gap-2">
                {EXPO_POWER_ATOMS.map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', item.name);
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-orange-400/[0.08] hover:border-orange-400/20 cursor-grab transition-all aspect-square active:cursor-grabbing hover:scale-[1.02] group"
                  >
                    <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-orange-400 transition-colors group-hover:bg-orange-400/10">
                      {item.icon}
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-orange-400 transition-colors">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* General Atoms */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Plus className="w-3 h-3 text-primary" /> General UI Atoms
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PROJECT_ATOMS.map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', item.name);
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-primary/[0.08] hover:border-primary/20 cursor-grab transition-all aspect-square active:cursor-grabbing hover:scale-[1.02] group"
                  >
                    <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors group-hover:bg-primary/10">
                      {item.icon}
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-primary transition-colors">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Quick Build Actions */}
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Zap className="w-3 h-3 text-primary" /> Quick Forge Actions
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'auth', label: 'Forge Auth Stack', icon: <Lock className="w-4 h-4" />, prompt: 'Generate a professional authentication flow with Login, Signup, and Password Recovery using Expo SDK 55.' },
                  { id: 'home', label: 'Forge Cinematic Home', icon: <Layout className="w-4 h-4" />, prompt: 'Generate a high-fidelity home screen with a large cinematic hero banner, horizontal scrolling movie/content rows, and a transparent blurred header.' },
                  { id: 'profile', label: 'Forge Profile Suite', icon: <UserIcon className="w-4 h-4" />, prompt: 'Generate a comprehensive user profile screen with statistics, a settings list, and a high-resolution avatar display.' },
                  { id: 'search', label: 'Forge Search Interface', icon: <Search className="w-4 h-4" />, prompt: 'Generate a functional search screen with high-fidelity input, suggested tags, and a results grid.' }
                ].map(action => (
                  <button 
                    key={action.id}
                    onClick={() => onGenerate(action.prompt)}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-primary/10 hover:border-primary/30 transition-all text-left group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                      {action.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{action.label}</p>
                    </div>
                    <ChevronRight className="w-3 h-3 text-muted-foreground/20 group-hover:text-primary/40" />
                  </button>
                ))}
              </div>
            </div>

            {/* GitHub Clone */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Github className="w-3 h-3" /> External Repository Sync
              </label>
              <div className="flex gap-2">
                <Input 
                  placeholder="github.com/expo/examples" 
                  className="h-10 bg-white/[0.02] text-[11px] border-white/5 focus-visible:ring-primary/20 rounded-xl font-medium" 
                  value={githubUrl} 
                  onChange={(e) => setGithubUrl(e.target.value)} 
                />
                <Button size="sm" className="h-10 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-[9px] uppercase tracking-wider" onClick={() => onGenerate(undefined, true)} disabled={isGenerating}>
                  Clone
                </Button>
              </div>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <MessageSquare className="w-3 h-3 text-primary" /> Architect Conversation
              </label>
              <div className="space-y-5">
                {chatHistory.length === 0 && (
                  <div className="text-center py-8 opacity-20">
                    <Bot className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">Architect Idle</p>
                  </div>
                )}
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={cn("flex flex-col max-w-[95%] animate-in fade-in slide-in-from-bottom-2 duration-300", msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start")}>
                    <div className="flex items-center gap-1.5 mb-1.5 px-1">
                      {msg.role === 'assistant' && <Bot className="w-2.5 h-2.5 text-primary" />}
                      <span className="text-[8px] font-black uppercase text-muted-foreground/40 tracking-tighter">
                        {msg.role === 'user' ? 'Client' : 'Architect'}
                      </span>
                      {msg.role === 'user' && <UserIcon className="w-2.5 h-2.5 text-muted-foreground/40" />}
                    </div>
                    <div className={cn("p-3.5 rounded-2xl text-[11px] leading-relaxed shadow-sm border font-medium", 
                      msg.role === 'user' 
                        ? "bg-primary/[0.08] text-primary-foreground border-primary/20 rounded-tr-none" 
                        : "bg-white/[0.03] text-muted-foreground border-white/10 rounded-tl-none"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isGenerating && (
                  <div className="mr-auto flex flex-col max-w-[95%] items-start animate-pulse">
                    <div className="flex items-center gap-1.5 mb-1.5 px-1">
                      <Bot className="w-2.5 h-2.5 text-primary" />
                      <span className="text-[8px] font-black uppercase text-muted-foreground/40 tracking-tighter">Architect</span>
                    </div>
                    <div className="p-3.5 rounded-2xl text-[11px] bg-white/[0.03] border border-white/10 rounded-tl-none flex items-center gap-2 text-muted-foreground">
                      <div className="w-1 h-1 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1 h-1 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1 h-1 rounded-full bg-primary animate-bounce" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>
          </div>
        )}

        <div className="pt-10 border-t border-white/5">
          <div className="bg-[#020202] rounded-2xl p-4 font-mono text-[9px] text-primary/60 min-h-[140px] max-h-[140px] overflow-auto space-y-2 scrollbar-hide border border-white/5 shadow-inner ring-1 ring-white/5">
            {logs.length === 0 && <div className="opacity-30 italic text-muted-foreground">Forge logs ready...</div>}
            {logs.map((log, i) => (
              <div key={i} className="flex gap-2">
                <span className="opacity-20 shrink-0 select-none w-4">{i+1}</span>
                <span className="opacity-80 break-all leading-relaxed">{log}</span>
              </div>
            ))}
            {isGenerating && <div className="animate-pulse text-primary flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-primary animate-ping" />
              _ SYSTEM_BUSY: Optimizing SDK 55 AST...
            </div>}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5 bg-[#080808]/90 backdrop-blur-2xl border-t border-white/5 space-y-3 z-20">
        <input 
          type="file" 
          onChange={handleImageUpload} 
          ref={fileInputRef} 
          accept="image/*" 
          multiple
          className="hidden" 
        />

        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
          <Textarea 
            placeholder={activeTab === 'forge' ? "Search atoms or describe UI..." : "Message the mobile architect..."}
            className="relative min-h-[60px] max-h-[120px] text-[11px] bg-[#0a0a0a] border-white/10 focus-visible:ring-primary/20 rounded-2xl p-4 pr-14 leading-relaxed scrollbar-hide resize-none font-medium transition-all focus:border-primary/30 shadow-2xl" 
            value={prompt} 
            onChange={(e) => setPrompt(e.target.value)} 
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (hasContent) {
                  const intent = chatHistory.length > 0 ? 'refine' : 'create';
                  onGenerate(undefined, false, intent, undefined, imagesBase64);
                  clearImages();
                }
              }
            }}
          />
          
          <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("h-8 w-8 rounded-xl transition-all", imagesBase64.length > 0 ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-white/5 hover:text-primary")}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="w-4 h-4" />
            </Button>
            <Button 
              size="icon"
              className="h-8 w-8 bg-primary hover:bg-primary/90 text-white rounded-xl shadow-[0_0_20px_rgba(213,74,247,0.4)] transition-all active:scale-90 disabled:opacity-50 disabled:shadow-none group/send" 
              onClick={() => {
                if (hasContent) {
                  const intent = chatHistory.length > 0 ? 'refine' : 'create';
                  onGenerate(undefined, false, intent, undefined, imagesBase64);
                  clearImages();
                }
              }} 
              disabled={isGenerating || !hasContent}
            >
              <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </Button>
          </div>
          
          {imagesBase64.length > 0 && (
            <div className="absolute bottom-full left-0 right-0 mb-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {imagesBase64.map((img, idx) => (
                <div key={idx} className="relative shrink-0 w-16 h-16 rounded-xl border-2 border-primary/30 overflow-hidden group/img animate-in zoom-in-95 duration-300 shadow-[0_0_20px_rgba(213,74,247,0.1)]">
                  <img src={img} className="w-full h-full object-cover" alt={`Ref ${idx}`} />
                  <button 
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-black/60 backdrop-blur-md rounded-lg p-1 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-red-500/80"
                  >
                    <X className="w-2.5 h-2.5 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
