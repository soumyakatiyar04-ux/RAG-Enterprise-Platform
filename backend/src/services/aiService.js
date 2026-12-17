const AiUsage = require("../models/aiUsage");
const AiSettings = require("../models/aiSettings");

const getSettings = async () => {
  return await AiSettings.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: { key: "global" } },
    { upsert: true, new: true },
  );
};

// Reserve one daily request before calling Gemini.
const generateAI = async (ai, prompt, user, knowledgeBaseIds = []) => {
  const settings = await getSettings();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const count = await AiUsage.countDocuments({
    userId: user._id,
    createdAt: { $gte: start },
  });
  if (count >= settings.dailyLimit) {
    const error = new Error("Daily AI usage limit reached");
    error.status = 429;
    throw error;
  }
  const log = await AiUsage.create({
    userId: user._id,
    organizationId: user.organizationId,
    knowledgeBaseIds,
    model: settings.model,
    status: "Pending",
  });
  const started = Date.now();
  try {
    const response = await ai.models.generateContent({
      model: settings.model,
      contents: prompt,
    });
    const usage = response.usageMetadata || {};
    log.tokens = usage.totalTokenCount ?? null;
    if (
      settings.inputPrice != null &&
      settings.outputPrice != null &&
      usage.promptTokenCount != null &&
      usage.candidatesTokenCount != null
    ) {
      log.cost =
        (usage.promptTokenCount * settings.inputPrice +
          (usage.candidatesTokenCount + (usage.thoughtsTokenCount || 0)) *
            settings.outputPrice) /
        1000000;
    }
    log.responseTime = Date.now() - started;
    log.status = "Success";
    await log.save();
    return response;
  } catch (error) {
    log.status = "Failed";
    log.responseTime = Date.now() - started;
    await log.save();
    throw error;
  }
};
module.exports = { getSettings, generateAI };