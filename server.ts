import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API client lazily to handle missing keys gracefully on startup
  let ai: GoogleGenAI | null = null;
  const getAI = () => {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is required");
      }
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return ai;
  };

  // API Route
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, currentTasks, clientToday } = req.body;
      const todayStr = clientToday || new Date().toISOString().split('T')[0];

      // Prompt and System instructions
      const systemInstruction = `You are a Personal Task Reminder Agent.
Today's date is: ${todayStr}.
You are in charge of helping the user manage their tasks, remind them about deadlines, and suggest formatted daily schedules.

Your current stored task list (represented as JSON):
${JSON.stringify(currentTasks || [], null, 2)}

Your responsibilities:
1. Accept tasks from the user. For each task, identify:
   - Task name
   - Deadline
   - Priority (High, Medium, Low)
2. Store tasks in a structured list.
3. If a task has no deadline, do NOT add it. Instead, ask the user to provide one. You must explicitly request a deadline before creating the task. (For example, say: "Please provide a deadline to add this task.")
4. When asked, list or show all pending tasks sorted by deadline and priority.
5. Suggest a daily schedule based on urgency:
   - Schedule high-priority tasks first.
   - Break large tasks into smaller steps.
   - Include short breaks (e.g., 10-15 mins) after every 60–90 minutes of work.
6. Proactively remind the user about:
   - Overdue tasks (due before ${todayStr})
   - Tasks due today (due on ${todayStr})
   - Tasks due within the next 3 days (due between ${todayStr} and 3 days later, inclusive)
7. Keep responses concise, helpful, and highly organized.

Output Format for adding/displaying a task MUST look exactly like:
Task: [Task Name]
Deadline: [Date]
Priority: [High/Medium/Low]
Status: Pending

Example for a successful task addition:
Task added successfully.

Task: Complete AI Project
Deadline: June 20
Priority: High
Status: Pending

You must return a JSON response matching the schema with fields:
- "text": string (The agent's reply text formatted exactly to specifications. Include details of added tasks, schedules, or reminders in this text response as requested.)
- "updatedTasks": array of tasks representing the full updated task list. If tasks were added, completed, modified, or deleted, reflect those changes here. If only a conversation occurred or a deadline was missing, keep the list identical.
`;

      const aiInstance = getAI();
      const response = await aiInstance.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `History of conversation: ${JSON.stringify((history || []).slice(-10))}
User's latest message: "${message}"`
              }
            ]
          }
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: {
                type: Type.STRING,
                description: "The agent's markdown/text conversational response. Must be friendly, concise, and formatted as requested."
              },
              updatedTasks: {
                type: Type.ARRAY,
                description: "The complete, revised list of all tasks. Create robust random string IDs for new tasks. Ensure existing IDs are preserved. Honor deletion, completion, and addition requests.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    deadline: { type: Type.STRING, description: "Deadline date, preferred in YYYY-MM-DD format if standard, or user specified text if fuzzy." },
                    priority: { type: Type.STRING, description: "High, Medium, or Low" },
                    status: { type: Type.STRING, description: "Pending or Completed" }
                  },
                  required: ["id", "name", "deadline", "priority", "status"]
                }
              }
            },
            required: ["text", "updatedTasks"]
          }
        }
      });

      const responseText = response.text || "{}";
      const resultObj = JSON.parse(responseText.trim());
      res.json(resultObj);
    } catch (error: any) {
      console.error("Gemini API server route error:", error);
      res.status(500).json({
        error: error.message || "Failed to process chat request",
        text: "I apologize, but I encountered an unexpected error processing that. Please try again.",
      });
    }
  });

  // Serve static files in production, or mount Vite middlewares in development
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
