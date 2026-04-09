import React from "react";
import { Link, useLocation } from "wouter";
import { Scale, FileText, Home, PlusCircle, AlertTriangle } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-sidebar border-r border-sidebar-border flex-shrink-0 flex flex-col">
        <div className="p-6 flex items-center gap-3 text-sidebar-foreground">
          <Scale className="w-6 h-6" />
          <span className="font-serif text-xl font-semibold tracking-tight">LegalDraft</span>
        </div>
        <nav className="flex-1 px-4 py-2 space-y-2">
          <Link href="/" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === '/' ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
            <Home className="w-4 h-4" />
            <span className="font-medium text-sm">Home</span>
          </Link>
          <Link href="/generate" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === '/generate' ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
            <PlusCircle className="w-4 h-4" />
            <span className="font-medium text-sm">Draft Document</span>
          </Link>
          <Link href="/documents" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location.startsWith('/documents') ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
            <FileText className="w-4 h-4" />
            <span className="font-medium text-sm">Library</span>
          </Link>
        </nav>
        <div className="p-6 mt-auto">
          <div className="text-xs text-sidebar-foreground/50 leading-relaxed font-sans">
            LegalDraft provides software and AI-assisted drafting, not legal advice. Use responsibly.
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="bg-amber-100 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 px-4 py-3 text-sm flex items-start gap-3 border-b border-amber-200 dark:border-amber-900/50">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Disclaimer: </span>
            Generated documents are AI-assisted and not a substitute for legal advice. Review carefully before use.
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-6 lg:p-10">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
