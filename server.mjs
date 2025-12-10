import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash";

// Basic sanity check
if (!GEMINI_API_KEY) {
  console.warn("⚠️  GEMINI_API_KEY is not set in .env");
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse JSON request bodies
app.use(express.json());

// Serve static files from /public
app.use(express.static(path.join(__dirname, "public")));

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { message } = req.body || {};

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

    const payload = {
      systemInstruction: {
        role: "system",
        parts: [
          {
            text: `
You are a friendly coding tutor focused on JavaScript and frontend development.

Rules:
- Explain concepts clearly in short paragraphs.
- Use bullet points when listing things.
- Give at least one code example when relevant.
- Assume the user is motivated but not an expert.
- End each reply with a short follow-up question to keep the learning going.
          `.trim()
          }
        ]
      },
      contents: [
        {
          role: "user",
          parts: [{ text: message }]
        }
      ]
    };

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return res.status(500).json({
        error: "Gemini API error",
        details: data
      });
    }

    const candidate = data?.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const replyText =
      parts.map(p => p.text || "").join(" ").trim() ||
      "Sorry, I couldn't generate a response.";

    res.json({ reply: replyText });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Server error", details: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
