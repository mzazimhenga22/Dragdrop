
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
  Heart, UserPlus, MessageCircleMore, Rows2, Columns2, Minus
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
  { name: 'Container', icon: <Box className="w-4 h-4" />, desc: 'Safe area wrapper with padding' },
  { name: 'Row', icon: <Rows2 className="w-4 h-4" />, desc: 'Horizontal flex container' },
  { name: 'Column', icon: <Columns2 className="w-4 h-4" />, desc: 'Vertical flex container' },
  { name: 'Stack', icon: <Layers className="w-4 h-4" />, desc: 'Absolute positioning wrapper' },
  { name: 'ListView', icon: <List className="w-4 h-4" />, desc: 'Scrollable list container' },
  { name: 'Spacer', icon: <Box className="w-4 h-4 opacity-50" />, desc: 'Flexible empty space' },
  { name: 'Divider', icon: <Minus className="w-4 h-4" />, desc: 'Horizontal separator line' },
];

const BASE_ATOMS = [
  { name: 'Text', icon: <Type className="w-4 h-4" />, desc: 'Typography & content node' },
  { name: 'Image', icon: <ImageIcon className="w-4 h-4" />, desc: 'Network or local picture' },
  { name: 'Button', icon: <MousePointerClick className="w-4 h-4" />, desc: 'Interactive touchable action' },
  { name: 'IconButton', icon: <Menu className="w-4 h-4" />, desc: 'Clickable icon element' },
  { name: 'Card', icon: <Square className="w-4 h-4" />, desc: 'Themed surface with elevation' },
];

const PAGE_ATOMS = [
  { name: 'Header', icon: <Layout className="w-4 h-4" />, desc: 'Page header with title & actions' },
  { name: 'AppBar', icon: <Navigation className="w-4 h-4" />, desc: 'Material design app bar' },
  { name: 'BottomNavBar', icon: <LayoutTemplate className="w-4 h-4" />, desc: 'Bottom tab navigation' },
  { name: 'FAB', icon: <Plus className="w-4 h-4" />, desc: 'Floating action button' },
];

const FORM_ATOMS = [
  { name: 'TextField', icon: <Type className="w-4 h-4" />, desc: 'Text input field' },
  { name: 'Switch', icon: <Zap className="w-4 h-4" />, desc: 'Toggle switch input' },
];

const SOCIAL_ATOMS = [
  { name: 'Post Card', icon: <ImageIcon className="w-4 h-4" />, desc: 'Interactive post with media & actions' },
  { name: 'Activity Feed', icon: <Layers className="w-4 h-4" />, desc: 'Scrollable social stream' },
  { name: 'Profile Header', icon: <UserIcon className="w-4 h-4" />, desc: 'User stats and follow controls' },
  { name: 'Comment Section', icon: <MessageCircle className="w-4 h-4" />, desc: 'Nested social discussion logic' },
  { name: 'Like Button', icon: <Heart className="w-4 h-4" />, desc: 'Heart toggle with state' },
  { name: 'Follow Toggle', icon: <UserPlus className="w-4 h-4" />, desc: 'User connection button' },
  { name: 'Chat Bubbles', icon: <MessageSquareMore className="w-4 h-4" />, desc: 'Messaging UI infrastructure' },
  { name: 'Story Bar', icon: <Plus className="w-4 h-4" />, desc: 'Horizontal user highlights' },
];

const ADMIN_ATOMS = [
  { name: 'Sales Chart', icon: <BarChart4 className="w-4 h-4" />, desc: 'Revenue analytics visualizer' },
  { name: 'Product Manager', icon: <Package className="w-4 h-4" />, desc: 'CRUD interface for store items' },
  { name: 'Order Tracker', icon: <ClipboardList className="w-4 h-4" />, desc: 'Fulfillment and status manager' },
  { name: 'Growth Stats', icon: <TrendingUp className="w-4 h-4" />, desc: 'KPI and traffic dashboards' },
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

  const filteredLayoutAtoms = LAYOUT_ATOMS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredBaseAtoms = BASE_ATOMS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredPageAtoms = PAGE_ATOMS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredFormAtoms = FORM_ATOMS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredSocialAtoms = SOCIAL_ATOMS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredAdminAtoms = ADMIN_ATOMS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));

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
                Drag <span className="text-primary font-bold">Forge Atoms</span> to architect high-fidelity logic and UI components instantly.
              </p>
            </div>

            <div className="relative px-1">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground opacity-40" />
              <Input 
                placeholder="Search header, card, rows..." 
                className="h-9 pl-9 bg-white/[0.03] border-white/5 text-[11px] rounded-xl focus-visible:ring-primary/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Page Elements */}
            {(filteredPageAtoms.length > 0) && (
              <div className="space-y-3">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                  <LayoutTemplate className="w-3 h-3 text-primary" /> Page Elements
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {filteredPageAtoms.map(item => (
                    <div 
                      key={item.name}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('atom', item.name);
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-primary/[0.08] hover:border-primary/20 cursor-grab transition-all aspect-square group"
                      title={item.desc}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors group-hover:bg-primary/10">
                        {item.icon}
                      </div>
                      <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-primary transition-colors text-center truncate w-full">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Layout Essentials */}
            {(filteredLayoutAtoms.length > 0) && (
              <div className="space-y-3 pt-4 border-t border-white/5">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                  <Layout className="w-3 h-3 text-sky-400" /> Layout Elements
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {filteredLayoutAtoms.map(item => (
                    <div 
                      key={item.name}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('atom', item.name);
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-sky-400/[0.08] hover:border-sky-400/20 cursor-grab transition-all aspect-square group"
                      title={item.desc}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-sky-400 transition-colors group-hover:bg-sky-400/10">
                        {item.icon}
                      </div>
                      <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-sky-400 transition-colors text-center truncate w-full">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Base Elements */}
            {(filteredBaseAtoms.length > 0) && (
              <div className="space-y-3 pt-4 border-t border-white/5">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                  <Box className="w-3 h-3 text-indigo-400" /> Base Elements
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {filteredBaseAtoms.map(item => (
                    <div 
                      key={item.name}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('atom', item.name);
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-indigo-400/[0.08] hover:border-indigo-400/20 cursor-grab transition-all aspect-square group"
                      title={item.desc}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-indigo-400 transition-colors group-hover:bg-indigo-400/10">
                        {item.icon}
                      </div>
                      <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-indigo-400 transition-colors text-center truncate w-full">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Form Elements */}
            {(filteredFormAtoms.length > 0) && (
              <div className="space-y-3 pt-4 border-t border-white/5">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                  <Type className="w-3 h-3 text-emerald-400" /> Form Elements
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {filteredFormAtoms.map(item => (
                    <div 
                      key={item.name}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('atom', item.name);
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-emerald-400/[0.08] hover:border-emerald-400/20 cursor-grab transition-all aspect-square group"
                      title={item.desc}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-emerald-400 transition-colors group-hover:bg-emerald-400/10">
                        {item.icon}
                      </div>
                      <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-emerald-400 transition-colors text-center truncate w-full">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredSocialAtoms.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-white/5">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                  <Users className="w-3 h-3 text-pink-400" /> Social & Messaging
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {filteredSocialAtoms.map(item => (
                    <div 
                      key={item.name}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('atom', item.name);
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-pink-500/[0.08] hover:border-pink-500/20 cursor-grab transition-all aspect-square group"
                      title={item.desc}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-pink-400 transition-colors group-hover:bg-pink-400/10">
                        {item.icon}
                      </div>
                      <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-pink-400 transition-colors text-center truncate w-full">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredAdminAtoms.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-white/5">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                  <TrendingUp className="w-3 h-3 text-orange-400" /> Admin & Dashboards
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {filteredAdminAtoms.map(item => (
                    <div 
                      key={item.name}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('atom', item.name);
                      }}
                      className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-orange-500/[0.08] hover:border-orange-500/20 cursor-grab transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-orange-400 transition-colors group-hover:bg-orange-400/10">
                        {item.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-white/90 truncate">{item.name}</p>
                        <p className="text-[8px] text-muted-foreground truncate">{item.desc}</p>
                      </div>
                      <ChevronRight className="w-3 h-3 text-muted-foreground/20 group-hover:text-orange-400/40" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-white/5">
              <div className="flex items-center justify-between px-1">
                <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2">
                  <Database className="w-3 h-3 text-sky-500" /> API Connectors
                </label>
                <button 
                  onClick={() => setIsAddingAPI(!isAddingAPI)}
                  className="w-5 h-5 rounded-md bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-3 h-3 text-muted-foreground" />
                </button>
              </div>

              {isAddingAPI && (
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-3 animate-in fade-in slide-in-from-top-1">
                  <Input 
                    placeholder="Connector Name" 
                    className="h-8 text-[10px] bg-black/40 border-white/5"
                    value={newApi.name}
                    onChange={(e) => setNewApi({ ...newApi, name: e.target.value })}
                  />
                  <Input 
                    placeholder="REST Endpoint URL" 
                    className="h-8 text-[10px] bg-black/40 border-white/5"
                    value={newApi.endpoint}
                    onChange={(e) => setNewApi({ ...newApi, endpoint: e.target.value })}
                  />
                  <Button size="sm" className="w-full h-8 text-[9px] font-black uppercase" onClick={handleAddAPI}>Add Connector</Button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2">
                {dataSources?.map(source => (
                  <div 
                    key={source.id}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('dataSource', source.id);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-sky-500/[0.08] hover:border-sky-500/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-sky-500 transition-colors">
                      <Database className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{source.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate font-mono">{source.endpoint}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4 pt-4">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <MessageSquare className="w-3 h-3 text-primary" /> Architect Conversation
              </label>
              <div className="space-y-5">
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={cn("flex flex-col max-w-[95%] animate-in fade-in slide-in-from-bottom-2 duration-300", msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start")}>
                    <div className="flex items-center gap-1.5 mb-1.5 px-1">
                      {msg.role === 'assistant' && <Bot className="w-2.5 h-2.5 text-primary" />}
                      <span className="text-[8px] font-black uppercase text-muted-foreground/40 tracking-tighter">
                        {msg.role === 'user' ? 'Client' : 'Architect'}
                      </span>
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
                <div ref={chatEndRef} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5 bg-[#080808]/90 backdrop-blur-2xl border-t border-white/5 space-y-3 z-20">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
          <Textarea 
            placeholder="Describe logic linking or app features..."
            className="relative min-h-[60px] max-h Durand-2xl p-4 pr-14 leading-relaxed scrollbar-hide resize-none font-medium" 
            value={prompt} 
            onChange={(e) => setPrompt(e.target.value)} 
          />
          <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
            <Button 
              size="icon"
              className="h-8 w-8 bg-primary hover:bg-primary/90 text-white rounded-xl" 
              onClick={() => onGenerate(undefined, false, chatHistory.length > 0 ? 'refine' : 'create')} 
              disabled={isGenerating || !hasContent}
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
