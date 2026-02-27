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
  Trash
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (o: boolean) => void;
  onAction: (a: string) => void;
}

const COMMANDS = [
  // AI Forge Logic
  { id: 'gen-auth', name: 'Generate Auth Flow', icon: <Shield className="w-4 h-4" />, category: 'AI Forge' },
  { id: 'gen-mock', name: 'Generate Mock Data API', icon: <Database className="w-4 h-4" />, category: 'AI Forge' },
  { id: 'view-logic', name: 'Analyze Business Logic', icon: <Code2 className="w-4 h-4" />, category: 'Development' },
  
  // E-commerce Brain Logic (New)
  { id: 'logic-cart', name: 'Architect Cart Brain', icon: <Calculator className="w-4 h-4" />, category: 'E-commerce Logic' },
  { id: 'logic-persist', name: 'Add Persistent Storage', icon: <Save className="w-4 h-4" />, category: 'E-commerce Logic' },
  { id: 'logic-total', name: 'Implement Tax/Total Engine', icon: <Zap className="w-4 h-4" />, category: 'E-commerce Logic' },
  
  // E-commerce Atoms
  { id: 'atom-prod-card', name: 'Add Product Card', icon: <Package className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-prod-grid', name: 'Add Product Grid', icon: <Layout className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-banner', name: 'Add Banner Hero', icon: <ImageIcon className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-search', name: 'Add Search Bar', icon: <Search className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-chips', name: 'Add Category Chips', icon: <Tags className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-cart-btn', name: 'Add "Add to Cart" Button', icon: <ShoppingCart className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-qty', name: 'Add Quantity Selector', icon: <Plus className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-checkout', name: 'Add Checkout Form', icon: <CreditCard className="w-4 h-4" />, category: 'E-commerce UI' },
  { id: 'atom-tabs', name: 'Add Bottom Tab Navigation', icon: <Navigation className="w-4 h-4" />, category: 'E-commerce UI' },
  
  // Project Actions
  { id: 'clear-all', name: 'Wipe Project Files', icon: <Trash2 className="w-4 h-4" />, category: 'Project' },
  { id: 'test-native', name: 'Run Native Audit', icon: <Zap className="w-4 h-4" />, category: 'Testing' },
  { id: 'expo-publish', name: 'Publish to Expo Go', icon: <Globe className="w-4 h-4" />, category: 'Deployment' },
  { id: 'grid-toggle', name: 'Toggle Design Grid', icon: <Layout className="w-4 h-4" />, category: 'Design' },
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
          <DialogDescription>Search for components, blueprints, and project actions.</DialogDescription>
        </DialogHeader>
        
        <div className="p-4 border-b border-white/10 flex items-center gap-4 bg-white/[0.02]">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <CommandIcon className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <Input 
            placeholder="Search atoms, cart logic, or IDE commands..." 
            className="flex-1 border-none bg-transparent focus-visible:ring-0 text-lg placeholder:text-muted-foreground/30 font-medium text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[9px] font-black text-muted-foreground tracking-widest uppercase">
            ESC
          </div>
        </div>
        
        <div 
          ref={scrollContainerRef}
          className="max-h-[420px] overflow-auto py-2 px-2 scrollbar-hide"
        >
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
              {index === selectedIndex && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent pointer-events-none" />
              )}
              
              <div className="flex items-center gap-4 relative z-10">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                  index === selectedIndex ? "bg-white/20 text-white" : "bg-white/5 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10"
                )}>
                  {cmd.icon}
                </div>
                <div>
                  <p className={cn(
                    "text-[13px] font-bold transition-colors",
                    index === selectedIndex ? "text-white" : "text-white/80"
                  )}>
                    {cmd.name}
                  </p>
                  <p className={cn(
                    "text-[9px] font-black uppercase tracking-[0.15em] transition-colors",
                    index === selectedIndex ? "text-white/60" : "text-muted-foreground/60"
                  )}>
                    {cmd.category}
                  </p>
                </div>
              </div>

              {index === selectedIndex ? (
                <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded text-[9px] font-bold text-white uppercase tracking-widest animate-in fade-in slide-in-from-right-2">
                  EXECUTE <Zap className="w-2.5 h-2.5 fill-white" />
                </div>
              ) : (
                <Zap className="w-4 h-4 text-primary opacity-0 group-hover:opacity-40 transition-opacity" />
              )}
            </div>
          ))}
          
          {filtered.length === 0 && (
            <div className="p-16 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                <Search className="w-8 h-8 text-muted-foreground/20" />
              </div>
              <p className="text-sm font-bold text-white/40">No atoms matching "{search}"</p>
              <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/20 mt-2">Try 'Cart Brain' or 'Checkout'</p>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between">
           <div className="flex gap-4">
             <div className="flex items-center gap-1.5">
               <div className="w-5 h-5 rounded border border-white/10 bg-white/5 flex items-center justify-center text-[10px] font-bold">↑</div>
               <div className="w-5 h-5 rounded border border-white/10 bg-white/5 flex items-center justify-center text-[10px] font-bold">↓</div>
               <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-1 text-white/40">Navigate</span>
             </div>
             <div className="flex items-center gap-1.5">
               <div className="px-1.5 h-5 rounded border border-white/10 bg-white/5 flex items-center justify-center text-[9px] font-bold">ENTER</div>
               <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-1 text-white/40">Architect</span>
             </div>
           </div>
           
           <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
             <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
             <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">Studio Live</span>
           </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
