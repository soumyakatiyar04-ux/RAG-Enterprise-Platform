const express = require("express");

const knowledgebaseRouter = express.Router();

const allowRoles = require("../middleware/roleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

const {
  createKnowledgeBase,
  getKnowledgeBases,
  getKnowledgeBase,
  deleteKnowledgeBase,
} = require("../controller/knowledgebaseController");

// CREATE
knowledgebaseRouter.post("/", authMiddleware, allowRoles("Super Admin", "Organization Admin"), createKnowledgeBase);

// GET ALL
knowledgebaseRouter.get("/", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), getKnowledgeBases);

// GET SINGLE
knowledgebaseRouter.get("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin", "Knowledge Manager", "Employee"), getKnowledgeBase);

// DELETE
knowledgebaseRouter.delete("/:id", authMiddleware, allowRoles("Super Admin", "Organization Admin"), deleteKnowledgeBase);

module.exports = knowledgebaseRouter;