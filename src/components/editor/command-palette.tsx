
"use client";

import { useEffect, useState, useRef } from 'react';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { 
  Command as CommandIcon, 
  Code2, 
  Trash2, 
  Layout, 
  History, 
  Zap,
  Globe,
  Database,
  Shield,
  Search,
  ShoppingCart,
  CreditCard,
  Package,
  Tags,
  Plus,
  Navigation,
  ImageIcon,
  Calculator,
  Save,
  Trash,
  TrendingUp,
  BarChart4,
  ClipboardList,
  PlusCircle,
  BarChart,
  UserCheck,
  Settings,
  Heart,
  MessageCircle,
  UserPlus,
  Users,
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (o: boolean) => void;
  onAction: (a: string) => void;
}

const COMMANDS = [
  // Social & Chat Atoms
  { id: 'social-feed', name: 'Architect Activity Feed', icon: <Layout className="w-4 h-4" />, category: 'Social' },
  { id: 'social-post', name: 'Add Interactive Post Card', icon: <ImageIcon className="w-4 h-4" />, category: 'Social' },
  { id: 'social-profile', name: 'Add Profile Header with Stats', icon: <UserCheck className="w-4 h-4" />, category: 'Social' },
  { id: 'social-chat', name: 'Add Messaging Bubble UI', icon: <MessageSquare className="w-4 h-4" />, category: 'Social' },
  { id: 'social-comments', name: 'Add Social Comment Section', icon: <MessageCircle className="w-4 h-4" />, category: 'Social' },
  { id: 'social-follow', name: 'Add Follow/Unfollow Logic', icon: <UserPlus className="w-4 h-4" />, category: 'Social' },
  { id: 'social-like', name: 'Implement Social Like Logic', icon: <Heart className="w-4 h-4" />, category: 'Social' },

  // Admin & Dashboard Atoms
  { id: 'admin-dash', name: 'Architect Admin Dashboard', icon: <Layout className="w-4 h-4" />, category: 'Admin' },
  { id: 'admin-orders', name: 'Add Order Fulfillment List', icon: <ClipboardList className="w-4 h-4" />, category: 'Admin' },
  { id: 'admin-products', name: 'Add Product CRUD Manager', icon: <Package className="w-4 h-4" />, category: 'Admin' },
  { id: 'admin-analytics', name: 'Add Sales Analytics Chart', icon: <BarChart4 className="w-4 h-4" />, category: 'Admin' },

  // E-commerce Atoms
  { id: 'logic-cart', name: 'Architect Cart Brain', icon: <Calculator className="w-4 h-4" />, category: 'E-commerce' },
  { id: 'atom-prod-card', name: 'Add Product Card', icon: <Package className="w-4 h-4" />, category: 'E-commerce' },
  { id: 'atom-checkout', name: 'Add Checkout Form', icon: <CreditCard className="w-4 h-4" />, category: 'E-commerce' },
  
  // Project Actions
  { id: 'clear-all', name: 'Wipe Project Files', icon: <Trash2 className="w-4 h-4" />, category: 'Project' },
];

export function CommandPalette({ isOpen, setIsOpen, onAction }: CommandPaletteProps) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const filtered = COMMANDS.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        if (filtered[selectedIndex]) {
          onAction(filtered[selectedIndex].name);
          setIsOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onAction, setIsOpen]);

  useEffect(() => {
    const activeItem = scrollContainerRef.current?.children[selectedIndex] as HTMLElement;
    if (activeItem) {
      activeItem.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-black/95 border-white/10 backdrop-blur-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-t-primary/20">
        <DialogHeader className="sr-only">
          <DialogTitle>Command Palette</DialogTitle>
          <DialogDescription>Search for components, social atoms, and e-commerce logic.</DialogDescription>
        </DialogHeader>
        
        <div className="p-4 border-b border-white/10 flex items-center gap-4 bg-white/[0.02]">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <CommandIcon className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <Input 
            placeholder="Search social feeds, admin boards, or messaging UI..." 
            className="flex-1 border-none bg-transparent focus-visible:ring-0 text-lg placeholder:text-muted-foreground/30 font-medium text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        
        <div ref={scrollContainerRef} className="max-h-[420px] overflow-auto py-2 px-2 scrollbar-hide">
          {filtered.map((cmd, index) => (
            <div 
              key={cmd.id} 
              className={cn(
                "px-4 py-3 flex items-center justify-between rounded-xl cursor-pointer transition-all duration-200 group relative overflow-hidden",
                index === selectedIndex ? "bg-primary shadow-lg shadow-primary/20" : "hover:bg-white/[0.03]"
              )}
              onClick={() => {
                onAction(cmd.name);
                setIsOpen(false);
              }}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="flex items-center gap-4 relative z-10">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                  index === selectedIndex ? "bg-white/20 text-white" : "bg-white/5 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10"
                )}>
                  {cmd.icon}
                </div>
                <div>
                  <p className={cn("text-[13px] font-bold transition-colors", index === selectedIndex ? "text-white" : "text-white/80")}>{cmd.name}</p>
                  <p className={cn("text-[9px] font-black uppercase tracking-[0.15em] transition-colors", index === selectedIndex ? "text-white/60" : "text-muted-foreground/60")}>{cmd.category}</p>
                </div>
              </div>
              {index === selectedIndex && (
                <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded text-[9px] font-bold text-white uppercase tracking-widest">
                  EXECUTE <Zap className="w-2.5 h-2.5 fill-white" />
                </div>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
