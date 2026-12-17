const { generateAI } = require("../services/aiService");
const User = require("../models/user");
const Conversation = require("../models/conversation");
const Message = require("../models/message");
const DocumentChunk = require("../models/documentChunk");

const generateQueryEmbedding = require("../rag/embedding/generateQueryEmbedding");

// SEND MESSAGE 
const sendMessage = async (req, res) => {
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

    if (!question || !question.trim()) {
      return res.status(400).json({
        message: "Please enter your question",
      });
    }

    // Find Conversation
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: user._id,
      organizationId: user.organizationId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Save User Message
    const userMessage = await Message.create({
      conversationId: conversation._id,
      sender: "User",
      content: question,
    });

    // Get Previous Messages
    const previousMessages = await Message.find({
      conversationId: conversation._id,
      _id: { $ne: userMessage._id },
    })
      .sort({ createdAt: -1 })
      .limit(10);

    // Arrange Messages in Correct Order
    previousMessages.reverse();

    // Create Chat History
    let chatHistory = "";

    for (let i = 0; i < previousMessages.length; i++) {
      chatHistory += `
        ${previousMessages[i].sender}:
        ${previousMessages[i].content}
      `;
    }

    // Generate Question Embedding
    const queryEmbedding = await generateQueryEmbedding(question);

    // KEYWORD SEARCH

    // Organization Filter
    const keywordFilter = [
      {
        equals: {
          path: "organizationId",
          value: conversation.organizationId,
        },
      },
    ];

    // Filter by Selected Knowledge Bases
    if (conversation.knowledgeBaseIds.length > 0) {
      keywordFilter.push({
        in: {
          path: "knowledgeBaseId",
          value: conversation.knowledgeBaseIds,
        },
      });
    }

    // Find Keyword Results
    const keywordResults = await DocumentChunk.aggregate([
      {
        $search: {
          index: "keyword_index",
          compound: {
            must: [
              {
                text: {
                  query: question,
                  path: "content",
                },
              },
            ],
            filter: keywordFilter,
          },
        },
      },
      {
        $limit: 5,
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
        $match: {
          "document.organizationId": conversation.organizationId,
        },
      },
      {
        $project: {
          content: 1,
          pageNumber: 1,
          documentId: 1,
          documentName: "$document.originalName",
          score: {
            $meta: "searchScore",
          },
        },
      },
    ]);

    // SEMANTIC SEARCH

    const vectorSearch = {
      index: "vector_index",
      path: "embedding",
      queryVector: queryEmbedding,
      numCandidates: 50,
      limit: 5,
      filter: {
        organizationId: conversation.organizationId,
      },
    };

    // Filter by Selected Knowledge Bases
    if (conversation.knowledgeBaseIds.length > 0) {
      vectorSearch.filter.knowledgeBaseId = {
        $in: conversation.knowledgeBaseIds,
      };
    }

    // Find Vector Results
    const vectorResults = await DocumentChunk.aggregate([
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
        $match: {
          "document.organizationId": conversation.organizationId,
        },
      },
      {
        $project: {
          content: 1,
          pageNumber: 1,
          documentId: 1,
          documentName: "$document.originalName",
          score: {
            $meta: "vectorSearchScore",
          },
        },
      },
    ]);

    // HYBRID SEARCH

    // Combine Both Results
    const results = [...vectorResults];

    // Add Keyword Results
    for (let i = 0; i < keywordResults.length; i++) {
      const alreadyExists = results.find(
        (item) =>
          item._id.toString() === keywordResults[i]._id.toString()
      );

      if (!alreadyExists) {
        results.push(keywordResults[i]);
      }
    }

    // Create AI Answer
    let answer = "No relevant information found in the selected documents.";
    let sources = [];

    if (results.length > 0) {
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
        You are an AI assistant.

        Answer the current question using the given context.

        Use previous conversation to understand follow-up questions.

        If the answer is not available in the context,
        clearly say that the information is not available.

        Mention the source number in your answer.

        Previous Conversation:
        ${chatHistory}

        Context:
        ${context}

        Current Question:
        ${question}
      `;

      // Generate Answer
      const response = await generateAI(ai, prompt, user, conversation.knowledgeBaseIds);

      answer = response.text;

      // Prepare Sources
      sources = results.map((item) => ({
        documentId: item.documentId,
        documentName: item.documentName,
        pageNumber: item.pageNumber,
      }));
    }

    // Save AI Message
    const aiMessage = await Message.create({
      conversationId: conversation._id,
      sender: "AI",
      content: answer,
      sources: sources,
    });

    // Update Conversation Time
    conversation.updatedAt = Date.now();
    await conversation.save();

    // Send Response
    res.status(200).json({
      message: "Message Sent Successfully",
      userMessage: userMessage,
      aiMessage: aiMessage,
    });

  } catch (error) {
    console.log("Send Message Error:", error.message);

    res.status(error.status || 500).json({
      message: error.message,
    });
  }
};


// GET CONVERSATION MESSAGES
const getMessages = async (req, res) => {
  try {
    // Find Logged-in User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Find Conversation
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: user._id,
      organizationId: user.organizationId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Get All Messages
    const messages = await Message.find({
      conversationId: conversation._id,
    }).sort({ createdAt: 1 });

    // Send Response
    res.status(200).json({
      message: "Messages Fetched Successfully",
      totalMessages: messages.length,
      messages: messages,
    });
  } catch (error) {
    console.log("Get Messages Error:", error.message);

    res.status(error.status || 500).json({
      message: error.message,
    });
  }
};

// GIVE MESSAGE FEEDBACK
const giveFeedback = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const { feedback } = req.body;

    if (feedback !== "Helpful" && feedback !== "Not Helpful") {
      return res.status(400).json({
        message: "Invalid feedback",
      });
    }

    // Check Conversation
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: user._id,
      organizationId: user.organizationId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Find AI Message
    const message = await Message.findOne({
      _id: req.params.messageId,
      conversationId: conversation._id,
      sender: "AI",
    });

    if (!message) {
      return res.status(404).json({
        message: "AI message not found",
      });
    }

    message.feedback = feedback;

    await message.save();

    res.status(200).json({
      message: "Feedback Submitted Successfully",
      data: message,
    });
  } catch (error) {
    console.log("Feedback Error:", error.message);

    res.status(error.status || 500).json({
      message: error.message,
    });
  }
};

// REGENERATE AI ANSWER
const regenerateAnswer = async (req, res) => {
  try {
    // Find Logged-in User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Find Conversation
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: user._id,
      organizationId: user.organizationId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Find AI Message
    const aiMessage = await Message.findOne({
      _id: req.params.messageId,
      conversationId: conversation._id,
      sender: "AI",
    });

    if (!aiMessage) {
      return res.status(404).json({
        message: "AI message not found",
      });
    }

    // Find Previous User Question
    const userMessage = await Message.findOne({
      conversationId: conversation._id,
      sender: "User",
      createdAt: { $lt: aiMessage.createdAt },
    }).sort({ createdAt: -1 });

    if (!userMessage) {
      return res.status(404).json({
        message: "User question not found",
      });
    }

    const question = userMessage.content;

    // Get Previous Conversation
    const previousMessages = await Message.find({
      conversationId: conversation._id,
      createdAt: { $lt: userMessage.createdAt },
    })
      .sort({ createdAt: -1 })
      .limit(10);

    previousMessages.reverse();

    // Create Chat History
    let chatHistory = "";

    for (let i = 0; i < previousMessages.length; i++) {
      chatHistory += `
        ${previousMessages[i].sender}:
        ${previousMessages[i].content}
      `;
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
      filter: {
        organizationId: conversation.organizationId,
      },
    };

    // Filter by Selected Knowledge Bases
    if (conversation.knowledgeBaseIds.length > 0) {
      vectorSearch.filter.knowledgeBaseId = {
        $in: conversation.knowledgeBaseIds,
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

    // Create New Answer
    let answer = "No relevant information found in the selected documents.";
    let sources = [];

    if (results.length > 0) {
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
        You are an AI assistant.

        Generate a new answer for the current question using the given context.

        Use previous conversation to understand follow-up questions.

        If the answer is not available in the context,
        clearly say that the information is not available.

        Mention the source number in your answer.

        Previous Conversation:
        ${chatHistory}

        Context:
        ${context}

        Current Question:
        ${question}
      `;

      // Generate Answer
      const response = await generateAI(ai, prompt, user, conversation.knowledgeBaseIds);

      answer = response.text;

      // Prepare Sources
      sources = results.map((item) => ({
        documentId: item.documentId,
        documentName: item.documentName,
        pageNumber: item.pageNumber,
      }));
    }

    // Update Existing AI Message
    aiMessage.content = answer;
    aiMessage.sources = sources;
    aiMessage.feedback = null;

    await aiMessage.save();

    // Update Conversation Time
    conversation.updatedAt = Date.now();
    await conversation.save();

    // Send Response
    res.status(200).json({
      message: "Answer Regenerated Successfully",
      data: aiMessage,
    });
  } catch (error) {
    console.log("Regenerate Answer Error:", error.message);

    res.status(error.status || 500).json({
      message: error.message,
    });
  }
};

// GENERATE SUGGESTED QUESTIONS
const generateSuggestedQuestions = async (req, res) => {
  try {
    // Find Logged-in User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Find Conversation
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: user._id,
      organizationId: user.organizationId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Find AI Message
    const aiMessage = await Message.findOne({
      _id: req.params.messageId,
      conversationId: conversation._id,
      sender: "AI",
    });

    if (!aiMessage) {
      return res.status(404).json({
        message: "AI message not found",
      });
    }

    // Connect Gemini
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Create Prompt
    const prompt = `
      Based on the following AI answer,
      generate exactly 3 related follow-up questions.

      Return only 3 questions, one question per line.
      Do not provide any explanation.

      AI Answer:
      ${aiMessage.content}
    `;

    // Generate Questions
    const response = await generateAI(ai, prompt, user, conversation.knowledgeBaseIds);

    // Convert Response into Array
    const suggestedQuestions = response.text
      .split("\n")
      .filter((item) => item.trim())
      .map((item) => item.replace(/^\d+[\).\s-]*/, "").trim());

    // Send Response
    res.status(200).json({
      message: "Suggested Questions Generated Successfully",
      suggestedQuestions: suggestedQuestions,
    });
  } catch (error) {
    console.log("Suggested Questions Error:", error.message);

    res.status(error.status || 500).json({
      message: error.message,
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  giveFeedback,
  regenerateAnswer,
  generateSuggestedQuestions,
};
