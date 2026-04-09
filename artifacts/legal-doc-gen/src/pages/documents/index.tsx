import React from "react";
import { Layout } from "@/components/layout";
import { useListDocuments, useGetDocumentStats, useDeleteDocument, getListDocumentsQueryKey, getGetDocumentStatsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function DocumentsList() {
  const { data: documents, isLoading } = useListDocuments();
  const { data: stats, isLoading: statsLoading } = useGetDocumentStats();
  const deleteMutation = useDeleteDocument();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (confirm("Are you sure you want to delete this document?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDocumentStatsQueryKey() });
          toast({ title: "Document deleted" });
        },
        onError: () => {
          toast({ title: "Failed to delete document", variant: "destructive" });
        }
      });
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-serif font-semibold">Document Library</h1>
          <Button asChild>
            <Link href="/generate">Draft New Document</Link>
          </Button>
        </div>

        {/* Stats Section */}
        {statsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-serif">{stats.total}</div>
              </CardContent>
            </Card>
            <Card className="col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">By Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {stats.byDocumentType.map(stat => (
                    <Badge key={stat.label} variant="secondary" className="px-3 py-1">
                      {stat.label}: {stat.count}
                    </Badge>
                  ))}
                  {stats.byDocumentType.length === 0 && <span className="text-sm text-muted-foreground">No documents yet.</span>}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {/* Documents List */}
        <div className="space-y-4">
          <h2 className="text-xl font-serif font-semibold">All Documents</h2>
          
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : documents && documents.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {documents.map((doc) => (
                <Link key={doc.id} href={`/documents/${doc.id}`} className="block group">
                  <Card className="transition-all hover:border-primary/50 hover:shadow-md cursor-pointer">
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-primary/5 text-primary rounded-full flex items-center justify-center mt-1">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-serif text-xl font-semibold group-hover:text-primary transition-colors">{doc.businessName} - {doc.documentType}</h3>
                          <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-muted-foreground">
                            <span className="bg-secondary px-2 py-0.5 rounded text-secondary-foreground">{doc.businessType}</span>
                            <span>•</span>
                            <span>Created {format(new Date(doc.createdAt), 'MMM d, yyyy')}</span>
                          </div>
                          {doc.jurisdictions && (
                            <div className="mt-3 flex flex-wrap gap-1">
                              {doc.jurisdictions.split(',').map((j) => (
                                <Badge key={j} variant="outline" className="text-[10px] uppercase tracking-wider">{j.trim()}</Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 z-10 relative" onClick={(e) => handleDelete(doc.id, e)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <ArrowRight className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-muted/30 border border-dashed rounded-lg">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium text-foreground mb-2">No documents yet</h3>
              <p className="text-muted-foreground mb-6">Create your first legal document using our AI drafter.</p>
              <Button asChild>
                <Link href="/generate">Draft Document</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
