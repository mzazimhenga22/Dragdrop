
"use client";

import { motion } from 'framer-motion';
import { Check, Zap, Sparkles, Shield, Globe, Rocket, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: "Starter",
    price: "0",
    description: "For individual hobbyists and students exploring the AI Forge.",
    features: [
      "5 AI Syntheses / month",
      "Standard Expo SDK 55 Exports",
      "Community Discord Support",
      "Visual Forge Drag & Drop",
      "Standard Cloud Sync"
    ],
    icon: <Rocket className="w-5 h-5 text-blue-400" />,
    cta: "Start Forging",
    highlight: false
  },
  {
    name: "Pro Architect",
    price: "29",
    description: "For professional mobile developers building production apps.",
    features: [
      "UNLIMITED AI Syntheses",
      "Full Native JSI Bridge Access",
      "Priority GPU Processing",
      "Custom Zod Schema Generation",
      "Advanced Firebase Auto-Link",
      "Private Team Workspace"
    ],
    icon: <Zap className="w-5 h-5 text-primary fill-primary" />,
    cta: "Go Professional",
    highlight: true
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For agencies and large teams requiring high-octane scaling.",
    features: [
      "Custom Native Module Integration",
      "Dedicated GPU Instances",
      "SLA-backed Uptime",
      "White-label Studio Options",
      "Direct Architect Support",
      "On-premise Deployment"
    ],
    icon: <Shield className="w-5 h-5 text-emerald-400" />,
    cta: "Contact Foundry",
    highlight: false
  }
];

export function PricingSection() {
  return (
    <section id="pricing" className="relative py-40 px-8 bg-black overflow-hidden">
      {/* Cinematic Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center space-y-6 mb-24">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.4em]"
          >
            <Sparkles className="w-4 h-4" /> Pricing & Tiers
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="text-5xl md:text-8xl font-black uppercase tracking-tighter text-white leading-none"
          >
            Forge Your <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">Legacy.</span>
          </motion.h2>
          <p className="text-muted-foreground uppercase tracking-[0.5em] text-[10px] font-black max-w-lg mx-auto leading-relaxed">
            Scalable plans for the next generation of mobile architects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className={cn(
                "relative p-8 rounded-[2.5rem] border transition-all duration-500 group flex flex-col",
                plan.highlight 
                  ? "bg-primary/[0.03] border-primary/40 shadow-[0_0_50px_rgba(213,74,247,0.1)] scale-105 z-20" 
                  : "bg-white/[0.02] border-white/5 hover:border-white/10 z-10"
              )}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest shadow-2xl">
                  Most Popular
                </div>
              )}

              <div className="space-y-6 flex-1">
                <div className="flex items-center justify-between">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-110",
                    plan.highlight ? "bg-primary/10 border-primary/20" : "bg-white/5 border-white/10"
                  )}>
                    {plan.icon}
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-white">
                      {plan.price !== "Custom" ? `$${plan.price}` : plan.price}
                    </span>
                    {plan.price !== "Custom" && <span className="text-[10px] font-bold text-muted-foreground uppercase ml-1">/mo</span>}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium">{plan.description}</p>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5">
                  <label className="text-[9px] font-black uppercase text-muted-foreground/40 tracking-widest">Included Features</label>
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-xs font-medium text-white/80 group/feat">
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors",
                          plan.highlight ? "bg-primary/10 border-primary/20 text-primary" : "bg-white/5 border-white/10 text-white/20 group-hover/feat:text-white"
                        )}>
                          <Check className="w-3 h-3" />
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-10">
                <Button 
                  className={cn(
                    "w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 group/btn",
                    plan.highlight 
                      ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xl shadow-primary/20" 
                      : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  )}
                >
                  {plan.cta} <ChevronRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-20 p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 text-center space-y-4"
        >
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
            All plans include standard updates, security patches, and basic cloud integration. 
            <br />
            Need something more custom? <Button variant="link" className="text-primary font-black uppercase tracking-widest p-0 h-auto text-[10px]">Speak to an Architect</Button>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
