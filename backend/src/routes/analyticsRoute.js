const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const roles = require("../middleware/roleMiddleware");
const { getAnalytics } = require("../controller/analyticsController");
router.get("/", auth, roles("Super Admin", "Organization Admin"), getAnalytics);
module.exports = router;
