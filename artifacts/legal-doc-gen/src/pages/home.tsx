import React from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { FileText, ShieldCheck, FileSearch } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <Layout>
      <div className="space-y-16 py-8">
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <h1 className="text-5xl font-serif text-primary tracking-tight">Precise legal foundations, drafted in seconds.</h1>
          <p className="text-xl text-muted-foreground font-sans leading-relaxed">
            LegalDraft generates tailored, jurisdiction-aware compliance documents for your product or startup. Sits between generic templates and expensive billable hours.
          </p>
          <div className="pt-4 flex items-center justify-center gap-4">
            <Button size="lg" className="h-12 px-8 text-base" onClick={() => setLocation('/generate')}>
              Draft a Document
            </Button>
            <Button variant="outline" size="lg" className="h-12 px-8 text-base" onClick={() => setLocation('/documents')}>
              View Library
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mb-4">
              <FileSearch className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-semibold">Jurisdiction Aware</h3>
            <p className="text-muted-foreground leading-relaxed">
              We process requirements for GDPR, CCPA, PIPEDA, and more. Select where you operate and we adapt the provisions automatically.
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-semibold">Data & Services</h3>
            <p className="text-muted-foreground leading-relaxed">
              Specify your exact tech stack, from Stripe to Google Analytics. The document provisions map to the actual third-party tools you use.
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-semibold">Professional Output</h3>
            <p className="text-muted-foreground leading-relaxed">
              Generates beautifully formatted, clean text ready to be reviewed by counsel or embedded directly into your website.
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
