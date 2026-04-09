import React from "react";
import { Layout } from "@/components/layout";
import { useGetDocument } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { Copy, Download, ArrowLeft, Building2, MapPin, Database, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function DocumentDetail() {
  const { id } = useParams();
  const { data: doc, isLoading, error } = useGetDocument(Number(id));
  const { toast } = useToast();

  const copyToClipboard = () => {
    if (doc?.content) {
      navigator.clipboard.writeText(doc.content);
      toast({ title: "Copied to clipboard" });
    }
  };

  const downloadText = () => {
    if (doc?.content) {
      const blob = new Blob([doc.content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${doc.businessName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${doc.documentType.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </Layout>
    );
  }

  if (error || !doc) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-serif text-destructive">Document Not Found</h2>
          <Button asChild className="mt-4">
            <Link href="/documents">Back to Library</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/documents" className="hover:text-primary flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Back to Library
          </Link>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="secondary" className="text-xs uppercase tracking-wider">{doc.documentType}</Badge>
              <span className="text-sm text-muted-foreground">Generated {format(new Date(doc.createdAt), 'MMMM d, yyyy')}</span>
            </div>
            <h1 className="text-4xl font-serif font-semibold">{doc.businessName}</h1>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" onClick={copyToClipboard} className="gap-2">
              <Copy className="w-4 h-4" /> Copy
            </Button>
            <Button onClick={downloadText} className="gap-2">
              <Download className="w-4 h-4" /> Download .txt
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-6">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3 text-muted-foreground uppercase tracking-wider">
                <Building2 className="w-4 h-4" /> Business
              </h3>
              <p className="text-sm font-medium">{doc.businessType}</p>
            </div>
            <Separator />
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3 text-muted-foreground uppercase tracking-wider">
                <MapPin className="w-4 h-4" /> Jurisdictions
              </h3>
              <div className="flex flex-col gap-2">
                {doc.jurisdictions.split(',').filter(Boolean).map(j => (
                  <Badge key={j} variant="outline" className="w-fit">{j.trim()}</Badge>
                ))}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3 text-muted-foreground uppercase tracking-wider">
                <Database className="w-4 h-4" /> Data Types
              </h3>
              <div className="flex flex-col gap-2">
                {doc.dataTypes.split(',').filter(Boolean).map(d => (
                  <span key={d} className="text-sm">{d.trim()}</span>
                ))}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3 text-muted-foreground uppercase tracking-wider">
                <Share2 className="w-4 h-4" /> Services
              </h3>
              <div className="flex flex-col gap-2">
                {doc.thirdPartyServices.split(',').filter(Boolean).map(s => (
                  <span key={s} className="text-sm">{s.trim()}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="bg-white dark:bg-zinc-950 border rounded-lg p-8 shadow-sm">
              <div className="prose dark:prose-invert prose-serif max-w-none prose-headings:font-serif prose-h1:text-3xl prose-h2:text-xl prose-p:leading-relaxed prose-p:text-muted-foreground prose-strong:text-foreground">
                {doc.content.split('\n\n').map((paragraph, idx) => {
                  if (paragraph.startsWith('# ')) return <h1 key={idx}>{paragraph.replace('# ', '')}</h1>;
                  if (paragraph.startsWith('## ')) return <h2 key={idx} className="mt-8 mb-4">{paragraph.replace('## ', '')}</h2>;
                  if (paragraph.startsWith('### ')) return <h3 key={idx} className="mt-6 mb-3">{paragraph.replace('### ', '')}</h3>;
                  if (paragraph.startsWith('- ')) {
                    return (
                      <ul key={idx} className="list-disc pl-5 my-4">
                        {paragraph.split('\n').map((item, i) => (
                          <li key={i} className="my-1">{item.replace('- ', '')}</li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={idx} className="mb-4 whitespace-pre-wrap">{paragraph}</p>;
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
