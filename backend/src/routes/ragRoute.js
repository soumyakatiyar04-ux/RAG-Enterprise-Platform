const express = require("express");

const ragRouter = express.Router();

const allowRoles = require("../middleware/roleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

const {
  extractDocument,
  chunkDocument,
  generateDocumentEmbeddings,
  searchDocuments,
} = require("../controller/ragController");

// Extract Document
ragRouter.post("/:id/extract", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), extractDocument);

// Text Chunking
ragRouter.post("/:id/chunk", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), chunkDocument);

// Generate Embeddings
ragRouter.post("/:id/embedding", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), generateDocumentEmbeddings);

// Vector Search
ragRouter.post("/search", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), searchDocuments);

module.exports = ragRouter;