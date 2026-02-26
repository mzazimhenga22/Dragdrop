import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, MousePointer2, Layers, MonitorSmartphone } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Sparkles className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">ForgeAI Studio</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link href="#" className="hover:text-primary transition-colors">Showcase</Link>
          <Link href="#" className="hover:text-primary transition-colors">Pricing</Link>
          <Link href="#" className="hover:text-primary transition-colors">Docs</Link>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="hidden sm:inline-flex">Login</Button>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/editor">Get Started <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative pt-24 pb-32 px-6 text-center overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/10 blur-[120px] -z-10 rounded-full" />
          
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Revolutionizing Web Design
            </div>
            <h1 className="text-6xl md:text-8xl font-bold tracking-tighter leading-tight md:leading-[1.1]">
              Think it. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-gradient">Forge it with AI.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              ForgeAI Studio transforms your prompts into pixel-perfect, interactive UI components instantly. Stop building from scratch, start forging ideas.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button asChild size="lg" className="h-14 px-8 text-lg bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20">
                <Link href="/editor">Open Studio <ArrowRight className="ml-2 w-5 h-5" /></Link>
              </Button>
              <Button variant="outline" size="lg" className="h-14 px-8 text-lg border-muted hover:bg-muted/10">
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Abstract Tool Preview */}
          <div className="mt-24 max-w-6xl mx-auto relative rounded-2xl border bg-card/50 backdrop-blur shadow-2xl overflow-hidden animate-fade-in [animation-delay:200ms]">
            <div className="flex items-center gap-2 px-4 py-3 bg-muted/20 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500/50" />
              </div>
              <div className="mx-auto text-xs text-muted-foreground font-medium">forge-ai-editor.app</div>
            </div>
            <div className="aspect-[16/10] bg-background p-8 flex items-center justify-center">
               <div className="grid grid-cols-3 gap-6 w-full max-w-4xl">
                  <div className="col-span-2 space-y-6">
                    <div className="h-40 rounded-xl bg-muted/20 animate-pulse" />
                    <div className="grid grid-cols-2 gap-6">
                      <div className="h-32 rounded-xl bg-muted/10 animate-pulse" />
                      <div className="h-32 rounded-xl bg-muted/10 animate-pulse" />
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="h-full rounded-xl bg-primary/5 border border-primary/20 p-6 flex flex-col justify-end gap-2">
                       <div className="w-12 h-12 bg-primary rounded-lg" />
                       <div className="h-4 w-3/4 bg-foreground/20 rounded" />
                       <div className="h-3 w-1/2 bg-foreground/10 rounded" />
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="py-24 px-6 border-t bg-card/30">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <Sparkles className="text-primary w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">AI Generation</h3>
              <p className="text-muted-foreground">Describe your vision and watch ForgeAI build complex, functional layouts in seconds.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                <MousePointer2 className="text-secondary w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Interactive Canvas</h3>
              <p className="text-muted-foreground">Directly manipulate, style, and rearrange elements with our professional-grade editor.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                <MonitorSmartphone className="text-accent w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Fully Responsive</h3>
              <p className="text-muted-foreground">Test your designs across any device instantly with built-in preview tools.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 px-8 border-t flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-muted rounded flex items-center justify-center">
            <Sparkles className="w-3 h-3" />
          </div>
          <span className="font-bold text-foreground">ForgeAI Studio</span>
        </div>
        <div className="flex gap-8">
          <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
          <Link href="#" className="hover:text-primary transition-colors">GitHub</Link>
          <Link href="#" className="hover:text-primary transition-colors">Discord</Link>
        </div>
        <p>&copy; 2024 ForgeAI Studio. All rights reserved.</p>
      </footer>
    </div>
  );
}
