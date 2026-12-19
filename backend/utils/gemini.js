import { GoogleGenerativeAI } from "@google/generative-ai";

const MAX_CHARS = 60000;
export const trimText = (text) => text.slice(0, MAX_CHARS);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const callModel = async (modelName, prompt, asJson) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: asJson
      ? { responseMimeType: "application/json" }
      : {},
  });

  const result = await model.generateContent(prompt);
  return result.response.text();
};

const isTemporaryError = (error) => {
  const message = error.message || "";
  return (
    message.includes("503") ||
    message.includes("429") ||
    message.includes("500") ||
    message.includes("504")
  );
};

export const askGemini = async (prompt, asJson = false) => {
  const models = [
    ...new Set([
      process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-latest",
    ]),
  ];

  const delays = [2000, 5000, 10000];
  let lastError;

  for (const modelName of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        console.log(`Trying ${modelName} (attempt ${attempt + 1}/3)`);

        const text = await callModel(modelName, prompt, asJson);

        if (!asJson) return text;

        const clean = text.replace(/```json|```/g, "").trim();
        return JSON.parse(clean);

      } catch (error) {
        lastError = error;

        console.log(
          `Gemini error (${modelName}, attempt ${attempt + 1}):`,
          error.message.slice(0, 180)
        );

        if (error.message.includes("404")) break;

        if (!isTemporaryError(error)) throw error;

        if (attempt < 2) {
          console.log(`Retrying in ${delays[attempt] / 1000} seconds...`);
          await wait(delays[attempt]);
        }
      }
    }
  }

  throw new Error(
    `Gemini services are currently unavailable. Please try again later. Details: ${lastError?.message || "Unknown error"}`
  );
};