
const express = require("express");
const documentRouter = express.Router();

const allowRoles = require("../middleware/roleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

const {
  uploadSingle,
  uploadMultiple,
} = require("../middleware/uploadMiddleware");

const {
  uploadDocument,
  bulkUploadDocuments,
  uploadDocumentVersion,
} = require("../controller/documentUploadController");

const {
  getDocuments,
  getDocument,
  previewDocument,
  deleteDocument,
  reprocessDocument,
  updateProcessingStatus,
} = require("../controller/documentController");

// Upload
documentRouter.post("/upload", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), uploadSingle, uploadDocument);

// Bulk Upload
documentRouter.post("/bulk-upload", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), uploadMultiple, bulkUploadDocuments);

// Upload New Version
documentRouter.post("/:id/version", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), uploadSingle, uploadDocumentVersion);

// Get All Documents
documentRouter.get("/", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), getDocuments);

// Preview
documentRouter.get("/:id/preview", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), previewDocument);

// Reprocess
documentRouter.post("/:id/reprocess", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), reprocessDocument);

// Update Status
documentRouter.patch("/:id/status", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), updateProcessingStatus);

// Get Single Document
documentRouter.get("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), getDocument);

// Delete
documentRouter.delete("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager"), deleteDocument);

module.exports = documentRouter;