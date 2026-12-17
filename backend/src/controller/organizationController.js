const Organization = require("../models/organization");
const User = require("../models/user");
const bcrypt = require("bcrypt");

// CREATE ORGANIZATION - SUPER ADMIN ONLY
// Super Admin also creates the first Organization Admin account.
const createOrganization = async (req, res) => {
  try {
    // Find Logged-in User
    const currentUser = await User.findById(req.user.userId);

    if (
      currentUser &&
      currentUser.role === "Employee" &&
      !currentUser.organizationId
    ) {
      const { organizationName, domain } = req.body;
      if (!organizationName?.trim())
        return res.status(400).json({ message: "Organization name required" });
      const organization = await Organization.create({
        organizationName,
        domain,
      });
      const user = await User.findOneAndUpdate(
        { _id: currentUser._id, role: "Employee", organizationId: null },
        { role: "Organization Admin", organizationId: organization._id },
        { new: true },
      ).select("-password");
      if (!user) {
        await Organization.findByIdAndDelete(organization._id);
        return res
          .status(409)
          .json({ message: "Organization already assigned" });
      }
      return res.status(201).json({ organization, user });
    }
    if (!currentUser || currentUser.role !== "Super Admin") {
      return res.status(403).json({
        message: "Only Super Admin can create organizations",
      });
    }

    // Get Data From Body
    const {
      organizationName,
      domain,
      subscriptionPlan,
      settings,
      adminName,
      adminEmail,
      adminPassword,
    } = req.body;

    // Check Required Fields
    if (!organizationName || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({
        message:
          "Organization and first Organization Admin details are required",
      });
    }

    // Check Email Already Exists
    const oldUser = await User.findOne({
      email: adminEmail.toLowerCase().trim(),
    });

    if (oldUser) {
      return res.status(400).json({
        message: "Admin email already exists",
      });
    }

    // Create Organization
    const organization = await Organization.create({
      organizationName,
      domain,
      subscriptionPlan,
      settings,
    });

    // Hash Password
    const hashPassword = await bcrypt.hash(adminPassword, 10);

    // Create First Organization Admin
    const admin = await User.create({
      name: adminName,
      email: adminEmail.toLowerCase().trim(),
      password: hashPassword,
      organizationId: organization._id,
      role: "Organization Admin",
    });

    res.status(201).json({
      message: "Organization and Organization Admin Created Successfully",
      organization: organization,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.log("Create Organization Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ORGANIZATIONS
const getOrganizations = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    let organizations = [];
    if (user.role === "Employee" && !user.organizationId) return res.json([]);

    // Super Admin Can See All Organizations
    if (user.role === "Super Admin") {
      organizations = await Organization.find().sort({ createdAt: -1 });
    } else if (user.role === "Organization Admin" && user.organizationId) {
      // Organization Admin Can See Own Organization
      organizations = await Organization.find({
        _id: user.organizationId,
      });
    } else {
      return res.status(403).json({
        message: "You are not allowed to view organizations",
      });
    }

    res.status(200).json(organizations);
  } catch (error) {
    console.log("Get Organizations Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE ORGANIZATION
const getOrganization = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check Organization Access
    if (
      user.role !== "Super Admin" &&
      (user.role !== "Organization Admin" ||
        !user.organizationId ||
        user.organizationId.toString() !== req.params.id)
    ) {
      return res.status(403).json({
        message: "You cannot access this organization",
      });
    }

    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        message: "Organization not found",
      });
    }

    res.status(200).json(organization);
  } catch (error) {
    console.log("Get Organization Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE ORGANIZATION
const updateOrganization = async (req, res) => {
  try {
    // Find Logged-in User
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check Role
    if (user.role !== "Super Admin" && user.role !== "Organization Admin") {
      return res.status(403).json({
        message: "You are not allowed to update organization",
      });
    }

    // Organization Admin Can Update Only Own Organization
    if (
      user.role === "Organization Admin" &&
      (!user.organizationId || user.organizationId.toString() !== req.params.id)
    ) {
      return res.status(403).json({
        message: "You cannot update another organization",
      });
    }

    // Get Data From Body
    const { organizationName, domain, subscriptionPlan, settings } = req.body;

    // Update Organization
    const organization = await Organization.findByIdAndUpdate(
      req.params.id,
      {
        organizationName,
        domain,
        subscriptionPlan,
        settings,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!organization) {
      return res.status(404).json({
        message: "Organization not found",
      });
    }

    res.status(200).json({
      message: "Organization Updated Successfully",
      organization: organization,
    });
  } catch (error) {
    console.log("Update Organization Error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createOrganization,
  getOrganizations,
  getOrganization,
  updateOrganization,
};