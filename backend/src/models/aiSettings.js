const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  key: { type: String, unique: true },
  model: { type: String, default: "gemini-3.5-flash-lite" },
  dailyLimit: { type: Number, default: 100, min: 1 },
  inputPrice: { type: Number, default: null, min: 0 },
  outputPrice: { type: Number, default: null, min: 0 },
});
module.exports = mongoose.model("AiSettings", schema);
