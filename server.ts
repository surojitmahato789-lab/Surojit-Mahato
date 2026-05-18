import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import webpush from "web-push";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = 3000;

// Push Notifications Setup
let vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || "",
  privateKey: process.env.VAPID_PRIVATE_KEY || ""
};

// Generate keys if not provided or invalid length (placeholder check)
if (!vapidKeys.publicKey || vapidKeys.publicKey.length < 20) {
  const newKeys = webpush.generateVAPIDKeys();
  vapidKeys.publicKey = newKeys.publicKey;
  vapidKeys.privateKey = newKeys.privateKey;
  console.log("Generated New VAPID Keys for this session");
}

try {
  webpush.setVapidDetails(
    "mailto:support@ecoguardian.app",
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
} catch (err) {
  console.error("VAPID Setup Error:", err);
  // Fallback: Generate and set if the provided ones were invalid
  const backupKeys = webpush.generateVAPIDKeys();
  vapidKeys.publicKey = backupKeys.publicKey;
  vapidKeys.privateKey = backupKeys.privateKey;
  webpush.setVapidDetails(
    "mailto:support@ecoguardian.app",
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
}

// In-memory subscription storage (restarts on reboot)
const subscriptions: any[] = [];

// Initialize OpenAI for OpenRouter
const openai = process.env.OPENROUTER_API_KEY ? new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://ecoguardian.app",
    "X-Title": "EcoGuardian",
  },
}) : null;

// Initialize Gemini API
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey && !openai) {
    throw new Error("No AI API key set (GEMINI_API_KEY or OPENROUTER_API_KEY).");
  }
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

app.use(express.json({ limit: '10mb' }));

// Notification API
app.get("/api/notifications/vapid-key", (req, res) => {
  res.json({ publicKey: vapidKeys.publicKey });
});

app.post("/api/notifications/subscribe", (req, res) => {
  const subscription = req.body;
  // Check if already subscribed
  const exists = subscriptions.find(s => s.endpoint === subscription.endpoint);
  if (!exists) {
    subscriptions.push(subscription);
  }
  res.status(201).json({ status: "success" });
});

// Admin-only (mocked) endpoint to trigger notifications for demo
app.post("/api/notifications/trigger-alert", async (req, res) => {
  const { title, body, tag } = req.body;
  const payload = JSON.stringify({ title, body, tag });

  const notifications = subscriptions.map(sub => 
    webpush.sendNotification(sub, payload).catch(err => {
      console.error("Push failed for endpoint:", sub.endpoint, err);
      // Remove dead subscriptions
      if (err.statusCode === 410) {
        const idx = subscriptions.indexOf(sub);
        if (idx > -1) subscriptions.splice(idx, 1);
      }
    })
  );

  await Promise.all(notifications);
  res.json({ sentCount: subscriptions.length });
});

// API Routes
app.post("/api/gemini/trashlens", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: "Image is required" });

    let result;
    const promptText = "Identify this waste item for EcoGuardian app. Return JSON with this structure: { \"item\": \"string\", \"category\": \"string\", \"recyclabilityScore\": number, \"disposalInstructions\": \"string\", \"upcyclingIdeas\": [ { \"title\": \"string\", \"difficulty\": \"string\", \"time\": \"string\", \"materials\": \"string\" } ] }";

    if (openai) {
      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: promptText },
              { type: "image_url", image_url: { url: image } }
            ],
          },
        ],
        response_format: { type: "json_object" }
      });
      result = JSON.parse(response.choices[0].message.content || "{}");
    } else {
      const ai = getAI();
      if (!ai) throw new Error("AI not configured");
      const response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: image.split(',')[1] } },
            { text: promptText }
          ]
        },
        config: {
          systemInstruction: "You are a waste management and recycling expert. Return ONLY valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              item: { type: Type.STRING },
              category: { type: Type.STRING },
              recyclabilityScore: { type: Type.NUMBER },
              disposalInstructions: { type: Type.STRING },
              upcyclingIdeas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    time: { type: Type.STRING },
                    materials: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });
      result = JSON.parse(response.text || "{}");
    }

    res.json(result);
  } catch (error: any) {
    console.error("AI Error:", error);
    if (error?.message?.includes('429')) {
      return res.status(429).json({ error: "AI quota exceeded. Please wait a minute and try again." });
    }
    res.status(500).json({ error: "Failed to analyze waste" });
  }
});

app.post("/api/gemini/diet-advisor", async (req, res) => {
  try {
    const { aqi, weather, location } = req.body;
    
    let result;
    const promptText = `Suggest at least 10 beneficial foods AND at least 10 beneficial drinks (total 20+ items) for someone in ${location} where the ${aqi} and ${weather}. Also provide Recommended (DO) and Non-recommended (DON'T) activities based on these environmental conditions. Focus on antioxidants for diet and health safety for activities. Return JSON with this structure: { \"suggestions\": [ { \"name\": \"string\", \"reason\": \"string\", \"category\": \"food\" | \"drink\" } ], \"activities\": { \"do\": [\"string\"], \"dont\": [\"string\"] } }`;

    if (openai) {
      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [
          {
            role: "system",
            content: "You are an environmental health and nutrition expert. Return ONLY valid JSON matching the requested structure."
          },
          {
            role: "user",
            content: promptText
          }
        ],
        response_format: { type: "json_object" }
      });
      result = JSON.parse(response.choices[0].message.content || "{}");
    } else {
      const ai = getAI();
      if (!ai) throw new Error("AI not configured");
      const response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: promptText,
        config: {
          systemInstruction: "You are an environmental health and nutrition expert. Return ONLY valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    category: { type: Type.STRING, enum: ['food', 'drink'] }
                  },
                  required: ['name', 'reason', 'category']
                }
              },
              activities: {
                type: Type.OBJECT,
                properties: {
                  do: { type: Type.ARRAY, items: { type: Type.STRING } },
                  dont: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['do', 'dont']
              }
            },
            required: ['suggestions', 'activities']
          }
        }
      });
      const text = response.text;
      if (!text) throw new Error("Empty response from Gemini");
      result = JSON.parse(text);
    }

    res.json(result);
  } catch (error: any) {
    console.error("AI Error:", error);
    if (error?.message?.includes('429')) {
      return res.status(429).json({ error: "AI quota exceeded. Please wait a minute and try again." });
    }
    res.status(500).json({ error: "Failed to get diet advice" });
  }
});

// Vite middleware flow
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupVite();
