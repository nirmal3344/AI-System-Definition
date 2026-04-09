import { Router, type IRouter } from "express";
import OpenAI from "openai";
import { GenerateDocumentBody } from "@workspace/api-zod";

const router: IRouter = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const JURISDICTION_RULES: Record<string, string> = {
  "GDPR (EU)": `GDPR (General Data Protection Regulation - EU/EEA):
- Clearly state the legal basis for processing personal data (consent, legitimate interests, contract, legal obligation)
- Include all data subject rights: right to access, rectification, erasure ("right to be forgotten"), restriction of processing, data portability, object to processing
- Specify data retention periods
- Identify the Data Controller and Data Protection Officer (if applicable)
- Include information about international data transfers and safeguards (SCCs, adequacy decisions)
- Explain right to lodge a complaint with supervisory authority
- Require explicit consent for cookies and tracking (separate Cookie Policy)
- Describe automated decision-making and profiling if applicable`,

  "CCPA (California)": `CCPA/CPRA (California Consumer Privacy Act):
- Include "Do Not Sell or Share My Personal Information" section and opt-out right
- List categories of personal information collected in the past 12 months
- List business or commercial purposes for collection
- List categories of third parties with whom data is shared
- Include right to know, right to delete, right to correct, right to limit use of sensitive personal information
- Include non-discrimination clause (cannot deny goods/services for exercising rights)
- Provide two or more designated methods for submitting consumer requests
- Include annual privacy notice update requirement`,

  "PIPEDA (Canada)": `PIPEDA (Personal Information Protection and Electronic Documents Act - Canada):
- Apply the 10 PIPEDA Fair Information Principles
- Include meaningful consent principles
- Identify purposes for collection at or before time of collection
- Limit collection to what is necessary
- Include right to access and correct personal information
- Describe safeguards used to protect personal information
- Be open about policies and practices`,

  "LGPD (Brazil)": `LGPD (Lei Geral de Proteção de Dados - Brazil):
- Identify the legal basis for processing (consent, legitimate interests, contract performance, etc.)
- Include all data subject rights under LGPD: confirmation, access, correction, anonymization/blocking/deletion, portability, deletion, information about sharing, right to refuse consent
- Identify the Data Controller (Controlador) and Data Protection Officer (Encarregado)
- Include international data transfer protections`,

  "PDPA (Thailand)": `PDPA (Personal Data Protection Act - Thailand):
- Identify lawful basis for data processing
- Include data subject rights: access, rectification, erasure, restriction, data portability, objection, withdrawal of consent
- Specify purpose limitation and data minimization
- Include information about international transfers`,

  "APPI (Japan)": `APPI (Act on Protection of Personal Information - Japan):
- Specify purpose of use at the time of collection
- Include disclosure, correction, deletion, and suspension of use rights
- Describe third-party provision restrictions
- Include provisions for sensitive personal information`,
};

function buildSystemPrompt(body: {
  businessName: string;
  businessType: string;
  documentType: string;
  jurisdictions: string[];
  dataTypes: string[];
  thirdPartyServices: string[];
  operatingLocations: string[];
  additionalContext?: string | null;
}): string {
  const jurisdictionDetails = body.jurisdictions
    .map((j) => JURISDICTION_RULES[j] || `${j}: Apply applicable requirements`)
    .join("\n\n");

  return `You are an expert legal document drafting assistant specializing in privacy law and data protection compliance. You generate professional, jurisdiction-specific legal documents for businesses.

IMPORTANT: Always include this disclaimer at the very end of every document:
"DISCLAIMER: This document has been generated with AI assistance and is provided for informational purposes only. It does not constitute legal advice. You should consult with a qualified attorney to ensure this document meets your specific legal requirements and complies with all applicable laws."

Document type to generate: ${body.documentType}
Business name: ${body.businessName}
Business type: ${body.businessType}
Operating locations: ${body.operatingLocations.join(", ")}

Data collected by this business:
${body.dataTypes.join(", ")}

Third-party services used:
${body.thirdPartyServices.join(", ")}

REQUIRED JURISDICTIONS AND THEIR SPECIFIC REQUIREMENTS:
${jurisdictionDetails}

${body.additionalContext ? `Additional business context: ${body.additionalContext}` : ""}

INSTRUCTIONS:
1. Generate a comprehensive, professional ${body.documentType} document
2. Write in clear, plain English while maintaining legal precision
3. Include ALL required clauses for EVERY jurisdiction listed above
4. Tailor the content specifically to the business type: ${body.businessType}
5. Address each data type collected: ${body.dataTypes.join(", ")}
6. Address each third-party service: ${body.thirdPartyServices.join(", ")} (explain what data is shared)
7. Use proper legal document formatting with numbered sections and subsections
8. Include the current date as [EFFECTIVE DATE] placeholder
9. Include [CONTACT EMAIL] and [COMPANY ADDRESS] placeholders where needed
10. The document must be production-ready with only minor details needing customization

Generate the complete document now:`;
}

router.post("/generate", async (req, res): Promise<void> => {
  const parsed = GenerateDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const body = parsed.data;

  const systemPrompt = buildSystemPrompt({
    ...body,
    additionalContext: body.additionalContext ?? null,
  });

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: `Please generate a complete ${body.documentType} for ${body.businessName}.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "";

  res.json({
    content,
    documentType: body.documentType,
    appliedJurisdictions: body.jurisdictions,
    disclaimerNote:
      "This document has been generated with AI assistance and is provided for informational purposes only. It does not constitute legal advice. Consult with a qualified attorney before use.",
  });
});

export default router;
