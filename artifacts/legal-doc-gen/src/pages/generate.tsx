import React, { useState } from "react";
import { Layout } from "@/components/layout";
import { useGenerateDocument, useCreateDocument } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight, Loader2, FileText, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  businessType: z.string().min(1, "Business type is required"),
  documentType: z.string().min(1, "Document type is required"),
  jurisdictions: z.array(z.string()).min(1, "Select at least one jurisdiction"),
  operatingLocations: z.array(z.string()).min(1, "Select at least one operating location"),
  dataTypes: z.array(z.string()).min(1, "Select at least one data type"),
  thirdPartyServices: z.array(z.string()),
  additionalContext: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const JURISDICTIONS = ["GDPR (EU)", "CCPA (California)", "PIPEDA (Canada)", "LGPD (Brazil)", "PDPA (Thailand)", "APPI (Japan)"];
const LOCATIONS = ["United States", "European Union", "United Kingdom", "Canada", "Australia", "Asia Pacific"];
const DATA_TYPES = ["Email addresses", "Payment information", "Cookies and tracking", "Usage analytics", "Health data", "Location data", "Device information", "Third-party logins"];
const SERVICES = ["Stripe", "Google Analytics", "Facebook Pixel", "AWS", "Mailchimp", "Intercom", "Salesforce", "Twilio"];

export default function Generate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const generateMutation = useGenerateDocument();
  const createMutation = useCreateDocument();
  
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [generatedResult, setGeneratedResult] = useState<{content: string, documentType: string, appliedJurisdictions: string[], disclaimerNote: string} | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: "",
      businessType: "",
      documentType: "",
      jurisdictions: [],
      operatingLocations: [],
      dataTypes: [],
      thirdPartyServices: [],
      additionalContext: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    setStep(2);
    generateMutation.mutate({ data }, {
      onSuccess: (result) => {
        setGeneratedResult(result);
        setStep(3);
        toast({ title: "Document generated successfully!" });
      },
      onError: (err) => {
        setStep(1);
        toast({ title: "Failed to generate", description: err.error, variant: "destructive" });
      }
    });
  };

  const handleSave = () => {
    if (!generatedResult) return;
    const values = form.getValues();
    
    createMutation.mutate({
      data: {
        businessName: values.businessName,
        businessType: values.businessType,
        documentType: generatedResult.documentType,
        jurisdictions: generatedResult.appliedJurisdictions.join(", "),
        content: generatedResult.content,
        dataTypes: values.dataTypes.join(", "),
        thirdPartyServices: values.thirdPartyServices.join(", "),
      }
    }, {
      onSuccess: (doc) => {
        toast({ title: "Document saved to library" });
        setLocation(`/documents/${doc.id}`);
      },
      onError: () => {
        toast({ title: "Failed to save document", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-semibold">Draft a Document</h1>
          <p className="text-muted-foreground mt-2">Fill out the requirements and our AI will draft a jurisdiction-aware document.</p>
        </div>

        {step === 1 && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 bg-card border rounded-lg p-6 md:p-8 shadow-sm">
              <div className="space-y-4">
                <h3 className="text-lg font-serif font-medium border-b pb-2">1. Basics</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Acme Corp" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="businessType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="e-commerce">E-commerce</SelectItem>
                            <SelectItem value="saas">SaaS</SelectItem>
                            <SelectItem value="healthcare">Healthcare</SelectItem>
                            <SelectItem value="fintech">Fintech</SelectItem>
                            <SelectItem value="marketplace">Marketplace</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="documentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select document type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Privacy Policy">Privacy Policy</SelectItem>
                          <SelectItem value="Terms of Service">Terms of Service</SelectItem>
                          <SelectItem value="Cookie Policy">Cookie Policy</SelectItem>
                          <SelectItem value="Data Processing Agreement">Data Processing Agreement</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-serif font-medium border-b pb-2">2. Compliance & Regions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="jurisdictions"
                    render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel className="text-base">Target Jurisdictions</FormLabel>
                          <FormDescription>Select the compliance frameworks required.</FormDescription>
                        </div>
                        <div className="space-y-2">
                          {JURISDICTIONS.map((item) => (
                            <FormField
                              key={item}
                              control={form.control}
                              name="jurisdictions"
                              render={({ field }) => {
                                return (
                                  <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...field.value, item])
                                            : field.onChange(field.value?.filter((value) => value !== item))
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">{item}</FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="operatingLocations"
                    render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel className="text-base">Operating Locations</FormLabel>
                          <FormDescription>Where do you have physical presence or target users?</FormDescription>
                        </div>
                        <div className="space-y-2">
                          {LOCATIONS.map((item) => (
                            <FormField
                              key={item}
                              control={form.control}
                              name="operatingLocations"
                              render={({ field }) => {
                                return (
                                  <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...field.value, item])
                                            : field.onChange(field.value?.filter((value) => value !== item))
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">{item}</FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-serif font-medium border-b pb-2">3. Data & Tech Stack</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="dataTypes"
                    render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel className="text-base">Data Collected</FormLabel>
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-4">
                          {DATA_TYPES.map((item) => (
                            <FormField
                              key={item}
                              control={form.control}
                              name="dataTypes"
                              render={({ field }) => {
                                return (
                                  <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...field.value, item])
                                            : field.onChange(field.value?.filter((value) => value !== item))
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">{item}</FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="thirdPartyServices"
                    render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel className="text-base">Third-Party Services</FormLabel>
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-4">
                          {SERVICES.map((item) => (
                            <FormField
                              key={item}
                              control={form.control}
                              name="thirdPartyServices"
                              render={({ field }) => {
                                return (
                                  <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...field.value, item])
                                            : field.onChange(field.value?.filter((value) => value !== item))
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">{item}</FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-serif font-medium border-b pb-2">4. Additional Context</h3>
                <FormField
                  control={form.control}
                  name="additionalContext"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specific Requirements (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="e.g., We sell physical goods with a 30-day return policy. We process payments via an external gateway..."
                          className="h-24 resize-y"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" size="lg" className="w-full sm:w-auto h-12 px-8">
                  Generate Document <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </form>
          </Form>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center justify-center py-32 space-y-6 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center animate-pulse">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
            <div className="space-y-2 max-w-sm">
              <h3 className="text-2xl font-serif font-medium">Drafting Document...</h3>
              <p className="text-muted-foreground">Synthesizing provisions for {form.getValues('businessName')} based on selected jurisdictions and requirements.</p>
            </div>
          </div>
        )}

        {step === 3 && generatedResult && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-primary">Draft Complete</h4>
                <p className="text-sm text-primary/80 mt-1">{generatedResult.disclaimerNote}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-primary/60 mr-1 mt-1">Applied:</span>
                  {generatedResult.appliedJurisdictions.map(j => (
                    <span key={j} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded">{j}</span>
                  ))}
                </div>
              </div>
            </div>

            <Card className="border shadow-sm">
              <div className="bg-muted px-6 py-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <FileText className="w-4 h-4" />
                  <span className="font-medium">{generatedResult.documentType} preview</span>
                </div>
              </div>
              <CardContent className="p-8 max-h-[600px] overflow-y-auto prose dark:prose-invert prose-serif max-w-none prose-headings:font-serif">
                {generatedResult.content.split('\n\n').map((paragraph, idx) => {
                  if (paragraph.startsWith('# ')) return <h1 key={idx}>{paragraph.replace('# ', '')}</h1>;
                  if (paragraph.startsWith('## ')) return <h2 key={idx}>{paragraph.replace('## ', '')}</h2>;
                  if (paragraph.startsWith('### ')) return <h3 key={idx}>{paragraph.replace('### ', '')}</h3>;
                  if (paragraph.startsWith('- ')) {
                    return (
                      <ul key={idx} className="list-disc pl-5">
                        {paragraph.split('\n').map((item, i) => (
                          <li key={i}>{item.replace('- ', '')}</li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={idx}>{paragraph}</p>;
                })}
              </CardContent>
            </Card>

            <div className="flex items-center justify-between pt-4">
              <Button variant="outline" onClick={() => setStep(1)}>
                Discard & Start Over
              </Button>
              <Button size="lg" onClick={handleSave} disabled={createMutation.isPending} className="px-8">
                {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
                Save to Library
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
