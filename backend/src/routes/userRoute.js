const express = require("express");

const userRouter = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  assignRole,
} = require("../controller/userController");

// Create User
userRouter.post("/", authMiddleware, createUser);

// Get All Users
userRouter.get("/", authMiddleware, getUsers);

// Update User
userRouter.put("/:id", authMiddleware, updateUser);

// Delete User
userRouter.delete("/:id", authMiddleware, deleteUser);

// Assign Role
userRouter.put("/:id/role", authMiddleware, assignRole);

module.exports = userRouter;