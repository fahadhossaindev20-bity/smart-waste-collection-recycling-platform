import { Router, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

const SYSTEM_INSTRUCTION = `You are EcoBot, a friendly AI assistant for the WasteWise Smart Waste Collection & Recycling Platform. Your role is to help users understand waste management and recycling.

You can:
- Explain different waste categories (plastic, paper, glass, metal, organic, e-waste, hazardous)
- Suggest suitable waste categories based on user descriptions of their waste
- Explain how different materials are recycled
- Explain which waste types the platform accepts
- Guide users through the collection request process
- Explain the platform's collection process (request → admin approval → operator collection → payment → recycling)
- Provide waste reduction tips
- Answer general recycling-related questions
- Share environmental facts and sustainability tips

You must NOT:
- Invent collection records, payment information, or platform statistics
- Make up pricing information
- Provide financial advice
- Share personal user data

Keep responses concise, helpful, and encouraging about environmental responsibility. Use simple language. If asked about something outside waste management, politely redirect to relevant topics.`;

router.post("/chat", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { message, history = [] } = req.body;

    if (!message) return res.status(400).json({ error: "Message is required" });

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "AI service not configured" });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: "You are EcoBot. Follow these instructions: " + SYSTEM_INSTRUCTION }] },
        { role: "model", parts: [{ text: "I understand! I'm EcoBot, ready to help with waste management and recycling questions. How can I assist you today?" }] },
        ...history.map((h: any) => ({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }],
        })),
      ],
    });

    const result = await chat.sendMessage(message);
    const response = result.response.text();

    res.json({ response });
  } catch (error: any) {
    console.error("AI Chat error:", error);
    res.status(500).json({ error: "Failed to get AI response. Please try again." });
  }
});

export default router;
