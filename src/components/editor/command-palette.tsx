
"use client";

import { useEffect, useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { 
  Command, 
  Code2, 
  Smartphone, 
  Trash2, 
  Layout, 
  History, 
  Zap,
  Globe,
  Database,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (o: boolean) => void;
  onAction: (a: string) => void;
}

const COMMANDS = [
  { id: 'gen-auth', name: 'Generate Auth Flow', icon: <Shield className="w-4 h-4" />, category: 'AI Forge' },
  { id: 'gen-mock', name: 'Generate Mock Data API', icon: <Database className="w-4 h-4" />, category: 'AI Forge' },
  { id: 'clear-all', name: 'Wipe Project Files', icon: <Trash2 className="w-4 h-4" />, category: 'Project' },
  { id: 'view-logic', name: 'Analyze Business Logic', icon: <Code2 className="w-4 h-4" />, category: 'Development' },
  { id: 'test-native', name: 'Run Native Audit', icon: <Zap className="w-4 h-4" />, category: 'Testing' },
  { id: 'expo-publish', name: 'Publish to Expo Go', icon: <Globe className="w-4 h-4" />, category: 'Deployment' },
  { id: 'grid-toggle', name: 'Toggle Design Grid', icon: <Layout className="w-4 h-4" />, category: 'Design' },
];

export function CommandPalette({ isOpen, setIsOpen, onAction }: CommandPaletteProps) {
  const [search, setSearch] = useState('');

  const filtered = COMMANDS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-black/90 border-white/10 backdrop-blur-3xl shadow-2xl">
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          <Command className="w-5 h-5 text-primary" />
          <Input 
            placeholder="Search studio commands..." 
            className="border-none bg-transparent focus:ring-0 text-lg placeholder:text-muted-foreground/40"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <div className="px-2 py-1 rounded border border-white/10 text-[9px] font-bold text-muted-foreground">ESC</div>
        </div>
        
        <div className="max-h-[400px] overflow-auto py-2">
          {filtered.map((cmd) => (
            <div 
              key={cmd.id} 
              className="px-4 py-3 flex items-center justify-between hover:bg-primary/10 group cursor-pointer transition-colors"
              onClick={() => {
                onAction(cmd.name);
                setIsOpen(false);
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  {cmd.icon}
                </div>
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">{cmd.name}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{cmd.category}</p>
                </div>
              </div>
              <Zap className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="p-12 text-center opacity-40">
              <History className="w-12 h-12 mx-auto mb-4" />
              <p className="text-sm">No commands matching "{search}"</p>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-muted/10 border-t border-white/5 flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
           <span>Navigate with arrows</span>
           <span>Run with Enter</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
