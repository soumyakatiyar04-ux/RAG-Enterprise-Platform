const User = require("../models/user");
const Organization = require("../models/organization");
const bcrypt = require("bcrypt");

// Allowed Roles
const allowedRoles = ["Organization Admin", "Knowledge Manager", "Employee"];

// CREATE USER
// Super Admin can create users for any organization.
// Organization Admin can create Knowledge Manager and Employee in own organization.
const createUser = async (req, res) => {
  try {
    // Find Logged-in User
    const currentUser = await User.findById(req.user.userId);

    if (!currentUser) {
      return res.status(404).json({
        message: "Logged-in user not found",
      });
    }

    // Get Data From Body
    const { name, email, password, organizationId, departmentId, role } =
      req.body;

    // Check Required Fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Please enter name, email, password and role",
      });
    }

    // Check Role
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    // Only Super Admin and Organization Admin Can Create Users
    if (
      currentUser.role !== "Super Admin" &&
      currentUser.role !== "Organization Admin"
    ) {
      return res.status(403).json({
        message: "You are not allowed to create users",
      });
    }

    // Organization Admin Cannot Create Another Organization Admin
    if (
      currentUser.role === "Organization Admin" &&
      role === "Organization Admin"
    ) {
      return res.status(403).json({
        message: "Only Super Admin can create an Organization Admin",
      });
    }

    let finalOrganizationId = organizationId;

    // Organization Admin Can Create Users Only In Own Organization
    if (currentUser.role === "Organization Admin") {
      finalOrganizationId = currentUser.organizationId;
    }

    // Check Organization Selected
    if (!finalOrganizationId) {
      return res.status(400).json({
        message: "Please select an organization",
      });
    }

    // Check Organization Exists
    const organization = await Organization.findById(finalOrganizationId);

    if (!organization) {
      return res.status(404).json({
        message: "Organization not found",
      });
    }

    // Check Email Already Exists
    const oldUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (oldUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Hash Password
    const hashPassword = await bcrypt.hash(password, 10);

    // Create User
    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashPassword,
      organizationId: finalOrganizationId,
      departmentId,
      role,
    });

    // Remove Password From Response
    const userData = user.toObject();

    delete userData.password;

    res.status(201).json({
      message: "User Created Successfully",
      user: userData,
    });
  } catch (error) {
    console.log("Create User Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET USERS
const getUsers = async (req, res) => {
  try {
    // Find Logged-in User
    const currentUser = await User.findById(req.user.userId);

    if (!currentUser) {
      return res.status(404).json({
        message: "Logged-in user not found",
      });
    }

    let users;

    // Super Admin Can See All Organization Users
    if (currentUser.role === "Super Admin") {
      users = await User.find({
        role: { $ne: "Super Admin" },
      })
        .select("-password")
        .populate("organizationId", "organizationName")
        .sort({ createdAt: -1 });
    } else if (
      currentUser.role === "Organization Admin" &&
      currentUser.organizationId
    ) {
      // Organization Admin Can See Own Organization Users
      users = await User.find({
        organizationId: currentUser.organizationId,
        role: { $ne: "Super Admin" },
      })
        .select("-password")
        .populate("organizationId", "organizationName")
        .sort({ createdAt: -1 });
    } else {
      return res.status(403).json({
        message: "You are not allowed to view users",
      });
    }

    res.status(200).json({
      message: "Users Found Successfully",
      users: users,
    });
  } catch (error) {
    console.log("Get Users Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE USER DETAILS
const updateUser = async (req, res) => {
  try {
    // Find Logged-in User
    const currentUser = await User.findById(req.user.userId);

    if (!currentUser) {
      return res.status(404).json({
        message: "Logged-in user not found",
      });
    }

    // Only Super Admin and Organization Admin Can Update Users
    if (
      currentUser.role !== "Super Admin" &&
      currentUser.role !== "Organization Admin"
    ) {
      return res.status(403).json({
        message: "You are not allowed to update users",
      });
    }

    let targetUser;

    // Super Admin Can Update Any Organization User
    if (currentUser.role === "Super Admin") {
      targetUser = await User.findOne({
        _id: req.params.id,
        role: { $ne: "Super Admin" },
      });
    } else {
      // Organization Admin Can Update Own Knowledge Managers and Employees
      targetUser = await User.findOne({
        _id: req.params.id,
        organizationId: currentUser.organizationId,
        role: { $in: ["Knowledge Manager", "Employee"] },
      });
    }

    if (!targetUser) {
      return res.status(404).json({
        message: "User not found or you cannot manage this user",
      });
    }

    // Get Data From Body
    const { name, email, departmentId, status } = req.body;

    // Check Email Already Exists
    if (email && email.toLowerCase().trim() !== targetUser.email) {
      const oldUser = await User.findOne({
        email: email.toLowerCase().trim(),
        _id: { $ne: targetUser._id },
      });

      if (oldUser) {
        return res.status(400).json({
          message: "Email already exists",
        });
      }
    }

    // Update User Details
    targetUser.name = name || targetUser.name;
    targetUser.email = email ? email.toLowerCase().trim() : targetUser.email;
    targetUser.departmentId = departmentId || targetUser.departmentId;
    targetUser.status = status || targetUser.status;

    await targetUser.save();

    const userData = targetUser.toObject();

    delete userData.password;

    res.status(200).json({
      message: "User Updated Successfully",
      user: userData,
    });
  } catch (error) {
    console.log("Update User Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    // Find Logged-in User
    const currentUser = await User.findById(req.user.userId);

    if (!currentUser) {
      return res.status(404).json({
        message: "Logged-in user not found",
      });
    }

    // Only Super Admin and Organization Admin Can Delete Users
    if (
      currentUser.role !== "Super Admin" &&
      currentUser.role !== "Organization Admin"
    ) {
      return res.status(403).json({
        message: "You are not allowed to delete users",
      });
    }

    let deletedUser;

    // Super Admin Can Delete Any Organization User
    if (currentUser.role === "Super Admin") {
      deletedUser = await User.findOneAndDelete({
        _id: req.params.id,
        role: { $ne: "Super Admin" },
      });
    } else {
      // Organization Admin Can Delete Own Knowledge Managers and Employees
      deletedUser = await User.findOneAndDelete({
        _id: req.params.id,
        organizationId: currentUser.organizationId,
        role: { $in: ["Knowledge Manager", "Employee"] },
      });
    }

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found or you cannot delete this user",
      });
    }

    res.status(200).json({
      message: "User Deleted Successfully",
    });
  } catch (error) {
    console.log("Delete User Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ASSIGN ROLE
const assignRole = async (req, res) => {
  try {
    // Find Logged-in User
    const currentUser = await User.findById(req.user.userId);

    if (!currentUser) {
      return res.status(404).json({
        message: "Logged-in user not found",
      });
    }

    const { role } = req.body;

    // Check Role
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    // Only Super Admin and Organization Admin Can Assign Roles
    if (
      currentUser.role !== "Super Admin" &&
      currentUser.role !== "Organization Admin"
    ) {
      return res.status(403).json({
        message: "You are not allowed to assign roles",
      });
    }

    let targetUser;

    // Super Admin Can Assign Roles To Any Organization User
    if (currentUser.role === "Super Admin") {
      targetUser = await User.findOne({
        _id: req.params.id,
        role: { $ne: "Super Admin" },
      });
    } else {
      // Organization Admin Can Assign Roles In Own Organization
      targetUser = await User.findOne({
        _id: req.params.id,
        organizationId: currentUser.organizationId,
        role: { $in: ["Knowledge Manager", "Employee"] },
      });

      // Organization Admin Cannot Assign Organization Admin Role
      if (role === "Organization Admin") {
        return res.status(403).json({
          message: "Only Super Admin can assign Organization Admin role",
        });
      }
    }

    if (!targetUser) {
      return res.status(404).json({
        message: "User not found or you cannot manage this user",
      });
    }

    // Update Role
    if (currentUser.role === "Super Admin" && req.body.organizationId) {
      const organization = await Organization.findById(req.body.organizationId);
      if (!organization) return res.status(400).json({ message: "Invalid organization" });
      targetUser.organizationId = organization._id;
      targetUser.departmentId = undefined;
    }
    if (!targetUser.organizationId && role !== "Employee") return res.status(400).json({ message: "Assign organization first" });
    targetUser.role = role;

    await targetUser.save();

    res.status(200).json({
      message: "Role Assigned Successfully",
      user: {
        id: targetUser._id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error) {
    console.log("Assign Role Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  assignRole,
};