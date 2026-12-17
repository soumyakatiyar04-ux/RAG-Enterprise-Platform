const Conversation = require("../models/conversation");
const KnowledgeBase = require("../models/knowledgebase");
const Message = require("../models/message");
const User = require("../models/user");

// CREATE NEW CONVERSATION
const createConversation = async (req, res) => {
  try {
    // Find Logged-in User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check User Role
    if (
      !["Organization Admin", "Knowledge Manager", "Employee"].includes(
        user.role,
      ) ||
      !user.organizationId
    ) {
      return res.status(403).json({
        message: "You are not allowed to create conversations",
      });
    }

    const { title, knowledgeBaseIds = [] } = req.body;
    if (
      !Array.isArray(knowledgeBaseIds) ||
      (await KnowledgeBase.countDocuments({
        _id: { $in: knowledgeBaseIds },
        organizationId: user.organizationId,
      })) !== knowledgeBaseIds.length
    ) {
      return res.status(403).json({ message: "Invalid knowledge bases" });
    }

    const conversation = await Conversation.create({
      userId: user._id,
      organizationId: user.organizationId,
      title: title || "New Conversation",
      knowledgeBaseIds: knowledgeBaseIds || [],
    });

    res.status(201).json({
      message: "Conversation Created Successfully",
      conversation: conversation,
    });
  } catch (error) {
    console.log("Create Conversation Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL CONVERSATIONS
const getConversations = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const conversations = await Conversation.find({
      userId: user._id,
      organizationId: user.organizationId,
    }).sort({ updatedAt: -1 });

    res.status(200).json({
      message: "Conversations Fetched Successfully",
      totalConversations: conversations.length,
      conversations: conversations,
    });
  } catch (error) {
    console.log("Get Conversations Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE CONVERSATION
const getSingleConversation = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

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

    res.status(200).json({
      message: "Conversation Fetched Successfully",
      conversation: conversation,
    });
  } catch (error) {
    console.log("Get Single Conversation Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// RENAME CONVERSATION
const renameConversation = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Please enter conversation title",
      });
    }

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

    conversation.title = title;

    await conversation.save();

    res.status(200).json({
      message: "Conversation Renamed Successfully",
      conversation: conversation,
    });
  } catch (error) {
    console.log("Rename Conversation Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE CONVERSATION
const deleteConversation = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Find conversation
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

    // Delete conversation messages
    await Message.deleteMany({
      conversationId: conversation._id,
    });

    // Delete conversation
    await Conversation.findByIdAndDelete(conversation._id);

    res.status(200).json({
      message: "Conversation Deleted Successfully",
    });
  } catch (error) {
    console.log("Delete Conversation Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// SELECT KNOWLEDGE BASES
const selectKnowledgeBases = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const { knowledgeBaseIds } = req.body;

    if (!Array.isArray(knowledgeBaseIds)) {
      return res.status(400).json({
        message: "Please select knowledge bases",
      });
    }

    // Check selected knowledge bases belong to user's organization
    const knowledgeBases = await KnowledgeBase.find({
      _id: { $in: knowledgeBaseIds },
      organizationId: user.organizationId,
    });

    if (knowledgeBases.length !== knowledgeBaseIds.length) {
      return res.status(400).json({
        message: "Invalid knowledge base selection",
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

    conversation.knowledgeBaseIds = knowledgeBaseIds;

    await conversation.save();

    res.status(200).json({
      message: "Knowledge Bases Selected Successfully",
      conversation: conversation,
    });
  } catch (error) {
    console.log("Select Knowledge Bases Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createConversation,
  getConversations,
  getSingleConversation,
  renameConversation,
  deleteConversation,
  selectKnowledgeBases,
};