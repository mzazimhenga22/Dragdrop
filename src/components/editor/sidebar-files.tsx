
"use client";

import { VFile } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { FileType, FileJson, Terminal, FileCode, Plus, FolderPlus, Trash2, FilePlus, ChevronRight, ChevronDown, Folder, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useMemo } from 'react';

interface SidebarFilesProps {
  files: VFile[];
  activeFileId: string | null;
  setActiveFileId: (id: string) => void;
  previewFileId?: string | null;
  setPreviewFileId?: (id: string) => void;
  onAddFile?: () => void;
  onAddFolder?: () => void;
  onDeleteFile?: (id: string) => void;
}

export function SidebarFiles({ files, activeFileId, setActiveFileId, previewFileId, setPreviewFileId, onAddFile, onAddFolder, onDeleteFile }: SidebarFilesProps) {
  const [isNodeModulesOpen, setIsNodeModulesOpen] = useState(false);

  const dependencies = useMemo(() => {
    const pkgFile = files.find(f => f.path === 'package.json');
    if (!pkgFile) return [];
    try {
      const pkg = JSON.parse(pkgFile.content);
      return Object.keys(pkg.dependencies || {}).sort();
    } catch (e) {
      return [];
    }
  }, [files]);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Explorer</label>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-primary/10 hover:text-primary" onClick={onAddFile}>
            <FilePlus className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      <div className="space-y-1">
        {files.map(file => (
          <div 
            key={file.id}
            className={cn(
              "group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all border border-transparent",
              activeFileId === file.id ? "bg-primary/10 border-primary/20 text-primary" : "hover:bg-muted/20"
            )}
            onClick={() => setActiveFileId(file.id)}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              {file.type === 'screen' ? <FileType className="w-3.5 h-3.5 opacity-60" /> : file.type === 'json' ? <FileJson className="w-3.5 h-3.5 opacity-60" /> : <FileCode className="w-3.5 h-3.5 opacity-60" />}
              <span className="text-xs font-medium truncate">{file.name}</span>
            </div>
            
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn("h-6 w-6 opacity-0 group-hover:opacity-100 hover:text-primary transition-all", previewFileId === file.id && "opacity-100 text-primary")}
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewFileId?.(file.id);
                }}
                title="Preview this file"
              >
                <Eye className="w-3 h-3" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:text-destructive transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onDeleteFile) onDeleteFile(file.id);
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}

        <div className="mt-4 pt-4 border-t border-border/50">
          <div 
            className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer hover:bg-muted/20 text-muted-foreground transition-all"
            onClick={() => setIsNodeModulesOpen(!isNodeModulesOpen)}
          >
            {isNodeModulesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            <Folder className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[10px] font-bold uppercase tracking-widest">node_modules</span>
          </div>
          
          {isNodeModulesOpen && (
            <div className="pl-6 mt-1 space-y-0.5 max-h-[200px] overflow-auto scrollbar-hide">
              {dependencies.map(dep => (
                <div key={dep} className="flex items-center gap-2 px-3 py-1 rounded-md text-[10px] text-muted-foreground/70 hover:text-foreground hover:bg-muted/10">
                  <div className="w-1 h-1 rounded-full bg-primary/40" />
                  <span className="truncate">{dep}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
