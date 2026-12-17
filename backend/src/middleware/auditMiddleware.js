const AuditLog = require("../models/auditLog");
const auditMiddleware = (req, res, next) => {
  res.on("finish", async () => {
    if (!req.user || !["POST", "PUT", "PATCH", "DELETE"].includes(req.method))
      return;
    if (
      !/^\/api\/(users|organization|knowledge|document|rag|admin)(\/|$)/.test(
        req.originalUrl,
      )
    )
      return;
    try {
      await AuditLog.create({
        userId: req.user.userId,
        organizationId: req.user.organizationId,
        action: req.method + " " + req.originalUrl.split("?")[0],
        status: res.statusCode,
      });
    } catch (error) {
      console.log("Audit error:", error.message);
    }
  });
  next();
};
module.exports = auditMiddleware;
