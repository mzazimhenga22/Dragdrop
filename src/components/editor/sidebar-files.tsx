
"use client";

import { VFile } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { FileType, FileJson, Terminal, FileCode } from 'lucide-react';

interface SidebarFilesProps {
  files: VFile[];
  activeFileId: string | null;
  setActiveFileId: (id: string) => void;
}

export function SidebarFiles({ files, activeFileId, setActiveFileId }: SidebarFilesProps) {
  return (
    <div className="p-4 space-y-4">
      <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Project Files</label>
      <div className="space-y-1">
        {files.map(file => (
          <div 
            key={file.id}
            onClick={() => setActiveFileId(file.id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all border border-transparent",
              activeFileId === file.id ? "bg-primary/10 border-primary/20 text-primary" : "hover:bg-muted/20"
            )}
          >
            {file.type === 'screen' && <FileType className="w-3.5 h-3.5 opacity-60" />}
            {file.type === 'json' && <FileJson className="w-3.5 h-3.5 opacity-60" />}
            {file.type === 'native' && <Terminal className="w-3.5 h-3.5 opacity-60 text-orange-500" />}
            {(file.type === 'logic' || !['screen', 'json', 'native'].includes(file.type)) && <FileCode className="w-3.5 h-3.5 opacity-60" />}
            <span className="text-xs font-medium truncate">{file.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
