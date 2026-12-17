
const Document = require("../models/document");
const User = require("../models/user");
const KnowledgeBase = require("../models/knowledgebase");
const fs = require("fs");

// Delete File
const deleteFile = async (filePath) => {
  if (fs.existsSync(filePath)) {
    await fs.promises.unlink(filePath);
  }
};

// SINGLE DOCUMENT UPLOAD
const uploadDocument = async (req, res) => {
  try {
    const { knowledgeBaseId, category } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Please select a file" });
    }

    const user = await User.findById(req.user.userId);
    const knowledgeBase = await KnowledgeBase.findById(knowledgeBaseId);

    if (!user || !knowledgeBase) {
      await deleteFile(req.file.path);
      return res.status(404).json({ message: "User or Knowledge Base not found" });
    }

    if (
      user.role !== "Super Admin" &&
      user.role !== "Organization Admin" &&
      user.role !== "Knowledge Manager"
    ) {
      await deleteFile(req.file.path);
      return res.status(403).json({ message: "You are not allowed to upload documents" });
    }

    if (
      user.role !== "Super Admin" &&
      user.organizationId.toString() !== knowledgeBase.organizationId.toString()
    ) {
      await deleteFile(req.file.path);
      return res.status(403).json({ message: "You cannot access this Knowledge Base" });
    }

    const document = await Document.create({
      organizationId: knowledgeBase.organizationId,
      knowledgeBaseId: knowledgeBase._id,
      uploadedBy: user._id,
      originalName: req.file.originalname,
      storagePath: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      category: category || "General",
    });

    res.status(201).json({
      message: "Document Uploaded Successfully",
      document,
    });
  } catch (error) {
    if (req.file) await deleteFile(req.file.path);
    res.status(500).json({ message: error.message });
  }
};

// MULTIPLE DOCUMENT UPLOAD
const bulkUploadDocuments = async (req, res) => {
  try {
    const { knowledgeBaseId, category } = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please select files" });
    }

    const user = await User.findById(req.user.userId);
    const knowledgeBase = await KnowledgeBase.findById(knowledgeBaseId);

    if (!user || !knowledgeBase) {
      for (const file of req.files) {
        await deleteFile(file.path);
      }
      return res.status(404).json({ message: "User or Knowledge Base not found" });
    }

    if (
      user.role !== "Super Admin" &&
      user.role !== "Organization Admin" &&
      user.role !== "Knowledge Manager"
    ) {
      for (const file of req.files) {
        await deleteFile(file.path);
      }
      return res.status(403).json({ message: "You are not allowed to upload documents" });
    }

    if (
      user.role !== "Super Admin" &&
      user.organizationId.toString() !== knowledgeBase.organizationId.toString()
    ) {
      for (const file of req.files) {
        await deleteFile(file.path);
      }
      return res.status(403).json({ message: "You cannot access this Knowledge Base" });
    }

    const documents = [];

    for (const file of req.files) {
      const document = await Document.create({
        organizationId: knowledgeBase.organizationId,
        knowledgeBaseId: knowledgeBase._id,
        uploadedBy: user._id,
        originalName: file.originalname,
        storagePath: file.path,
        fileType: file.mimetype,
        fileSize: file.size,
        category: category || "General",
      });

      documents.push(document);
    }

    res.status(201).json({
      message: "Documents Uploaded Successfully",
      documents,
    });
  } catch (error) {
    if (req.files) {
      for (const file of req.files) {
        await deleteFile(file.path);
      }
    }
    res.status(500).json({ message: error.message });
  }
};

// UPLOAD NEW VERSION
const uploadDocumentVersion = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select a file" });
    }

    const user = await User.findById(req.user.userId);

    if (
      !user ||
      (user.role !== "Super Admin" &&
        user.role !== "Organization Admin" &&
        user.role !== "Knowledge Manager")
    ) {
      await deleteFile(req.file.path);
      return res.status(403).json({ message: "You are not allowed to upload new versions" });
    }

    let document;

    if (user.role === "Super Admin") {
      document = await Document.findById(req.params.id);
    } else {
      document = await Document.findOne({
        _id: req.params.id,
        organizationId: user.organizationId,
      });
    }

    if (!document) {
      await deleteFile(req.file.path);
      return res.status(404).json({ message: "Document not found" });
    }

    // Save old version
    document.versions.push({
      version: document.version,
      originalName: document.originalName,
      storagePath: document.storagePath,
      fileType: document.fileType,
      fileSize: document.fileSize,
      uploadedBy: document.uploadedBy,
    });

    // Update new version
    document.version = document.version + 1;
    document.originalName = req.file.originalname;
    document.storagePath = req.file.path;
    document.fileType = req.file.mimetype;
    document.fileSize = req.file.size;
    document.uploadedBy = user._id;
    document.processingStatus = "Uploaded";

    await document.save();

    res.status(200).json({
      message: "New Version Uploaded Successfully",
      document,
    });
  } catch (error) {
    if (req.file) await deleteFile(req.file.path);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadDocument,
  bulkUploadDocuments,
  uploadDocumentVersion,
};