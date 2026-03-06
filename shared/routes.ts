import { z } from "zod";
import { 
  analyzeRequestSchema, 
  optimizeRequestSchema, 
  analysisResultSchema,
  insertAnalysisSchema,
  analyses 
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  resume: {
    analyze: {
      method: 'POST' as const,
      path: '/api/analyze' as const,
      input: analyzeRequestSchema,
      responses: {
        200: analysisResultSchema,
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    optimizeSection: {
      method: 'POST' as const,
      path: '/api/optimize-section' as const,
      input: optimizeRequestSchema,
      responses: {
        200: z.object({
          optimizedContent: z.string(),
          keywordsAdded: z.array(z.string()).optional(),
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
  history: {
    list: {
      method: 'GET' as const,
      path: '/api/history' as const,
      responses: {
        200: z.array(z.custom<typeof analyses.$inferSelect>()),
        500: errorSchemas.internal,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type AnalyzeInput = z.infer<typeof api.resume.analyze.input>;
export type OptimizeInput = z.infer<typeof api.resume.optimizeSection.input>;
export type OptimizeResponse = z.infer<typeof api.resume.optimizeSection.responses[200]>;
export type HistoryListResponse = z.infer<typeof api.history.list.responses[200]>;
