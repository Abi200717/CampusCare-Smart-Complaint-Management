const express = require("express");
const {
  getAnalyticsDashboard,
  exportComplaintReport
} = require("../controllers/analyticsController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const analyticsRoles = ["CAMPUS_ADMIN", "HOSTEL_ADMIN", "SUPER_ADMIN"];

router.get(
  "/dashboard",
  protect,
  authorize(...analyticsRoles),
  getAnalyticsDashboard
);

router.get(
  "/reports.csv",
  protect,
  authorize(...analyticsRoles),
  exportComplaintReport
);

module.exports = router;