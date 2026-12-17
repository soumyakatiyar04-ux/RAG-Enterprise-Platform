const mongoose = require("mongoose");

const knowledgebaseSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organization",
    required: true,
  },

  name: {
    type: String,
    required: true,
  },

  description: {
    type: String,
  },

  accessControl: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

module.exports = mongoose.model("KnowledgeBase", knowledgebaseSchema);