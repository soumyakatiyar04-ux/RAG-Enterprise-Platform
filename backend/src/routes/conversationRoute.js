const express = require("express");

const conversationRouter = express.Router();

const allowRoles = require("../middleware/roleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

const {
  createConversation,
  getConversations,
  getSingleConversation,
  renameConversation,
  deleteConversation,
  selectKnowledgeBases,
} = require("../controller/conversationController");

const {
  sendMessage,
  getMessages,
  giveFeedback,
  regenerateAnswer,
  generateSuggestedQuestions,
} = require("../controller/messageController");

// Create New Conversation
conversationRouter.post("/", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), createConversation);

// Get All Conversations
conversationRouter.get("/", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), getConversations);

// Get Single Conversation
conversationRouter.get("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), getSingleConversation);

// Rename Conversation
conversationRouter.put("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), renameConversation);

// Delete Conversation
conversationRouter.delete("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), deleteConversation);

// Select Multiple Knowledge Bases
conversationRouter.put(
  "/:id/knowledge-bases",
  authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"),
  selectKnowledgeBases,
);

// Send Message in Conversation
conversationRouter.post("/:id/message", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), sendMessage);

// Get Conversation Messages
conversationRouter.get("/:id/messages", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), getMessages);

// Give Feedback
conversationRouter.put(
  "/:id/messages/:messageId/feedback",
  authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"),
  giveFeedback,
);

// Regenerate AI Answer
conversationRouter.post(
  "/:id/messages/:messageId/regenerate",
  authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"),
  regenerateAnswer,
);

// Generate Suggested Questions
conversationRouter.post(
  "/:id/messages/:messageId/suggestions",
  authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"),
  generateSuggestedQuestions,
);

module.exports = conversationRouter;