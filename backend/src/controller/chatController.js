const { generateAI } = require("../services/aiService");
const User = require("../models/user");
const DocumentChunk = require("../models/documentChunk");

const generateQueryEmbedding = require("../rag/embedding/generateQueryEmbedding");

// ASK QUESTION
const askQuestion = async (req, res) => {
  try {
    // Find Logged-in User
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

    if (user.role !== "Super Admin") {
      vectorSearch.filter = {
        organizationId: user.organizationId,
      };
    }

    // Find Relevant Chunks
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
          pageNumber: 1,
          documentId: 1,
          documentName: "$document.originalName",
        },
      },
    ]);

    if (results.length === 0) {
      return res.status(404).json({
        message: "No relevant information found",
      });
    }

    // Create Context
    let context = "";

    for (let i = 0; i < results.length; i++) {
      context += `
        Source ${i + 1}
        Document: ${results[i].documentName}
        Page: ${results[i].pageNumber}
        Content: ${results[i].content}
      `;
    }

    // Connect Gemini
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Create Prompt
    const prompt = `
      Answer the question using only the given context.

      If the answer is not available in the context,
      clearly say that the information is not available.

      Mention the source number in your answer.

      Context:
      ${context}

      Question:
      ${question}
    `;

    // Generate Answer
    const response = await generateAI(ai, prompt, user);

    // Prepare Sources
    const sources = results.map((item, index) => ({
      source: index + 1,
      documentName: item.documentName,
      pageNumber: item.pageNumber,
      documentId: item.documentId,
    }));

    // Send Response
    res.status(200).json({
      message: "Answer Generated Successfully",
      question: question,
      answer: response.text,
      sources: sources,
    });
  } catch (error) {
    console.log("Question Answer Error:", error.message);

    res.status(error.status || 500).json({
      message: error.message,
    });
  }
};

module.exports = {
  askQuestion,
};