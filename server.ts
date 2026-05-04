import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Lyzr API Integration
  app.post("/api/generate-plan", async (req, res) => {
    const { days, subjects, weak_topics } = req.body;
    
    if (!days || !subjects) {
      return res.status(400).json({ error: "Days and subjects are required" });
    }

    const prompt = `Generate a detailed study plan for ${days} days. 
    Subjects: ${subjects}. 
    ${weak_topics ? `Focus more on these weak topics: ${weak_topics}.` : ""}
    Please provide a day-by-day breakdown in a structured format suitable for listing.`;

    const LYZR_API_KEY = process.env.LYZR_API_KEY || "sk-default-fzqxVHJzh0Tnv4Riv8l35NFL21VK0K4b";
    
    try {
      const response = await fetch("https://agent-prod.studio.lyzr.ai/v3/inference/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": LYZR_API_KEY
        },
        body: JSON.stringify({
          user_id: "dasnishant2007@gmail.com",
          agent_id: "69f3766b3f1c2527a2935ab6",
          session_id: `study-planner-${Date.now()}`,
          message: prompt
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error("Lyzr API error:", errorData);
        return res.status(response.status).json({ error: "Failed to fetch from Lyzr API", details: errorData });
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Server error:", error);
      res.status(500).json({ error: "Internal server error" });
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
