import Policy from "../models/Policy.js";
import { askGemini, trimText } from "../utils/gemini.js";

const languageNames = { en: "English", hi: "Hindi", te: "Telugu" };

// answer a question using only the uploaded policy
export const askQuestion = async (req, res) => {
  try {
    const { policyId, question, language } = req.body;

    if (!policyId || !question) {
      return res.status(400).json({ message: "policyId and question are required" });
    }

    // only this user's own policy can be used
    const policy = await Policy.findOne({ _id: policyId, userId: req.user._id });
    if (!policy) {
      return res.status(404).json({ message: "policy not found" });
    }

    // the language the user picked in the app, english if unknown
    const languageName = languageNames[language] || "English";

    const prompt = `You are an assistant that explains insurance policies in simple language.
Answer the question using ONLY the policy text below.
Rules:
- If the answer is clearly in the text, explain it simply and mention the section or clause if you can see one.
- If the answer is not in the text, and is irrelevant to the subject of an insurance or financial literacy say: "This is neither mentioned in the uploaded policy nor is a relevant question." Do not guess.
- If the answer is not in the text, but is relevant to the subject of an insurance or financial literacy say: "This is not mentioned in the uploaded policy, but... " and proceed to answer the relevant question.
- Never invent coverage, amounts or conditions.
- Keep the answer short.
- Write the whole answer in ${languageName}, including the fixed sentences above. Keep numbers, amounts and clause names exactly as in the document.
- Do not use markdown symbols like * or #, because the answer may be read aloud.

POLICY TEXT:
${trimText(policy.text)}

QUESTION: ${question}`;

    const answer = await askGemini(prompt);
    res.json({ answer });
  } catch (error) {
    console.log("chat error:", error.message);
    res.status(500).json({ message: "failed to get an answer. try again." });
  }
};