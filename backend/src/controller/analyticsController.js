const User = require("../models/user");
const Organization = require("../models/organization");
const Document = require("../models/document");
const KnowledgeBase = require("../models/knowledgebase");
const AiUsage = require("../models/aiUsage");

const getAnalytics = async (req, res) => {
  try {
    const filter =
      req.user.role === "Super Admin"
        ? {}
        : { organizationId: req.user.organizationId };
    const totalOrganizations = await Organization.countDocuments(
      req.user.role === "Super Admin" ? {} : { _id: req.user.organizationId },
    );
    const totalUsers = await User.countDocuments(filter);
    const totalDocuments = await Document.countDocuments(filter);
    const processedDocuments = await Document.countDocuments({
      ...filter,
      processingStatus: "Completed",
    });
    const failedDocuments = await Document.countDocuments({
      ...filter,
      processingStatus: "Failed",
    });
    const queries = await AiUsage.find(filter);
    const completed = queries.filter((q) => q.status === "Success");
    const tokenRows = completed.filter((q) => q.tokens != null);
    const costRows = completed.filter((q) => q.cost != null);
    const dailyUsage = [];
    const monthlyUsage = [];
    for (let i = 6; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - i);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      dailyUsage.push({
        name: start.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        queries: queries.filter(
          (q) => q.createdAt >= start && q.createdAt < end,
        ).length,
      });
    }
    for (let i = 5; i >= 0; i--) {
      const start = new Date();
      start.setDate(1);
      start.setMonth(start.getMonth() - i);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      monthlyUsage.push({
        name: start.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        }),
        queries: queries.filter(
          (q) => q.createdAt >= start && q.createdAt < end,
        ).length,
      });
    }
    const bases = await KnowledgeBase.find(filter);
    const knowledgeBaseUsage = bases.map((kb) => ({
      name: kb.name,
      queries: queries.filter((q) =>
        q.knowledgeBaseIds.some((id) => String(id) === String(kb._id)),
      ).length,
    }));
    knowledgeBaseUsage.sort((a, b) => b.queries - a.queries);
    res.json({
      totalOrganizations,
      totalUsers,
      totalDocuments,
      processedDocuments,
      failedDocuments,
      totalQueries: queries.length,
      averageResponseTime: completed.length
        ? Math.round(
            completed.reduce((sum, q) => sum + q.responseTime, 0) /
              completed.length,
          )
        : null,
      tokenConsumption: tokenRows.length
        ? tokenRows.reduce((sum, q) => sum + q.tokens, 0)
        : null,
      estimatedCost: costRows.length
        ? costRows.reduce((sum, q) => sum + q.cost, 0)
        : null,
      dailyUsage,
      monthlyUsage,
      knowledgeBaseUsage: knowledgeBaseUsage.slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load analytics" });
  }
};
module.exports = { getAnalytics };
