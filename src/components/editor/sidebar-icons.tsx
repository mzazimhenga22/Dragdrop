
"use client";

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, Bell, Home, Heart, User, Play, Info, ArrowLeft,
  Circle, AlertTriangle, ShoppingCart, CreditCard, Plus, Minus, Star,
  Settings, Grid, List, ChevronRight, ChevronLeft, ArrowRight, Package, 
  Tags, Activity, BarChart, LineChart, PieChart, Users, LogIn, ClipboardList, 
  TrendingUp, BarChart4, MessageCircle, UserPlus, MessageSquare, Share2, 
  MoreHorizontal, Download, Pause, Shield, Lock, Unlock, Phone, Mail, 
  Globe, Briefcase, ShoppingBag, Tag, Filter, SortAsc, History, Maximize, 
  Minimize, ExternalLink, RefreshCw, Eye, EyeOff, Send, Zap, Menu, Camera, 
  Video, Image as ImageIcon, Database, Cloud, Wifi, Battery, Clock, Calendar, 
  Check, X, HelpCircle, Trash2, Edit3, LogOut, Facebook, Github, Chrome, Twitter
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ICON_REGISTRY = [
  { name: 'Download', icon: Download },
  { name: 'Bell', icon: Bell },
  { name: 'Home', icon: Home },
  { name: 'Play', icon: Play },
  { name: 'Pause', icon: Pause },
  { name: 'Search', icon: Search },
  { name: 'Heart', icon: Heart },
  { name: 'User', icon: User },
  { name: 'Settings', icon: Settings },
  { name: 'Plus', icon: Plus },
  { name: 'Minus', icon: Minus },
  { name: 'Check', icon: Check },
  { name: 'X', icon: X },
  { name: 'ArrowLeft', icon: ArrowLeft },
  { name: 'ArrowRight', icon: ArrowRight },
  { name: 'ChevronLeft', icon: ChevronLeft },
  { name: 'ChevronRight', icon: ChevronRight },
  { name: 'Share2', icon: Share2 },
  { name: 'MoreHorizontal', icon: MoreHorizontal },
  { name: 'ShoppingCart', icon: ShoppingCart },
  { name: 'CreditCard', icon: CreditCard },
  { name: 'Package', icon: Package },
  { name: 'Tag', icon: Tag },
  { name: 'Filter', icon: Filter },
  { name: 'Sort', icon: SortAsc },
  { name: 'History', icon: History },
  { name: 'Activity', icon: Activity },
  { name: 'BarChart', icon: BarChart },
  { name: 'TrendingUp', icon: TrendingUp },
  { name: 'MessageCircle', icon: MessageCircle },
  { name: 'MessageSquare', icon: MessageSquare },
  { name: 'Send', icon: Send },
  { name: 'Zap', icon: Zap },
  { name: 'Star', icon: Star },
  { name: 'Shield', icon: Shield },
  { name: 'Lock', icon: Lock },
  { name: 'Unlock', icon: Unlock },
  { name: 'Phone', icon: Phone },
  { name: 'Mail', icon: Mail },
  { name: 'Globe', icon: Globe },
  { name: 'Briefcase', icon: Briefcase },
  { name: 'ShoppingBag', icon: ShoppingBag },
  { name: 'Maximize', icon: Maximize },
  { name: 'Minimize', icon: Minimize },
  { name: 'ExternalLink', icon: ExternalLink },
  { name: 'RefreshCw', icon: RefreshCw },
  { name: 'Eye', icon: Eye },
  { name: 'EyeOff', icon: EyeOff },
  { name: 'Menu', icon: Menu },
  { name: 'Camera', icon: Camera },
  { name: 'Video', icon: Video },
  { name: 'Image', icon: ImageIcon },
  { name: 'Database', icon: Database },
  { name: 'Cloud', icon: Cloud },
  { name: 'Wifi', icon: Wifi },
  { name: 'Battery', icon: Battery },
  { name: 'Clock', icon: Clock },
  { name: 'Calendar', icon: Calendar },
  { name: 'Info', icon: Info },
  { name: 'Help', icon: HelpCircle },
  { name: 'Trash', icon: Trash2 },
  { name: 'Edit', icon: Edit3 },
  { name: 'LogOut', icon: LogOut },
  { name: 'LogIn', icon: LogIn },
  { name: 'Facebook', icon: Facebook },
  { name: 'Github', icon: Github },
  { name: 'Twitter', icon: Twitter },
  { name: 'Chrome', icon: Chrome },
];

export function SidebarIcons() {
  const [search, setSearch] = useState('');

  const filtered = ICON_REGISTRY.filter(i => 
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[#080808]">
      <div className="p-4 border-b border-white/5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white">Icon Forge</h3>
          <p className="text-[8px] font-bold uppercase text-muted-foreground/40 tracking-widest">Expo Vector Library</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground opacity-40" />
          <Input 
            placeholder="Search download, bell, home..." 
            className="h-9 pl-9 bg-white/[0.03] border-white/5 text-[11px] rounded-xl focus-visible:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 grid grid-cols-4 gap-2">
          {filtered.map((item) => (
            <div 
              key={item.name}
              draggable={true}
              onDragStart={(e) => {
                e.dataTransfer.setData('atom', 'Icon');
                e.dataTransfer.setData('iconName', item.name);
              }}
              className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-primary/[0.08] hover:border-primary/20 cursor-grab transition-all aspect-square group"
              title={item.name}
            >
              <div className="text-muted-foreground group-hover:text-primary transition-colors">
                <item.icon className="w-5 h-5" />
              </div>
              <span className="text-[7px] font-black uppercase tracking-tighter text-muted-foreground/40 group-hover:text-primary transition-colors text-center truncate w-full">
                {item.name}
              </span>
            </div>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-20 gap-4">
            <Zap className="w-12 h-12" />
            <p className="text-[9px] font-black uppercase tracking-widest">No Icons Found</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
