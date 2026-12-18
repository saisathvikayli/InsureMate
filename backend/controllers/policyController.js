import Policy from "../models/Policy.js";
import extractText from "../utils/extractText.js";
import { askGemini, trimText } from "../utils/gemini.js";

// upload a pdf, extract text, make summary, save
export const uploadPolicy = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "please upload a pdf file" });
    }

    const text = await extractText(req.file.buffer);

    // scanned pdfs have no real text
    if (text.length < 100) {
      return res.status(400).json({
        message: "could not read text from this pdf. it may be a scanned image.",
      });
    }

    const prompt = `You are helping a normal person understand an insurance policy.
Use ONLY the policy text below. Do not guess or add outside information.
If something is not mentioned in the text, write exactly "Not mentioned in the document".
Write in simple plain english.

Return JSON with exactly these keys:
{
  "policyName": string,
  "insurer": string,
  "policyType": string (life or health or other),
  "sumAssured": string (coverage amount),
  "premium": string (amount and how often),
  "policyTerm": string,
  "coverage": array of short strings (what is covered),
  "waitingPeriods": array of short strings,
  "exclusions": array of short strings (what is not covered),
  "claimConditions": array of short strings (how to claim, documents, time limits),
  "plainSummary": string (3 to 4 simple sentences about this policy)
}

POLICY TEXT:
${trimText(text)}`;

    const summary = await askGemini(prompt, true);

    const policy = await Policy.create({
      fileName: req.file.originalname,
      text,
      summary,
    });

    res.status(201).json({
      _id: policy._id,
      fileName: policy.fileName,
      summary: policy.summary,
      createdAt: policy.createdAt,
    });
  } catch (error) {
    console.log("upload error:", error.message);
    res.status(500).json({ message: "failed to analyse the policy. try again." });
  }
};

// list all uploaded policies (no full text)
export const getPolicies = async (req, res) => {
  try {
    const policies = await Policy.find().select("-text").sort({ createdAt: -1 });
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: "failed to get policies" });
  }
};

// get one policy with its summary
export const getPolicyById = async (req, res) => {
  try {
    const policy = await Policy.findById(req.params.id).select("-text");
    if (!policy) {
      return res.status(404).json({ message: "policy not found" });
    }
    res.json(policy);
  } catch (error) {
    res.status(500).json({ message: "failed to get policy" });
  }
};