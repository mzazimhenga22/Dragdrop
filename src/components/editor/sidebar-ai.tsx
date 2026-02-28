
"use client";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Github, Sparkles, Cpu, Plus, Zap, Box, Video, Camera, Info, Terminal, 
  Layout, Layers, List, Image as ImageIcon, Search as SearchIcon, Shield, Database, 
  LayoutTemplate, MessageSquare, CreditCard, Map, BarChart3, X, Smile, 
  Square, Type, Send, User as UserIcon, Bot, Film, Menu, Play, Link, 
  Navigation, BellRing, Share2, Eye, MousePointerClick, Wand2, Loader2, Star,
  Activity as ActivityIcon, BarChart, LineChart as LineChartIcon, PieChart as PieChartIcon,
  MessageCircle, Users, LogIn, Cloud, Globe, Lock, ShoppingCart, MessageSquareMore, ChevronRight,
  Package, Tags, CreditCard as PaymentIcon, Calculator, Brain, TrendingUp, BarChart4, ClipboardList,
  Heart, UserPlus, MessageCircleMore, Rows2, Columns2, Minus, ArrowUp, Monitor, Tablet, Smartphone, Maximize
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRef, useState, useEffect } from 'react';
import { DataSource } from '@/app/editor/types';

interface SidebarAIProps {
  activeTab?: 'forge' | 'chat';
  prompt: string;
  setPrompt: (p: string) => void;
  isGenerating: boolean;
  onGenerate: (customPrompt?: string, isClone?: boolean, intent?: 'create' | 'refine', imageBase64?: string, imagesBase64?: string[]) => void;
  logs: string[];
  chatHistory?: { role: 'user' | 'assistant', content: string }[];
  dataSources?: DataSource[];
  onAddDataSource?: (ds: DataSource) => void;
}

const LAYOUT_ATOMS = [
  { name: 'Screen', icon: <Smartphone className="w-4 h-4" />, desc: 'Base application container' },
  { name: 'Column', icon: <Columns2 className="w-4 h-4" />, desc: 'Vertical alignment (Flex Column)' },
  { name: 'Row', icon: <Rows2 className="w-4 h-4" />, desc: 'Horizontal alignment (Flex Row)' },
  { name: 'Stack', icon: <Layers className="w-4 h-4" />, desc: 'Z-axis overlapping container' },
  { name: 'ScrollView', icon: <List className="w-4 h-4" />, desc: 'Vertical scrolling view' },
  { name: 'Horizontal List', icon: <Maximize className="w-4 h-4 rotate-90" />, desc: 'Horizontal FlatList component' },
];

const MEDIA_ATOMS = [
  { name: 'Image', icon: <ImageIcon className="w-4 h-4" />, desc: 'Standard image component' },
  { name: 'BackgroundImage', icon: <Monitor className="w-4 h-4" />, desc: 'ImageBackground with nested children' },
  { name: 'Gradient Overlay', icon: <Film className="w-4 h-4" />, desc: 'Absolute gradient shadow overlay' },
  { name: 'ProgressBar', icon: <Zap className="w-4 h-4" />, desc: 'Playback or loading progress indicator' },
];

const UI_ELEMENTS = [
  { name: 'Text', icon: <Type className="w-4 h-4" />, desc: 'Typography and content' },
  { name: 'Button', icon: <MousePointerClick className="w-4 h-4" />, desc: 'Main interactive action' },
  { name: 'IconButton', icon: <Menu className="w-4 h-4" />, desc: 'Small action with icon' },
  { name: 'Chip', icon: <Smile className="w-4 h-4" />, desc: 'Small rounded badge or filter' },
  { name: 'Card', icon: <Square className="w-4 h-4" />, desc: 'Surface with radius and shadow' },
  { name: 'BottomNavBar', icon: <LayoutTemplate className="w-4 h-4" />, desc: 'Standard tab navigation' },
];

export function SidebarAI({ activeTab = 'forge', prompt, setPrompt, isGenerating, onGenerate, logs, chatHistory = [], dataSources = [], onAddDataSource }: SidebarAIProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [imagesBase64, setImagesBase64] = useState<string[]>([]);
  const [isAddingAPI, setIsAddingAPI] = useState(false);
  const [newApi, setNewApi] = useState({ name: '', endpoint: '' });
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleAddAPI = () => {
    if (newApi.name && newApi.endpoint && onAddDataSource) {
      onAddDataSource({
        id: Math.random().toString(36).substr(2, 9),
        name: newApi.name,
        type: 'api',
        endpoint: newApi.endpoint,
        schema: { id: 'string', title: 'string', description: 'string' }
      });
      setNewApi({ name: '', endpoint: '' });
      setIsAddingAPI(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  const filter = (atoms: any[]) => atoms.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const hasContent = prompt.trim() || imagesBase64.length > 0;

  return (
    <div className="flex flex-col h-full bg-[#080808]">
      <div className="p-5 flex-1 overflow-y-auto space-y-8 pb-32 scrollbar-hide">
        {activeTab === 'forge' ? (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-3 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl rounded-full -mr-12 -mt-12 transition-all group-hover:bg-primary/10" />
              <Brain className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-[10px] text-muted-foreground leading-relaxed relative z-10 font-medium">
                Drag <span className="text-primary font-bold">Pro Atoms</span> to build complex Netflix-style layouts with absolute positioning and overlays.
              </p>
            </div>

            <div className="relative px-1">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground opacity-40" />
              <Input 
                placeholder="Search components..." 
                className="h-9 pl-9 bg-white/[0.03] border-white/5 text-[11px] rounded-xl focus-visible:ring-primary/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Layout Primitives */}
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Layout className="w-3 h-3 text-sky-400" /> Core Layout
              </label>
              <div className="grid grid-cols-3 gap-2">
                {filter(LAYOUT_ATOMS).map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => e.dataTransfer.setData('atom', item.name)}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-sky-400/[0.08] hover:border-sky-400/20 cursor-grab transition-all aspect-square group"
                    title={item.desc}
                  >
                    <div className="text-muted-foreground group-hover:text-sky-400 transition-colors">
                      {item.icon}
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-sky-400 transition-colors text-center truncate w-full">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Media & High-Fi Elements */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Video className="w-3 h-3 text-purple-400" /> Media & High-Fi
              </label>
              <div className="grid grid-cols-2 gap-2">
                {filter(MEDIA_ATOMS).map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => e.dataTransfer.setData('atom', item.name)}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-purple-500/[0.08] hover:border-purple-500/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-purple-400 transition-colors group-hover:bg-purple-400/10">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] font-bold text-white/90 truncate">{item.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Standard UI Elements */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Box className="w-3 h-3 text-indigo-400" /> UI Elements
              </label>
              <div className="grid grid-cols-3 gap-2">
                {filter(UI_ELEMENTS).map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => e.dataTransfer.setData('atom', item.name)}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-indigo-400/[0.08] hover:border-indigo-400/20 cursor-grab transition-all aspect-square group"
                  >
                    <div className="text-muted-foreground group-hover:text-indigo-400 transition-colors">
                      {item.icon}
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-indigo-400 transition-colors text-center truncate w-full">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-6 pt-4 px-2">
              <div className="space-y-6">
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={cn("flex flex-col max-w-[92%] animate-in fade-in slide-in-from-bottom-4 duration-500", msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start")}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-2.5 px-1 opacity-80">
                        <div className="relative w-5 h-5 rounded-full flex items-center justify-center overflow-hidden">
                          <div className="absolute inset-[-50%] bg-gradient-to-tr from-[#44aaff] via-[#b652ff] to-[#ff5285] animate-[spin_3s_linear_infinite]" />
                          <div className="absolute inset-[2px] bg-[#080808] rounded-full flex items-center justify-center">
                            <Sparkles className="w-2.5 h-2.5 text-white" />
                          </div>
                        </div>
                        <span className="text-[10px] font-medium tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
                          Siri
                        </span>
                      </div>
                    )}
                    <div className={cn("px-5 py-3.5 rounded-[24px] text-[13px] leading-relaxed shadow-sm font-medium backdrop-blur-2xl", 
                      msg.role === 'user' 
                        ? "bg-white/15 text-white rounded-br-sm border border-white/10" 
                        : "bg-white/[0.04] text-white/90 border border-white/5 rounded-tl-sm shadow-[0_0_30px_rgba(255,255,255,0.02)]"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} className="h-4" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 z-30 pointer-events-auto">
        <div className="relative group max-w-full mx-auto">
          <div className="relative bg-[#1a1a1a]/80 hover:bg-[#1a1a1a]/90 focus-within:bg-[#1a1a1a]/90 backdrop-blur-[40px] border border-white/10 rounded-[28px] overflow-hidden flex items-end shadow-2xl transition-colors duration-300">
            <Textarea 
              placeholder={isGenerating ? "Siri is thinking..." : "Ask Siri to architect your UI..."}
              className="relative min-h-[56px] max-h-[150px] w-full bg-transparent border-none focus-visible:ring-0 text-[14px] p-4 px-5 resize-none font-medium placeholder:text-white/40 text-white scrollbar-hide flex-1" 
              value={prompt} 
              onChange={(e) => setPrompt(e.target.value)} 
            />
            <div className="p-2.5 shrink-0">
              <Button 
                size="icon"
                className={cn(
                  "h-9 w-9 rounded-full transition-all duration-300",
                  hasContent 
                    ? "bg-white text-black hover:bg-white/90 hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.3)]" 
                    : "bg-white/10 text-white/40"
                )} 
                onClick={() => onGenerate(undefined, false, chatHistory.length > 0 ? 'refine' : 'create')} 
                disabled={isGenerating || !hasContent}
              >
                {isGenerating ? <div className="w-4 h-4 rounded-full border-[2px] border-black/20 border-t-black animate-spin" /> : <ArrowUp className="w-5 h-5 stroke-[2.5px]" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
