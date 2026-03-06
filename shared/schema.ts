import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const analyses = pgTable("analyses", {
  id: serial("id").primaryKey(),
  jobDescription: text("job_description").notNull(),
  resumeText: text("resume_text").notNull(),
  score: integer("score").notNull(),
  result: jsonb("result").notNull(), // Stores the analysis result object
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({ id: true, createdAt: true });

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;

// API Request/Response Schemas

export const analyzeRequestSchema = z.object({
  jobDescription: z.string().min(1, "Job description is required"),
  resumeText: z.string().min(1, "Resume text is required"),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

export const optimizeRequestSchema = z.object({
  jobDescription: z.string().min(1, "Job description is required"),
  resumeText: z.string().min(1, "Full resume text is required for context"),
  sectionName: z.string().min(1, "Section name is required"),
  sectionContent: z.string().min(1, "Section content is required"),
});

export type OptimizeRequest = z.infer<typeof optimizeRequestSchema>;

export const analysisResultSchema = z.object({
  score: z.number(),
  extractedJdSkills: z.array(z.string()),
  extractedJdResponsibilities: z.array(z.string()),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  matchedResponsibilities: z.array(z.string()),
  missingResponsibilities: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  totalSkills: z.number().optional(),
  matchedSkillsCount: z.number().optional(),
  totalResponsibilities: z.number().optional(),
  matchedResponsibilitiesCount: z.number().optional(),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;
