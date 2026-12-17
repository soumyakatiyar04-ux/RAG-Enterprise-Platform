const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
    },

    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    role: {
      type: String,
      enum: [
        "Super Admin",
        "Organization Admin",
        "Knowledge Manager",
        "Employee",
      ],
      default: "Employee",
    },

    status: {
      type: String,
      default: "Active",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);