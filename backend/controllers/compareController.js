import Policy from "../models/Policy.js";
import { askGemini } from "../utils/gemini.js";

// gemini sometimes wraps the json in an array or another key, this finds the real object
const unwrap = (data) => {
  if (Array.isArray(data)) return unwrap(data[0] || {});
  if (data && !data.rows) {
    const inner = Object.values(data).find(
      (v) => v && typeof v === "object" && !Array.isArray(v) && v.rows
    );
    if (inner) return inner;
  }
  return data || {};
};

// makes sure every cell is plain text so the table can show it
const toText = (v) => {
  if (Array.isArray(v)) return v.join(", ");
  if (v === null || v === undefined || v === "") return "Not mentioned in the document";
  return String(v);
};

// checks the shape the frontend needs
const isValid = (c) =>
  Array.isArray(c.policies) && Array.isArray(c.rows) && c.rows.length > 0;

// compare two or more of this user's policies using their saved summaries
export const comparePolicies = async (req, res) => {
  try {
    const { policyIds } = req.body;

    if (!Array.isArray(policyIds) || policyIds.length < 2) {
      return res.status(400).json({ message: "select at least 2 policies to compare" });
    }

    const policies = await Policy.find({
      _id: { $in: policyIds },
      userId: req.user._id,
    }).select("-text");

    if (policies.length < 2) {
      return res.status(404).json({ message: "policies not found" });
    }

    const data = policies.map((p) => ({ fileName: p.fileName, summary: p.summary }));

    const prompt = `Compare these insurance policies for a normal person.
Use ONLY the data given. Do not add outside information.
If a detail is missing for a policy, write "Not mentioned in the document".
Use simple english.

POLICIES (in this order): ${JSON.stringify(data)}

Return ONLY one JSON object (not an array, no wrapper key) with exactly these keys:
{
  "policies": array of policy names in the same order,
  "rows": array of { "feature": string, "values": array of strings in the same order as policies },
  "similarities": array of short strings,
  "differences": array of short strings
}
Include rows for: insurer, policy type, sum assured, premium, policy term, key coverage, waiting periods, main exclusions, claim conditions.`;

    let comparison = null;

    // try up to 2 times to get a usable answer
    for (let attempt = 1; attempt <= 2; attempt++) {
      const raw = await askGemini(prompt, true);
      console.log(`compare raw reply (try ${attempt}):`, JSON.stringify(raw).slice(0, 300));

      const result = unwrap(raw);
      if (isValid(result)) {
        comparison = result;
        break;
      }
    }

    if (!comparison) {
      return res.status(502).json({ message: "the comparison came back empty. please try again." });
    }

    res.json({
      policies: comparison.policies.map(toText),
      rows: comparison.rows.map((row) => ({
        feature: toText(row.feature),
        values: Array.isArray(row.values) ? row.values.map(toText) : [toText(row.values)],
      })),
      similarities: Array.isArray(comparison.similarities) ? comparison.similarities.map(toText) : [],
      differences: Array.isArray(comparison.differences) ? comparison.differences.map(toText) : [],
    });
  } catch (error) {
    console.log("compare error:", error.message);
    res.status(500).json({ message: "failed to compare policies. try again." });
  }
};