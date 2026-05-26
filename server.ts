import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Use the standard process.env.GEMINI_API_KEY
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  }

  // API route for AI Cleanup
  app.post("/api/cleanup", async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }

      const { messyNotes } = req.body;
      if (!messyNotes) {
        return res.status(400).json({ error: "messyNotes is required" });
      }

      const prompt = `
You are a helpful AI assistant for a nurse. Your ONLY job is to take raw, messy shift notes and reformat them into a structured format without adding ANY new clinical information, diagnosing, or suggesting. 
DO NOT INVENT THINGS. ONLY REORGANIZE.

Please return a JSON object with the following keys, putting the relevant parts of the messy notes into the best category. 
If there is no information for a category, leave it as an empty string. Keep it extremely brief and professional.

Keys:
- dx: (Diagnosis)
- watch: (Things to watch/monitor)
- pending: (Pending labs, results, etc)
- task: (Tasks to do, e.g., medications, procedures)
- note: (General notes)

Messy Notes:
"""
${messyNotes}
"""

Format the response as pure JSON without markdown blocks.
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.1, // low temp to prevent hallucination
        }
      });

      const text = response.text || "{}";
      const structuredData = JSON.parse(text);
      res.json(structuredData);

    } catch (error) {
      console.error("AI Cleanup Error:", error);
      res.status(500).json({ error: "Failed to process notes" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
