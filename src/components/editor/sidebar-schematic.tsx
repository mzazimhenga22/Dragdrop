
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
  Search,
  Zap,
  MousePointerClick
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
  type: 'container' | 'layout' | 'component' | 'atom' | 'other';
  children: Node[];
  depth: number;
}

export function SidebarSchematic({ activeFile, onSelectComponent }: SidebarSchematicProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [hiddenNodes, setHiddenNodes] = useState<Set<string>>(new Set());

  // Dynamic parser to extract component hierarchy from JSX
  const hierarchy = useMemo(() => {
    if (!activeFile || (activeFile.type !== 'screen' && activeFile.name !== 'App.tsx')) return [];
    
    const content = activeFile.content;
    const lines = content.split('\n');
    const nodes: Node[] = [];
    const stack: Node[] = [];
    
    // Simple regex to find component tags
    const tagRegex = /<([A-Z][a-zA-Z0-9.]*|View|Text|ScrollView|SafeAreaView|TouchableOpacity)/g;
    
    // For this prototype, we'll build a flat list or simple hierarchy based on common Expo components found in the code
    let idCounter = 0;
    
    // We'll create a root node
    const rootNode: Node = {
      id: 'root',
      name: 'App Root',
      type: 'container',
      depth: 0,
      children: []
    };
    nodes.push(rootNode);

    // Scan for high-level components to show in the tree
    const foundComponents = content.match(tagRegex) || [];
    const uniqueComponents = Array.from(new Set(foundComponents)).map(t => t.replace('<', ''));

    // Improved heuristic: find unique instances of components to populate the tree
    // Note: A true AST parser would be better, but regex serves the visual prototype well
    uniqueComponents.forEach(comp => {
      if (comp === 'App' || comp === 'root') return;
      
      let type: Node['type'] = 'other';
      if (['View', 'SafeAreaView', 'SafeAreaProvider'].includes(comp)) type = 'container';
      else if (['ScrollView', 'FlatList', 'SectionList'].includes(comp)) type = 'layout';
      else if (['Text', 'Image'].includes(comp)) type = 'atom';
      else if (['TouchableOpacity', 'Pressable', 'Button'].includes(comp)) type = 'component';

      rootNode.children.push({
        id: `node-${idCounter++}`,
        name: comp,
        type: type,
        depth: 1,
        children: []
      });
    });

    return nodes;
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

  const getIcon = (type: Node['type']) => {
    switch(type) {
      case 'container': return <Smartphone className="w-3 h-3" />;
      case 'layout': return <Layout className="w-3 h-3" />;
      case 'component': return <MousePointerClick className="w-3 h-3" />;
      case 'atom': return <Type className="w-3 h-3" />;
      default: return <Box className="w-3 h-3" />;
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
            <div className={cn(
              "w-6 h-6 rounded-md flex items-center justify-center transition-colors",
              node.id === 'root' ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground group-hover:text-primary"
            )}>
              {getIcon(node.type)}
            </div>
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-tight truncate",
              node.id === 'root' ? "text-primary" : "text-white/80 group-hover:text-white"
            )}>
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
            <p className="text-[8px] font-bold uppercase text-muted-foreground/40 tracking-widest">Live Schematic</p>
          </div>
          <button className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground transition-all">
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-1">
          {hierarchy.length > 0 && hierarchy[0].children.length > 0 ? (
            hierarchy.map(renderNode)
          ) : hierarchy.length > 0 ? (
            <div className="space-y-4">
              {renderNode(hierarchy[0])}
              <div className="px-10 py-8 text-center border border-dashed border-white/5 rounded-2xl mx-2">
                <Zap className="w-8 h-8 text-primary/20 mx-auto mb-3" />
                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 leading-relaxed">
                  Drag atoms to populate<br/>your blueprint
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-20 gap-4">
              <Layers className="w-12 h-12" />
              <p className="text-[9px] font-black uppercase tracking-widest">Scanning Code...</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
