const AiUsage = require("../models/aiUsage");
const Document = require("../models/document");
const AuditLog = require("../models/auditLog");
const AiSettings = require("../models/aiSettings");
const { getSettings } = require("../services/aiService");

const getAdminData = async (req, res) => {
  try {
    const filter =
      req.user.role === "Super Admin"
        ? {}
        : { organizationId: req.user.organizationId };
    const queries = await AiUsage.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);
    const failedJobs = await Document.find({
      ...filter,
      processingStatus: "Failed",
    })
      .select("originalName processingStatus createdAt organizationId")
      .sort({ createdAt: -1 })
      .limit(100);
    const auditLogs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);
    const settings =
      req.user.role === "Super Admin" ? await getSettings() : null;
    res.json({ queries, failedJobs, auditLogs, settings });
  } catch (error) {
    res.status(500).json({ message: "Unable to load admin data" });
  }
};
const updateSettings = async (req, res) => {
  try {
    const { model, dailyLimit, inputPrice, outputPrice } = req.body;
    if (
      typeof model !== "string" ||
      !/^gemini-[a-z0-9.-]+$/.test(model) ||
      !Number.isInteger(dailyLimit) ||
      dailyLimit < 1 ||
      [inputPrice, outputPrice].some(
        (p) =>
          p !== null && (typeof p !== "number" || !Number.isFinite(p) || p < 0),
      )
    ) {
      return res
        .status(400)
        .json({ message: "Enter a Gemini model, valid limit and prices" });
    }
    await getSettings();
    const settings = await AiSettings.findOneAndUpdate(
      { key: "global" },
      { model, dailyLimit, inputPrice, outputPrice },
      { new: true, runValidators: true },
    );
    res.json({ message: "Settings saved", settings });
  } catch (error) {
    res.status(500).json({ message: "Unable to save settings" });
  }
};
module.exports = { getAdminData, updateSettings };
