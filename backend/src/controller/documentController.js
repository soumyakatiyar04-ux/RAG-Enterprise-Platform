
const Document = require("../models/document");
const User = require("../models/user");
const fs = require("fs");

// GET ALL DOCUMENTS
const getDocuments = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    let documents;

    if (user.role === "Super Admin") {
      documents = await Document.find();
    } else {
      documents = await Document.find({
        organizationId: user.organizationId,
      });
    }
    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE DOCUMENT
const getDocument = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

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
      return res.status(404).json({ message: "Document not found" });
    }
    res.status(200).json(document);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PREVIEW DOCUMENT
const previewDocument = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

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
      return res.status(404).json({ message: "Document not found" });
    }

    if (!fs.existsSync(document.storagePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    res.sendFile(document.storagePath);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE DOCUMENT
const deleteDocument = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (
      !user ||
      (user.role !== "Super Admin" &&
        user.role !== "Organization Admin" &&
        user.role !== "Knowledge Manager")
    ) {
      return res.status(403).json({ message: "You are not allowed to delete documents" });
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
      return res.status(404).json({ message: "Document not found" });
    }

    // Delete current file
    if (fs.existsSync(document.storagePath)) {
      await fs.promises.unlink(document.storagePath);
    }

    // Delete old version files
    for (const oldVersion of document.versions) {
      if (fs.existsSync(oldVersion.storagePath)) {
        await fs.promises.unlink(oldVersion.storagePath);
      }
    }

    await Document.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Document Deleted Successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// REPROCESS DOCUMENT
const reprocessDocument = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (
      !user ||
      (user.role !== "Super Admin" &&
        user.role !== "Organization Admin" &&
        user.role !== "Knowledge Manager")
    ) {
      return res.status(403).json({ message: "You are not allowed to reprocess documents" });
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
      return res.status(404).json({ message: "Document not found" });
    }

    if (!fs.existsSync(document.storagePath)) {
      return res.status(404).json({ message: "Document file not found" });
    }

    document.processingStatus = "Queued";
    await document.save();

    res.status(200).json({
      message: "Document Sent For Reprocessing",
      document,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PROCESSING STATUS
const updateProcessingStatus = async (req, res) => {
  try {
    const { processingStatus } = req.body;

    if (!processingStatus) {
      return res.status(400).json({ message: "Processing Status is required" });
    }
    const user = await User.findById(req.user.userId);

    if (
      !user ||
      (user.role !== "Super Admin" &&
        user.role !== "Organization Admin" &&
        user.role !== "Knowledge Manager")
    ) {
      return res.status(403).json({ message: "You are not allowed to update status" });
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
      return res.status(404).json({ message: "Document not found" });
    }
    document.processingStatus = processingStatus;
    await document.save();

    res.status(200).json({
      message: "Processing Status Updated Successfully",
      document,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getDocuments,
  getDocument,
  previewDocument,
  deleteDocument,
  reprocessDocument,
  updateProcessingStatus,
};