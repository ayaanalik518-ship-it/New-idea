
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    name: "NexaAI",
    version: "1.0.0",
    aiConfigured: Boolean(process.env.AI_API_KEY)
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please provide a conversation."
      });
    }

    if (messages.length > 50) {
      return res.status(400).json({
        error: "Conversation is too long."
      });
    }

    const allowedRoles = ["user", "assistant"];

    const validMessages = messages.every(
      (message) =>
        message &&
        allowedRoles.includes(message.role) &&
        typeof message.content === "string" &&
        message.content.length > 0 &&
        message.content.length <= 12000
    );

    if (!validMessages) {
      return res.status(400).json({
        error: "Invalid message format."
      });
    }

    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "AI is not configured. Add an API key to your .env file."
      });
    }

    const baseUrl = (
      process.env.AI_BASE_URL || "https://api.openai.com/v1"
    ).replace(/\/+$/, "");

    const model = process.env.AI_MODEL || "gpt-4o-mini";

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are NexaAI, a helpful, friendly and accurate AI assistant. " +
              "Explain complicated things simply. Be honest when you are unsure."
          },
          ...messages
        ],
        temperature: 0.7
      }),
      signal: AbortSignal.timeout(60000)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("AI provider error:", response.status);

      return res.status(502).json({
        error:
          data.error?.message ||
          "The AI provider could not process your request."
      });
    }

    const answer = data.choices?.[0]?.message?.content;

    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(502).json({
        error: "The AI provider returned an empty response."
      });
    }

    res.json({ reply: answer });
  } catch (error) {
    console.error("Chat error:", error.message);

    res.status(500).json({
      error:
        error.name === "TimeoutError" ||
        error.name === "AbortError"
          ? "The AI request timed out. Please try again."
          : "Something went wrong. Please try again."
    });
  }
});

// Serve the production frontend.
if (process.env.NODE_ENV === "production") {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));

  app.use(express.static(path.join(__dirname, "dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`NexaAI backend running on http://localhost:${PORT}`);
});
