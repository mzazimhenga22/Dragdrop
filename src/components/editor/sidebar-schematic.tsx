
"use client";

import { VFile } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Network, 
  ChevronRight, 
  ChevronDown, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock,
  Box,
  Type,
  Layout,
  MousePointer2,
  Cpu,
  Smartphone,
  Layers,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useMemo } from 'react';

interface SidebarSchematicProps {
  activeFile: VFile | undefined;
  onSelectComponent?: (name: string) => void;
}

interface Node {
  id: string;
  name: string;
  type: string;
  children: Node[];
  depth: number;
}

export function SidebarSchematic({ activeFile, onSelectComponent }: SidebarSchematicProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [hiddenNodes, setHiddenNodes] = useState<Set<string>>(new Set());

  // Simple parser to extract component hierarchy from JSX
  const hierarchy = useMemo(() => {
    if (!activeFile || activeFile.type !== 'screen') return [];
    
    const mockNodes: Node[] = [
      { 
        id: 'root', name: 'SafeAreaView', type: 'container', depth: 0,
        children: [
          { 
            id: 'scroll', name: 'ScrollView', type: 'layout', depth: 1,
            children: [
              { id: 'h1', name: 'Header', type: 'component', depth: 2, children: [] },
              { 
                id: 'hero', name: 'HeroSection', type: 'layout', depth: 2,
                children: [
                  { id: 't1', name: 'Text (Title)', type: 'atom', depth: 3, children: [] },
                  { id: 't2', name: 'Text (Subtitle)', type: 'atom', depth: 3, children: [] },
                ]
              },
              { id: 'row1', name: 'TrendingRow', type: 'layout', depth: 2, children: [] },
              { id: 'row2', name: 'MyListRow', type: 'layout', depth: 2, children: [] },
            ]
          }
        ]
      }
    ];
    return mockNodes;
  }, [activeFile]);

  const toggleExpand = (id: string) => {
    const next = new Set(expandedNodes);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedNodes(next);
  };

  const toggleVisible = (id: string) => {
    const next = new Set(hiddenNodes);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setHiddenNodes(next);
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'container': return <Smartphone className="w-3 h-3" />;
      case 'layout': return <Layout className="w-3 h-3" />;
      case 'component': return <Box className="w-3 h-3" />;
      case 'atom': return <Type className="w-3 h-3" />;
      default: return <Layers className="w-3 h-3" />;
    }
  };

  const renderNode = (node: Node) => {
    const isExpanded = expandedNodes.has(node.id);
    const isHidden = hiddenNodes.has(node.id);
    const hasChildren = node.children.length > 0;

    return (
      <div key={node.id} className="space-y-1">
        <div 
          className={cn(
            "group flex items-center justify-between py-1.5 px-2 rounded-lg cursor-pointer transition-all border border-transparent",
            "hover:bg-primary/5 hover:border-primary/10",
            isHidden && "opacity-40"
          )}
          style={{ marginLeft: node.depth * 12 }}
          onClick={() => onSelectComponent?.(node.name)}
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <button 
              onClick={(e) => { e.stopPropagation(); toggleExpand(node.id); }}
              className={cn("w-4 h-4 flex items-center justify-center transition-transform", !hasChildren && "opacity-0")}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
            <div className={cn("w-6 h-6 rounded-md bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors")}>
              {getIcon(node.type)}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-tight text-white/80 group-hover:text-white truncate">
              {node.name}
            </span>
          </div>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pr-1">
            <button onClick={(e) => { e.stopPropagation(); toggleVisible(node.id); }} className="p-1 hover:text-primary">
              {isHidden ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
            </button>
            <button className="p-1 hover:text-primary">
              <Lock className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div className="relative">
            <div className="absolute left-[18px] top-0 bottom-2 w-px bg-white/5" style={{ marginLeft: node.depth * 12 }} />
            {node.children.map(renderNode)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#080808]">
      <div className="p-4 flex flex-col gap-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
              <Network className="w-4 h-4 text-primary" /> Blueprint
            </h3>
            <p className="text-[8px] font-bold uppercase text-muted-foreground/40 tracking-widest">Active Schematic</p>
          </div>
          <button className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground transition-all">
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-1">
          {hierarchy.length > 0 ? (
            hierarchy.map(renderNode)
          ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-20 gap-4">
              <Layers className="w-12 h-12" />
              <p className="text-[9px] font-black uppercase tracking-widest">No Layers Found</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
