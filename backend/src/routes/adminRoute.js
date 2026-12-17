const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const roles = require("../middleware/roleMiddleware");
const {
  getAdminData,
  updateSettings,
} = require("../controller/adminController");
router.get("/", auth, roles("Super Admin", "Organization Admin"), getAdminData);
router.put("/settings", auth, roles("Super Admin"), updateSettings);
module.exports = router;
