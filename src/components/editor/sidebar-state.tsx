
"use client";

import { useState } from 'react';
import { Database, Plus, Trash2, Settings2, Box } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export function SidebarState() {
  const [variables, setVariables] = useState([
    { id: '1', name: 'isLoggedIn', type: 'Boolean', value: 'false' },
    { id: '2', name: 'userCart', type: 'Array', value: '[]' },
    { id: '3', name: 'themeMode', type: 'String', value: '"dark"' },
  ]);

  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('String');

  const addVariable = () => {
    if (newName.trim()) {
      setVariables([...variables, { id: Math.random().toString(), name: newName, type: newType, value: '' }]);
      setNewName('');
    }
  };

  const removeVariable = (id: string) => {
    setVariables(variables.filter(v => v.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-[#080808]">
      <div className="p-4 flex flex-col gap-4 border-b border-white/5">
        <div className="space-y-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-primary" /> App State
          </h3>
          <p className="text-[10px] text-muted-foreground opacity-60 leading-relaxed">
            Define global variables to share data and logic across all screens.
          </p>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
            <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em]">New Variable</label>
            <div className="flex gap-2">
              <Input 
                placeholder="Variable name..." 
                className="h-8 text-[10px] bg-black/40 border-white/5 flex-1"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <select 
                className="h-8 rounded-md bg-black/40 border border-white/5 px-2 text-[10px] text-white/80 outline-none w-24"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
              >
                <option>String</option>
                <option>Number</option>
                <option>Boolean</option>
                <option>Array</option>
                <option>Object</option>
              </select>
            </div>
            <Button size="sm" className="w-full h-8 text-[9px] font-black uppercase bg-primary/10 text-primary hover:bg-primary/20" onClick={addVariable}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Create State
            </Button>
          </div>

          <div className="space-y-2">
            {variables.map(v => (
              <div key={v.id} className="group flex flex-col p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:border-primary/20 transition-all gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center">
                      <Box className="w-3 h-3 text-primary" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-white">{v.name}</div>
                      <div className="text-[8px] text-muted-foreground uppercase font-mono">{v.type}</div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeVariable(v.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-muted-foreground uppercase">Default:</span>
                  <Input 
                    defaultValue={v.value} 
                    className="h-6 text-[10px] font-mono bg-black/40 border-none px-2 rounded focus-visible:ring-1 focus-visible:ring-primary/50"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
