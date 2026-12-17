const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organization",
    required: true,
  },

  knowledgeBaseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "KnowledgeBase",
    required: true,
  },

  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  originalName: {
    type: String,
    required: true,
  },

  storagePath: {
    type: String,
    required: true,
  },

  fileType: {
    type: String,
    required: true,
  },

  fileSize: {
    type: Number,
    required: true,
  },

  category: {
    type: String,
    default: "General",
  },

  processingStatus: {
    type: String,
    enum: [
      "Uploaded",
      "Queued",
      "Extracting Text",
      "Chunking",
      "Generating Embeddings",
      "Indexing",
      "Completed",
      "Failed",
    ],
    default: "Uploaded",
  },

  version: {
    type: Number,
    default: 1,
  },

  // Store previous versions of this document
  versions: [
    {
      version: Number,
      originalName: String,
      storagePath: String,
      fileType: String,
      fileSize: Number,
      uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Document", documentSchema);
