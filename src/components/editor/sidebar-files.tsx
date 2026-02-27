
"use client";

import { VFile } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { FileType, FileJson, FileCode, FilePlus, ChevronRight, ChevronDown, Folder, Eye, Trash2, X, Cog, Hash, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useMemo } from 'react';

interface SidebarFilesProps {
  files: VFile[];
  activeFileId: string | null;
  setActiveFileId: (id: string) => void;
  previewFileId?: string | null;
  setPreviewFileId?: (id: string) => void;
  openEditors: string[];
  setOpenEditors: (ids: string[]) => void;
  onDeleteFile?: (id: string) => void;
}

export function SidebarFiles({ files, activeFileId, setActiveFileId, previewFileId, setPreviewFileId, openEditors, setOpenEditors, onDeleteFile }: SidebarFilesProps) {
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isOpenEditorsOpen, setIsOpenEditorsOpen] = useState(true);
  const [isModulesOpen, setIsModulesOpen] = useState(false);

  const getFileIcon = (file: VFile) => {
    if (file.name === 'App.tsx') return <FileType className="w-3.5 h-3.5 text-primary" />;
    if (file.type === 'screen') return <FileType className="w-3.5 h-3.5 text-sky-400" />;
    if (file.type === 'json') return <FileJson className="w-3.5 h-3.5 text-yellow-500" />;
    if (file.type === 'config') return <Cog className="w-3.5 h-3.5 text-muted-foreground/60" />;
    if (file.type === 'native') return <FileCode className="w-3.5 h-3.5 text-orange-500" />;
    return <FileCode className="w-3.5 h-3.5 text-blue-400" />;
  };

  const installedPackages = useMemo(() => {
    const pkg = files.find(f => f.name === 'package.json');
    if (!pkg) return [];
    try {
      const data = JSON.parse(pkg.content);
      return Object.keys(data.dependencies || {});
    } catch (e) {
      return [];
    }
  }, [files]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Open Editors Section */}
      <div className="border-b border-white/5">
        <button 
          onClick={() => setIsOpenEditorsOpen(!isOpenEditorsOpen)}
          className="flex items-center gap-1 w-full p-2 hover:bg-white/5 text-[9px] font-black uppercase tracking-widest text-muted-foreground"
        >
          {isOpenEditorsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          Open Editors
        </button>
        {isOpenEditorsOpen && (
          <div className="pb-2">
            {openEditors.map(id => {
              const file = files.find(f => f.id === id);
              if (!file) return null;
              return (
                <div 
                  key={id}
                  className={cn(
                    "group flex items-center justify-between px-4 py-1.5 cursor-pointer text-xs transition-colors",
                    activeFileId === id ? "bg-primary/10 text-primary" : "text-muted-foreground/60 hover:bg-white/5 hover:text-white"
                  )}
                  onClick={() => setActiveFileId(id)}
                >
                  <div className="flex items-center gap-2 truncate">
                    {getFileIcon(file)}
                    <span className="truncate">{file.name}</span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenEditors(openEditors.filter(oid => oid !== id));
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-primary transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Project Explorer */}
      <div className="flex-1 overflow-auto scrollbar-hide">
        <button 
          onClick={() => setIsExplorerOpen(!isExplorerOpen)}
          className="flex items-center gap-1 w-full p-2 hover:bg-white/5 text-[9px] font-black uppercase tracking-widest text-muted-foreground"
        >
          {isExplorerOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          Forge-Project
        </button>
        {isExplorerOpen && (
          <div className="pb-4">
            <div className="px-4 py-1.5 flex items-center gap-2 text-xs text-muted-foreground/40 italic cursor-default">
              <Folder className="w-3.5 h-3.5" />
              <span>assets/</span>
            </div>
            
            {files.map(file => (
              <div 
                key={file.id}
                className={cn(
                  "group flex items-center justify-between px-4 py-1.5 cursor-pointer text-xs transition-colors",
                  activeFileId === file.id ? "bg-primary/10 text-primary" : "text-muted-foreground/60 hover:bg-white/5 hover:text-white"
                )}
                onClick={() => setActiveFileId(file.id)}
              >
                <div className="flex items-center gap-2 truncate">
                  {getFileIcon(file)}
                  <span className="truncate">{file.name}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewFileId?.(file.id);
                    }}
                    className={cn("p-1 hover:text-primary", previewFileId === file.id && "text-primary")}
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteFile?.(file.id);
                    }}
                    className="p-1 hover:text-destructive"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Real node_modules Section */}
        <div className="border-t border-white/5">
          <button 
            onClick={() => setIsModulesOpen(!isModulesOpen)}
            className="flex items-center gap-1 w-full p-2 hover:bg-white/5 text-[9px] font-black uppercase tracking-widest text-muted-foreground"
          >
            {isModulesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            node_modules
          </button>
          {isModulesOpen && (
            <div className="pb-8">
               <div className="px-4 py-1 flex items-center gap-2 text-[10px] text-muted-foreground/60">
                  <Folder className="w-3 h-3 text-primary" />
                  <span>expo@55.0.0</span>
               </div>
               <div className="px-4 py-1 flex items-center gap-2 text-[10px] text-muted-foreground/60">
                  <Folder className="w-3 h-3 text-sky-400" />
                  <span>react-native-web</span>
               </div>
               {installedPackages.map(pkg => (
                 <div key={pkg} className="px-6 py-1 flex items-center gap-2 text-[9px] text-muted-foreground/40">
                    <Package className="w-2.5 h-2.5" />
                    <span>{pkg}</span>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
