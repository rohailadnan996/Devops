import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const dataFile = path.join(process.cwd(), "public", "data", "data.json");

  // Helper to read/write data
  async function getData() {
    try {
      const content = await fs.readFile(dataFile, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      return { users: [], tasks: [], notifications: [] };
    }
  }

  async function saveData(data: any) {
    await fs.writeFile(dataFile, JSON.stringify(data, null, 2), "utf-8");
  }

  // Handle api.php requests to simulate PHP backend in development/production (works with subfolders)
  app.all(/api\.php\/?$/, async (req, res) => {
    // Enable CORS headers for API robustness
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      return res.status(200).end();
    }

    try {
      const action = req.query.action;
      const method = req.method;

      const data = await getData();

      if (method === "GET") {
        switch (action) {
          case "getUsers":
            return res.json(data.users || []);
          case "getTasks":
            return res.json(data.tasks || []);
          case "getNotifications":
            return res.json(data.notifications || []);
          default:
            return res.status(404).json({ error: "Action not found" });
        }
      } else if (method === "POST") {
        const input = req.body;
        switch (action) {
          case "saveUsers":
            data.users = input;
            await saveData(data);
            return res.json({ status: "success" });
          case "saveTasks":
            data.tasks = input;
            await saveData(data);
            return res.json({ status: "success" });
          case "saveNotifications":
            data.notifications = input;
            await saveData(data);
            return res.json({ status: "success" });
          case "addNotification":
            if (!data.notifications) data.notifications = [];
            if (!input.id) {
              input.id = "notif_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now();
            }
            if (!input.timestamp) {
              input.timestamp = new Date().toISOString();
            }
            if (input.isRead === undefined) {
              input.isRead = false;
            }
            data.notifications.push(input);
            await saveData(data);
            return res.json({ status: "success" });
          default:
            return res.status(404).json({ error: "Action not found" });
        }
      }
      return res.status(405).json({ error: "Method not allowed" });
    } catch (error: any) {
      console.error("API Error in api.php:", error);
      return res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // POST route for FAQ Question Answering with OpenRouter AI (works with subfolders)
  app.post(/api\/ai\/chat\/?$/, async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required and must be a string." });
      }

      // 1. Retrieve the OpenRouter API key with multi-path lookup
      let apiKey = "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"; // Default fallback
      
      const possibleKeyFiles = [
        path.join(process.cwd(), "key.json"),
        path.join(process.cwd(), "..", "key.json"),
        path.join(__dirname, "key.json"),
        path.join(__dirname, "..", "key.json")
      ];

      for (const kp of possibleKeyFiles) {
        try {
          const content = await fs.readFile(kp, "utf-8");
          const parsed = JSON.parse(content);
          if (parsed.OPENROUTER_API_KEY) {
            apiKey = parsed.OPENROUTER_API_KEY;
            break;
          } else if (parsed.GEMINI_API_KEY && parsed.GEMINI_API_KEY.startsWith("sk-or-")) {
            apiKey = parsed.GEMINI_API_KEY;
            break;
          }
        } catch (e) { /* ignore and continue */ }
      }

      // Check environment variables as well
      if (process.env.OPENROUTER_API_KEY) {
        apiKey = process.env.OPENROUTER_API_KEY;
      }

      if (!apiKey) {
        return res.status(400).json({
          error: "OpenRouter API key is missing. Ensure key.json is present or OPENROUTER_API_KEY is set."
        });
      }

      // 2. Load the application knowledge.txt file
      let knowledge = "";
      try {
        const knowledgePath = path.join(process.cwd(), "knowledge.txt");
        knowledge = await fs.readFile(knowledgePath, "utf-8");
      } catch (err) {
        knowledge = "No additional application knowledge is currently available.";
      }

      // 3. Set up grounding system instructions
      const systemInstruction = `You are "TaskFlow Pro Assistant", a friendly and intelligent FAQ chatbot for the TaskFlow Pro workspace portal.
Your primary role is to answer user questions about using the application, its dashboards, key tasks, role privileges, notifications, and export capabilities.

Use the provided Knowledge Base strictly as your source of truth for facts:
---------------------------------------------
${knowledge}
---------------------------------------------

Formatting Rules:
- Answer clearly, professional, and warmly in the first person.
- Break down any step-by-step instructions (such as task duplication, user management, and exports) into scannable lists or bullet points.
- Use clean Markdown tags like bolding, headers, and code spans \`like this\`.
- Keep responses relatively brief and concise so they look beautiful inside a small popup chat window.
- If the user asks general questions entirely unrelated to task management or TaskFlow Pro, politely guide them back to TaskFlow Pro features.`;

      // 4. Structure the messages for OpenRouter (OpenAI schema compatible)
      const messages: any[] = [
        {
          role: "system",
          content: systemInstruction
        }
      ];

      if (history && Array.isArray(history)) {
        for (const entry of history) {
          if (entry.text && entry.role) {
            messages.push({
              role: entry.role === "user" ? "user" : "assistant",
              content: entry.text
            });
          }
        }
      }

      // Append current user message
      messages.push({
        role: "user",
        content: message
      });

      // 5. Query OpenRouter API using native fetch
      const orResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://ai.studio",
          "X-OpenRouter-Title": "TaskFlow Pro"
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages,
          temperature: 0.7,
          max_tokens: 1000
        })
      });

      if (!orResponse.ok) {
        const errText = await orResponse.text();
        throw new Error(`OpenRouter answered with status ${orResponse.status}: ${errText}`);
      }

      const orData = await orResponse.json() as any;
      const text = orData.choices?.[0]?.message?.content || "No reply was generated by OpenRouter.";

      return res.json({ text });
    } catch (apiError: any) {
      console.error("OpenRouter API Error in chat:", apiError);
      return res.status(500).json({ error: apiError.message || "An error occurred with the OpenRouter AI service." });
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
    
    // Robust static serving for ANY subfolder depth in production
    app.use((req, res, next) => {
      // Try serving as-is first (e.g. root app)
      express.static(distPath)(req, res, () => {
        // If not found, it might be in a subfolder. Try to match the file relative to dist.
        if (req.method === "GET" && req.path.includes(".")) {
          const parts = req.path.split("/");
          const fileName = parts[parts.length - 1];
          
          // Try literal file in dist root
          const possibleRootFile = path.join(distPath, fileName);
          fs.access(possibleRootFile)
            .then(() => res.sendFile(possibleRootFile))
            .catch(() => {
              // Try if it's an asset (e.g. /taskflow/assets/...)
              if (req.path.includes("/assets/")) {
                const assetMatch = req.path.match(/\/assets\/(.*)/);
                if (assetMatch) {
                  const assetFile = path.join(distPath, "assets", assetMatch[1]);
                  return res.sendFile(assetFile, (err) => {
                    if (err) next();
                  });
                }
              }
              next();
            });
          return;
        }
        next();
      });
    });

    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
