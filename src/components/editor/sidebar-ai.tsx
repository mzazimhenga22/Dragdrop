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
  Package, Tags, CreditCard as PaymentIcon, Calculator, Brain, TrendingUp, BarChart4, ClipboardList
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRef, useState, useEffect } from 'react';
import { DataSource } from '@/app/editor/types';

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
  dataSources?: DataSource[];
  onAddDataSource?: (ds: DataSource) => void;
}

const CLOUD_SERVICES = [
  { name: 'FirebaseFirestore', icon: <Database className="w-4 h-4 text-orange-500" />, desc: 'Realtime NoSQL' },
  { name: 'FirebaseAuth', icon: <Lock className="w-4 h-4 text-orange-500" />, desc: 'User Authentication' },
  { name: 'FirebaseStorage', icon: <Cloud className="w-4 h-4 text-orange-500" />, desc: 'Media & File Hosting' },
];

const ADMIN_ATOMS = [
  { name: 'Sales Chart', icon: <BarChart4 className="w-4 h-4" />, desc: 'Revenue analytics visualizer' },
  { name: 'Product Manager', icon: <Package className="w-4 h-4" />, desc: 'CRUD interface for store items' },
  { name: 'Order Tracker', icon: <ClipboardList className="w-4 h-4" />, desc: 'Fulfillment and status manager' },
  { name: 'Growth Stats', icon: <TrendingUp className="w-4 h-4" />, desc: 'KPI and traffic dashboards' },
];

const ECOMMERCE_LOGIC = [
  { name: 'Cart Brain', icon: <Brain className="w-4 h-4" />, desc: 'Full Add/Remove/Update cart logic with persistence' },
  { name: 'Checkout Logic', icon: <CreditCard className="w-4 h-4" />, desc: 'Payment state and processing simulation' },
  { name: 'Total Engine', icon: <Calculator className="w-4 h-4" />, desc: 'Real-time calculation of totals and taxes' },
];

const ECOMMERCE_ATOMS = [
  { name: 'Product Card', icon: <Package className="w-4 h-4" />, desc: 'Visual product display' },
  { name: 'Product Grid', icon: <Layout className="w-4 h-4" />, desc: 'Responsive list/grid' },
  { name: 'Banner Hero', icon: <ImageIcon className="w-4 h-4" />, desc: 'Promo hero section' },
  { name: 'Search Bar', icon: <SearchIcon className="w-4 h-4" />, desc: 'E-com search' },
  { name: 'Category Chips', icon: <Tags className="w-4 h-4" />, desc: 'Filter navigation' },
  { name: 'Add to Cart', icon: <ShoppingCart className="w-4 h-4" />, desc: 'Checkout CTA' },
  { name: 'Quantity Picker', icon: <Plus className="w-4 h-4" />, desc: 'Amount control' },
  { name: 'Checkout Form', icon: <PaymentIcon className="w-4 h-4" />, desc: 'Payment & shipping' },
];

const PROJECT_ATOMS = [
  { name: 'Header', icon: <LayoutTemplate className="w-4 h-4" />, desc: 'Screen Top Nav' },
  { name: 'Row', icon: <Layout className="w-4 h-4" />, desc: 'Horizontal Row' },
  { name: 'Card', icon: <Square className="w-4 h-4" />, desc: 'Styled Container' },
  { name: 'Text', icon: <Type className="w-4 h-4" />, desc: 'Typography' },
  { name: 'Button', icon: <MousePointerClick className="w-4 h-4" />, desc: 'Interactive' },
  { name: 'Avatar', icon: <UserIcon className="w-4 h-4" />, desc: 'Profile Image' },
  { name: 'Badge', icon: <Star className="w-4 h-4" />, desc: 'Status Indicator' },
  { name: 'Tabs', icon: <Navigation className="w-4 h-4" />, desc: 'App Navigator' },
];

export function SidebarAI({ activeTab = 'forge', prompt, setPrompt, githubUrl, setGithubUrl, isGenerating, onGenerate, logs, chatHistory = [], dataSources = [], onAddDataSource }: SidebarAIProps) {
  const [imagesBase64, setImagesBase64] = useState<string[]>([]);
  const [isAddingAPI, setIsAddingAPI] = useState(false);
  const [newApi, setNewApi] = useState({ name: '', endpoint: '' });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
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
                Drag <span className="text-primary font-bold">Admin Brain</span> into your mockup to architect full product management, order fulfillment, and analytics dashboards.
              </p>
            </div>

            {/* Admin & Management Section */}
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <TrendingUp className="w-3 h-3 text-sky-400" /> Store Management
              </label>
              <div className="grid grid-cols-1 gap-2">
                {ADMIN_ATOMS.map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', item.name);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-sky-500/[0.08] hover:border-sky-500/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-sky-400 transition-colors group-hover:bg-sky-400/10">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{item.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate">{item.desc}</p>
                    </div>
                    <ChevronRight className="w-3 h-3 text-muted-foreground/20 group-hover:text-sky-400/40" />
                  </div>
                ))}
              </div>
            </div>

            {/* E-commerce Logic Section */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Brain className="w-3 h-3 text-primary" /> E-commerce Brain
              </label>
              <div className="grid grid-cols-1 gap-2">
                {ECOMMERCE_LOGIC.map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', item.name);
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-primary/[0.08] hover:border-primary/20 cursor-grab transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors group-hover:bg-primary/10">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/90 truncate">{item.name}</p>
                      <p className="text-[8px] text-muted-foreground truncate">{item.desc}</p>
                    </div>
                    <Zap className="w-3 h-3 text-muted-foreground/20 group-hover:text-primary/40" />
                  </div>
                ))}
              </div>
            </div>

            {/* E-commerce Atoms Section */}
            <div className="space-y-3 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <ShoppingCart className="w-3 h-3 text-primary" /> E-commerce Essentials
              </label>
              <div className="grid grid-cols-4 gap-2">
                {ECOMMERCE_ATOMS.map(item => (
                  <div 
                    key={item.name}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('atom', item.name);
                    }}
                    className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-primary/[0.08] hover:border-primary/20 cursor-grab transition-all aspect-square active:cursor-grabbing hover:scale-[1.02] group"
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

            {/* API Connectors */}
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
                    placeholder="Connector Name (e.g. Products)" 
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
                {dataSources.map(source => (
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
                    <Link className="w-3 h-3 text-muted-foreground/20 group-hover:text-sky-500/40" />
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
                    <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/60 group-hover:text-primary transition-colors text-center">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-[0.2em] flex items-center gap-2 px-1">
                <Zap className="w-3 h-3 text-primary" /> App Blueprints
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'admin', label: 'Admin Dashboard Blueprint', icon: <TrendingUp className="w-4 h-4" />, prompt: 'Architect a comprehensive Store Admin Dashboard. Include a Product Inventory Manager with full edit/add forms, an Order Fulfillment screen with status updates, and a Sales Analytics dashboard with charts. Implement the Admin Brain logic for CRUD operations.' },
                  { id: 'ecommerce', label: 'E-commerce Store Blueprint', icon: <ShoppingCart className="w-4 h-4" />, prompt: 'Generate a full high-fidelity e-commerce app with a Home product feed, Category browsing, and a detailed Product View screen using Expo SDK 55. Implement a robust Cart Brain (CartContext) with persistent storage and total calculations.' },
                  { id: 'chat', label: 'Chat Engine Blueprint', icon: <MessageSquareMore className="w-4 h-4" />, prompt: 'Generate a real-time chat application with a Conversations list, an active Chat screen with message bubbles, and user profiles. Wire up local mock state for messages.' },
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

            <div className="space-y-4 pt-4 border-t border-white/5">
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
                {isGenerating && (
                  <div className="mr-auto flex flex-col max-w-[95%] items-start animate-pulse">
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
          <div className="bg-[#020202] rounded-2xl p-4 font-mono text-[9px] text-primary/60 min-h-[140px] max-h-[140px] overflow-auto space-y-2 scrollbar-hide border border-white/5">
            {logs.map((log, i) => (
              <div key={i} className="flex gap-2">
                <span className="opacity-20 shrink-0 select-none w-4">{i+1}</span>
                <span className="opacity-80 break-all leading-relaxed">{log}</span>
              </div>
            ))}
          </div>
        </div>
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
              onClick={() => {
                if (hasContent) {
                  onGenerate(undefined, false, chatHistory.length > 0 ? 'refine' : 'create', undefined, imagesBase64);
                }
              }} 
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
