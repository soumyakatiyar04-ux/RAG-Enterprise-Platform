const express = require("express");

const chatRouter = express.Router();

const allowRoles = require("../middleware/roleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

const { askQuestion } = require("../controller/chatController");

// Ask Question
chatRouter.post("/ask", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), askQuestion);

module.exports = chatRouter;