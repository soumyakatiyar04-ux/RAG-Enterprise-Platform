const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please enter all required fields",
      });
    }

    // Check email already exists
    const oldUser = await User.findOne({ email: email.toLowerCase().trim() });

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
      role: "Employee",
      password: hashPassword,
    });

    res.status(201).json({
      message: "Registration Successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password",
      });
    }

    // Find User
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.status !== "Active") return res.status(403).json({ message: "Account inactive" });
    // Check Password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // User Data for JWT
    const userData = {
      userId: user._id,
      role: user.role,
      organizationId: user.organizationId,
    };

    // Generate Access Token
    const token = jwt.sign(userData, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Generate Refresh Token
    const refreshToken = jwt.sign(userData, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: "7d",
    });

    // Store Access Token in Cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    // Store Refresh Token in Cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.status(200).json({
      message: "Login Successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// REFRESH TOKEN

const refreshToken = async (req, res) => {
  try {
    // Get Refresh Token from Cookie
    const refreshTokenValue = req.cookies.refreshToken;

    if (!refreshTokenValue) {
      return res.status(401).json({
        message: "Please login again",
      });
    }

    // Verify Refresh Token
    const userData = jwt.verify(
      refreshTokenValue,
      process.env.REFRESH_TOKEN_SECRET,
    );

    // Check User in Database
    const user = await User.findById(userData.userId);

    if (!user || user.status !== "Active") {
      return res.status(401).json({
        message: "User not found. Please login again",
      });
    }

    // User Data
    const newUserData = {
      userId: user._id,
      role: user.role,
      organizationId: user.organizationId,
    };

    // Generate New Access Token
    const newToken = jwt.sign(newUserData, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Generate New Refresh Token
    const newRefreshToken = jwt.sign(
      newUserData,
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "7d" },
    );

    // Save New Access Token
    res.cookie("token", newToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    // Save New Refresh Token
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.status(200).json({
      message: "Token refreshed successfully",
    });
  } catch (error) {
    // Clear cookies if Refresh Token is invalid or expired
    res.clearCookie("token", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
    });

    res.status(401).json({
      message: "Session expired. Please login again",
    });
  }
};

// GET PROFILE
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile Found Successfully",
      user: user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// LOGOUT
const logout = (req, res) => {
  // Clear Access Token
  res.clearCookie("token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
  });

  // Clear Refresh Token
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
  });

  res.status(200).json({
    message: "Logout Successful",
  });
};

module.exports = {
  register,
  login,
  refreshToken,
  getProfile,
  logout,
};