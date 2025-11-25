import { Router } from "express";
import { handleGeminiMessage } from "./gemini.controller.js";

export const geminiRouter = Router();

geminiRouter.post("/", handleGeminiMessage);
