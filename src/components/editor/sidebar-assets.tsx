
"use client";

import { Asset } from '@/app/editor/types';
import { Button } from '@/components/ui/button';
import { ImageIcon, Plus, Sparkles, Wand2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface SidebarAssetsProps {
  assets: Asset[];
  onGenerate: () => void;
}

export function SidebarAssets({ assets, onGenerate }: SidebarAssetsProps) {
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ImageIcon className="w-4 h-4" /> Asset Library
          </h3>
          <p className="text-[10px] text-muted-foreground opacity-50">Manage images and icons for your project.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground opacity-50" />
          <Input placeholder="Search assets..." className="pl-9 h-10 bg-muted/10 border-white/5 text-xs" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button 
          variant="outline" 
          className="h-24 border-dashed border-white/10 bg-white/5 hover:bg-white/10 flex flex-col gap-2 rounded-2xl"
          onClick={onGenerate}
        >
          <Sparkles className="w-6 h-6 text-primary animate-pulse" />
          <span className="text-[9px] font-black uppercase tracking-widest">Generate AI</span>
        </Button>
        
        {assets.map(asset => (
          <div key={asset.id} className="group relative aspect-square rounded-2xl overflow-hidden border border-white/5 bg-muted/20 cursor-pointer">
            <img src={asset.url} alt={asset.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
               <Plus className="w-6 h-6 text-white" />
            </div>
          </div>
        ))}
      </div>

      {assets.length === 0 && (
        <div className="py-20 text-center space-y-4 opacity-20">
          <ImageIcon className="w-12 h-12 mx-auto" />
          <p className="text-[10px] font-bold uppercase">No assets generated yet</p>
        </div>
      )}

      <div className="pt-6 border-t border-white/5">
        <Button variant="secondary" className="w-full h-11 text-[10px] font-bold uppercase tracking-widest">
           <Wand2 className="w-4 h-4 mr-2" /> Vector Icon Forge
        </Button>
      </div>
    </div>
  );
}
