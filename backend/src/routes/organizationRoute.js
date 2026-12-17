const express = require("express");

const organizationRouter = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createOrganization,
  getOrganizations,
  getOrganization,
  updateOrganization,
} = require("../controller/organizationController");

// Create Organization
organizationRouter.post("/", authMiddleware, createOrganization);

// Get All Organizations
organizationRouter.get("/", authMiddleware, getOrganizations);

// Get Single Organization
organizationRouter.get("/:id", authMiddleware, getOrganization);

// Update Organization
organizationRouter.put("/:id", authMiddleware, updateOrganization);

module.exports = organizationRouter;