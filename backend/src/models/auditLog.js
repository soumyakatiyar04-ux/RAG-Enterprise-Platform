const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  organizationId: mongoose.Schema.Types.ObjectId,
  userId: mongoose.Schema.Types.ObjectId,
  action: String,
  status: Number,
}, { timestamps: true });
module.exports = mongoose.model("AuditLog", schema);
