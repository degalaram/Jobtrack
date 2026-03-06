import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { openai } from "./replit_integrations/image/client"; // Reusing the configured OpenAI client
import multer from "multer";
import * as pdf from "pdf-parse";
import mammoth from "mammoth";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/upload-resume", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let text = "";
      const buffer = req.file.buffer;
      const mimetype = req.file.mimetype;

      if (mimetype === "application/pdf") {
        const data = await pdf(buffer);
        text = data.text;
      } else if (
        mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        mimetype === "application/msword"
      ) {
        const data = await mammoth.extractRawText({ buffer });
        text = data.value;
      } else if (mimetype.startsWith("image/")) {
        // Simple fallback for images or use an OCR service if available.
        // For now, we'll use OpenAI's vision capabilities if it's an image.
        const base64Image = buffer.toString("base64");
        const response = await openai.chat.completions.create({
          model: "gpt-4o", // Vision capable model
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: "Please extract all the text from this resume image. Maintain the structure as much as possible. Do not include any of your own text, just the extracted text." },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimetype};base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
        });
        text = response.choices[0]?.message?.content || "";
      } else {
        text = buffer.toString("utf-8");
      }

      res.json({ text });
    } catch (err) {
      console.error("Upload Error:", err);
      res.status(500).json({ message: "Failed to process resume file" });
    }
  });

  app.post(api.resume.analyze.path, async (req, res) => {
    try {
      const { jobDescription, resumeText } = api.resume.analyze.input.parse(req.body);

      // Perform AI Analysis
      const prompt = `
        You are an expert ATS (Applicant Tracking System) analyzer. 
        Analyze the provided Resume against the Job Description.

        Extract all skills from the Job Description.
        Extract all key responsibilities from the Job Description.

        Compare the Resume to the extracted skills and responsibilities to determine matches and missing items.
        Also, extract any missing keywords that are important but not strictly skills or responsibilities.

        Calculate an HONEST match score from 0 to 100 based on how well the resume matches the JD. 
        Be strict - 100% means a perfect match in every single requirement.

        Job Description:
        ${jobDescription}

        Resume:
        ${resumeText}

        Respond ONLY with a valid JSON object matching this schema exactly:
        {
          "score": <number 0-100>,
          "extractedJdSkills": ["skill1", "skill2"],
          "extractedJdResponsibilities": ["resp1", "resp2"],
          "matchedSkills": ["skill1"],
          "missingSkills": ["skill2"],
          "matchedResponsibilities": ["resp1"],
          "missingResponsibilities": ["resp2"],
          "missingKeywords": ["keyword1"],
          "totalSkills": <total number of skills found in JD>,
          "matchedSkillsCount": <number of skills matched in resume>,
          "totalResponsibilities": <total number of responsibilities found in JD>,
          "matchedResponsibilitiesCount": <number of responsibilities matched in resume>
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content;
      if (!resultText) {
        throw new Error("Failed to get analysis from AI");
      }

      const resultData = JSON.parse(resultText);

      // Validate the AI response format
      const validatedResult = api.resume.analyze.responses[200].parse(resultData);

      // Save analysis to DB
      await storage.createAnalysis({
        jobDescription,
        resumeText,
        score: validatedResult.score,
        result: validatedResult,
      });

      res.json(validatedResult);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        console.error("Analysis Error:", err);
        res.status(500).json({ message: "Failed to analyze resume" });
      }
    }
  });

  app.post(api.resume.optimizeSection.path, async (req, res) => {
    try {
      const { jobDescription, resumeText, sectionName, sectionContent } = api.resume.optimizeSection.input.parse(req.body);

      const prompt = `
        You are an expert Resume writer and ATS optimizer.
        You are given a Job Description, the full context of a Resume, and a specific Section of that resume to optimize.

        Your task is to rewrite the Section content to better match the Job Description, incorporating relevant missing skills, keywords, and responsibilities where appropriate, while keeping it truthful based on the full resume context.

        Job Description:
        ${jobDescription}

        Full Resume Context:
        ${resumeText}

        Section to Optimize: ${sectionName}
        Current Section Content:
        ${sectionContent}

        Respond ONLY with a valid JSON object matching this schema exactly:
        {
          "optimizedContent": "<the newly rewritten section content>",
          "keywordsAdded": ["added_keyword_1", "added_keyword_2"]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content;
      if (!resultText) {
        throw new Error("Failed to get optimization from AI");
      }

      const resultData = JSON.parse(resultText);
      const validatedResult = api.resume.optimizeSection.responses[200].parse(resultData);

      res.json(validatedResult);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
         console.error("Optimization Error:", err);
         res.status(500).json({ message: "Failed to optimize section" });
      }
    }
  });

  app.get(api.history.list.path, async (req, res) => {
    try {
      const history = await storage.getAnalyses();
      res.json(history);
    } catch (err) {
       console.error("History Error:", err);
       res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  return httpServer;
}
