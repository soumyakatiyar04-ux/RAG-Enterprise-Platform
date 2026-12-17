const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    organizationId: mongoose.Schema.Types.ObjectId,
    userId: mongoose.Schema.Types.ObjectId,
    knowledgeBaseIds: [mongoose.Schema.Types.ObjectId],
    model: String,
    status: String,
    responseTime: Number,
    tokens: Number,
    cost: Number,
  },
  { timestamps: true },
);
module.exports = mongoose.model("AiUsage", schema);
