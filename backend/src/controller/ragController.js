const Document = require("../models/document");
const DocumentChunk = require("../models/documentChunk");
const User = require("../models/user");

const fs = require("fs");
const path = require("path");

const extractDocumentText = require("../utils/extractDocumentText");
const chunkText = require("../rag/chunking/textChunking");
const generateEmbedding = require("../rag/embedding/generateEmbedding");
const generateQueryEmbedding = require("../rag/embedding/generateQueryEmbedding");

// EXTRACT DOCUMENT
const extractDocument = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      user.role !== "Super Admin" &&
      user.role !== "Organization Admin" &&
      user.role !== "Knowledge Manager"
    ) {
      return res.status(403).json({
        message: "You are not allowed to process documents",
      });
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
      return res.status(404).json({
        message: "Document not found",
      });
    }

    const fileName = path.basename(document.storagePath);

    const filePath = path.join(__dirname, "../../uploads/documents", fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "Document file not found",
      });
    }

    document.processingStatus = "Extracting Text";
    await document.save();

    const result = await extractDocumentText(filePath, document.originalName);

    document.processingStatus = "Queued";
    await document.save();

    res.status(200).json({
      message: "Document Text Extracted Successfully",
      documentId: document._id,
      documentName: document.originalName,
      totalPages: result.pages.length,
      fullText: result.fullText,
      pages: result.pages,
    });
  } catch (error) {
    console.log("Extraction Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// TEXT CHUNKING
const chunkDocument = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      user.role !== "Super Admin" &&
      user.role !== "Organization Admin" &&
      user.role !== "Knowledge Manager"
    ) {
      return res.status(403).json({
        message: "You are not allowed to process documents",
      });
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
      return res.status(404).json({
        message: "Document not found",
      });
    }

    // Find uploaded file
    const fileName = path.basename(document.storagePath);

    const filePath = path.join(__dirname, "../../uploads/documents", fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "Document file not found",
      });
    }

    // Update status
    document.processingStatus = "Chunking";
    await document.save();

    // Extract text
    const result = await extractDocumentText(filePath, document.originalName);

    // Create chunks
    const chunks = chunkText(result.pages);

    // Delete old chunks
    await DocumentChunk.deleteMany({
      documentId: document._id,
    });

    // Save chunks
    const chunkData = [];

    for (const chunk of chunks) {
      chunkData.push({
        organizationId: document.organizationId,
        knowledgeBaseId: document.knowledgeBaseId,
        documentId: document._id,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
      });
    }

    await DocumentChunk.insertMany(chunkData);

    // Update status
    document.processingStatus = "Queued";
    await document.save();

    res.status(200).json({
      message: "Text Chunking Completed Successfully",
      documentName: document.originalName,
      totalChunks: chunks.length,
      chunks: chunks,
    });
  } catch (error) {
    console.log("Chunking Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

const generateDocumentEmbeddings = async (req, res) => {
  try {
    // Find logged-in user
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check user role
    if (
      user.role !== "Super Admin" &&
      user.role !== "Organization Admin" &&
      user.role !== "Knowledge Manager"
    ) {
      return res.status(403).json({
        message: "You are not allowed to generate embeddings",
      });
    }

    // Find document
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
      return res.status(404).json({
        message: "Document not found",
      });
    }

    // Find document chunks
    const chunks = await DocumentChunk.find({
      documentId: document._id,
    });

    if (chunks.length === 0) {
      return res.status(404).json({
        message: "No chunks found. Please chunk the document first.",
      });
    }

    // Update status
    document.processingStatus = "Generating Embeddings";
    await document.save();

    // Generate embedding for every chunk
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk.content);

      chunk.embedding = embedding;

      await chunk.save();
    }

    // Ready for next step
    document.processingStatus = "Indexing";
    await document.save();

    res.status(200).json({
      message: "Embeddings Generated Successfully",
      documentName: document.originalName,
      totalChunks: chunks.length,
      message2: "All chunk embeddings saved in MongoDB",
    });
  } catch (error) {
    console.log("Embedding Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

const searchDocuments = async (req, res) => {
  try {
    // Find User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Get Question
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        message: "Please enter your question",
      });
    }

    // Generate Question Embedding
    const queryEmbedding = await generateQueryEmbedding(question);

    // Vector Search
    const vectorSearch = {
      index: "vector_index",
      path: "embedding",
      queryVector: queryEmbedding,
      numCandidates: 50,
      limit: 5,
    };

    // Organization Filter
    if (user.role !== "Super Admin") {
      vectorSearch.filter = {
        organizationId: user.organizationId,
      };
    }

    // Find Similar Chunks
    const results = await DocumentChunk.aggregate([
      {
        $vectorSearch: vectorSearch,
      },
      {
        $lookup: {
          from: "documents",
          localField: "documentId",
          foreignField: "_id",
          as: "document",
        },
      },
      {
        $unwind: "$document",
      },
      {
        $project: {
          content: 1,
          chunkIndex: 1,
          pageNumber: 1,
          documentName: "$document.originalName",
          score: {
            $meta: "vectorSearchScore",
          },
        },
      },
    ]);

    // Send Response
    res.status(200).json({
      message: "Similar Documents Found Successfully",
      totalResults: results.length,
      results: results,
    });
  } catch (error) {
    console.log("Vector Search Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  extractDocument,
  chunkDocument,
  generateDocumentEmbeddings,
  searchDocuments,
};