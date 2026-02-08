
import { GoogleGenAI, Type } from "@google/genai";
import { 
  NewResumeAnalysis, 
  ExtractedBullets, 
  VariantGuidance, 
  ExportResumeContent, 
  ResumeVariant, 
  ResumeTemplate 
} from "../types";

const TODAY_DATE = new Date().toISOString().split('T')[0];

export async function getComprehensiveAnalysis(resumeText: string, targetRole: string, variant: ResumeVariant): Promise<{
  analysis: NewResumeAnalysis;
  extractedBullets: ExtractedBullets;
  guidance: VariantGuidance;
}> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    today_date = ${TODAY_DATE}
    Target Role: ${targetRole}
    Resume Variant: ${variant}
    
    Context:
    Today's date is ${TODAY_DATE}. 
    
    Instructions:
    1. Analyze the resume relative to the target role and variant.
    2. Treat candidate as a fresher (0-2 YOE) - use encouraging, non-judgmental language.
    3. Treat any end date later than today_date as "Present" or "Ongoing". Do not flag future dates as errors if they are after today.
    4. Extract bullet points from Experience, Internship, and Projects sections.
    5. Provide tailoring guidance for the selected variant (${variant}).
    6. Generate "Interview Prep Signals": Suggest 3 specific technical questions the candidate is likely to be asked based on their projects and experience.
    
    Resume Text:
    ${resumeText}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are a senior AI engineer and resume expert for freshers. Return a single JSON object containing 'analysis', 'extractedBullets', and 'guidance' using the specified schema. Never fabricate experience.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysis: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              confidence_meter: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                },
                required: ["label", "explanation"]
              },
              sections: { 
                type: Type.ARRAY, 
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section_name: { type: Type.STRING },
                    context: { type: Type.STRING },
                    issue: { type: Type.STRING },
                    improvement: { type: Type.STRING },
                    severity: { type: Type.STRING, description: "low | medium | high" }
                  },
                  required: ["section_name", "context", "issue", "improvement", "severity"]
                }
              },
              ats_insights: {
                type: Type.OBJECT,
                properties: {
                  missing_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                  overused_keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["missing_keywords", "overused_keywords"]
              },
              interview_signals: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["score", "confidence_meter", "sections", "ats_insights", "interview_signals"]
          },
          extractedBullets: {
            type: Type.OBJECT,
            properties: {
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section_name: { type: Type.STRING },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["section_name", "bullets"]
                }
              }
            },
            required: ["sections"]
          },
          guidance: {
            type: Type.OBJECT,
            properties: {
              focus_more_on: { type: Type.ARRAY, items: { type: Type.STRING } },
              de_emphasize: { type: Type.ARRAY, items: { type: Type.STRING } },
              rewrite_suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["focus_more_on", "de_emphasize", "rewrite_suggestions"]
          }
        },
        required: ["analysis", "extractedBullets", "guidance"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from AI");
  return JSON.parse(text);
}

export async function rewriteBullet(originalBullet: string, targetRole: string, variant: ResumeVariant): Promise<{
  original: string;
  rewritten: string;
  why_this_is_better: string;
}> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Task: Bullet Point Rewrite
      today_date = ${TODAY_DATE}
      Original Bullet: ${originalBullet}
      Target Role: ${targetRole}
      Resume Variant: ${variant}
      
      Rules:
      - Improve clarity, verbs, and specificity.
      - Preserve ALL existing metrics exactly.
      - Do NOT add new metrics or remove existing ones.
      - Explain improvement in 1-2 sentences.
    `,
    config: {
      systemInstruction: "You are a professional resume writer. Return JSON only. Do not fabricate information.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          rewritten: { type: Type.STRING },
          why_this_is_better: { type: Type.STRING }
        },
        required: ["original", "rewritten", "why_this_is_better"]
      }
    }
  });
  const text = response.text;
  if (!text) throw new Error("Empty response from AI");
  return JSON.parse(text);
}

export async function getExportContent(
  originalResumeText: string, 
  appliedRewrites: Record<string, string>, 
  selectedTemplate: ResumeTemplate, 
  variant: ResumeVariant
): Promise<ExportResumeContent> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Task: Exportable Resume PDF Content
      today_date = ${TODAY_DATE}
      Template: ${selectedTemplate}
      Variant: ${variant}
      Applied Rewrites (Mapping): ${JSON.stringify(appliedRewrites)}
      Original Resume Text:
      ${originalResumeText}
      
      Rules:
      - Generate updated structure ready for PDF.
      - Use accepted rewrites.
      - Adapt emphasis based on variant (${variant}).
      - Preserve factual timelines relative to ${TODAY_DATE}.
    `,
    config: {
      systemInstruction: "Generate fully updated resume content structure for PDF export. Do not generate HTML. Return JSON only.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          template: { type: Type.STRING },
          resume_content: {
            type: Type.OBJECT,
            properties: {
              header: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  title: { type: Type.STRING },
                  contact: { type: Type.STRING }
                },
                required: ["name", "title", "contact"]
              },
              summary: { type: Type.STRING },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section_name: { type: Type.STRING },
                    items: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          subtitle: { type: Type.STRING },
                          date_range: { type: Type.STRING },
                          bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["title", "subtitle", "date_range", "bullets"]
                      }
                    }
                  },
                  required: ["section_name", "items"]
                }
              },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["header", "summary", "sections", "skills"]
          }
        },
        required: ["template", "resume_content"]
      }
    }
  });
  const text = response.text;
  if (!text) throw new Error("Empty response from AI");
  return JSON.parse(text);
}
