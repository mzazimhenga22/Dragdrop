
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, MousePointer2, Layers, MonitorSmartphone, Zap, Box, Globe, Cpu } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary/30 overflow-x-hidden">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 sticky top-0 z-50 bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="text-white w-5 h-5 fill-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase">Forge AI</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          <Link href="#" className="hover:text-primary transition-colors">Showcase</Link>
          <Link href="#" className="hover:text-primary transition-colors">Design Tools</Link>
          <Link href="#" className="hover:text-primary transition-colors">Resources</Link>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="hidden sm:inline-flex text-xs font-bold uppercase tracking-widest">Login</Button>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 rounded-full shadow-xl shadow-primary/10">
            <Link href="/editor">Launch Studio <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative pt-32 pb-40 px-6 text-center">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] bg-primary/10 blur-[150px] -z-10 rounded-full opacity-50" />
          <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-secondary/10 blur-[120px] -z-10 rounded-full animate-pulse" />
          
          <div className="max-w-5xl mx-auto space-y-10 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.3em]">
              <Sparkles className="w-3.5 h-3.5" />
              The Next Frontier of Web Design
            </div>
            <h1 className="text-7xl md:text-[10rem] font-black tracking-tighter leading-[0.85] uppercase">
              FORGE THE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-gradient">FUTURE.</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
              ForgeAI Studio combines generative intelligence with a pro-grade 3D design canvas. From text to pixel-perfect interactivity in seconds.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
              <Button asChild size="lg" className="h-16 px-10 text-lg font-bold bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20 rounded-full group">
                <Link href="/editor">
                  Open Studio 
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="h-16 px-10 text-lg font-bold border-border/50 hover:bg-muted/10 rounded-full">
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Abstract Studio Preview */}
          <div className="mt-32 max-w-7xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-secondary/20 blur-2xl opacity-50 group-hover:opacity-100 transition duration-1000"></div>
            <div className="relative rounded-3xl border border-white/5 bg-card/40 backdrop-blur-2xl shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden animate-fade-in [animation-delay:200ms]">
              <div className="flex items-center gap-3 px-6 py-4 bg-white/5 border-b border-white/5">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                  <div className="w-3 h-3 rounded-full bg-green-500/20" />
                </div>
                <div className="mx-auto text-[10px] text-muted-foreground font-black tracking-[0.3em] uppercase opacity-50">forge-ai-pro-canvas.v1</div>
              </div>
              <div className="aspect-[16/9] bg-background p-12 flex items-center justify-center overflow-hidden">
                 <div className="grid grid-cols-12 gap-8 w-full h-full max-w-6xl">
                    <div className="col-span-8 space-y-8 h-full">
                      <div className="h-2/3 rounded-3xl bg-primary/5 border border-primary/10 relative overflow-hidden group/canvas">
                         <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
                         <div className="absolute inset-0 flex items-center justify-center">
                            <Box className="w-32 h-32 text-primary opacity-20 animate-spin-slow" />
                         </div>
                      </div>
                      <div className="grid grid-cols-3 gap-8 h-1/4">
                        <div className="rounded-2xl bg-muted/10 border border-white/5" />
                        <div className="rounded-2xl bg-muted/10 border border-white/5" />
                        <div className="rounded-2xl bg-muted/10 border border-white/5" />
                      </div>
                    </div>
                    <div className="col-span-4 h-full space-y-8">
                      <div className="h-full rounded-3xl bg-card border border-white/5 p-8 flex flex-col gap-6">
                         <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center">
                           <Zap className="w-8 h-8 text-primary" />
                         </div>
                         <div className="space-y-4">
                            <div className="h-6 w-3/4 bg-foreground/10 rounded-lg" />
                            <div className="h-4 w-1/2 bg-foreground/5 rounded-lg" />
                         </div>
                         <div className="mt-auto space-y-4">
                            <div className="h-10 w-full bg-muted/20 rounded-xl" />
                            <div className="h-10 w-full bg-primary/10 rounded-xl border border-primary/20" />
                         </div>
                      </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Propositions */}
        <section className="py-32 px-6 border-t border-border/50 bg-card/20 relative">
          <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
            {[
              { title: "AI Generation", desc: "Infinite creativity. One prompt.", icon: <Sparkles /> },
              { title: "Responsive Engine", desc: "Adaptive layouts by default.", icon: <Globe /> },
              { title: "Direct Canvas", desc: "Pro-grade editing precision.", icon: <MousePointer2 /> },
              { title: "Edge Performance", desc: "Built for the modern web stack.", icon: <Cpu /> },
            ].map((f, i) => (
              <div key={i} className="space-y-6 group cursor-default">
                <div className="w-14 h-14 bg-primary/5 rounded-2xl flex items-center justify-center group-hover:bg-primary/10 group-hover:scale-110 transition-all duration-300">
                  <div className="text-primary w-7 h-7">
                    {f.icon}
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-widest">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="py-16 px-12 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-10 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-muted rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
          <span className="font-black text-foreground">Forge AI Studio</span>
        </div>
        <div className="flex gap-12">
          <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
          <Link href="#" className="hover:text-primary transition-colors">GitHub</Link>
          <Link href="#" className="hover:text-primary transition-colors">Discord</Link>
          <Link href="#" className="hover:text-primary transition-colors">Support</Link>
        </div>
        <p className="opacity-50">&copy; 2024 Forge AI Studio. Crafted for creators.</p>
      </footer>
    </div>
  );
}
