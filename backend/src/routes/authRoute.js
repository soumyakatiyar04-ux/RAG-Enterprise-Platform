const express = require("express");

const authRouter = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  register,
  login,
  refreshToken,
  getProfile,
  logout,
} = require("../controller/authController");

// Register API
authRouter.post("/register", register);

// Login API
authRouter.post("/login", login);

// Refresh Token API
authRouter.post("/refresh", refreshToken);

// Protected Profile API
authRouter.get("/profile", authMiddleware, getProfile);

// Logout API
authRouter.post("/logout", logout);

module.exports = authRouter;