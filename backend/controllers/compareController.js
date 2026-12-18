import Policy from "../models/Policy.js";
import { askGemini } from "../utils/gemini.js";

// compare two or more policies using their saved summaries
export const comparePolicies = async (req, res) => {
  try {
    const { policyIds } = req.body;

    if (!Array.isArray(policyIds) || policyIds.length < 2) {
      return res.status(400).json({ message: "select at least 2 policies to compare" });
    }

    const policies = await Policy.find({ _id: { $in: policyIds } }).select("-text");
    if (policies.length < 2) {
      return res.status(404).json({ message: "policies not found" });
    }

    const data = policies.map((p) => ({ fileName: p.fileName, summary: p.summary }));

    const prompt = `Compare these insurance policies for a normal person.
Use ONLY the data given. Do not add outside information.
If a detail is missing for a policy, write "Not mentioned in the document".
Use simple english.

POLICIES (in this order): ${JSON.stringify(data)}

Return JSON with exactly these keys:
{
  "policies": array of policy names in the same order,
  "rows": array of { "feature": string, "values": array of strings in the same order as policies },
  "similarities": array of short strings,
  "differences": array of short strings
}
Include rows for: insurer, policy type, sum assured, premium, policy term, key coverage, waiting periods, main exclusions, claim conditions.`;

    const comparison = await askGemini(prompt, true);
    res.json(comparison);
  } catch (error) {
    console.log("compare error:", error.message);
    res.status(500).json({ message: "failed to compare policies. try again." });
  }
};