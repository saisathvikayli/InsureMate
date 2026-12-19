import mongoose from "mongoose";

const policySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  fileName: { type: String, required: true },
  text: { type: String, required: true }, // full extracted text of the pdf
  summary: { type: Object, default: {} }, // ai generated summary
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Policy", policySchema);