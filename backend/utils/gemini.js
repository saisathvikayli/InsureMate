import { GoogleGenerativeAI } from "@google/generative-ai";

// keep prompts a safe size
const MAX_CHARS = 60000;
export const trimText = (text) => text.slice(0, MAX_CHARS);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// calls one model once
const callModel = async (modelName, prompt, asJson) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: asJson ? { responseMimeType: "application/json" } : {},
  });
  const result = await model.generateContent(prompt);
  return result.response.text();
};

// sends a prompt to gemini, returns text (or parsed json if asJson is true)
// tries main model twice, then the fallback model twice
export const askGemini = async (prompt, asJson = false) => {
  const models = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-latest",
  ];

  let lastError;

  for (const modelName of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const text = await callModel(modelName, prompt, asJson);

        if (!asJson) return text;

        // remove code fences if gemini adds them
        const clean = text.replace(/```json|```/g, "").trim();
        return JSON.parse(clean);
      } catch (error) {
        lastError = error;
        console.log(`gemini failed (${modelName}, try ${attempt}):`, error.message.slice(0, 120));

        // model does not exist for this key, go straight to the next model
        if (error.message.includes("404")) break;

        // retry only when the model is busy or rate limited
        const busy = error.message.includes("503") || error.message.includes("429");
        if (!busy) throw error;

        await wait(1500);
      }
    }
  }

  throw lastError;
};