const allowRoles =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Permission denied" });
    }
    if (req.user.role !== "Super Admin" && !req.user.organizationId) {
      return res
        .status(403)
        .json({ message: "Create or join an organization first" });
    }
    next();
  };
module.exports = allowRoles;
