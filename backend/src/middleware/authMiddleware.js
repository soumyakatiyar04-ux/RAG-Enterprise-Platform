const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authMiddleware = async (req, res, next) => {
  try {
    const data = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    const user = await User.findById(data.userId);
    if (!user || user.status !== "Active") {
      return res.status(401).json({ message: "Account unavailable" });
    }
    req.user = {
      userId: user._id,
      role: user.role,
      organizationId: user.organizationId,
    };
    next();
  } catch (error) {
    res.status(401).json({ message: "Please login first" });
  }
};
module.exports = authMiddleware;
