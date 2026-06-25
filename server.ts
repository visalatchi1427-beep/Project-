import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up large payload limits for large copy-pasted study materials
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Endpoint to generate study guides
app.post("/api/generate-guide", async (req, res) => {
  try {
    const { material, focusArea, difficulty } = req.body;

    if (!material || typeof material !== "string" || material.trim().length === 0) {
      return res.status(400).json({ error: "Study material content is required." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured in the environment variables. Please add it in Settings > Secrets.",
      });
    }

    const systemInstruction = `You are an elite, highly pedagogic study companion and educational assistant. 
Your goal is to parse and digest study material of any size and transform it into a premium, comprehensive, structured study guide.

The guide must contain exactly the 9 requested sections:
1. Summary (Markdown text of high educational value, explaining all key ideas)
2. Key Concepts (Core conceptual pillars explained simply but in depth)
3. Important Definitions (Syllabus vocabulary with clear explanations and real-world example usage)
4. Formula Sheet (Math/science formulas, or core axioms, fundamental principles/rules if the material is humanistic/literary)
5. Flashcards (Q&A style prompt cards for active recall)
6. MCQ Quiz (Exactly 5 high-quality questions with plausible distractors, correct answers, and thorough explanations)
7. Short Answer Questions (Deeper conceptual questions requiring reflection, paired with clear sample model answers)
8. Exam Tips (Specific cognitive strategies and common pitfalls to avoid for this content)
9. 7-Day Revision Plan (A structured, day-by-day progression from basic review to mock tests)

Tailor the tone and output complexity based on:
- Focus Area/Target: ${focusArea || "General Comprehensive Study"}
- Difficulty Level: ${difficulty || "Standard College/School Level"}

Be extremely thorough. Ensure every single key concept in the source text is represented.`;

    const prompt = `Here is the source study material to process:

${material}

Based on this material, construct the structured study guide containing:
1. Summary
2. Key Concepts
3. Important Definitions
4. Formula Sheet (or Key Principles)
5. Flashcards
6. MCQ Quiz (5 questions)
7. Short Answer Questions (3-5 questions)
8. Exam Tips
9. 7-Day Revision Plan

Please return your response in a highly structured JSON format complying exactly with the requested response schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A comprehensive summary of the study material in clean Markdown format."
            },
            keyConcepts: {
              type: Type.ARRAY,
              description: "Key concepts extracted from the material.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING, description: "Detailed pedagogical explanation of this concept." }
                },
                required: ["title", "explanation"]
              }
            },
            definitions: {
              type: Type.ARRAY,
              description: "Important terms, terminology, and definitions.",
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING, description: "The precise definition." },
                  example: { type: Type.STRING, description: "An illustrative example of the term in use or context." }
                },
                required: ["term", "definition", "example"]
              }
            },
            formulas: {
              type: Type.ARRAY,
              description: "Formula sheet containing relevant equations or formulas. If the topic is non-scientific/non-mathematical (e.g., history, literature), provide core guiding principles, literary tools, or historical axioms.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of the formula, equation, or core principle." },
                  expression: { type: Type.STRING, description: "The formula expression, mathematical notation, or principal axiom." },
                  explanation: { type: Type.STRING, description: "What the variables signify or how the principle is applied." }
                },
                required: ["name", "expression", "explanation"]
              }
            },
            flashcards: {
              type: Type.ARRAY,
              description: "A set of 5-10 high-quality flashcards with front (question/prompt) and back (answer/facts) fields for active recall.",
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: "The study question, active prompt, or term." },
                  back: { type: Type.STRING, description: "The clear, accurate answer, fact, or definition." }
                },
                required: ["front", "back"]
              }
            },
            mcq: {
              type: Type.ARRAY,
              description: "Exactly 5 multiple-choice questions testing different cognitive levels.",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "The clear conceptual question." },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 options."
                  },
                  answerIndex: { type: Type.INTEGER, description: "Index (0 to 3) of the correct option." },
                  explanation: { type: Type.STRING, description: "Thorough explanation of why the answer is correct and why other options are incorrect." }
                },
                required: ["question", "options", "answerIndex", "explanation"]
              }
            },
            shortAnswers: {
              type: Type.ARRAY,
              description: "3 to 5 deep understanding short-answer questions.",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  sampleAnswer: { type: Type.STRING, description: "Detailed, ideal sample model answer." }
                },
                required: ["question", "sampleAnswer"]
              }
            },
            examTips: {
              type: Type.ARRAY,
              description: "At least 3-5 high-yield exam preparation strategies or common pitfalls for this topic.",
              items: { type: Type.STRING }
            },
            revisionPlan: {
              type: Type.ARRAY,
              description: "A rigorous 7-day revision schedule with progressive actionable milestones.",
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: "e.g., 'Day 1', 'Day 2', ..., 'Day 7'" },
                  topic: { type: Type.STRING, description: "The general focus of study for this day." },
                  tasks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Actionable tasks to perform on this day."
                  }
                },
                required: ["day", "topic", "tasks"]
              }
            }
          },
          required: [
            "summary",
            "keyConcepts",
            "definitions",
            "formulas",
            "flashcards",
            "mcq",
            "shortAnswers",
            "examTips",
            "revisionPlan"
          ]
        },
      },
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("Empty response received from Gemini API.");
    }

    const data = JSON.parse(textResponse);
    return res.json(data);
  } catch (error: any) {
    console.error("Error generating study guide:", error);
    return res.status(500).json({
      error: error.message || "An unexpected error occurred while processing your request.",
    });
  }
});

// Integrate Vite Dev Server / Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
