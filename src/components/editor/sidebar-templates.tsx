
"use client";

import { Button } from '@/components/ui/button';
import { 
  LayoutTemplate, 
  ShieldCheck, 
  Users2, 
  ShoppingBag, 
  Layout, 
  Sparkles, 
  Zap,
  Globe,
  ArrowRight,
  Monitor,
  Smartphone,
  Check,
  Briefcase,
  UserPlus,
  ClipboardList
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarTemplatesProps {
  onSelectTemplate: (id: string) => void;
  isGenerating: boolean;
}

const TEMPLATES = [
  {
    id: 'auth',
    name: 'Auth Pro Architecture',
    desc: 'Login, Signup & Social providers with high-fidelity glassmorphism.',
    icon: <ShieldCheck className="w-5 h-5 text-primary" />,
    color: 'primary',
  },
  {
    id: 'social',
    name: 'Social Pulse Feed',
    desc: 'Activity streams, interactive post cards, and profile infrastructure.',
    icon: <Users2 className="w-5 h-5 text-sky-400" />,
    color: 'sky',
  },
  {
    id: 'hr',
    name: 'Employee Portal (HR)',
    desc: 'Internal recruitment, employee referrals, and leave management portal.',
    icon: <Briefcase className="w-5 h-5 text-purple-400" />,
    color: 'purple',
    isNew: true
  },
  {
    id: 'store',
    name: 'Storefront Engine',
    desc: 'Premium product grids, search filters, and shopping cart logic.',
    icon: <ShoppingBag className="w-5 h-5 text-orange-400" />,
    color: 'orange',
  },
  {
    id: 'admin',
    name: 'Admin Command Board',
    desc: 'Sales analytics, order management, and data visualizers.',
    icon: <Layout className="w-5 h-5 text-emerald-400" />,
    color: 'emerald',
  },
];

export function SidebarTemplates({ onSelectTemplate, isGenerating }: SidebarTemplatesProps) {
  return (
    <div className="flex flex-col h-full bg-[#080808] overflow-hidden">
      <div className="p-5 flex-1 overflow-y-auto space-y-6 pb-20 scrollbar-hide">
        <div className="space-y-2">
          <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-white flex items-center gap-2.5">
            <LayoutTemplate className="w-4 h-4 text-primary" /> Startup Scaffolds
          </h3>
          <p className="text-[10px] text-muted-foreground opacity-60 leading-relaxed">
            Select a high-fidelity blueprint to instantly architect your project foundation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {TEMPLATES.map((template) => (
            <div 
              key={template.id}
              className="group p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 hover:bg-primary/[0.03] transition-all cursor-pointer relative overflow-hidden"
              onClick={() => !isGenerating && onSelectTemplate(template.id)}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-2xl rounded-full -mr-12 -mt-12 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-all">
                  {template.icon}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[11px] font-black uppercase tracking-tight text-white group-hover:text-primary transition-colors">
                      {template.name}
                    </h4>
                    {template.isNew && (
                      <span className="text-[7px] font-black bg-primary/20 text-primary px-1.5 py-0.5 rounded uppercase tracking-widest">New</span>
                    )}
                  </div>
                  <p className="text-[9px] text-muted-foreground leading-relaxed">
                    {template.desc}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5">
                  <div className="flex -space-x-1.5">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-4 h-4 rounded-full border border-black bg-white/10 flex items-center justify-center">
                         <Check className="w-2 h-2 text-white/40" />
                      </div>
                    ))}
                  </div>
                  <span className="text-[8px] font-bold text-muted-foreground/40 uppercase tracking-tighter">SDK 55 Validated</span>
                </div>
                <Button 
                  size="sm" 
                  disabled={isGenerating}
                  className="h-7 text-[9px] font-black uppercase rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-white border-none px-3"
                >
                  Synthesize <ArrowRight className="w-3 h-3 ml-1.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-white/5">
          <Button 
            variant="ghost" 
            className="w-full h-12 text-[10px] font-black uppercase text-muted-foreground/60 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl"
            onClick={() => onSelectTemplate('blank')}
          >
            <Monitor className="w-4 h-4 mr-2" /> Start Blank Project
          </Button>
        </div>
      </div>
      
      {isGenerating && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-8 text-center gap-4">
          <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Architecting Vision</p>
            <p className="text-[8px] font-mono text-muted-foreground/60 italic">Writing high-fidelity TypeScript logic...</p>
          </div>
        </div>
      )}
    </div>
  );
}
