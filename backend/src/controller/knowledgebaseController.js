const KnowledgeBase = require("../models/knowledgebase");
const User = require("../models/user");

// CREATE KNOWLEDGE BASE
const createKnowledgeBase = async (req, res) => {
  try {
    const { name, description, accessControl } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Knowledge Base name is required",
      });
    }

    // Get logged-in user
    const user = await User.findById(req.user.userId);

    if (!user || (user.role !== "Super Admin" && !user.organizationId)) {
      return res.status(400).json({
        message: "Please create organization first",
      });
    }

    const organizationId = user.role === "Super Admin" ? req.body.organizationId : user.organizationId;
    if (!organizationId || !await require("../models/organization").findById(organizationId)) return res.status(400).json({ message: "Select an organization" });
    // Create Knowledge Base
    const knowledgebase = await KnowledgeBase.create({
      organizationId,
      name,
      description,
      accessControl,
      createdBy: user._id,
    });

    res.status(201).json({
      message: "Knowledge Base Created Successfully",
      knowledgebase,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL KNOWLEDGE BASES
const getKnowledgeBases = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || (user.role !== "Super Admin" && !user.organizationId)) {
      return res.status(400).json({
        message: "Organization not found",
      });
    }

    const knowledgebases = await KnowledgeBase.find({
      ...(user.role === "Super Admin" ? {} : { organizationId: user.organizationId }),
    });

    res.status(200).json(knowledgebases);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE KNOWLEDGE BASE
const getKnowledgeBase = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || (user.role !== "Super Admin" && !user.organizationId)) {
      return res.status(400).json({
        message: "Organization not found",
      });
    }

    const knowledgebase = await KnowledgeBase.findOne({
      _id: req.params.id,
      ...(user.role === "Super Admin" ? {} : { organizationId: user.organizationId }),
    });

    if (!knowledgebase) {
      return res.status(404).json({
        message: "Knowledge Base not found",
      });
    }

    res.status(200).json(knowledgebase);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE KNOWLEDGE BASE
const deleteKnowledgeBase = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || (user.role !== "Super Admin" && !user.organizationId)) {
      return res.status(400).json({
        message: "Organization not found",
      });
    }

    const knowledgebase = await KnowledgeBase.findOneAndDelete({
      _id: req.params.id,
      ...(user.role === "Super Admin" ? {} : { organizationId: user.organizationId }),
    });

    if (!knowledgebase) {
      return res.status(404).json({
        message: "Knowledge Base not found",
      });
    }

    res.status(200).json({
      message: "Knowledge Base Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createKnowledgeBase,
  getKnowledgeBases,
  getKnowledgeBase,
  deleteKnowledgeBase,
};