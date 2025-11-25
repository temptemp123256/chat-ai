import { Request, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
const GeminiApiKey = process.env.GEMINI_API_KEY;
if (!GeminiApiKey) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

const genAI = new GoogleGenerativeAI(GeminiApiKey);

export async function handleGeminiMessage(req: Request, res: Response) {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(message);
    const text = result.response.text();

    return res.json({ text });
  } catch (err) {
    console.error("Gemini Error:", err);
    return res.status(500).json({ error: "Gemini call failed" });
  }
}
