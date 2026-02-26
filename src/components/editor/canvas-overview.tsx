
"use client";

import { VFile } from '@/app/editor/types';
import { Button } from '@/components/ui/button';
import { Eye, Terminal, Smartphone, Plus } from 'lucide-react';

interface CanvasOverviewProps {
  files: VFile[];
  setActiveFileId: (id: string) => void;
  onAddModule: () => void;
}

export function CanvasOverview({ files, setActiveFileId, onAddModule }: CanvasOverviewProps) {
  return (
    <div className="flex-1 p-12 canvas-grid overflow-auto">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {files.filter(f => f.type === 'screen' || f.type === 'native').map(file => (
          <div key={file.id} className="aspect-[9/16] bg-card border border-border/50 rounded-3xl overflow-hidden shadow-xl transition-all hover:border-primary/50 flex flex-col group">
            <div className="p-4 border-b border-border/50 flex justify-between items-center bg-muted/20">
              <span className="text-[10px] font-bold uppercase tracking-tighter">{file.name}</span>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary" onClick={() => setActiveFileId(file.id)}>
                <Eye className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity gap-4">
              {file.type === 'native' ? <Terminal className="w-16 h-16 text-orange-500" /> : <Smartphone className="w-16 h-16" />}
              <span className="text-[10px] font-mono uppercase">{file.type === 'native' ? 'Native Module' : 'TSX Module'}</span>
            </div>
          </div>
        ))}
        
        <Button 
          variant="outline" 
          className="aspect-[9/16] border-dashed border-2 flex flex-col gap-4 rounded-3xl hover:bg-primary/5 hover:border-primary/50 h-full"
          onClick={onAddModule}
        >
          <Plus className="w-8 h-8 opacity-20" />
          <span className="text-[10px] font-bold uppercase opacity-20">Add New Module</span>
        </Button>
      </div>
    </div>
  );
}
